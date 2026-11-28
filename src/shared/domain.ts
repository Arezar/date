export type TrainingLabel = "positive" | "negative";
export type TrainingSource = "uploaded-photo" | "manual-like" | "manual-dislike" | "review-queue";

export interface TrainingExample {
  id: string;
  embedding: number[];
  label: TrainingLabel;
  source: TrainingSource;
  createdAt: number;
  encoderVersion: string;
}

export interface FeatureObservation {
  key: string;
  value: string;
  source: "profile-text" | "photo-context" | "user-feedback" | "conversation";
  confidence: number;
  evidence?: string;
}

export interface ProfileSnapshot {
  id: string;
  profileUrl?: string;
  displayName?: string;
  statedAge?: number;
  city?: string;
  bio?: string;
  features: FeatureObservation[];
  capturedAt: number;
}

export interface AppSettings {
  autoLikeEnabled: boolean;
  autoSkipEnabled: boolean;
  scoreThreshold: number;
  confidenceThreshold: number;
  borderlineDelta: number;
  dailyLikeLimit: number;
  maxSessionMinutes: number;
  minActionIntervalSeconds: number;
  maxActionIntervalSeconds: number;
}

export interface ScoreResult {
  visualScore: number;
  confidence: number;
  positiveSimilarity: number;
  negativeSimilarity?: number;
  positiveExamples: number;
  negativeExamples: number;
  calibration: "heuristic";
}

export type Recommendation = "like" | "review" | "skip" | "insufficient-data";

export type PageInspection =
  | { status: "ready"; url: string; profile: ProfileSnapshot; imageUrl: string }
  | { status: "no-card" | "unsupported-layout"; url: string; reason: string };

export interface FeedEvent {
  id: string;
  createdAt: number;
  profileId?: string;
  event:
    | "profile-inspected"
    | "evaluation-completed"
    | "like-requested"
    | "like-confirmed"
    | "like-failed"
    | "review-created"
    | "safety-pause";
  details: Record<string, string | number | boolean | null>;
}
