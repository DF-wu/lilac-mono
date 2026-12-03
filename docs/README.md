# Catalina Mono Documentation

This index covers operational and design documentation beyond the root README. [`../README.md`](../README.md) is the repository's primary, canonical entry point. Read it first, then use the sections below to find detailed documentation.

Language: [`English (primary / canonical)`](../README.md) · [`Traditional Chinese (translation)`](../README.zh-TW.md) · [`Traditional Chinese documentation index`](./README.zh-TW.md)

## Fork and Architecture

| Document | Contents |
| --- | --- |
| [`fork-differences.md`](./fork-differences.md) | Current differences from upstream, limitations, sync policy, and upstreamed contributions |
| [`catalina-mono.md`](./catalina-mono.md) | Project identity, rename inventory, compatibility, and GitHub cutover |
| [`upstream-sync.md`](./upstream-sync.md) | Upstream sync workflow, conflict review, and image publication |
| [`fork-review-2026-10-22.md`](./fork-review-2026-10-22.md) | Fork maintenance review against upstream `4f7eedb8`: retained extensions, retired patches, fixes, and verification limits |
| [`../PROJECT.md`](../PROJECT.md) | Durable Core architecture, terminology, workspace ownership, trust boundaries, and persistence guide |
| [`../MIGRATIONS.md`](../MIGRATIONS.md) | Core configuration and storage-format migration contract |
| [`core-config-migrations.md`](./core-config-migrations.md) | Manual `core-config.yaml` upgrades between config versions, including the fork's v2 keys |
| [`architecture-blob-publication-design.md`](./architecture-blob-publication-design.md) | Design record for recoverable workflow artifact publication: ownership and concurrency decisions |

## Deployment and Surfaces

| Document | Contents |
| --- | --- |
| [`docker-deployment.md`](./docker-deployment.md) | Docker/Compose, operator tokens, persistence, UID, security boundaries, and diagnostics |
| [`native-surface.md`](./native-surface.md) | Native Web surface: authentication, configuration, operation, and the temporary operator console |
| [`native-discord-mirror.md`](./native-discord-mirror.md) | Optional Native conversation recording, Discord child routing, and delivery limits |
| [`heartbeat.md`](./heartbeat.md) | Proactive follow-ups: setup, legacy inbox migration, supported destinations, delivery verification, and scheduling limits |
| [`native-surface-verification.md`](./native-surface-verification.md) | Historical verification record for the former standalone native client; current console setup is in `native-surface.md` |
| [`telegram-surface.md`](./telegram-surface.md) | BotFather, allowlists, groups, forum topics, workflows, conversation memory, verification, and limitations |
| [`telegram-feature-parity.md`](./telegram-feature-parity.md) | Telegram versus Discord capability matrix: what the router rewrite aligned, every remaining gap with its reason and the change needed, and Telegram-only strengths |
| [`github-reply-permalinks.md`](./github-reply-permalinks.md) | GitHub issue/PR body and comment reply permalink contract (accepted upstream in PR #35) |

## Generation and Extensions

| Document | Contents |
| --- | --- |
| [`generate-image-openai-compatible.md`](./generate-image-openai-compatible.md) | The `generate.image` script runner, its providers, and the fork's OpenAI-compatible provider and recipe |
| [`web-search-openai.md`](./web-search-openai.md) | `web.search` through the OpenAI Responses `web_search` tool: what the mediator model receives, what the conversation model gets back, configuration, and limitations |
| [`../PLUGIN_AUTHORING.md`](../PLUGIN_AUTHORING.md) | Level 1/Level 2 external plugin contract, lifecycle, and permissions |
| [`../examples/plugins/custom-media/README.md`](../examples/plugins/custom-media/README.md) | Deployable OpenAI-compatible image/video plugin example |
| [Core speech tools](./core-speech.md) · [繁體中文](./core-speech.zh-TW.md) | Ask for a transcript or audio reply in chat, install the plugin, and configure the ASR and TTS services |
| [Speech requirements](./core-speech-requirements.md) · [Architecture](./core-speech-design.md) · [Development](./core-speech-development.md) · [Verification](./core-speech-verification.md) | Scope, technical decisions, build steps and acceptance evidence for the Core plugin |
| [Core speech design research](./research/core-speech-tools.md) | First-party project references and architecture decisions for the Level 2 speech plugin |
| [`skill-authoring.md`](./skill-authoring.md) | Skill format, discovery, and authoring guidance |
| [`claude-code.md`](./claude-code.md) | Claude Code provider: authentication ownership, model selection, executable resolution, native continuation, and storage |

## Applications

| Document | Contents |
| --- | --- |
| [`installation.md`](./installation.md) | Guided installer: system requirements, setup, provider authentication, reconfiguration, and release overrides |
| [`computer-use.md`](./computer-use.md) | Optional computer-use desktop gateway and runner: build, Core configuration, agent use, and verification |

## Contributors

| Document | Contents |
| --- | --- |
| [`../DEVELOPMENT.md`](../DEVELOPMENT.md) | Development commands and required PR, documentation, branch, worktree, and milestone closeout |
| [`../CHANGELOG.md`](../CHANGELOG.md) | Change outcomes, historical feature baseline, PR/commit references, and links to durable guides |
| [`repository-maintenance-2026-12-02.md`](./repository-maintenance-2026-12-02.md) | Complete PR index, consolidated historical-report status, published retention tags, and verified branch cleanup |
| [`../AGENTS.md`](../AGENTS.md) | Repository commands, test rules, and TypeScript conventions |
| [`../DEVELOPMENT.md#remote-runner`](../DEVELOPMENT.md#remote-runner) | Native Rust runner used by Core SSH tools: builds, toolchain, and parity tests |
| [`agents/issue-tracker.md`](./agents/issue-tracker.md) | How open and deferred work is tracked in local Markdown files and when issue documents are removed |

> [!NOTE]
> `plan/` contains design and execution records. `ref/` contains read-only reference repositories. Neither is an entry point for general operational documentation.
