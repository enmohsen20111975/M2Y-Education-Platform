import { describe, expect, it } from "vitest";
import {
  addElement, commit, createElementId, deleteElement, docBounds, elementBounds,
  emptyDoc, initialHistory, moveElement, redo, setTextElement, snap, snapElement, undo,
} from "../src/domains/free-tools/whiteboard/whiteboard-model";
import { escapeXml, whiteboardToSvg } from "../src/domains/free-tools/whiteboard/whiteboard-svg";
import { isValidWhiteboardDoc, parseWhiteboardDoc, serializeWhiteboardDoc } from "../src/domains/free-tools/whiteboard/whiteboard-io";
import { buildSketch, electricalFeederSketch, freeBodyDiagramSketch, pumpPipingSketch } from "../src/domains/free-tools/whiteboard/whiteboard-sketches";
import { glyphPrimitives } from "../src/domains/free-tools/whiteboard/whiteboard-glyphs";
import type { WbElement, WhiteboardDoc } from "../src/domains/free-tools/whiteboard/types";
import { runAcRlcEngine } from "../src/domains/engineering/simulators/ac-pipe/ac-rlc-engine";
import { runPipeNetworkEngine, segmentHydraulics } from "../src/domains/engineering/simulators/ac-pipe/pipe-network-engine";
import { acDefaults, pipeDefaults, runAcFromParams, runPipeFromParams, AC_PARAM_SPECS, PIPE_PARAM_SPECS } from "../src/domains/engineering/simulators/ac-pipe/ac-pipe-specs";
import { whiteboardLabels } from "../src/app/free-tools/whiteboard/whiteboard-labels";
import { acPipeLabels } from "../src/app/engineering/simulators/ac-pipe-lab/ac-pipe-labels";

function rectDoc(elements: WbElement[]): WhiteboardDoc {
  return { version: 1, grid: true, gridSize: 20, elements };
}

function stroke(id: string, points: { x: number; y: number }[]): WbElement {
  return { id, kind: "stroke", color: "#000000", strokeWidth: 2, points };
}

describe("S3-F whiteboard: immutable model, undo/redo, snap, bounds", () => {
  it("add/move/delete never mutate the source document", () => {
    const doc = emptyDoc();
    const element = stroke(createElementId(), [{ x: 10, y: 10 }, { x: 40, y: 40 }]);
    const added = addElement(doc, element);
    expect(doc.elements.length).toBe(0);
    expect(added.elements.length).toBe(1);
    const moved = moveElement(added, element.id, 20, 20);
    expect(added.elements[0].kind === "stroke" && added.elements[0].points[0]).toEqual({ x: 10, y: 10 });
    expect(moved.elements[0].kind === "stroke" && moved.elements[0].points[0]).toEqual({ x: 30, y: 30 });
    const deleted = deleteElement(moved, element.id);
    expect(deleted.elements.length).toBe(0);
    expect(moved.elements.length).toBe(1);
  });

  it("moveElement translates lines and boxes; setTextElement edits only text", () => {
    const line: WbElement = { id: "l1", kind: "line", color: "#111", strokeWidth: 1, x1: 0, y1: 0, x2: 50, y2: 60 };
    const box: WbElement = { id: "b1", kind: "rect", color: "#111", strokeWidth: 1, x: 100, y: 100, width: 40, height: 30, fill: null };
    const note: WbElement = { id: "t1", kind: "text", color: "#111", strokeWidth: 1, x: 10, y: 10, text: "old", fontSize: 14 };
    const moved = moveElement(rectDoc([line, box, note]), "l1", 5, -5);
    const element = moved.elements[0];
    expect(element.kind === "line" && [element.x1, element.y1, element.x2, element.y2]).toEqual([5, -5, 55, 55]);
    const edited = setTextElement(moved, "t1", "حديث");
    expect(edited.elements[2].kind === "text" && edited.elements[2].text).toBe("حديث");
    expect(edited.elements[1].kind === "rect" && edited.elements[1].x).toBe(100);
  });

  it("undo/redo is a bounded snapshot stack with future cleared on new commits", () => {
    let history = initialHistory(emptyDoc());
    const docA = addElement(history.present, stroke(createElementId(), [{ x: 0, y: 0 }, { x: 1, y: 1 }]));
    history = commit(history, docA);
    const docB = addElement(history.present, stroke(createElementId(), [{ x: 2, y: 2 }, { x: 3, y: 3 }]));
    history = commit(history, docB);
    expect(history.present.elements.length).toBe(2);
    history = undo(history);
    expect(history.present.elements.length).toBe(1);
    expect(history.future.length).toBe(1);
    history = redo(history);
    expect(history.present.elements.length).toBe(2);
    history = undo(history);
    const docC = addElement(history.present, stroke(createElementId(), [{ x: 4, y: 4 }, { x: 5, y: 5 }]));
    history = commit(history, docC);
    expect(history.future.length).toBe(0); // redo branch cleared
    expect(history.present.elements.length).toBe(2);
  });

  it("snap-to-grid rounds anchors; bounds cover strokes, text and boxes", () => {
    expect(snap(23)).toBe(20);
    expect(snap(-17, 20)).toBe(-20);
    const box: WbElement = { id: "b", kind: "rect", color: "#111", strokeWidth: 1, x: 22, y: 41, width: 30, height: 10, fill: null };
    expect(snapElement(box)).toMatchObject({ x: 20, y: 40 });
    const note: WbElement = { id: "t", kind: "text", color: "#111", strokeWidth: 1, x: 10, y: 50, text: "ABCDE", fontSize: 20 };
    const bounds = elementBounds(note);
    expect(bounds.minY).toBe(30);
    expect(bounds.maxX).toBeGreaterThan(10);
    const doc = rectDoc([box, note]);
    expect(docBounds(doc).maxY).toBeGreaterThanOrEqual(50);
  });
});

describe("S3-F whiteboard: sketches, JSON round-trip and XML-escaped SVG", () => {
  it("ships 4 valid starter sketches with the right engineering content", () => {
    const feeder = electricalFeederSketch();
    const piping = pumpPipingSketch();
    const freeBody = freeBodyDiagramSketch();
    const blank = buildSketch("blank");
    for (const sketch of [feeder, piping, freeBody, blank]) {
      expect(isValidWhiteboardDoc(sketch)).toBe(true);
    }
    expect(feeder.elements.filter((element) => element.kind === "block" && element.glyph === "motor").length).toBe(2);
    expect(piping.elements.some((element) => element.kind === "block" && element.glyph === "pump")).toBe(true);
    expect(piping.elements.some((element) => element.kind === "block" && element.glyph === "valve")).toBe(true);
    expect(freeBody.elements.filter((element) => element.kind === "arrow").length).toBe(4);
    expect(blank.elements.length).toBe(0);
  });

  it("JSON save/load round-trips exactly and rejects corrupt payloads loudly", () => {
    const doc = pumpPipingSketch();
    const json = serializeWhiteboardDoc(doc);
    const parsed = parseWhiteboardDoc(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.doc).toEqual(doc);
    const badCases: string[] = [
      '{"version":2,"grid":true,"gridSize":20,"elements":[]}',
      '{"version":1,"grid":true,"gridSize":20,"elements":[{"id":"x","kind":"spiral","color":"#000","strokeWidth":1}]}',
      '{"version":1,"grid":true,"gridSize":20,"elements":[{"id":"x","kind":"rect","color":"#000","strokeWidth":1,"x":0,"y":0,"width":-4,"height":10,"fill":null}]}',
      'not json at all',
    ];
    for (const raw of badCases) {
      const result = parseWhiteboardDoc(raw);
      expect(result.ok, raw).toBe(false);
    }
  });

  it("SVG exporter escapes markup, renders glyphs/arrows and toggles the grid", () => {
    const hostile: WbElement = { id: "t1", kind: "text", color: "#111", strokeWidth: 1, x: 10, y: 20, text: '<script>alert(1)</script> & "quotes"', fontSize: 14 };
    const motor: WbElement = { id: "m1", kind: "block", glyph: "motor", color: "#1d4ed8", strokeWidth: 2, x: 100, y: 100, width: 110, height: 80, label: 'M1 "safety"' };
    const arrow: WbElement = { id: "a1", kind: "arrow", color: "#dc2626", strokeWidth: 2, x1: 0, y1: 0, x2: 80, y2: 40 };
    expect(escapeXml("a<b&c\"d")).toBe("a&lt;b&amp;c&quot;d");
    const svg = whiteboardToSvg(rectDoc([hostile, motor, arrow]));
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
    expect(svg).not.toContain("<script>");
    expect(svg).toContain("&lt;script&gt;");
    expect(svg).toContain("&amp;");
    expect(svg).toContain("&quot;");
    expect(svg).toContain("<circle"); // motor glyph body
    expect(svg).toContain("<polygon"); // arrow head
    const noGrid = whiteboardToSvg(rectDoc([arrow]), { includeGrid: false });
    expect(noGrid).not.toContain('stroke="#e2e8f0"');
    const glyphs = glyphPrimitives("capacitor", 0, 0, 90, 60);
    expect(glyphs.filter((primitive) => primitive.type === "line").length).toBe(2);
  });
});

describe("S3-F AC/RLC engine: resonance, power triangle and PF correction", () => {
  const L = 0.3;
  const C = 50e-6;
  const F0 = 1 / (2 * Math.PI * Math.sqrt(L * C)); // exact resonance, python-verified ≈ 41.094 Hz

  it("series resonance: XL = XC ⇒ |Z| = R, φ = 0°, PF = 1, Q = 0", () => {
    const result = runAcRlcEngine({ mode: 1, rOhm: 12, lHenry: L, cMicro: 50, freqHz: F0, vrms: 220, targetPf: 0.95 });
    expect(result.zOhm).toBeCloseTo(12, 3);
    expect(result.phiDeg).toBeCloseTo(0, 2);
    expect(result.pf).toBeCloseTo(1, 3);
    expect(result.qVar).toBeCloseTo(0, 3);
    expect(result.irmsA).toBeCloseTo(220 / 12, 3);
    expect(result.sVa).toBeCloseTo(result.pW, 3); // S² = P² + Q² with Q = 0
  });

  it("parallel resonance: Y imaginary part vanishes ⇒ |Z| peaks at R and φ = 0°", () => {
    const result = runAcRlcEngine({ mode: 2, rOhm: 12, lHenry: L, cMicro: 50, freqHz: F0, vrms: 220, targetPf: 0.95 });
    expect(result.zOhm).toBeCloseTo(12, 2);
    expect(result.phiDeg).toBeCloseTo(0, 2);
    expect(result.pf).toBeCloseTo(1, 3);
  });

  it("power triangle S² = P² + Q² and python-verified operating point at 50 Hz", () => {
    const result = runAcRlcEngine({ mode: 1, rOhm: 12, lHenry: L, cMicro: 50, freqHz: 50, vrms: 220, targetPf: 0.95 });
    expect(result.sVa ** 2).toBeCloseTo(result.pW ** 2 + result.qVar ** 2, 3);
    expect(result.xlOhm).toBeCloseTo(94.248, 2);
    expect(result.xcOhm).toBeCloseTo(63.662, 2);
    expect(result.zOhm).toBeCloseTo(32.8556, 2);
    expect(result.phiDeg).toBeCloseTo(68.58, 2);
    expect(result.irmsA).toBeCloseTo(6.696, 2);
    expect(result.pW).toBeCloseTo(538.03, 1);
    expect(result.qVar).toBeCloseTo(1371.34, 1);
    expect(result.pf).toBeCloseTo(0.3652, 3);
    expect(result.phasorCurrent.y).toBeLessThan(0); // inductive ⇒ current lags
    expect(result.phasorCurrent.x).toBeCloseTo(result.irmsA * Math.cos((result.phiDeg * Math.PI) / 180), 3);
  });

  it("capacitor-bank sizing matches the exact Qc = P(tanφ₁ − tanφ₂) and µF formulas", () => {
    const result = runAcRlcEngine({ mode: 1, rOhm: 12, lHenry: L, cMicro: 50, freqHz: 50, vrms: 220, targetPf: 0.95 });
    expect(result.correction).not.toBeNull();
    const correction = result.correction as NonNullable<typeof result.correction>;
    expect(correction.qKvar).toBeCloseTo(1.1945, 2);
    expect(correction.cMicro).toBeCloseTo(78.56, 1);
    expect(correction.pfAfter).toBe(0.95);
    const summary = Object.fromEntries(result.summary.map((entry) => [entry.key, entry.value]));
    expect(summary.qcap).toContain("1.19");
    expect(summary.ccap).toContain("78.6");
  });

  it("no correction when PF is already at target, and the sweep is well-formed", () => {
    const result = runAcRlcEngine({ mode: 1, rOhm: 50, lHenry: L, cMicro: 50, freqHz: 50, vrms: 220, targetPf: 0.5 });
    expect(result.correction).toBeNull();
    const impedance = result.series[0].points;
    expect(impedance.length).toBe(81);
    const zAtF0 = impedance.find((point) => Math.abs(point.x - F0) < 0.1);
    expect(zAtF0?.y).toBeCloseTo(50, 1);
    const loud = () => runAcRlcEngine({ mode: 1, rOhm: 0, lHenry: L, cMicro: 50, freqHz: 50, vrms: 220, targetPf: 0.95 });
    expect(loud).toThrow(/strictly positive/);
    expect(AC_PARAM_SPECS.length).toBe(7);
    expect(acDefaults()).toEqual(Object.fromEntries(AC_PARAM_SPECS.map((spec) => [spec.id, spec.default])));
  });
});

describe("S3-F pipe network engine: Darcy-Weisbach, Swamee-Jain, parallel balance", () => {
  const seg1 = { lengthM: 60, diameterMm: 80, minorK: 1.5 };
  const seg2 = { lengthM: 120, diameterMm: 100, minorK: 0.8 };
  const seg3 = { lengthM: 80, diameterMm: 60, minorK: 1.2 };

  it("series mode reproduces python-verified Darcy-Weisbach/Swamee-Jain values", () => {
    const result = runPipeNetworkEngine({ mode: 1, qTotalLps: 40, roughnessMm: 0.1, inletHeadM: 40, seg1, seg2, seg3Enabled: false, seg3 });
    expect(result.segments.length).toBe(2);
    const [first, second] = result.segments;
    expect(first.velocity).toBeCloseTo(7.9577, 3);
    expect(first.reynolds).toBeCloseTo(634083, -2);
    expect(first.friction).toBeCloseTo(0.02126, 4);
    expect(first.headLoss).toBeCloseTo(56.3064, 2);
    expect(second.friction).toBeCloseTo(0.02035, 4);
    expect(second.headLoss).toBeCloseTo(33.3353, 2); // friction 32.278 + minor 0.8×1.322 (K₂ = 0.8)
    expect(result.totalHeadLoss).toBeCloseTo(56.3064 + 33.3353, 2);
    expect(result.qBranch1).toBeNull();
    // EGL strictly decreasing along the profile; HGL sits one velocity head below EGL
    const egl = result.series[0].points;
    const hgl = result.series[1].points;
    for (let i = 1; i < egl.length; i += 1) expect(egl[i].y).toBeLessThanOrEqual(egl[i - 1].y + 1e-9);
    expect(hgl[0].y).toBeCloseTo(egl[0].y - first.velocityHead, 6);
    expect(hgl[hgl.length - 1].y).toBeCloseTo(egl[egl.length - 1].y - second.velocityHead, 6);
  });

  it("third segment adds its own loss only when enabled", () => {
    const without = runPipeNetworkEngine({ mode: 1, qTotalLps: 40, roughnessMm: 0.1, inletHeadM: 40, seg1, seg2, seg3Enabled: false, seg3 });
    const with3 = runPipeNetworkEngine({ mode: 1, qTotalLps: 40, roughnessMm: 0.1, inletHeadM: 40, seg1, seg2, seg3Enabled: true, seg3 });
    expect(with3.segments.length).toBe(3);
    expect(with3.totalHeadLoss).toBeGreaterThan(without.totalHeadLoss);
  });

  it("laminar regime uses f = 64/Re exactly", () => {
    const result = segmentHydraulics(1e-5, seg1, 0.1);
    expect(result.regime).toBe("laminar");
    expect(result.reynolds).toBeLessThan(2300);
    expect(result.friction).toBeCloseTo(64 / result.reynolds, 9);
  });

  it("parallel bisection conserves flow and equalizes branch head loss", () => {
    const result = runPipeNetworkEngine({ mode: 2, qTotalLps: 40, roughnessMm: 0.1, inletHeadM: 40, seg1, seg2, seg3Enabled: false, seg3 });
    expect(result.qBranch1).not.toBeNull();
    expect(result.qBranch2).not.toBeNull();
    const q1 = result.qBranch1 as number;
    const q2 = result.qBranch2 as number;
    expect(q1 + q2).toBeCloseTo(0.04, 9); // flow conservation
    expect(q1).toBeGreaterThan(0);
    expect(q2).toBeGreaterThan(0);
    expect(result.segments[0].headLoss).toBeCloseTo(result.segments[1].headLoss, 6); // h_f1 ≈ h_f2
    expect(result.segments[0].headLoss).toBeCloseTo(10.881485, 3); // python-verified balance
    const summary = Object.fromEntries(result.summary.map((entry) => [entry.key, entry.value]));
    expect(summary.split).toContain("17.38");
    expect(summary.split).toContain("22.62");
    expect(summary.balance).toContain("0.000000000");
    expect(result.profiles.length).toBe(2); // one grade-line profile per branch
  });

  it("loud failures and spec defaults", () => {
    expect(() => segmentHydraulics(0, seg1, 0.1)).toThrow(/strictly positive/);
    expect(() => runPipeNetworkEngine({ mode: 1, qTotalLps: -1, roughnessMm: 0.1, inletHeadM: 40, seg1, seg2, seg3Enabled: false, seg3 })).toThrow(/strictly positive/);
    expect(() => runPipeFromParams({ ...pipeDefaults(), pmode: 2, qTotal: 0 })).toThrow();
    expect(PIPE_PARAM_SPECS.length).toBe(14);
    expect(pipeDefaults()).toEqual(Object.fromEntries(PIPE_PARAM_SPECS.map((spec) => [spec.id, spec.default])));
    const ac = runAcFromParams(acDefaults());
    expect(ac.mode).toBe(1);
    expect(ac.series.length).toBe(2);
  });
});

describe("S3-F bilingual chrome labels", () => {
  it("AR and EN label sets are key-complete and non-empty for both tools", () => {
    for (const labels of [whiteboardLabels("ar"), whiteboardLabels("en"), acPipeLabels("ar"), acPipeLabels("en")]) {
      for (const [key, value] of Object.entries(labels)) {
        if (key === "glyphLabels") {
          for (const glyph of Object.values(value as Record<string, string>)) expect(glyph.length).toBeGreaterThan(1);
          continue;
        }
        expect(String(value).length, `${key}`).toBeGreaterThanOrEqual(2);
      }
    }
    expect(whiteboardLabels("fr")).toBe(whiteboardLabels("ar"));
    expect(acPipeLabels("de")).toBe(acPipeLabels("ar"));
  });

  it("honesty copy: zero servers, zero AI claims in both locales", () => {
    expect(whiteboardLabels("ar").subtitle).toContain("بدون أي خادم أو ذكاء اصطناعي");
    expect(whiteboardLabels("ar").offlineNote).toContain("لا يُرفع لأي خادم");
    expect(whiteboardLabels("en").subtitle).toContain("no server and no AI");
    expect(acPipeLabels("en").offlineNote).toContain("zero servers, zero AI claims");
    expect(acPipeLabels("ar").offlineNote).toContain("صفر ادعاءات ذكاء اصطناعي");
  });
});
