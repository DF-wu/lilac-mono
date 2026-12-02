import { describe, expect, it } from "bun:test";
import type { LanguageModelUsage } from "ai";
import { createNativeTurnUsage } from "./native-turn-usage";

function usage(input: {
  input?: number;
  output?: number;
  read?: number;
  write?: number;
  uncached?: number;
  text?: number;
  reasoning?: number;
}): LanguageModelUsage {
  return {
    inputTokens: input.input,
    outputTokens: input.output,
    totalTokens: undefined,
    inputTokenDetails: {
      cacheReadTokens: input.read,
      cacheWriteTokens: input.write,
      noCacheTokens: input.uncached,
    },
    outputTokenDetails: { textTokens: input.text, reasoningTokens: input.reasoning },
  };
}

const timing = { state: "complete", startedAt: 100, endedAt: 2100, firstTextAt: 600 } as const;

describe("native turn usage", () => {
  it("sums reported model-call usage and measures average throughput for the run", () => {
    const report = createNativeTurnUsage(false);
    report.record(
      usage({ input: 100, output: 14, read: 0, write: 20, uncached: 80, reasoning: 4 }),
    );
    report.record(
      usage({ input: 150, output: 26, read: 100, write: 0, uncached: 50, reasoning: 6 }),
    );

    expect(report.summarize(timing)).toEqual({
      inputTokens: 250,
      outputTokens: 40,
      totalTokens: 290,
      cacheReadTokens: 100,
      cacheWriteTokens: 20,
      noCacheTokens: 130,
      reasoningTokens: 10,
      cacheHitRate: 0.4,
      firstTextMs: 500,
      durationMs: 2000,
      tokensPerSecond: 20,
    });
  });

  it("keeps a confirmed zero but omits a cache breakdown with incomplete reporting", () => {
    const report = createNativeTurnUsage(false);
    report.record(usage({ input: 100, output: 25, read: 0, write: 0, uncached: 100 }));
    expect(report.summarize(timing)).toMatchObject({ cacheReadTokens: 0, cacheHitRate: 0 });

    report.record(usage({ input: 50, output: 3 }));
    const summary = report.summarize(timing);
    expect(summary).toMatchObject({ inputTokens: 150, outputTokens: 28 });
    expect(summary?.cacheReadTokens).toBeUndefined();
    expect(summary?.cacheHitRate).toBeUndefined();
    expect(summary?.partial).toBeUndefined();
  });

  it("labels known subtotals as partial when a response omits usage", () => {
    const report = createNativeTurnUsage(false);
    report.record(usage({ input: 30, output: 5, read: 12 }));
    report.record(undefined);

    expect(report.summarize(timing)).toMatchObject({
      inputTokens: 30,
      outputTokens: 5,
      partial: true,
    });
    expect(report.summarize(timing)?.cacheHitRate).toBeUndefined();
    expect(report.summarize(timing)?.tokensPerSecond).toBeUndefined();
  });

  it("keeps the post-recovery subtotal without reusing whole-run timings", () => {
    const report = createNativeTurnUsage(true);
    report.record(usage({ input: 30, output: 5, read: 12 }));

    expect(report.summarize(timing)).toEqual({
      inputTokens: 30,
      outputTokens: 5,
      totalTokens: 35,
      cacheReadTokens: 12,
      partial: true,
    });
  });

  it("does not publish an empty or invalid usage report", () => {
    const report = createNativeTurnUsage(false);
    report.record(usage({ input: -1, output: Number.POSITIVE_INFINITY }));

    expect(report.summarize(timing)).toBeUndefined();
  });
});
