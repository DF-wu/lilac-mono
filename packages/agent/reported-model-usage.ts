import type { LanguageModelUsage } from "ai";
import { isRecord } from "@stanley2058/lilac-utils/runtime-utils";

type RawUsage = NonNullable<LanguageModelUsage["raw"]>;

function count(value: RawUsage[string]): number | undefined {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

function detailCount(value: RawUsage[string], key: string): number | undefined {
  if (!isRecord(value)) return undefined;
  const metric = value[key];
  return typeof metric === "number" ? count(metric) : undefined;
}

function reportedClaudeUsage(usage: LanguageModelUsage, raw: RawUsage): LanguageModelUsage {
  const inputTokens = count(raw.input_tokens) === undefined ? undefined : usage.inputTokens;
  const outputTokens = count(raw.output_tokens) === undefined ? undefined : usage.outputTokens;
  return {
    inputTokens,
    outputTokens,
    totalTokens:
      inputTokens === undefined || outputTokens === undefined ? undefined : usage.totalTokens,
    inputTokenDetails: {
      noCacheTokens: inputTokens === undefined ? undefined : usage.inputTokenDetails.noCacheTokens,
      cacheReadTokens: count(raw.cache_read_input_tokens),
      cacheWriteTokens: count(raw.cache_creation_input_tokens),
    },
    outputTokenDetails: { reasoningTokens: undefined, textTokens: undefined },
  };
}

function reportedGoogleUsage(usage: LanguageModelUsage, raw: RawUsage): LanguageModelUsage {
  const inputTokens = count(raw.promptTokenCount);
  const outputTokens =
    count(raw.candidatesTokenCount) === undefined ? undefined : usage.outputTokens;
  const cacheReadTokens = count(raw.cachedContentTokenCount);
  return {
    inputTokens,
    outputTokens,
    totalTokens:
      inputTokens === undefined || outputTokens === undefined ? undefined : usage.totalTokens,
    inputTokenDetails: {
      noCacheTokens:
        cacheReadTokens === undefined ? undefined : count(usage.inputTokenDetails.noCacheTokens),
      cacheReadTokens,
      cacheWriteTokens: undefined,
    },
    outputTokenDetails: { reasoningTokens: count(raw.thoughtsTokenCount), textTokens: undefined },
  };
}

/** Project the counters without the SDK's compatibility defaults. */
export function reportedModelUsage(
  usage: LanguageModelUsage | undefined,
  provider?: string,
): LanguageModelUsage | undefined {
  if (!usage) return undefined;
  const { raw } = usage;
  if (provider === "claude-code" || provider?.startsWith("anthropic.")) {
    if (!raw) return provider === "claude-code" ? undefined : { ...usage, raw: undefined };
    return reportedClaudeUsage(usage, raw);
  }
  if (provider === "google.generative-ai" && raw) return reportedGoogleUsage(usage, raw);
  if (!raw || !("input_tokens" in raw || "prompt_tokens" in raw)) {
    return { ...usage, raw: undefined };
  }
  const inputDetails = raw.input_tokens_details ?? raw.prompt_tokens_details;
  const outputDetails = raw.output_tokens_details ?? raw.completion_tokens_details;
  const cacheReadTokens = detailCount(inputDetails, "cached_tokens");
  const cacheWriteTokens = detailCount(inputDetails, "cache_write_tokens");
  const reasoningTokens = detailCount(outputDetails, "reasoning_tokens");
  return {
    inputTokens: usage.inputTokens,
    outputTokens: usage.outputTokens,
    totalTokens: usage.totalTokens,
    inputTokenDetails: {
      cacheReadTokens,
      cacheWriteTokens,
      noCacheTokens:
        cacheReadTokens === undefined ? undefined : count(usage.inputTokenDetails.noCacheTokens),
    },
    outputTokenDetails: { reasoningTokens, textTokens: undefined },
  };
}
