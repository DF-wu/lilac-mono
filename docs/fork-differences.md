# Fork Differences

Language: [`English (primary / canonical)`](./fork-differences.md) · [`Traditional Chinese (translation)`](./fork-differences.zh-TW.md)

This document describes the current differences between [Catalina Mono](https://github.com/DF-wu/catalina-mono) and upstream [Lilac Mono](https://github.com/stanley2058/lilac-mono).

The November 30, 2026 inventory compares Catalina [`7106f5d0`](https://github.com/DF-wu/catalina-mono/commit/7106f5d0) with Lilac [`3098c944`](https://github.com/stanley2058/lilac-mono/commit/3098c944), already included through [sync #140](https://github.com/DF-wu/catalina-mono/pull/140). [Issue #141](https://github.com/DF-wu/catalina-mono/issues/141) records the feature owners, source evidence, and open maintenance decisions. [PR #133](https://github.com/DF-wu/catalina-mono/pull/133) completed the preceding consolidation.

The [November 11 integration inventory](./fork-integration-20261111/README.md) records the earlier PR #101 baseline, F01–F23 dispositions, source ownership and offline migration support.

> [!IMPORTANT]
> This is a maintenance document, not a permanent compatibility commitment. After an upstream sync, differences that have been accepted upstream or no longer exist must be removed from this table or reclassified.

The [2026-10-22 maintenance review](./fork-review-2026-10-22.md) records which extensions remain
necessary, the integration defects corrected against its baseline, and the retired watchdog patch.
The [PR #95 integration report](./fork-integration-pr95.md) records the later v3 migration and validation.

## Inherited configuration, media, and Native updates

PR #127 includes upstream structured Core and MCP settings and guided MCP OAuth setup. The fork's
Telegram and OpenAI search settings still use the versioned Core configuration schema and remain
available in the YAML editor. See [Core configuration](./core-config.md).

[Sync #132](https://github.com/DF-wu/catalina-mono/pull/132) brought named OpenAI-compatible servers and per-worker memory watchdogs. The fork shares named endpoint selection with Responses search and applies its tool-image view on both legacy and named chat endpoints. [Sync #136](https://github.com/DF-wu/catalina-mono/pull/136) brought the updated model-view capability handling, including preservation of media when model capabilities are unknown. [Sync #140](https://github.com/DF-wu/catalina-mono/pull/140) brought subagent access to resources from the parent Native thread and the iOS composer caret redraw. Catalina separately retains its draft selection handling and cross-surface authority policy.

The [PR #120 verification record](./pr120-sync-20261126.md) records its pinned refs and conflict
decisions. Inherited telemetry defaults to `errors: false` and `usage: false`. Either
`LILAC_TELEMETRY_DISABLED=1` or `DO_NOT_TRACK=1` overrides opt-in.

Catalina follows upstream's Core memory watchdog policy. Process RSS of 1500 MiB or higher records a
warning incident. Core restarts after three consecutive five-second samples with main-isolate
`heapUsed` at or above 768 MiB. Workers have independent memory watchdogs. See [container diagnostics](./docker-deployment.md#core-memory-diagnostics).

## Inherited Native Runner and Preview Updates

PR #119 adopts upstream's Rust SSH runner and retires the JavaScript runners and published runner
package. Supported remote hosts no longer need a JavaScript runtime or registry access. SSH cancellation
uses stdin EOF, with bounded output drain retained from fork PR #118 and bounded stdin/process cleanup.
See [runner builds and cleanup](../DEVELOPMENT.md#remote-runner) and [upgrade and rollback](../MIGRATIONS.md#native-ssh-remote-runner).

HTML previews capture the single named file using the writing run's file access. Local assets must be
inlined before capture; the built-in visualize helper supports this. See [native previews](./native-surface.md#rich-content-and-previews).
Discord read-only thread control, subagent conversation context, web connection recovery and the updated
Result rules are also inherited upstream capabilities, rather than fork-only features.

## Inherited Native Chat and Heartbeat Updates

PR #92 brings upstream native permanent DMs, background push and device-aware notifications,
gap-based DM context, and file-based proactive heartbeat into this fork. These are inherited upstream
capabilities. See [native operation](./native-surface.md) and [heartbeat setup and verification](./heartbeat.md).

Heartbeat's default destination supports Discord, GitHub, and native; this configuration field does
not accept Telegram. Existing customized workflow files and legacy inbox/archive notes are preserved,
but unfinished work must be migrated through the heartbeat skill before relying on the new workflow.
Native tool sends queue without starting a destination run by default; heartbeat remains
notification-only. Deploy Core and web together and review [migration and rollback requirements](../MIGRATIONS.md).

## Current Fork-only Features

| Area | Difference | Entry point | Limitations or considerations |
| --- | --- | --- | --- |
| Native reply token usage | Shows reported model input, output, prompt cache usage, and timing per assistant reply, with an account-scoped display preference in Web | [Reply token usage](./native-surface.md#reply-token-usage) | Existing replies retain their original records. Deploy Core and native clients together for the optional event and replay fields |
| Native microphone dictation | Dictate into the current draft with an OpenAI-compatible transcription service. Set the input language, prompt and temperature, and optionally assign a Hold to dictate shortcut. | [Native dictation setup](./native-surface.md#microphone-dictation) | Opt-in per installation and account on this device. The browser remembers an optional API key for each transcription URL. Requires browser microphone support, a reachable service, and service CORS permission |
| Native read aloud | The conversation toolbar generates speech from the selected message through a user-configured OpenAI-compatible endpoint and plays the returned audio in the browser | [Speech setup](./native-surface.md#read-aloud) | Opt-in per installation and account on the device. The service must permit the Native browser origin. The optional key stays in tab memory |
| Core speech plugin | `speech.transcribe` converts a Core-readable recording to text. `speech.synthesize` writes an audio file that the agent can attach to the current reply | [Operator guide](./core-speech.md) | Opt-in external Level 2 plugin for trusted requests. Core needs network access to each configured provider |
| Native conversation recording | Copies committed Native human messages and visible assistant text or ready attachments to an owner-configured Discord webhook. Threaded mode routes each Native conversation to its own Discord child thread | [Recording setup and guarantees](./native-discord-mirror.md), fork PRs [#96](https://github.com/DF-wu/lilac-mono/pull/96) and [#103](https://github.com/DF-wu/lilac-mono/pull/103) | Disabled by default. Delivery is best effort and starts with new messages |
| Telegram surface | Adds DM, group, and forum topic ingress; streamed HTML output; cancellation, reactions, command menus, inbound/outbound attachments, workflow cards/actions, same-surface tools, and participation in cross-surface conversation memory (one indexed thread per chat or topic, gated by `allowedChatIds`) | [`telegram-surface.md`](./telegram-surface.md), fork PRs [#45](https://github.com/DF-wu/lilac-mono/pull/45) and [#75](https://github.com/DF-wu/lilac-mono/pull/75) | Disabled by default; long polling only; history comes from the local SQLite index |
| OpenAI-compatible image provider | `generate.image` follows upstream's script runner (commit [`05115838`](https://github.com/stanley2058/lilac-mono/commit/05115838)); the fork adds the operator's OpenAI-compatible endpoint to the scripts' `providers` global as `openaiCompatible` when `OPENAI_COMPATIBLE_BASE_URL` is set, plus an `openai-compatible.md` recipe (model listing, generation with `b64_json` or `url` results, multipart edits with named parts, new-api notes) in the `image-generation` skill. The earlier structured tool and its `tools.generate.image` routing are removed | [`generate-image-openai-compatible.md`](./generate-image-openai-compatible.md) | Upstream's script contract applies: restricted callers are denied, the provider validates requests, and no provider falls back to another |
| OpenAI `web.search` provider | Core config v2 and v3 accept `openai` in `tools.web.extract.providers`. `web.search` uses the OpenAI Responses `web_search` tool and returns cited URLs followed by uncited retrieved sources. `tools.web.openai` selects the `provider/model` and search context size; v3 `openai-compatible/<server>/<model>` refs reuse the configured named chat endpoint | [Search setup and fallback](./web-search-openai.md), [configuration migrations](./core-config-migrations.md) | Each OpenAI Responses attempt has 30 seconds, including compatible gateways. The endpoint must implement `web_search`. Date filters are model guidance. `web.extract` skips this provider |
| GitHub final-publication policy | Issue and PR-review prompts tell the agent that Lilac publishes the final response itself: the agent must not repost it through `gh`, the GitHub API, or `surface.messages.send`, and returns `NO_REPLY` after publishing directly or after a successful `gh pr review` submission | `apps/core/src/github/webhook/github-webhook-server.ts`, fork PR [#56](https://github.com/DF-wu/lilac-mono/pull/56) | Prompt guidance only; a model that ignores it can still post a duplicate. |
| Custom media plugin example | Provides an external Level 2 image/video plugin using an OpenAI-compatible image API and a QuantumNous/new-api-compatible video flow | [`custom-media/README.md`](../examples/plugins/custom-media/README.md), fork PR [#30](https://github.com/DF-wu/lilac-mono/pull/30) | Plugins are trusted in-process code; restricted callers currently cannot use external callables directly |
| Protected current-input compaction | Core validates the active input boundary before threshold checks, skips soft compaction without older history, and preserves current input verbatim when summarizing older history. Callers without a protected boundary retain upstream active-request compaction | `packages/agent/auto-compaction.ts`, `apps/core/src/surface/bridge/bus-agent-runner.ts`, fork PR [#82](https://github.com/DF-wu/lilac-mono/pull/82) | Real overflow still follows the existing recovery/failure path; skipping the soft trigger does not guarantee the next request fits |
| Compatible-provider tool calls | When a compatible provider returns a nonstandard finish reason such as `other`, parsed local tool calls are still executed and their results preserved | Commit [`1c58e532`](https://github.com/DF-wu/lilac-mono/commit/1c58e532201ee51782c98c1d8b16086f6bf45c34) | Trusts only local tool calls that passed the parser; arbitrary provider text is not treated as a tool invocation |
| Compatible-provider tool images | For legacy and named compatible chat endpoints, moves image parts from tool results into a labeled user image message after the complete parallel tool-result group, so generic Chat Completions receives vision input instead of serialized image data | `packages/utils/openai-compatible-tool-images.ts`, `packages/utils/tests/openai-compatible-tool-images.test.ts` | Provider-view transformation only; canonical history stays intact. Requires an endpoint and model that accept user image inputs; official OpenAI Responses paths do not use this shim |
| Catalina identity | The web wordmark and PWA assets use Catalina Mono branding, and repository links point to `DF-wu/catalina-mono` | [Rename and compatibility guide](./catalina-mono.md) | Deployment retains the existing GHCR package, Core configuration names, and runtime identifiers |
| Container delivery | The build workflow publishes verified `catalina`, `claudia`, and SHA tags, with `latest` pointing to `catalina`; each variant has its own account and home directory, and the image also includes `rsync` | [`build-image.yml`](../.github/workflows/build-image.yml), [`Dockerfile`](../Dockerfile) | Both published variants use UID/GID 3000; host bind mounts must grant that numeric identity access |
| Upstream maintenance | Every 6 hours, verify clean candidate merges with full CI before updating `main` and publishing images; Git conflicts open a PR with read-only Claude analysis and request `Catalina-df` review | [`sync-upstream.yml`](../.github/workflows/sync-upstream.yml), [configuration](./upstream-sync.md) | CI failures stop the update; humans resolve conflicts and validate integration |
| Worker isolate memory telemetry | Thread search, materializer, and summarization workers answer a `BroadcastChannel` probe with their own heap counters. Memory incidents include them under `isolates`. Core logs `runtime.memory.sample` every 10 minutes with RSS, isolate counters, and RSS and main-isolate `heapTotal` peaks sampled every 30 seconds | [Container diagnostics](./docker-deployment.md#core-memory-diagnostics), fork PR [#131](https://github.com/DF-wu/lilac-mono/pull/131) | Each isolate's `heapUsed` reflects its last GC and RSS covers the process. Previously observed workers can be reported as unresponsive after one second |

## Retained fixes and integration behavior

| Area | Behavior retained by the fork | Owner or verification |
| --- | --- | --- |
| Ambiguous attachment rejection | Generic HTTP 400/413/415/422 failures do not trigger an automatic media-stripping retry. Canonical images/files stay intact; proactive Codex PDF compatibility handling remains independent | `apps/core/src/surface/bridge/bus-agent-runner.ts`, normal-runner media preservation regressions |
| HEIF model input | Converts verified HEIC/HEIF attachments to bounded JPEGs for model input and conversation summaries. Originals stored as resources remain available through the resource tools | [Attachment handling](./native-surface.md#heif-attachments), fork [#126](https://github.com/DF-wu/lilac-mono/pull/126), `apps/core/src/resource/heif-model-image.ts` |
| Native browser cache | Uses transaction-derived IndexedDB recency for thread eviction across tabs and clock ties | `apps/web/src/cache.ts` and `apps/web/tests/cache.test.ts`, fork [#114](https://github.com/DF-wu/lilac-mono/pull/114) |
| Origin-session authority | Preserves the request initiator's session for scoped surface actions and restricted tool calls | `request-control-authority.ts`, [PR #101 runtime inventory](./fork-integration-20261111/runtime.md) |
| Subagent retry and late controls | Retries recover the same durably accepted child run identity. Keyed follow-ups deduplicate retries, and eligible missed automatic steers can be delivered as follow-ups | `workflow-subagent-dispatcher.ts`, `subagent-follow-up.ts`, `orchestrate.ts`, `workflow-subagent-convergence.test.ts` |
| Redis subscription cleanup | Concurrent cleanup shares the same operation, with retry after a failed cleanup | `packages/event-bus/redis-streams-bus.ts` and `packages/event-bus/tests/redis-streams-bus.test.ts` |
| GitHub review replacement | Retains unfinished interrupts after durable replacement-prompt publication so redelivery can retry them | `apps/core/src/github/github-state.ts` and `apps/core/tests/github/github-webhook-durable-delivery.test.ts` |
| SSH output drain and filesystem parity | Bounds output drain when an SSH ControlMaster holds streams open after termination. Keeps remote working-directory and glob handling aligned with local operations | [Remote runner](../DEVELOPMENT.md#remote-runner), fork [#118](https://github.com/DF-wu/lilac-mono/pull/118) and [#119](https://github.com/DF-wu/lilac-mono/pull/119) |
| Installer image identity | Prepares private bind-mounted data for the selected image account. CI checks the default, Catalina, and Claudia images | [Installer data and image selection](./installation.md), `apps/installer/src/data-files.ts` |

## Current Telegram Status

Telegram is currently the largest fork-only product delta. The main implemented paths include:

- DMs, groups, supergroups, and forum topics.
- Mention/active routing through a router that mirrors the upstream Discord router (debounce batching, the shared LLM gate, steer/interrupt/follow-up, `!model:`/`!continue`/`!interrupt` directives), streamed edits, HTML rendering, and 4096-character chunking.
- Reply context, cancellation, typing indicators, reactions, custom commands, and menu aliases.
- Inbound photos/documents, outbound attachments, workflow progress/actions, `waitForReply`, and allowlist-bound surface tools.
- Conversation memory: Telegram chats are indexed, summarized, searched, and auto-recalled through the shared cross-surface thread store, gated by `allowedChatIds` (see [`telegram-surface.md`](./telegram-surface.md#conversation-memory)).

Items that remain unimplemented or are constrained by the platform:

- Only long polling is supported; there is no webhook ingress.
- Conversation memory indexes one thread per chat or topic (no segmentation of long chats), has no run-in-progress signal, and projects attachments as metadata only; Lilac `/?ref=telegram:` references are not recognized yet.
- There is no inline query support, business account support, or voice/video transcription.
- Message history includes only content the bot actually observed or sent, not Telegram's complete pre-existing history.
- The ask-user question port, session divider, `/model` and `/context` commands, reasoning text, skipped-output cleanup, and several Level 2 tool operations remain Discord-only.

See [`telegram-surface.md`](./telegram-surface.md#10-what-works-and-what-does-not) for the operator-facing feature matrix, and [`telegram-feature-parity.md`](./telegram-feature-parity.md) for the capability-by-capability comparison with Discord, including why each gap exists and what closing it would take.

## Upstream Contributions

The contribution history below tracks changes submitted upstream. An accepted change can still have fork-specific follow-ups listed above.

### Accepted Upstream Contributions

| Original contribution | Upstream status | Classification |
| --- | --- | --- |
| Configurable Exa web search provider | Upstream PR [#1](https://github.com/stanley2058/lilac-mono/pull/1) merged 2026-02-19 | Treated as an inherited upstream capability |
| `TAVILY_API_BASE_URL` and related normalization/docs | Upstream PRs [#4](https://github.com/stanley2058/lilac-mono/pull/4) and [#5](https://github.com/stanley2058/lilac-mono/pull/5) merged 2026-02-20 and 2026-02-21 | Treated as an inherited upstream capability |
| GitHub agent-comment marker, safe trigger parsing, and self-trigger loop prevention | Upstream PR [#13](https://github.com/stanley2058/lilac-mono/pull/13) merged 2026-06-08 | Not listed as a fork-only GitHub difference |
| GitHub reply permalinks: `In reply to` links to the referenced issue/PR body or comment anchor on the configured GitHub host (GHES aware), in agent replies and workflow progress messages ([`github-reply-permalinks.md`](./github-reply-permalinks.md)) | Upstream PR [#35](https://github.com/stanley2058/lilac-mono/pull/35) merged 2026-10-05, from fork PRs [#49](https://github.com/DF-wu/lilac-mono/pull/49) and [#78](https://github.com/DF-wu/lilac-mono/pull/78); synced in [`ca808ccb`](https://github.com/DF-wu/lilac-mono/commit/ca808ccb) | Inherited upstream capability; the fork's six permalink seams and two tests now match upstream and left the footprint allowlist |
| UUID delivery identities for GitHub webhooks and workflow cancellation | Upstream PR [#36](https://github.com/stanley2058/lilac-mono/pull/36) merged 2026-11-11 | Both repositories derive or normalize UUIDs at publication. See [persisted key compatibility](../MIGRATIONS.md#uuid-request-delivery-identities) |

### Closed Without Merge

| Pull request | Outcome | Fork status |
| --- | --- | --- |
| Upstream PR [#22](https://github.com/stanley2058/lilac-mono/pull/22), GitHub reply comment links | Closed by the author on 2026-07-30 to rework on the fork first (hard-coded `github.com` host) | Superseded by upstream PR [#35](https://github.com/stanley2058/lilac-mono/pull/35) |
| Upstream PR [#15](https://github.com/stanley2058/lilac-mono/pull/15), custom image generation providers for `generate.image` | Closed on 2026-07-12 without merge; upstream later replaced `generate.image` with a script runner (commit [`05115838`](https://github.com/stanley2058/lilac-mono/commit/05115838)) | The fork now uses upstream's script runner and keeps only the OpenAI-compatible script provider above |
| Upstream PR [#14](https://github.com/stanley2058/lilac-mono/pull/14), Discord stats-for-nerds in the plain preview final reply | Draft opened by accident; closed on 2026-06-15 after maintainer design feedback | Not carried by the fork |
| Upstream PR [#6](https://github.com/stanley2058/lilac-mono/pull/6), README refresh | Opened by mistake and closed | Not applicable |

### Not Yet Submitted

- **OpenAI `web.search` provider**: staged for an upstream contribution; its seams are grouped in the footprint allowlist so they can be removed once accepted.
- **Origin-session authority**: the first candidate for an upstream contribution, because it has no fork-owned module and lives entirely in upstream files.

## Items That Should Not Be Listed as Current Differences

- **Core runtime, Discord, GitHub webhook foundation, event bus, workflows, tools, and plugins**: these primarily come from upstream. The README may describe them normally, but they must not be credited to this fork.
- **Architecture Atlas**: the related workspace and functionality have been fully reverted.
- **Fork-specific Discord working-indicator defaults**: these have been restored to the upstream defaults.
- **Old empty-reply feature flag**: this has been reverted or superseded by later upstream behavior.
- **`smart-search` foundational runtime**: the relevant implementation is not currently present in the tree. It is reverted/superseded behavior, not a current container capability.
- **Scoped and indexed Native search** comes from upstream [`5720b6b1`](https://github.com/stanley2058/lilac-mono/commit/5720b6b12bd5c69caea6450c09689c945244ce9e). The fork keeps regression coverage from [#121](https://github.com/DF-wu/lilac-mono/pull/121) and [#122](https://github.com/DF-wu/lilac-mono/pull/122) for thread isolation, message ordinals, and stable pagination.

## Compatibility and Security Boundaries

This fork retains the main upstream architecture and config migration policy, but Telegram and OpenAI search settings support `configVersion: 2` and `3`; v1 remains frozen. Greenfield changes may be breaking changes; read [`../MIGRATIONS.md`](../MIGRATIONS.md) before upgrading.

The following mechanisms are guardrails or trusted execution, not hostile-code sandboxes:

- Core Bash/filesystem checks.
- Programmatic workflow policy.
- External plugins and MCP stdio processes.
- Tool server request capabilities.
- Filesystem access between processes running under the same UID inside Docker.

For deployment, also read [`docker-deployment.md`](./docker-deployment.md) and [`../PROJECT.md`](../PROJECT.md).

## Fork Code Layout

Prefer fork-owned modules and small shared entry points for registration and composition. The footprint also covers shared paths that implement different Catalina behavior or carry its regression tests.

| Feature | Fork-owned modules | Upstream seams |
| --- | --- | --- |
| Native microphone dictation | `apps/web/src/dictation.ts`, `components/DictationButton.tsx`, `components/DictationSettings.tsx`, `tests/dictation.test.ts`, and `tests/dictation-shortcut.browser.cjs` | `keybindings.ts` / `shortcuts.tsx` (customizable held shortcut and compatible v1 preferences), `components/Chat.tsx` (foreground cancellation), `Composer.tsx` (controls and submit cancellation), `Settings.tsx` (settings entry), `composer-editor.tsx` and `composer-tiptap.ts` (literal draft insertion), `preferences.ts` (scoped transcription settings and per-URL API keys), the composer design-system specimen and editor/preferences tests, Native documentation, and the architecture decoder registration |
| Native read aloud | `apps/web/src/speech.ts` owns the speech request and playback. `components/SpeechSettings.tsx` renders account controls | The conversation toolbar exposes the speaker action, Chat owns playback lifetime, and Preferences scopes the URL and options with a tab-only key |
| Core speech tools | `examples/plugins/speech` owns both callables, their provider configuration, and the built bundle | Uses the existing external Level 2 plugin loader, `resource.materialize` for input attachments and `attachment.add_files` for reply delivery |
| Native conversation recording | `apps/core/src/surface/native/discord-mirror*.ts` owns observation, webhook delivery, child-thread routing, and attachment selection | Native runtime installs the recorder. `NativeStore` owns committed display events and durable child reservations |
| HEIF model input | `apps/core/src/resource/heif-model-image.ts` owns bounded conversion | Resource service, stored-message materialization, and conversation-summary hydration keep original bytes available and supply the model view |
| Native browser cache | `apps/web/src/cache.ts` and its tests | The existing IndexedDB write transaction controls recency and eviction |
| Telegram surface | `apps/core/src/surface/telegram/` (adapter, ingress, output, store, protocol, and the router split into `telegram-request-router.ts`, `telegram-request-router-composition.ts`, and `telegram-request-router-publish.ts`; the router uses shared helpers under `surface/discord/discord-request-router/` and the shared `formatSurfaceMetadataLine` serializer, see [`telegram-feature-parity.md`](./telegram-feature-parity.md)). `telegram-surface-runtime.ts` owns startup adapter resolution, descriptor initialization/supervision, config hot-reload, and workflow target authorization; `TelegramAdapter` separates initialization from ingress startup | `runtime/create-core-runtime.ts` (startup adapter resolution, the runtime descriptor input, Telegram initialization/ingress ordering, config hot-reload, and the workflow target authorizer), `runtime/compose-builtin-surface-runtimes.ts` (one descriptor entry), the closed platform unions in `surface/types.ts`, `builtin-surface-protocols.ts`, `bridge/request-ids.ts`, the attachment-resolver capability in `surface/adapter.ts`, platform-aware composition and relay refs under `surface/bridge/`, Telegram platform filters in `transcript/transcript-store.ts` and the legacy snapshot decoders, and, under `workflow/`, the domain types, engine, waits, operation policy, progress projector and view, trigger scheduler, and durable store (Telegram targets, `waitForReply`, progress cards, and target revalidation) |
| Telegram conversation memory | `apps/core/src/surface/telegram/telegram-conversation-source.ts` (SQL views over `telegram-surface.db`, projection decoders, attachment metadata) and the `telegramConversationMemoryInput` / `hydrateTelegramConversationAttachments` helpers in `telegram-surface-runtime.ts` | `conversation/thread-store.ts` (a third source branch, `telegram_thread` kind, allowlist clause), `thread-service.ts` (surface labels and allowlist checks), the summarization worker, its protocol, and `thread-worker.ts`, the search worker and its protocol (Telegram source paths, filters, allowlists, hit kinds, and source revision checks), `runtime/create-core-runtime.ts` (attaches the source, hydrates Telegram refs, passes the worker paths, and adds `surface.telegram.botName` to the thread store's main-agent user names), `bus-agent-runner.ts` (recall surface label), `tool-server/tools/conversation-thread.ts` (enum), `packages/utils/prompt-templates/TOOLS.md` (Telegram `t.me` links) |
| Telegram configuration | `packages/utils/core-config/telegram-surface.ts` (type, defaults, v2 schema) and `telegram-runtime.ts` (token and database-path helpers) | `core-config/types.ts`, `v1.ts`, `v2.ts` (one field each) and `core-config.ts` re-exports |
| OpenAI search configuration | `packages/utils/core-config/openai-web-search.ts` (v2 provider extension, tuning schema, and inferred type) | `core-config/types.ts` and `v2.ts` import the fork definitions; the editor-schema generator derives legacy singular aliases from the same provider items as the selected version |
| OpenAI-compatible image provider | `apps/core/src/tool-server/tools/image-script-openai-compatible.ts`, `packages/utils/builtin-skills/image-generation/references/openai-compatible.md`, and `apps/core/tests/tool-server/image-script-openai-compatible.test.ts` | `tool-server/tools/image-script.ts` (adds the provider in `configuredImageProviders`), the `image-generation` `SKILL.md` catalog row, and `tests/tool-server-image-generation.test.ts` (isolates the provider from the environment) |
| OpenAI `web.search` provider | `apps/core/src/tool-server/tools/web-search/openai-web-search-provider.ts` (Responses request, citation decoding, snippet labeling), `openai-web-search-model.ts` (endpoint resolution for `tools.web.openai.model`), and `apps/core/tests/tools/web-search-openai*.test.ts` | `tools/web-search.ts` (export), `web-search/default-web-search-providers.ts` (registration), `resolve-provider.ts` (missing-key message), `web-search/types.ts` (provider id), `tools/web.ts` and `web/provider-page-extraction.ts` (environment and search-only skip), `core-config/types.ts` and `v2.ts` (`openai` provider id and `tools.web.openai`) |
| Command menu aliases | `packages/utils/custom-commands-menu.ts` (alias grammar, `@target`-aware token parsing) and `apps/core/src/custom-commands/menu-aliases.ts` (deterministic alias assignment) | `custom-commands/manager.ts` (alias index and parse options) and `packages/utils/index.ts` |
| Origin-session authority | None yet; the change lives in upstream files | `tool-server/create-tool-server.ts`, `request-control-authority.ts`, `tools/surface.ts`, `tools/bash-impl.ts`, `apps/tool-bridge/client.ts`, `packages/plugin-runtime/types.ts`. This is the first candidate for an upstream contribution |
| GitHub final-publication policy | None; the change lives in an upstream file | `github/webhook/github-webhook-server.ts` (issue and PR-review prompt publication policy). Reply permalinks now come from upstream PR #35 and no longer touch any seam |
| Agent and event bus fixes | None; the changes live in upstream files | `packages/agent/adapters/ai-sdk/adapter.ts` (tool calls on nonstandard finish reasons), `packages/agent/auto-compaction.ts` (protected current input), `packages/event-bus/redis-streams-bus.ts` (single-flight subscription cleanup). The idle watchdog now matches upstream; its unused timer-injection patch was retired |
| Compatible-provider tool images | `packages/utils/openai-compatible-tool-images.ts` | `packages/utils/model-provider.ts` wraps only the `openai-compatible` chat provider |
| Legacy blob cutover | Historical upstream offline tool at `f2c90667ac5616796c992602ca5fb5be726cf40d` | Runtime hooks and automatic backups are retired. Follow the [offline support, backup and rollback procedure](./fork-integration-20261111/migration.md) before upgrading legacy data. |
| Core startup Result boundary | `apps/core/src/runtime/start-core-runtime.ts` | `runtime/main.ts` delegates Core creation/start settlement to this helper; it is independent of the offline legacy blob cutover |
| Worker isolate memory telemetry | `apps/core/src/shared/isolate-memory.ts` (channel protocol, worker responder, collector) and `apps/core/src/runtime/memory-sampler.ts` | One `installIsolateMemoryResponder` call in each of `conversation/thread-search-worker.ts`, `thread-materializer-worker-isolate.ts`, and `thread-summarization-worker.ts`; `runtime/create-core-runtime.ts` (collector, `isolates` memory diagnostics, sampler start/stop); the decoder registration in `scripts/architecture/manifest.ts` and `core-final-boundary-identities.ts` |
| Architecture gate | None | `scripts/architecture/manifest.ts`, `precise-exception-identities.ts`, and `core-final-boundary-identities.ts` register the fork modules; `architecture.test.ts` expects the Telegram request router event consumer |

`bun run fork:footprint` lists every upstream file that differs from the merge base with `upstream/main` and fails when one is missing from [`scripts/fork/upstream-footprint.txt`](../scripts/fork/upstream-footprint.txt), where each entry records why that seam exists. It also reports entries whose file no longer differs so the list shrinks as upstream accepts changes. CI runs it on every push to `main` and every pull request.

## Branch Policy

The canonical [change lifecycle and closeout rules](../DEVELOPMENT.md#change-lifecycle-and-closeout)
cover changelog updates, durable documentation, tags, and safe branch/worktree cleanup.

`main` is the only long-lived branch: upstream `main` plus the fork's features, always green. Other branches are short-lived and merge through a pull request. Clean automated upstream candidates are the exception: full CI (including the upstream-footprint job) runs before `main` fast-forwards to their existing commit. Only Git conflicts open an upstream synchronization PR.

| Prefix | Use | Lifetime |
| --- | --- | --- |
| `chore/sync-upstream-<run-id>-<attempt>` | Clean upstream merge candidate verified before updating `main` | Deleted after `main` fast-forwards and before image publication. Retained if CI fails or `main` moves |
| `automation/sync-upstream` | Upstream conflict PR for human resolution and review | A later conflict run reclaims the branch when no review PR is open and its tip is already included in the baseline |
| `feat/`, `fix/`, `refactor/`, `docs/`, `test/` | One change each, named after the change (`feat/telegram-forum-topics`) | Deleted after the PR merges |
| `archive/<old-branch>` (tag, not branch) | Retired work whose commits are not in `main` but may be worth reading later | Permanent; never checked out for new work |
| `milestone/YYYY-MM-DD-short-name` (tag, not branch) | Selected, verified milestones on `main`, annotated with their outcome and PR | Permanent; ordinary PRs need no tag |

Rules:

- No `backup/`, `dep/`, `pr/`, or `review-*` branches. A pre-rebase safety point is a tag or a stash. After an upstream PR closes, confirm the fork retains the needed work or archive its committed tip before retiring the branch.
- Delete merged branches after the closeout checks; `git branch --merged origin/main` is an initial check, not proof for squash/rebase merges or branches with later work. See [upstream synchronization](./upstream-sync.md) for the automated branch lifecycle.
- Worktrees follow the same rule: one per active branch; remove only unused, clean worktrees when retiring the branch.
- Cleanup on 2026-09-26 archived 22 branches (one of them an uncommitted worktree) as `archive/*` tags and deleted 79 local and remote branches; only `main` remained.

## Upstream Sync Policy

```mermaid
flowchart TD
    Check[Scheduled or manual sync] --> Fetch[Fetch upstream main]
    Fetch --> Behind{Fork behind upstream?}
    Behind -->|No| Stop[No change]
    Behind -->|Yes| Merge[Merge upstream main]
    Merge --> Clean{Git conflicts?}
    Clean -->|No| CI[Full CI on candidate SHA]
    CI --> Passed{All gates pass?}
    Passed -->|No| Hold[Keep candidate; stop update]
    Passed -->|Yes| Push[Fast-forward unchanged fork main]
    Push --> Build[Trigger image build]
    Clean -->|Yes| PR[Open PR; request Catalina-df review]
    PR --> AI[Read-only Claude conflict analysis]
    AI --> Manual[Human resolution and validation]
```

Sync principles:

1. Preserve upstream commit history by integrating with merges.
2. Fork-only features must have independent tests and documentation so their behavior does not have to be inferred from commit messages during a sync.
3. After upstream accepts equivalent functionality, compare the contracts before removing the duplicate patch and its fork-only claim from this document.
4. When conflicts occur, do not obtain a green sync by ignoring tests or directly overwriting fork behavior.
5. After every sync and every fork change, run `bun run fork:footprint`. Remove stale entries, and move new leakage into a fork-owned module before adding an entry.

## Updating This Document

Whenever a fork-only feature is added or a major upstream sync is completed, run at least the following checks:

```bash
git fetch origin
git fetch upstream
git log --no-merges upstream/main..origin/main
gh pr list -R stanley2058/lilac-mono --author DF-wu --state all
git diff --stat upstream/main..origin/main
bun run fork:footprint
```

Distinguish among these classifications:

- **Fork-only**: upstream does not currently provide an equivalent contract.
- **Inherited**: comes directly from upstream.
- **Upstream-accepted**: originally contributed by the fork, but now available in both repositories.
- **Reverted/superseded**: no longer exists and should not appear in the README feature list.
