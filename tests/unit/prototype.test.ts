import { describe, expect, it } from "vitest";
import { cosineSimilarity, recommend, scoreEmbedding } from "../../src/core/scoring/prototype";
import type { TrainingExample } from "../../src/shared/domain";

const example = (id: string, label: "positive" | "negative", embedding: number[]): TrainingExample => ({
  id, label, embedding, source: "manual-like", createdAt: 1, encoderVersion: "test-1"
});

describe("cosineSimilarity", () => {
  it("returns 1 for identical vectors", () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBeCloseTo(1);
  });
  it("rejects vectors with different dimensions", () => {
    expect(() => cosineSimilarity([1, 0], [1])).toThrow();
  });
});

describe("prototype scorer", () => {
  it("requires enough positive examples before recommending a like", () => {
    const examples = Array.from({ length: 3 }, (_, index) => example(String(index), "positive", [1, 0]));
    expect(recommend(scoreEmbedding([1, 0], examples), 0.7, 0.6, 0.08)).toBe("insufficient-data");
  });
  it("classifies a clear high-score example as like after sufficient training", () => {
    const examples = Array.from({ length: 8 }, (_, index) => example(String(index), "positive", [1, 0]));
    expect(recommend(scoreEmbedding([1, 0], examples), 0.7, 0.6, 0.08)).toBe("like");
  });
  it("routes scores near the threshold to manual review", () => {
    const examples = Array.from({ length: 8 }, (_, index) => example(String(index), "positive", [1, 0]));
    const result = scoreEmbedding([Math.sqrt(0.44), Math.sqrt(0.56)], examples);
    expect(recommend(result, result.visualScore, 0.6, 0.08)).toBe("review");
  });
});
