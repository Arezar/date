import type { Recommendation } from "../../shared/domain";

export type AutoLikerStatus = "idle" | "running" | "paused" | "stopped" | "awaiting-review";
export interface AutoLikerState {
  status: AutoLikerStatus;
  currentProfileId?: string;
  likesThisSession: number;
  consecutiveErrors: number;
  pauseReason?: string;
}
export type AutoLikerEvent =
  | { type: "START" }
  | { type: "PROFILE_FOUND"; profileId: string }
  | { type: "EVALUATION_READY"; recommendation: Recommendation; autoSkipEnabled: boolean }
  | { type: "ACTION_RESULT"; action: "like" | "skip"; success: boolean }
  | { type: "REVIEW_RESOLVED" }
  | { type: "SAFETY_PAUSE"; reason: string }
  | { type: "ERROR" }
  | { type: "RESUME" }
  | { type: "STOP" };
export type AutoLikerEffect =
  | "none" | "inspect-profile" | "request-like" | "request-skip"
  | "add-to-review-queue" | "wait-for-manual-skip" | "continue";
export interface AutoLikerTransition { state: AutoLikerState; effect: AutoLikerEffect; }

export const INITIAL_AUTO_LIKER_STATE: AutoLikerState = {
  status: "idle", likesThisSession: 0, consecutiveErrors: 0
};

/** Pure state machine. It never clicks the page itself. */
export function transitionAutoLiker(
  state: AutoLikerState, event: AutoLikerEvent
): AutoLikerTransition {
  if (event.type === "STOP") {
    return { state: { ...state, status: "stopped", currentProfileId: undefined, pauseReason: undefined }, effect: "none" };
  }
  if (event.type === "SAFETY_PAUSE") {
    return { state: { ...state, status: "paused", pauseReason: event.reason }, effect: "none" };
  }
  if (event.type === "START" || event.type === "RESUME") {
    if (state.status === "running") return { state, effect: "none" };
    return { state: { ...state, status: "running", pauseReason: undefined, consecutiveErrors: 0 }, effect: "continue" };
  }
  if (state.status !== "running") return { state, effect: "none" };

  switch (event.type) {
    case "PROFILE_FOUND":
      return { state: { ...state, currentProfileId: event.profileId }, effect: "inspect-profile" };
    case "EVALUATION_READY":
      if (event.recommendation === "like") return { state, effect: "request-like" };
      if (event.recommendation === "review" || event.recommendation === "insufficient-data") {
        return { state: { ...state, status: "awaiting-review" }, effect: "add-to-review-queue" };
      }
      if (event.autoSkipEnabled) return { state, effect: "request-skip" };
      return {
        state: { ...state, status: "paused", pauseReason: "Требуется ручной пропуск анкеты." },
        effect: "wait-for-manual-skip"
      };
    case "ACTION_RESULT":
      if (!event.success) {
        const errors = state.consecutiveErrors + 1;
        return {
          state: errors >= 3
            ? { ...state, status: "paused", consecutiveErrors: errors, pauseReason: "Три ошибки подряд." }
            : { ...state, consecutiveErrors: errors },
          effect: "none"
        };
      }
      return {
        state: {
          ...state, currentProfileId: undefined,
          likesThisSession: state.likesThisSession + (event.action === "like" ? 1 : 0),
          consecutiveErrors: 0
        },
        effect: "continue"
      };
    case "REVIEW_RESOLVED":
      return { state: { ...state, status: "running", currentProfileId: undefined, pauseReason: undefined }, effect: "continue" };
    case "ERROR": {
      const errors = state.consecutiveErrors + 1;
      return {
        state: errors >= 3
          ? { ...state, status: "paused", consecutiveErrors: errors, pauseReason: "Три ошибки подряд." }
          : { ...state, consecutiveErrors: errors },
        effect: "none"
      };
    }
    default:
      return { state, effect: "none" };
  }
}
