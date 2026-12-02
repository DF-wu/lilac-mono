import type { NativeTurnUsage } from "@stanley2058/lilac-client-protocol";
import { Info } from "lucide-react";
import { useId } from "react";
import { useStore } from "zustand";
import { previewPreferences, type createPreferences } from "../preferences";
import { useOptionalWorkspace } from "../workspace-context";
import { IconButton } from "./ui";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./ui/popover";
import { Switch } from "./ui/switch";

const counts = new Intl.NumberFormat();
const speeds = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const seconds = new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 });
const percents = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 });

export function TokenUsageSetting({
  preferences,
}: {
  preferences: ReturnType<typeof createPreferences>;
}) {
  const id = useId();
  const checked = useStore(preferences, (state) => state.showTokenUsage);
  return (
    <div className="flex items-center justify-between gap-6 mb-8">
      <label htmlFor={id}>Show token usage</label>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={preferences.getState().setShowTokenUsage}
      />
    </div>
  );
}

function tokenCount(value: number | undefined) {
  return value === undefined ? undefined : counts.format(value);
}

function timeInSeconds(value: number | undefined) {
  return value === undefined ? undefined : `${seconds.format(value / 1000)} s`;
}

function UsageRow({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | undefined;
  detail?: boolean;
}) {
  return (
    <div className="contents">
      <dt className={detail ? "pl-3 text-muted-foreground" : undefined}>{label}</dt>
      <dd className="text-right tabular-nums">
        {value ?? <span aria-label="Unavailable">—</span>}
      </dd>
    </div>
  );
}

export function TokenUsageButton({
  usage,
  className,
}: {
  usage: NativeTurnUsage;
  className?: string;
}) {
  const workspace = useOptionalWorkspace();
  const visible = useStore(
    workspace?.preferences ?? previewPreferences,
    (state) => state.showTokenUsage,
  );
  if (!visible) return null;
  return (
    <Popover>
      <PopoverTrigger render={<IconButton label="Token usage" className={className} />}>
        <Info aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        className="max-h-(--available-height) max-w-(--available-width) overflow-y-auto p-3"
      >
        <TokenUsageDetails usage={usage} />
      </PopoverContent>
    </Popover>
  );
}

function TokenUsageDetails({ usage }: { usage: NativeTurnUsage }) {
  const hits = tokenCount(usage.cacheReadTokens);
  const cacheHit =
    hits !== undefined && usage.cacheHitRate !== undefined
      ? `${hits} (${percents.format(usage.cacheHitRate)})`
      : hits;
  return (
    <>
      <PopoverTitle className="shrink-0">Token usage</PopoverTitle>
      {usage.partial ? <PopoverDescription>Partial usage</PopoverDescription> : null}
      <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 text-xs">
        <UsageRow label="Input" value={tokenCount(usage.inputTokens)} />
        <UsageRow label="Cache hit" value={cacheHit} detail />
        <UsageRow label="Cache write" value={tokenCount(usage.cacheWriteTokens)} detail />
        <UsageRow
          label={usage.cacheWriteTokens === undefined ? "Uncached" : "Regular input"}
          value={tokenCount(usage.noCacheTokens)}
          detail
        />
        <UsageRow label="Output" value={tokenCount(usage.outputTokens)} />
        <UsageRow label="Text" value={tokenCount(usage.textTokens)} detail />
        <UsageRow label="Reasoning" value={tokenCount(usage.reasoningTokens)} detail />
        <UsageRow label="Total" value={tokenCount(usage.totalTokens)} />
      </dl>
      <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 text-xs">
        <UsageRow label="First text" value={timeInSeconds(usage.firstTextMs)} />
        <UsageRow label="Run duration" value={timeInSeconds(usage.durationMs)} />
        <UsageRow
          label="Avg. output speed"
          value={
            usage.tokensPerSecond === undefined
              ? undefined
              : `${speeds.format(usage.tokensPerSecond)} tok/s`
          }
        />
      </dl>
      {usage.tokensPerSecond === undefined ? null : (
        <p className="text-xs text-muted-foreground">Speed includes model and tool waits.</p>
      )}
    </>
  );
}
