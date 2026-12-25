/**
 * Shared contract for engineering simulators (Wave W8-C — Constitution §4).
 * One canonical issue shape + one canonical solver error used by BOTH the
 * electrical and the hydraulic domains. No duplicated contracts elsewhere.
 */

/** Structured, user-facing issue (warning / info) emitted by a solver run. */
export interface SimulatorIssue {
  /** Stable machine code, e.g. "OVERCURRENT" — asserted in tests. */
  code: string;
  /** Arabic message rendered directly by the UI. */
  messageAr: string;
}

/**
 * Deterministic rejection of an invalid circuit. The UI renders the Arabic
 * message through the shared StatusBanner (Constitution §11.6 — no silent
 * fallbacks, no fake data).
 */
export class SimulatorError extends Error {
  constructor(
    public readonly code: string,
    messageAr: string,
  ) {
    super(messageAr);
    this.name = "SimulatorError";
  }
}
