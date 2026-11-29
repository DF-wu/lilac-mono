import { describe, expect, it } from "bun:test";
import {
  parseCoreConfigResult,
  resolveModelSlot,
  resolveModelSlotPlan,
  type JSONValue,
} from "@stanley2058/lilac-utils";

import {
  shouldEnableAnthropicPromptCache,
  withDefaultAnthropicAutomaticPromptCache,
} from "../../src/agent/provider-options";
import { resolveAgentRunModel } from "../../src/surface/bridge/bus-agent-runner";
import { subagentModelSelectionIssue } from "../../src/tools/subagent";

// These are deliberately synthetic inputs, passed through the public version dispatcher and
// production consumers. Provider objects are constructed, but no model or external API is called.
for (const configVersion of [1, 2, 3] as const) {
  describe(`Core Config v${configVersion} compatibility audit`, () => {
    it("retains version-owned delegated authority and legacy profile model semantics", () => {
      const cfg = parseCoreConfigResult({
        configVersion,
        models: { main: { model: "openai/main-fixture" } },
        ...(configVersion === 3
          ? {}
          : { agent: { subagents: { profiles: { explore: { model: "openai/old-worker" } } } } }),
      }).unwrap();

      expect(cfg.agent.subagents.defaultPermissions).toBe(
        configVersion === 3 ? "full" : "restricted",
      );
      expect(cfg.agent.subagents.permissions.restricted).toMatchObject({
        network: true,
        workspaceWrites: false,
        execution: configVersion === 1 ? false : "native",
        delegation: false,
      });
      expect(cfg.agent.subagents.permissions.full).toMatchObject({
        network: true,
        workspaceWrites: true,
        execution: "native",
        delegation: true,
      });
      expect(resolveAgentRunModel({ cfg, runProfile: "restricted" }).head.spec).toBe(
        "openai/main-fixture",
      );
    });

    it("applies agentCanSelect only to dynamic selection in the versions that support it", () => {
      const cfg = parseCoreConfigResult({
        configVersion,
        models: {
          main: { model: "manual" },
          ...(configVersion === 3 ? { catalog: { providers: { openai: "enabled" } } } : {}),
          def: {
            manual: { model: "openai/manual-fixture", agentCanSelect: false },
            selectable: { model: "openai/selectable-fixture", agentCanSelect: true },
          },
        },
      }).unwrap();

      // A slot may use an opted-out alias in every version.
      expect(resolveModelSlot(cfg, "main").spec).toBe("openai/manual-fixture");
      expect(subagentModelSelectionIssue(cfg, { model: "manual" })).toBe(
        configVersion === 3
          ? undefined
          : "Model alias 'manual' is not available for agent selection",
      );
      expect(subagentModelSelectionIssue(cfg, { model: "selectable" })).toBe(
        configVersion === 1
          ? "Model alias 'selectable' is not available for agent selection"
          : undefined,
      );
      expect(cfg.models.def.selectable?.agentCanSelect).toBe(configVersion !== 1);
    });

    it("preserves supported alias fallback and slot precedence without upgrading a frozen v1", () => {
      const warnings: string[] = [];
      const cfg = parseCoreConfigResult(
        {
          configVersion,
          models: {
            def: {
              fixture: {
                model: "openai/head-fixture",
                fallback: ["openai/alias-fixture"],
              },
            },
            main: { model: "fixture", fallback: ["openai/slot-fixture"] },
          },
        },
        { onUnknownKey: (path) => warnings.push(path.join(".")) },
      ).unwrap();
      const plan = resolveModelSlotPlan(cfg, "main");
      expect(plan.head.spec).toBe("openai/head-fixture");
      expect(plan.fallbacks.map((model) => model.spec)).toEqual(
        configVersion === 1 ? [] : ["openai/slot-fixture"],
      );
      expect(warnings).toEqual(
        configVersion === 1 ? ["models.def.fixture.fallback", "models.main.fallback"] : [],
      );
    });

    for (const [label, cache, resolvedOverride] of [
      ["omitted", undefined, undefined],
      ["true", true, undefined],
      ["auto", "auto", undefined],
      ["legacy", "legacy", true],
      ["false", false, false],
    ] as const) {
      it(`projects ${label} Anthropic cache policy through the parser, resolver and request seam`, () => {
        const options: Record<string, JSONValue> = {};
        if (cache !== undefined) options.anthropic_prompt_cache = cache;
        const cfg = parseCoreConfigResult({
          configVersion,
          models: {
            main: { model: "openrouter/anthropic/claude-sonnet-4.6", options },
          },
        }).unwrap();
        const resolved = resolveModelSlot(cfg, "main");
        expect(resolved.anthropicPromptCache).toBe(resolvedOverride);
        expect(shouldEnableAnthropicPromptCache(resolved)).toBe(cache === "legacy");
        const request = {
          provider: "anthropic",
          anthropicPromptCache: resolved.anthropicPromptCache,
        };
        expect(withDefaultAnthropicAutomaticPromptCache(request)).toEqual(
          resolvedOverride === undefined
            ? { anthropic: { cacheControl: { type: "ephemeral", ttl: "5m" } } }
            : undefined,
        );
        expect(
          withDefaultAnthropicAutomaticPromptCache({ ...request, provider: "openrouter" }),
        ).toBeUndefined();
        expect(
          withDefaultAnthropicAutomaticPromptCache({
            ...request,
            baseUrl: "https://synthetic-proxy.invalid/v1",
          }),
        ).toBeUndefined();
      });
    }
  });
}
