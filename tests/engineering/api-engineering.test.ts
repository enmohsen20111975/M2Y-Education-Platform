import { beforeAll, describe, expect, it } from "vitest";
import { GET as toolsGET } from "@/app/api/v1/engineering/tools/route";
import { POST as runPOST } from "@/app/api/v1/engineering/tools/[slug]/run/route";
import { GET as runsGET } from "@/app/api/v1/engineering/runs/route";
import { POST as registerPOST } from "@/app/api/v1/auth/register/route";
import { ensureSeedProducts } from "@/core/db/products";
import { listUserToolRuns } from "@/core/db/tools";
import { ensureTestDb } from "../core/helpers/test-db";
import {
  extractSessionCookie,
  jsonRequest,
  readJson,
  uniqueEmail,
} from "../core/helpers/http";

const base = "http://localhost/api/v1/engineering";

beforeAll(async () => {
  ensureTestDb();
  await ensureSeedProducts();
});

function runRequest(slug: string, body: unknown, cookie?: string): Parameters<typeof runPOST>[0] {
  return jsonRequest(`${base}/tools/${slug}/run`, { body, cookie });
}

function routeParams(slug: string): { params: Promise<{ slug: string }> } {
  return { params: Promise.resolve({ slug }) };
}

describe("GET /api/v1/engineering/tools — canonical registry listing", () => {
  it("lists all 20 calculators for guests (Wave C3)", async () => {
    const response = await toolsGET(jsonRequest(`${base}/tools`));
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect(body.count).toBe(20);
    const tools = body.tools as Array<Record<string, unknown>>;
    expect(tools.every((tool) => typeof tool.slug === "string")).toBe(true);
    expect(tools.every((tool) => typeof tool.discipline === "string")).toBe(true);
  });

  it("filters by discipline", async () => {
    const response = await toolsGET(jsonRequest(`${base}/tools?discipline=electrical`));
    expect(response.status).toBe(200);
    const body = await readJson(response);
    const tools = body.tools as Array<Record<string, unknown>>;
    expect(body.count).toBe(5);
    expect(tools.every((tool) => tool.discipline === "electrical")).toBe(true);
  });

  it("serves full definitions (fields + KaTeX equations) with ?full=true", async () => {
    const response = await toolsGET(jsonRequest(`${base}/tools?full=true`));
    const body = await readJson(response);
    const tools = body.tools as Array<Record<string, unknown>>;
    const target = tools.find((tool) => tool.slug === "three-phase-power") as Record<string, unknown>;
    expect(Array.isArray(target.inputFields)).toBe(true);
    expect(Array.isArray(target.outputFields)).toBe(true);
    const equations = target.equations as Array<Record<string, unknown>>;
    expect(equations.every((equation) => String(equation.latex).includes("\\"))).toBe(true);
  });

  it("rejects an unknown discipline with 400", async () => {
    const response = await toolsGET(jsonRequest(`${base}/tools?discipline=wirerope`));
    expect(response.status).toBe(400);
  });
});

describe("POST /api/v1/engineering/tools/[slug]/run — free runs & save auth", () => {
  it("runs a calculator for a guest without saving (200, saved=false)", async () => {
    const response = await runPOST(
      runRequest("three-phase-power", { inputs: { lineVoltage: 400, lineCurrent: 10, powerFactor: 0.85 } }),
      routeParams("three-phase-power"),
    );
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect(body.saved).toBe(false);
    const run = body.run as Record<string, unknown>;
    const outputs = run.outputs as Record<string, number>;
    expect(outputs.apparentPowerKVA).toBeCloseTo(6.928203, 4);
    expect(run.equations).toBeInstanceOf(Array);
  });

  it("returns 404 for an unknown calculator slug", async () => {
    const response = await runPOST(
      runRequest("wirerope", { inputs: {} }),
      routeParams("wirerope"),
    );
    expect(response.status).toBe(404);
    const body = await readJson(response);
    expect((body.error as { code: string }).code).toBe("NOT_FOUND");
  });

  it("returns 400 OUT_OF_RANGE for out-of-range inputs", async () => {
    const response = await runPOST(
      runRequest("three-phase-power", { inputs: { lineVoltage: 400, lineCurrent: 10, powerFactor: 1.5 } }),
      routeParams("three-phase-power"),
    );
    expect(response.status).toBe(400);
    const body = await readJson(response);
    expect((body.error as { code: string }).code).toBe("OUT_OF_RANGE");
  });

  it("returns 400 INVALID_INPUT for non-finite/unknown-field inputs", async () => {
    const nullInput = await runPOST(
      runRequest("three-phase-power", { inputs: { lineVoltage: null, lineCurrent: 10, powerFactor: 0.85 } }),
      routeParams("three-phase-power"),
    );
    expect(nullInput.status).toBe(400);
    const nullBody = await readJson(nullInput);
    expect((nullBody.error as { code: string }).code).toBe("INVALID_INPUT");

    const unknownField = await runPOST(
      runRequest("three-phase-power", {
        inputs: { lineVoltage: 400, lineCurrent: 10, powerFactor: 0.85, extra: 1 },
      }),
      routeParams("three-phase-power"),
    );
    expect(unknownField.status).toBe(400);
    const unknownBody = await readJson(unknownField);
    expect((unknownBody.error as { code: string }).code).toBe("INVALID_INPUT");
  });

  it("enforces 401 when save=true without a session (guest)", async () => {
    const response = await runPOST(
      runRequest("pump-power", {
        inputs: { flowQ: 50, headH: 40, density: 1000, pumpEfficiency: 0.7, motorEfficiency: 0.9 },
        save: true,
      }),
      routeParams("pump-power"),
    );
    expect(response.status).toBe(401);
    const body = await readJson(response);
    expect((body.error as { code: string }).code).toBe("UNAUTHENTICATED");
  });

  it("persists the run via the W2 ToolRun DAL when save=true with a session", async () => {
    const email = uniqueEmail("eng-save");
    const registered = await registerPOST(
      jsonRequest("http://localhost/api/v1/auth/register", {
        body: { email, password: "S3cure-Passw0rd!" },
      }),
    );
    const cookie = extractSessionCookie(registered)!;
    expect(cookie).toBeTruthy();
    const registeredBody = await readJson(registered);
    const userId = (registeredBody.user as Record<string, unknown>).id as string;

    const response = await runPOST(
      runRequest(
        "pump-power",
        {
          inputs: { flowQ: 50, headH: 40, density: 1000, pumpEfficiency: 0.7, motorEfficiency: 0.9 },
          save: true,
        },
        cookie,
      ),
      routeParams("pump-power"),
    );
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect(body.saved).toBe(true);
    expect(typeof body.runId).toBe("string");
    const run = body.run as Record<string, unknown>;
    const outputs = run.outputs as Record<string, number>;
    expect(outputs.hydraulicPowerKw).toBeCloseTo(5.45, 4);

    // Persistence proof through the canonical W2 DAL (Constitution §8).
    const savedRuns = await listUserToolRuns(userId, { limit: 10 });
    const persisted = savedRuns.find((savedRun) => savedRun.id === body.runId);
    expect(persisted).toBeDefined();
    expect(persisted?.status).toBe("SUCCEEDED");
    const persistedOutputs = JSON.parse(persisted?.outputJson ?? "{}") as Record<string, number>;
    expect(persistedOutputs.hydraulicPowerKw).toBeCloseTo(5.45, 4);
  });

  it("GET /api/v1/engineering/runs — 401 for guests, history for the owner", async () => {
    const guest = await runsGET(jsonRequest(`${base}/runs`));
    expect(guest.status).toBe(401);

    const email = uniqueEmail("eng-runs");
    const registered = await registerPOST(
      jsonRequest("http://localhost/api/v1/auth/register", {
        body: { email, password: "S3cure-Passw0rd!" },
      }),
    );
    const cookie = extractSessionCookie(registered)!;
    await runPOST(
      runRequest(
        "mtbf-reliability",
        { inputs: { operatingHours: 5000, failures: 10, mttrHours: 2, missionHours: 50 }, save: true },
        cookie,
      ),
      routeParams("mtbf-reliability"),
    );

    const response = await runsGET(jsonRequest(`${base}/runs`, { cookie }));
    expect(response.status).toBe(200);
    const body = await readJson(response);
    const runs = body.runs as Array<Record<string, unknown>>;
    expect(runs.length).toBe(1);
    expect(runs[0].toolSlug).toBe("mtbf-reliability");
    expect(runs[0].status).toBe("SUCCEEDED");
    const outputs = runs[0].outputs as Record<string, number>;
    expect(outputs.mtbfHours).toBeCloseTo(500, 6);

    const filtered = await runsGET(jsonRequest(`${base}/runs?slug=pump-power`, { cookie }));
    const filteredBody = await readJson(filtered);
    expect((filteredBody.runs as unknown[]).length).toBe(0);

    const unknown = await runsGET(jsonRequest(`${base}/runs?slug=wirerope`, { cookie }));
    expect(unknown.status).toBe(404);
  });
});
