import type { NativeTurnUsage } from "@stanley2058/lilac-client-protocol";
import type { LanguageModelUsage } from "ai";

const tokenTotals = ["inputTokens", "outputTokens", "totalTokens"] as const;
const tokenDetails = [
  "cacheReadTokens",
  "cacheWriteTokens",
  "noCacheTokens",
  "reasoningTokens",
  "textTokens",
] as const;
const tokenFields = [...tokenTotals, ...tokenDetails];
type TokenField = (typeof tokenFields)[number];

function isTokenCount(value: number | undefined): value is number {
  return value !== undefined && Number.isSafeInteger(value) && value >= 0;
}

export function createNativeTurnUsage(recovered: boolean) {
  const totals: Partial<Record<TokenField, number>> = {};
  const incomplete = new Set<TokenField>();
  let interrupted = recovered;

  return {
    record(usage: LanguageModelUsage | undefined) {
      const inputTokens = usage?.inputTokens;
      const outputTokens = usage?.outputTokens;
      const counts = {
        inputTokens,
        outputTokens,
        totalTokens:
          usage?.totalTokens ??
          (isTokenCount(inputTokens) && isTokenCount(outputTokens)
            ? inputTokens + outputTokens
            : undefined),
        cacheReadTokens: usage?.inputTokenDetails.cacheReadTokens,
        cacheWriteTokens: usage?.inputTokenDetails.cacheWriteTokens,
        noCacheTokens: usage?.inputTokenDetails.noCacheTokens,
        reasoningTokens: usage?.outputTokenDetails.reasoningTokens,
        textTokens: usage?.outputTokenDetails.textTokens,
      };

      for (const field of tokenFields) {
        const count = counts[field];
        if (!isTokenCount(count)) {
          incomplete.add(field);
          continue;
        }
        const total = (totals[field] ?? 0) + count;
        if (!isTokenCount(total)) {
          incomplete.add(field);
          continue;
        }
        totals[field] = total;
      }
    },

    markPartial() {
      interrupted = true;
    },

    summarize(timing: {
      state: "complete" | "failed" | "canceled";
      startedAt: number;
      endedAt: number | undefined;
      firstTextAt: number | undefined;
    }): NativeTurnUsage | undefined {
      const summary: NativeTurnUsage = { ...totals };
      for (const field of tokenDetails) {
        if (incomplete.has(field)) delete summary[field];
      }
      if (!tokenFields.some((field) => summary[field] !== undefined)) return undefined;

      const timingIncomplete = interrupted || timing.state !== "complete";
      const partial = timingIncomplete || tokenTotals.some((field) => incomplete.has(field));
      if (partial) summary.partial = true;
      const { inputTokens, outputTokens, cacheReadTokens } = summary;
      if (
        !partial &&
        inputTokens &&
        cacheReadTokens !== undefined &&
        cacheReadTokens <= inputTokens
      )
        summary.cacheHitRate = cacheReadTokens / inputTokens;

      if (timingIncomplete) return summary;
      if (timing.firstTextAt !== undefined && timing.firstTextAt >= timing.startedAt)
        summary.firstTextMs = timing.firstTextAt - timing.startedAt;
      if (timing.endedAt !== undefined && timing.endedAt >= timing.startedAt)
        summary.durationMs = timing.endedAt - timing.startedAt;
      if (summary.durationMs && outputTokens !== undefined && !incomplete.has("outputTokens"))
        summary.tokensPerSecond = outputTokens / (summary.durationMs / 1_000);
      return summary;
    },
  };
}
