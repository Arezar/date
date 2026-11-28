import type { Recommendation, ScoreResult, TrainingExample } from "../../shared/domain";
import { MIN_POSITIVE_EXAMPLES_FOR_AUTOLIKE } from "../../shared/defaults";

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function cosineSimilarity(left: number[], right: number[]): number {
  if (left.length === 0 || left.length !== right.length) {
    throw new Error("Embedding vectors must have the same non-zero dimension.");
  }
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (let index = 0; index < left.length; index += 1) {
    const a = left[index];
    const b = right[index];
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      throw new Error("Embedding vectors must contain only finite numbers.");
    }
    dot += a * b;
    leftNorm += a * a;
    rightNorm += b * b;
  }
  if (leftNorm === 0 || rightNorm === 0) throw new Error("Embedding vectors must not be zero vectors.");
  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm));
}

function centroid(examples: TrainingExample[]): number[] {
  if (examples.length === 0) throw new Error("Cannot calculate a centroid without examples.");
  const dimension = examples[0].embedding.length;
  const sum = new Array<number>(dimension).fill(0);
  for (const example of examples) {
    if (example.embedding.length !== dimension) {
      throw new Error("All training embeddings must have the same dimension.");
    }
    example.embedding.forEach((value, index) => { sum[index] += value; });
  }
  const norm = Math.sqrt(sum.reduce((total, value) => total + value * value, 0));
  if (norm === 0) throw new Error("The resulting centroid is a zero vector.");
  return sum.map((value) => value / norm);
}

export function scoreEmbedding(embedding: number[], examples: TrainingExample[]): ScoreResult {
  const positives = examples.filter((example) => example.label === "positive");
  const negatives = examples.filter((example) => example.label === "negative");
  if (positives.length === 0) throw new Error("At least one positive training example is required.");

  const positiveSimilarity = clamp((cosineSimilarity(embedding, centroid(positives)) + 1) / 2);
  const negativeSimilarity = negatives.length > 0
    ? clamp((cosineSimilarity(embedding, centroid(negatives)) + 1) / 2)
    : undefined;
  const visualScore = negativeSimilarity === undefined
    ? positiveSimilarity
    : clamp(0.75 * positiveSimilarity + 0.25 * (1 - negativeSimilarity));

  // Bootstrap heuristic only; this value is not a calibrated probability.
  const support = Math.min(positives.length / MIN_POSITIVE_EXAMPLES_FOR_AUTOLIKE, 1);
  const separation = negativeSimilarity === undefined
    ? 0.1
    : clamp((positiveSimilarity - negativeSimilarity + 1) / 2) * 0.2;
  const confidence = clamp(0.05 + support * 0.65 + separation, 0, 0.9);

  return {
    visualScore, confidence, positiveSimilarity, negativeSimilarity,
    positiveExamples: positives.length, negativeExamples: negatives.length,
    calibration: "heuristic"
  };
}

export function recommend(
  result: ScoreResult, threshold: number, confidenceThreshold: number, borderlineDelta: number
): Recommendation {
  if (
    result.positiveExamples < MIN_POSITIVE_EXAMPLES_FOR_AUTOLIKE ||
    result.confidence < confidenceThreshold
  ) return "insufficient-data";
  if (Math.abs(result.visualScore - threshold) <= borderlineDelta) return "review";
  return result.visualScore > threshold ? "like" : "skip";
}
