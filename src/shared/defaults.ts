import type { AppSettings } from "./domain";

export const DEFAULT_SETTINGS: AppSettings = {
  autoLikeEnabled: false,
  autoSkipEnabled: false,
  scoreThreshold: 0.72,
  confidenceThreshold: 0.65,
  borderlineDelta: 0.08,
  dailyLikeLimit: 150,
  maxSessionMinutes: 30,
  minActionIntervalSeconds: 4,
  maxActionIntervalSeconds: 12
};

export const MIN_POSITIVE_EXAMPLES_FOR_AUTOLIKE = 8;
