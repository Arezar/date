import { describe, expect, it } from "vitest";
import { INITIAL_AUTO_LIKER_STATE, transitionAutoLiker } from "../../src/core/auto-liker/machine";

describe("auto-liker state machine", () => {
  it("starts in running state without performing a page action", () => {
    const result = transitionAutoLiker(INITIAL_AUTO_LIKER_STATE, { type: "START" });
    expect(result.state.status).toBe("running");
    expect(result.effect).toBe("continue");
  });
  it("sends borderline profiles to review", () => {
    const running = transitionAutoLiker(INITIAL_AUTO_LIKER_STATE, { type: "START" }).state;
    const result = transitionAutoLiker(running, { type: "EVALUATION_READY", recommendation: "review", autoSkipEnabled: false });
    expect(result.state.status).toBe("awaiting-review");
    expect(result.effect).toBe("add-to-review-queue");
  });
  it("does not skip automatically when auto-skip is disabled", () => {
    const running = transitionAutoLiker(INITIAL_AUTO_LIKER_STATE, { type: "START" }).state;
    const result = transitionAutoLiker(running, { type: "EVALUATION_READY", recommendation: "skip", autoSkipEnabled: false });
    expect(result.effect).toBe("wait-for-manual-skip");
    expect(result.state.status).toBe("paused");
  });
  it("pauses after three consecutive errors", () => {
    let state = transitionAutoLiker(INITIAL_AUTO_LIKER_STATE, { type: "START" }).state;
    state = transitionAutoLiker(state, { type: "ERROR" }).state;
    state = transitionAutoLiker(state, { type: "ERROR" }).state;
    state = transitionAutoLiker(state, { type: "ERROR" }).state;
    expect(state.status).toBe("paused");
    expect(state.consecutiveErrors).toBe(3);
  });
  it("stops immediately on STOP", () => {
    const running = transitionAutoLiker(INITIAL_AUTO_LIKER_STATE, { type: "START" }).state;
    const result = transitionAutoLiker(running, { type: "STOP" });
    expect(result.state.status).toBe("stopped");
    expect(result.effect).toBe("none");
  });
});
