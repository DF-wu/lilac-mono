# Fork integration and follow-up to PR #101

> Historical status (2026-12-02): the follow-up [PR #102](https://github.com/DF-wu/catalina-mono/pull/102)
> merged at `3201dfc08dcbc3dbeb6b27f4b0bf643dc861193d` on 2026-11-11. Open-work wording below records
> the execution snapshot; it does not describe an active follow-up.

This report accounts for the November upstream integration and the remaining fixes delivered by its follow-up PR. [PR #101](https://github.com/DF-wu/lilac-mono/pull/101) was merged externally by DF-wu at 2026-11-11T06:16:22Z while this work was running. This agent did not merge or deploy it. The follow-up preserves that main and adds the reviewed fixes, regression coverage, delivery verification, and offline migration boundary. Operator model configuration, aliases, presets, and `agentCanSelect` remain unchanged.

The integration retains F01–F23 through current upstream owners and narrow fork adapters. [PATH-INVENTORY.md](PATH-INVENTORY.md) accounts for every path; [UPSTREAM-COMMITS.md](UPSTREAM-COMMITS.md) lists all upstream commits; [REVIEW.md](REVIEW.md) records independent findings and fixes. [VERIFICATION.md](VERIFICATION.md) and the follow-up PR identify verification evidence and the exact final tested commit.

Domain evidence: [Telegram/memory/workflows](telegram.md), [runtime/authority/recording](runtime.md), [providers/config/compaction](providers.md), [delivery](delivery.md), and [offline migration](migration.md).

## Exact source pins

| Source | Commit |
| --- | --- |
| Fork baseline | [`3c01ce2c29a66fa9be573f573c9865b7cb20c030`](https://github.com/DF-wu/lilac-mono/commit/3c01ce2c29a66fa9be573f573c9865b7cb20c030) |
| Refreshed main / follow-up base | [`2e5159be7b23fa34a25a517275d20f327858f9f7`](https://github.com/DF-wu/lilac-mono/commit/2e5159be7b23fa34a25a517275d20f327858f9f7) |
| Externally merged PR #101 head | [`691b9bdaff804485d646e8d69351e0ea73649a3a`](https://github.com/DF-wu/lilac-mono/commit/691b9bdaff804485d646e8d69351e0ea73649a3a) |
| Upstream target | [`3493c0c6c06260e6c472bd230dc02d4b0308db43`](https://github.com/stanley2058/lilac-mono/commit/3493c0c6c06260e6c472bd230dc02d4b0308db43) |
| Previous common ancestor | [`05c41baa7a45b728d1722d69d5e55d5dc9e580b4`](https://github.com/stanley2058/lilac-mono/commit/05c41baa7a45b728d1722d69d5e55d5dc9e580b4) |
| Historical offline migration baseline | [`f2c90667ac5616796c992602ca5fb5be726cf40d`](https://github.com/stanley2058/lilac-mono/commit/f2c90667ac5616796c992602ca5fb5be726cf40d) |

Refs were fetched again on 2026-11-11. Upstream remains at the prior audit pin; the 156 upstream-only commits already landed in #101. Fork main advanced through `1d1b9376`, `691b9bda`, and merge `2e5159be`. The inventory distinguishes all 256 original fork paths, all 466 paths changed between the original and refreshed fork pins, every remaining upstream difference, and the follow-up diff. It does not infer path coverage from commit subjects.

The saved audit was analysis only. Its linked surface and delivery cluster reports were missing on this machine; their conclusions were reconstructed from pinned source. `ref/` was not used as fresh upstream evidence. Existing dirty checkouts and the cancelled handoff's checkout are excluded from this change.

## Already landed and follow-up scope

The original integration candidate was saved in a local merge commit before reconciling the external merge. The follow-up is a normal descendant of refreshed main; the externally merged automation branch is not overwritten. Equivalent source formatting, native context-window documentation, and new Telegram multi-subject/revision regressions from main are preserved.

| Contract | Already landed in #101 | Remaining follow-up |
| --- | --- | --- |
| F01 | Current runtime lifecycle and Telegram composition | Stronger typed-startup regression coverage |
| F02 | Telegram routing on upstream session controls | Fence superseded debounce work; wait for initial publication before controls; failure rerouting regressions |
| F03–F05 | Telegram output, media authority and menu adapters | Retained and verified; no new protocol product |
| F06 | Per-subject memory entries, offsets and source revisions | Additional surface/entry/revocation checks, preserving main's new regressions |
| F07 | Schema28 workflow variants and atomic waits | Reopen/origin/cancellation regression coverage |
| F08 | Committed-display native observer | Resource/exclusion/blocked-sender regression coverage |
| F09–F10 | Hosted search and compatible image-script adapters | Retained and verified |
| F11 | External custom-media source contract | Correct committed bundle Result behavior, source/bundle parity, required check gate |
| F12–F14 | Parsed tool execution, provider-view images and active-input compaction | Nontrivial execution/image/compaction and lineage regressions |
| F15 | Authenticated-origin plumbing and plugin compatibility | Deny explicit cross-client targets at both enforcement sites, including equal/omitted session aliases |
| F16 | Main retained obsolete legacy/startup migration tools | Adopt upstream retirement; exact historical offline support, backup/restore evidence, current errors and docs |
| F17 | Typed startup identity helper | Named continuation for required flat control flow and stronger failure tests |
| F18 | Redis cleanup on current lease lifecycle | Retained and verified with disposable Redis |
| F19 | GitHub final-publication prompt policy | Additional admission/publication regression coverage |
| F20 | Architecture-aware Bun and named identities | Bun/bunx/rsync/cwd/bind-mount verification on all three images |
| F21 | Candidate sync and CI plumbing | Exact-SHA/freshness publication, reusable release CI, one Core convenience-tag owner |
| F22 | Upstream extracted architecture registrations | Retire dead migration registrations; exact strict footprint and full path reconciliation |
| F23 | Version-owned runtime/editor fields | Additional v1 freeze and v2/v3/default/alias parity checks |

The operator integration fixture now uses an ephemeral listener because its inherited fixed port was occupied on this host. Production operator ports are unchanged. No additional product scope is introduced.

## Feature decisions

“Retained” means a distinct fork contract still exists. “Refactored” means the same behavior now uses the current upstream owner. “Replaced” or “retired” requires a demonstrated substitute or an explicit support boundary. The tests below describe acceptance coverage; executed commands and outcomes belong in the verification record.

| ID | Disposition and source owner | Behavior, reason, regression checks, and limits |
| --- | --- | --- |
| F01 | Retained protocol adapter; upstream runtime lifecycle. `apps/core/src/surface/telegram/telegram-surface-runtime.ts`, `runtime/create-core-runtime.ts`. | Initialize bot identity and local history before consumers replay; poll after consumers and paused runner exist. Keep empty-chat deny-all, health supervision, rollback, shutdown and reload. Check lifecycle, outbox, polling supervision, health and composition tests. |
| F02 | Refactored Telegram router over upstream session/admission semantics. `telegram-request-router.ts`, shared runner controls/session queue. | Keep mentions, debounce, directives, steering, reply order and Telegram identity. Claim before asynchronous composition/publication, fence superseded work and settle only owned requests. Check deterministic concurrent mention/publication/failure/control cases. Telegram question and job-wake products remain outside scope. |
| F03 | Retained Telegram protocol rendering. `surface/telegram/output`, adapter and shared relay reducer. | HTML limits/chunking, media, reactions, cancellation, edit/delete, topic reply IDs and local output history remain Telegram-owned. Adopt upstream relay state owner. Check fidelity, shrink/cancel/recording, output and restricted bot-authored mutation tests. No historical Bot API backfill. |
| F04 | Retained Telegram transport over upstream resource authority. `telegram-inbound-media.ts`, request composition and resource service. | Stable `file_id`, bounded downloads and one aggregate request/reply-history budget; canonical content contains managed handles rather than token URLs. Check photo/document/caption, false/unknown size, streamed overflow, unavailable history, replay and materialization. Voice/audio/video remain metadata only. |
| F05 | Retained small menu adapter. `custom-commands/menu-aliases.ts`, command manager and Telegram registration. | Preserve unique stable aliases, Telegram length/grammar and `@bot` targeting without altering ordinary command parsing. Check collisions, invalid/long names, configured/discovered usernames and other-bot exclusion. Telegram caps menus at 100 commands. |
| F06 | Refactored Telegram source on upstream derived memory entries. `conversation/thread-store.ts`, `thread-service.ts`, workers, `telegram-conversation-source.ts`. | Keep authoritative Telegram history and allowlist/revocation. Preserve subject entries, offsets, entry IDs, summary generations, revision checks, per-entry recall and native DM windows. Check multi-subject reads, re-summary, edits/attachments/deletions, asynchronous revocation and derived-index rebuild. One source thread per Telegram chat/topic remains intentional. |
| F07 | Refactored Telegram variants onto upstream workflow schema 28. `workflow` owners and Telegram target authorizer. | Preserve authenticated origin correlation, exact reply waits, atomic operation/wait journaling, replay, cancellation and every send/edit/recreation/fire authorization. Check persisted waits/targets after reopen, cancel outbox, claim-to-fire revocation and recreation races. No parallel workflow engine. |
| F08 | Retained native committed-display observer and Discord webhook adapter. `surface/native/store.ts`, `discord-mirror*.ts`, native runtime. | Observe only committed visible native human/Lilac assistant messages; exclude rollback, history, child/external/internal/question and invisible job wake content. Preserve scoped ready-resource reads, edit/reset/delete and blocked sender isolation. Check committed-change and mirror suites. Delivery is bounded and best effort; mappings are process-local, without backfill or a recovery journal. |
| F09 | Retained hosted Responses search adapter. `tool-server/tools/web-search/openai-web-search-provider.ts`, endpoint resolver and utils config. | Keep configured endpoint/model, required hosted search, citation-first source ordering/deduplication, empty versus failed searches, fallback and extraction skip. Check provider, model, web-chain and editor/runtime tests. Date/topic guidance is model instruction, and deployed gateway compatibility needs operator validation. |
| F10 | Retained image-script endpoint adapter. `image-script-openai-compatible.ts` over upstream `image-script.ts`. | Expose `providers.openaiCompatible` only with a base URL; allow optional key and normalize slashes. Check descriptors, redaction, generation/edit recipes and restricted denial against local fixtures. Failures never silently change provider. The retired structured image subsystem stays removed. |
| F11 | Retained external custom-media example. `examples/plugins/custom-media` and tool-bridge plugin configuration. | Upstream image scripts do not replace the plugin's external contract or video submit/poll/download/cancel behavior. Check source and committed bundle Results, image multipart filenames, video states/errors/cancel/output cleanup. No in-repository installation inventory proves external plugins unused. |
| F12 | Retained minimal AI SDK execution patch. `packages/agent/adapters/ai-sdk/adapter.ts`. | Execute parsed local tool calls once for nonstandard non-length finish reasons through normal validation/persistence. Check `other`, malformed calls, parallel/provider-executed calls, normal stop and length truncation. Native Responses execution remains upstream-owned. |
| F13 | Retained compatible Chat provider-view middleware. `packages/utils/openai-compatible-tool-images.ts`, `model-provider.ts`. | Keep all parallel tool results before labeled user image input, without modifying canonical history; preserve text, replay, compaction and official Responses. Check model factories, stream/generate and canonical immutability. An image-bearing request still requires an endpoint that supports vision; this patch does not add that capability. |
| F14 | Refactored active-input cap on upstream canonical compaction. `packages/agent/auto-compaction.ts`, Core lineage callback. | Validate the boundary before threshold evaluation and protect the active suffix verbatim, including multipart/tool pairing, no eligible older prefix, oversize, overflow and server rejection fallback. Check mapped boundaries/checkpoint replay. Explicit protection depends on available lineage; absent lineage retains upstream behavior. |
| F15 | Retained authenticated initiator policy on upstream tool authority. `tool-server/create-tool-server.ts`, `tools/surface.ts`, Bash/bridge context. | Preserve workflow-child default targets, restricted exact-origin targets, native aliases, forged/cross-session denial and MCP binding. Keep public optional `authenticatedPrincipal`/`originSessionId` compatibility fields; a caller-supplied field creates no authority. Check both enforcement locations and bridge forwarding. |
| F16 | Runtime migration machinery retired with explicit offline support cutover. Upstream transcript/workflow migrations plus historical `f2c90667` offline tool. | Current startup requires the supported blob baselines; historical legacy data must cross them offline before upgrade. Check legacy/current/mixed/corrupt fixtures, dry-run immutability and backup/restore bytes. Follow [migration.md](migration.md); no deployed baseline or live data was inspected or migrated. |
| F17 | Retained minimal typed startup settlement. `runtime/start-core-runtime.ts`, `main.ts`. | Preserve returned failure identity and original create/start throw or Panic cause while using upstream cleanup. Check success, returned domain failures, thrown failures and returned Panics. This helper is independent of retired blob startup migration. |
| F18 | Retained cleanup singleflight/retry on upstream Redis subscription lifecycle. `packages/event-bus/redis-streams-bus.ts`. | Coalesce concurrent stop calls and memoize successful managed cleanup; failed cleanup remains retryable. Preserve upstream owner lease, maintenance timers and failure/Panic precedence. Check actual managed-state scan count, destroy-once, retry and incarnation isolation using disposable Redis. |
| F19 | Retained GitHub publication policy in current webhook prompts. `github/webhook/github-webhook-server.ts`. | Automatic final publication is the default; a completed direct final publication or submitted review returns the existing no-reply sentinel. Keep current collaborator admission, dispatch/delivery identity and failure cleanup. Check generated prompts plus upstream admission/dispatch tests. Prompt guidance does not provide transactional duplicate prevention. |
| F20 | Retained image identity/home adapter on upstream Debian/Bun architecture. `Dockerfile`, direct entrypoint and image verifier. | Preserve Catalina/Claudia UID/GID 3000, home selection, Catalina compatibility link, tags, `/app` cwd and rsync. Use architecture-aware verified Bun and runtime bunx. Check named/default identities, ownership, mounts, cwd and runtime tools. Neither pinned image grants sudo; no new privilege is introduced. |
| F21 | Refactored fork verified sync/publication. `.github/workflows/sync-upstream.yml`, `build-image.yml`, CI/release. | Preserve exact candidate/upstream/baseline gates, current-main freshness, failure/conflict path and human conflict resolution. Publish the exact tested SHA with metadata; keep one owner for fork convenience image tags. Check stale/wrong SHA, failed verification, manual execution and main advancement. No automatic conflict repair or unverified promotion. |
| F22 | Refreshed exact governance. `scripts/architecture`, `scripts/fork`. | Register current adapter/decoder/Result/exception identities precisely, recompute the catalog digest and require zero unlisted and stale footprint paths. Check architecture, lint rules, typechecks and strict footprint. Fork-owned additions remain distinct from modified upstream-owned files. |
| F23 | Retained narrow config/editor composition and isolated defaults. `packages/utils/core-config`, config schema generator. | Freeze v1 input; retain v2/v3 Telegram/OpenAI fields and version-correct provider aliases. Check parse default isolation, generated freshness, v3 parity and rejection of retired structured image settings. No operator model/alias/preset or secret/runtime configuration edits. |

## Ownership and compatibility decisions

Upstream owns execution, durable admission, session controls, resources, generic filesystem/Bash/MCP, permissions, questions, heartbeat, native/Discord products and workflow persistence. The fork extends those seams; it does not retain copies of their older implementations. Upstream entry generations, native DM windows, atomic waits/cancellation, lease cleanup, GitHub collaborator admission and Buildx/Bun behavior take precedence over old implementation shape.

Telegram owns its protocol, identity, allowlists and authoritative observed history. Conversation summaries and embeddings are derived and may be rebuilt. Native recording uses a post-commit store seam because semantic output does not include every visible committed human/assistant message and can include invisible output. It remains best effort.

Public optional origin/plugin fields remain compatible even where no effective authority consumer was demonstrated. Authorization continues to come from authenticated request/capability correlation. A fabricated header cannot create that correlation.

Accepted GitHub permalinks, Exa/Tavily configuration and self-trigger prevention are inherited, as are the upstream watchdog fix and generic platform products. Old structured image routing was already replaced by scripts. Historical Atlas/empty-reply/indicator experiments are retired and are not resurrected from commit subjects. Developer metadata and historical research/plans remain identified as such in the path inventory.

Global Task View issue #97 remains future scope: a similarly named upstream board does not establish subagent/job parity. Telegram question, heartbeat destination, transcription and reference-link gaps remain existing limitations, rather than new product work.

## Delivery and rollback

Read [migration.md](migration.md) before any operational use. Back up matching databases, blobs and required state before upgrade, drain work and stop producers, cross the historical offline baseline if needed, and validate the candidate in a disposable copy first. Current Core and web contracts must ship together. Rolling back requires the matching pre-upgrade binary and coordinated backup whenever current migrations reject older schemas; downgrading binaries alone does not undo data or derived-format changes.

The PR is an implementation/review artifact, not deployment approval. Operator deployment gates include verifying the actual stored baseline, backup/restore rehearsal, migration dry run where required, current configuration validation, artifact SHA/identity verification, and platform/gateway smoke checks. Tests here use fixtures and do not establish the state of any live installation.
