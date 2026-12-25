"use client";

import * as React from "react";
import Matter from "matter-js";
import {
  CANVAS_H,
  CANVAS_W,
  createCollisionWorld,
  createInclineWorld,
  createProjectileWorld,
  drawScene,
  sampleBody,
  stepWorld,
  type ExperimentKind,
  type SceneParams,
  type SceneSample,
  type SceneWorld,
} from "./motion-scenes";

/**
 * matter-js engine loop (Wave TURBO-OSS, client-only): owns the request-
 * animation-frame stepping, landing detection, trail capture and throttled
 * SI-unit sampling for the Arabic readouts. Loaded via next/dynamic ssr:false.
 */

interface MotionCanvasProps {
  experiment: ExperimentKind;
  params: SceneParams;
  paused: boolean;
  onSample: (sample: SceneSample) => void;
}

const SAMPLE_EVERY_FRAMES = 3;

function detectLanding(world: SceneWorld): void {
  const onCollisionStart = (event: Matter.IEventCollision<Matter.Engine>) => {
    for (const pair of event.pairs) {
      const involved =
        (pair.bodyA === world.ball || pair.bodyB === world.ball) && world.kind === "projectile";
      const boxLanded =
        (pair.bodyA === world.box || pair.bodyB === world.box) &&
        world.kind === "incline" &&
        (pair.bodyA === world.ground || pair.bodyB === world.ground);
      if (involved || boxLanded) world.landed = true;
    }
  };
  Matter.Events.on(world.engine, "collisionStart", onCollisionStart);
}

export function MotionCanvas({ experiment, params, paused, onSample }: MotionCanvasProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const worldRef = React.useRef<SceneWorld | null>(null);
  const sampleRef = React.useRef(onSample);
  const pausedRef = React.useRef(paused);

  React.useEffect(() => {
    sampleRef.current = onSample;
  }, [onSample]);

  React.useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let world: SceneWorld;
    if (experiment === "projectile") world = buildWorld("projectile", params);
    else if (experiment === "collisions") world = buildWorld("collisions", params);
    else world = buildWorld("incline", params);
    worldRef.current = world;
    detectLanding(world);

    let frame = 0;
    let frameCount = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(Math.max(now - previous, 4), 40);
      previous = now;
      if (!pausedRef.current) stepWorld(world, dt);

      if (world.kind === "projectile" && world.ball) {
        if (!world.landed) {
          world.trail.push({ x: world.ball.position.x, y: world.ball.position.y });
          const heightPx = world.launch.y - world.ball.position.y;
          world.peakHeightPx = Math.max(world.peakHeightPx, heightPx);
          if (world.ball.position.x > CANVAS_W + 60) world.landed = true;
        }
      }
      if (world.kind === "incline" && world.box && !world.landed) {
        const boxOnGround = world.box.position.y > 300;
        if (boxOnGround) world.landed = true;
      }

      drawScene(ctx, world);
      frameCount += 1;
      if (frameCount % SAMPLE_EVERY_FRAMES === 0) {
        sampleRef.current({
          landed: world.landed,
          peakHeightM: world.peakHeightPx / world.pxPerM,
          positionM: sampleBody(world, world.ball)?.positionM ?? sampleBody(world, world.box)?.positionM ?? null,
          velocityMps: sampleBody(world, world.ball)?.velocityMps ?? sampleBody(world, world.box)?.velocityMps ?? null,
          velocityBMps: sampleBody(world, world.ballB)?.velocityMps ?? null,
          inclineAccelMps2: world.inclineAccelMps2 ?? null,
        });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      Matter.Composite.clear(world.engine.world, false);
      Matter.Engine.clear(world.engine);
      worldRef.current = null;
    };
  }, [experiment, params]);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white" dir="ltr">
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        className="block h-auto w-full"
        role="img"
        aria-label="مشهد محاكاة matter-js الفيزيائي"
      />
    </div>
  );
}
function buildWorld(kind: ExperimentKind, params: SceneParams): SceneWorld {
  if (kind === "projectile") return createProjectileWorld(params);
  if (kind === "collisions") return createCollisionWorld(params);
  return createInclineWorld(params);
}

export default MotionCanvas;
