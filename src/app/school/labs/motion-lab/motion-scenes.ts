/**
 * matter-js (MIT, Wave TURBO-OSS) scene builders + canvas painter for the
 * Motion Lab. Pure-ish module: worlds are created from parameters, frames are
 * painted from body state, and samples are extracted in SI units — the React
 * component (motion-canvas.tsx) only owns the engine loop and lifecycle.
 */
import Matter from "matter-js";
import {
  gravityEngineValue,
  mpsToMatterVelocity,
  matterVelocityToMps,
  inclineAcceleration,
} from "../physics-helpers";

export type ExperimentKind = "projectile" | "collisions" | "incline";

export interface SceneParams {
  v0: number;
  angleDeg: number;
  g: number;
  mass: number;
  m1: number;
  m2: number;
  v1: number;
  v2: number;
  restitution: number;
  inclineAngleDeg: number;
  mu: number;
}

export interface SceneSample {
  landed: boolean;
  peakHeightM: number;
  positionM: { x: number; y: number } | null;
  velocityMps: { x: number; y: number } | null;
  velocityBMps: { x: number; y: number } | null;
  inclineAccelMps2: number | null;
}

export const CANVAS_W = 640;
export const CANVAS_H = 360;
const GROUND_Y = 316;

export interface SceneWorld {
  kind: ExperimentKind;
  engine: Matter.Engine;
  ball?: Matter.Body;
  ballB?: Matter.Body;
  box?: Matter.Body;
  ground: Matter.Body;
  trail: Array<{ x: number; y: number }>;
  launch: { x: number; y: number };
  landed: boolean;
  peakHeightPx: number;
  pxPerM: number;
  inclineAccelMps2?: number;
  rampDir?: { x: number; y: number };
}

function staticRect(
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  options?: Matter.IChamferableBodyDefinition,
): Matter.Body {
  return Matter.Bodies.rectangle(x, y, w, h, {
    ...options,
    isStatic: true,
    render: { fillStyle: fill },
  });
}

function paintPolygon(ctx: CanvasRenderingContext2D, body: Matter.Body, fill: string): void {
  const vertices = body.vertices;
  ctx.beginPath();
  ctx.moveTo(vertices[0].x, vertices[0].y);
  for (let index = 1; index < vertices.length; index += 1) {
    ctx.lineTo(vertices[index].x, vertices[index].y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function paintCircle(ctx: CanvasRenderingContext2D, body: Matter.Body, fill: string): void {
  ctx.beginPath();
  ctx.arc(body.position.x, body.position.y, body.circleRadius ?? 8, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function paintArrow(
  ctx: CanvasRenderingContext2D,
  from: { x: number; y: number },
  to: { x: number; y: number },
  color: string,
): void {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - 9 * Math.cos(angle - 0.4), to.y - 9 * Math.sin(angle - 0.4));
  ctx.lineTo(to.x - 9 * Math.cos(angle + 0.4), to.y - 9 * Math.sin(angle + 0.4));
  ctx.closePath();
  ctx.fill();
}

/** Builds the projectile world with an adaptive px-per-meter scale. */
export function createProjectileWorld(params: SceneParams): SceneWorld {
  const analyticalFlight = (2 * params.v0 * Math.sin((params.angleDeg * Math.PI) / 180)) / params.g;
  const range = analyticalFlight * params.v0 * Math.cos((params.angleDeg * Math.PI) / 180);
  const maxHeight = (params.v0 * Math.sin((params.angleDeg * Math.PI) / 180)) ** 2 / (2 * params.g);
  const pxPerM = Math.max(0.6, Math.min(12, (CANVAS_W * 0.82) / Math.max(range, 1), (GROUND_Y - 60) / Math.max(maxHeight, 1)));
  const engine = Matter.Engine.create();
  engine.gravity.y = gravityEngineValue(params.g, pxPerM);
  const ground = staticRect(CANVAS_W / 2, GROUND_Y + 12, CANVAS_W, 24, "#6b7280");
  const launch = { x: 46, y: GROUND_Y - 11 };
  const ball = Matter.Bodies.circle(launch.x, launch.y, 9, {
    restitution: 0.4,
    frictionAir: 0,
    render: { fillStyle: "#17855c" },
  });
  const theta = (params.angleDeg * Math.PI) / 180;
  Matter.Body.setVelocity(ball, {
    x: mpsToMatterVelocity(params.v0 * Math.cos(theta), pxPerM),
    y: -mpsToMatterVelocity(params.v0 * Math.sin(theta), pxPerM),
  });
  Matter.Composite.add(engine.world, [ground, ball]);
  return {
    kind: "projectile",
    engine,
    ball,
    ground,
    trail: [{ x: launch.x, y: launch.y }],
    launch,
    landed: false,
    peakHeightPx: 0,
    pxPerM,
  };
}

/** Builds the two-ball collision world (momentum & energy lab). */
export function createCollisionWorld(params: SceneParams): SceneWorld {
  const pxPerM = 10;
  const engine = Matter.Engine.create();
  engine.gravity.y = 0;
  const ground = staticRect(CANVAS_W / 2, GROUND_Y + 60, CANVAS_W, 24, "#6b7280");
  const walls = [
    staticRect(-10, CANVAS_H / 2, 24, CANVAS_H * 2, "#6b7280"),
    staticRect(CANVAS_W + 10, CANVAS_H / 2, 24, CANVAS_H * 2, "#6b7280"),
  ];
  const common = { restitution: params.restitution, friction: 0, frictionAir: 0, slop: 0.02 };
  const ball = Matter.Bodies.circle(150, GROUND_Y - 20, 14, {
    ...common,
    density: params.m1 / (Math.PI * 14 * 14),
    render: { fillStyle: "#17855c" },
  });
  const ballB = Matter.Bodies.circle(490, GROUND_Y - 20, 14, {
    ...common,
    density: params.m2 / (Math.PI * 14 * 14),
    render: { fillStyle: "#2563eb" },
  });
  Matter.Body.setVelocity(ball, { x: mpsToMatterVelocity(params.v1, pxPerM), y: 0 });
  Matter.Body.setVelocity(ballB, { x: -mpsToMatterVelocity(params.v2, pxPerM), y: 0 });
  Matter.Composite.add(engine.world, [ground, ...walls, ball, ballB]);
  return {
    kind: "collisions",
    engine,
    ball,
    ballB,
    ground,
    trail: [],
    launch: { x: 0, y: 0 },
    landed: false,
    peakHeightPx: 0,
    pxPerM,
  };
}

/** Builds the inclined-plane + friction world. */
export function createInclineWorld(params: SceneParams): SceneWorld {
  const pxPerM = 10;
  const engine = Matter.Engine.create();
  engine.gravity.y = gravityEngineValue(9.8, pxPerM);
  const angleRad = (params.inclineAngleDeg * Math.PI) / 180;
  const rampCenterX = 300;
  const rampCenterY = 220;
  const ramp = Matter.Bodies.rectangle(rampCenterX, rampCenterY, 240, 12, {
    isStatic: true,
    angle: angleRad,
    friction: params.mu,
    frictionStatic: params.mu,
    render: { fillStyle: "#6b7280" },
  });
  const ground = staticRect(CANVAS_W / 2, GROUND_Y + 12, CANVAS_W, 24, "#9ca3af", {
    friction: params.mu,
  });
  const rampDir = { x: Math.cos(angleRad), y: Math.sin(angleRad) };
  const start = {
    x: rampCenterX - rampDir.x * 95,
    y: rampCenterY - rampDir.y * 95 - 16,
  };
  const box = Matter.Bodies.rectangle(start.x, start.y, 22, 22, {
    friction: params.mu,
    frictionStatic: params.mu,
    frictionAir: 0,
    render: { fillStyle: "#d97706" },
  });
  Matter.Composite.add(engine.world, [ramp, ground, box]);
  return {
    kind: "incline",
    engine,
    box,
    ground,
    trail: [],
    launch: start,
    landed: false,
    peakHeightPx: 0,
    pxPerM,
    inclineAccelMps2: inclineAcceleration(9.8, params.inclineAngleDeg, params.mu),
    rampDir,
  };
}

/** Advances the world one fixed step. */
export function stepWorld(world: SceneWorld, dtMs: number): void {
  Matter.Engine.update(world.engine, dtMs);
}

/** SI-unit snapshot of a dynamic body for the Arabic readouts. */
export function sampleBody(world: SceneWorld, body: Matter.Body | undefined) {
  if (!body) return null;
  return {
    positionM: { x: (body.position.x - world.launch.x) / world.pxPerM, y: (world.launch.y - body.position.y) / world.pxPerM },
    velocityMps: {
      x: matterVelocityToMps(body.velocity.x, world.pxPerM),
      y: -matterVelocityToMps(body.velocity.y, world.pxPerM),
    },
  };
}

/** Paints one frame: static geometry, dynamic bodies, trail & vectors. */
export function drawScene(ctx: CanvasRenderingContext2D, world: SceneWorld): void {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  for (const body of Matter.Composite.allBodies(world.engine.world)) {
    const fill = body.render?.fillStyle ?? "#6b7280";
    if (body.circleRadius) paintCircle(ctx, body, fill);
    else paintPolygon(ctx, body, fill);
  }
  if (world.kind === "projectile") {
    ctx.strokeStyle = "#17855c";
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    world.trail.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    if (world.ball && !world.landed) {
      const v = world.ball.velocity;
      paintArrow(ctx, world.ball.position, {
        x: world.ball.position.x + v.x * 9,
        y: world.ball.position.y + v.y * 9,
      }, "#d97706");
    }
  }
  if (world.kind === "incline" && world.box) {
    const v = world.box.velocity;
    paintArrow(ctx, world.box.position, {
      x: world.box.position.x + v.x * 12,
      y: world.box.position.y + v.y * 12,
    }, "#d97706");
    if (world.inclineAccelMps2 && world.rampDir) {
      paintArrow(ctx, world.box.position, {
        x: world.box.position.x + world.rampDir.x * world.inclineAccelMps2 * 4,
        y: world.box.position.y + world.rampDir.y * world.inclineAccelMps2 * 4,
      }, "#7c3aed");
    }
  }
}
