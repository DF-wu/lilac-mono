# Change history

Start here to find what changed and where the result lives. Current behavior belongs in the linked
guides and source; this file preserves outcomes and references. Follow
[the development lifecycle](DEVELOPMENT.md#change-lifecycle-and-closeout) when adding entries.

On `main`, entries describe integrated work, which may not yet be released or deployed. On a feature
branch, new entries remain proposals until merged. Use one short entry per outcome, newest first:
`**Added / Changed / Fixed / Removed / Retired — name**: outcome. Docs: link. Reference: PR or commit.`
When a PR is available, replace the temporary source-commit reference with its PR link before merging.

## Recent changes

- **Changed — Native large pastes.** Adopt upstream's UTF-8 and draft-size attachment rules,
  file numbering, and paste-as-plain-text shortcut. Retire the browser-local threshold setting.
  [Native guide](docs/native-surface.md#large-pastes) ·
  [PR #145](https://github.com/DF-wu/catalina-mono/pull/145)

- **Added — Core speech tools.** Trusted requests can transcribe a local audio file or synthesize
  a reply with independently configured OpenAI-compatible services. The speech CI gate exercises Native
  attachment delivery and checks the examples in both user guides. [User guide](docs/core-speech.md) ·
  [使用指南](docs/core-speech.zh-TW.md) · [Requirements](docs/core-speech-requirements.md) ·
  [Design](docs/core-speech-design.md) · [Build](docs/core-speech-development.md) ·
  [Acceptance tests](docs/core-speech-verification.md) · [Research](docs/research/core-speech-tools.md) ·
  [PR #154](https://github.com/DF-wu/catalina-mono/pull/154)

- **Changed — Native dictation API keys.** Dictation remembers the key for each transcription URL
  on this device. Clear the token field to forget the selected service's key.
  [Dictation setup](docs/native-surface.md#microphone-dictation) ·
  [PR #153](https://github.com/DF-wu/catalina-mono/pull/153)

- **Added — Native dictation options.** Set the input language, transcription prompt and sampling
  temperature in Dictation settings. [Dictation guide](docs/native-surface.md#microphone-dictation) ·
  [PR #152](https://github.com/DF-wu/catalina-mono/pull/152)

- **Fixed — Native microphone dictation.** A WebM recording rejected by New API's duration parser
  can now be transcribed with one automatic WAV retry.
  [Dictation setup](docs/native-surface.md#browser-and-service-setup) · [PR #151](https://github.com/DF-wu/catalina-mono/pull/151)

- **Added — Native read aloud**: play conversation messages with a personal OpenAI-compatible speech
  service. Docs: [read-aloud setup](docs/native-surface.md#read-aloud).
  Reference: [PR #149](https://github.com/DF-wu/catalina-mono/pull/149).

- **Changed — repository normalization (2026-12-02)**: inventoried all 109 PRs, removed 36 remote
  branches and 33 local branches, published five milestone and six archive tags, and preserved active
  worktrees. At that snapshot, the old dirty local main was preserved as `wip/preserved-local-main-20261006`;
  local `main` tracked the pinned remote without switching the WIP checkout. Docs and exact before/after refs:
  [maintenance report](docs/repository-maintenance-2026-12-02.md).
  Reference: published retention tags in the report; documentation recorded in
  [PR #150](https://github.com/DF-wu/catalina-mono/pull/150).
- **Changed — development closeout**: require a change record and durable documentation in each PR,
  then verify the merge, retain selected milestones as tags, and clean up finished branches and clean
  worktrees. Docs: [development lifecycle](DEVELOPMENT.md#change-lifecycle-and-closeout),
  [agent rules](AGENTS.md#work-and-verification), and [PR checklist](.github/pull_request_template.md).
  Reference: [PR #150](https://github.com/DF-wu/catalina-mono/pull/150).

- **Added — Native reply token usage.** View token counts, prompt caching, and timing per assistant
  reply. **Show token usage** controls the display for your account in the current browser.
  [Usage guide](docs/native-surface.md#reply-token-usage) ·
  [Upgrade notes](MIGRATIONS.md#native-deployment-upgrade) ·
  [PR #148](https://github.com/DF-wu/catalina-mono/pull/148)

## Integrated history — through 2026-12-02

This history was assembled against integrated baseline
[`97df54d0`](https://github.com/DF-wu/catalina-mono/commit/97df54d0fe8383c6e96d8501113c87dd7f12ade6).
Guide links below are pinned to verified historical baselines. The preserved root WIP checkout
predated that baseline at the maintenance snapshot. Dates come from the corresponding merge commits in local Git history;
they are not inferred from PR update times. Grouped outcomes use their latest merge date. The [maintenance report](docs/repository-maintenance-2026-12-02.md)
contains every PR, selected milestone tags, retired work, and pending local cleanup.

| Merge date | Outcome | Reference and durable home |
| --- | --- | --- |
| 2026-12-02 | Native composer: opt-in dictation, hold-to-dictate, MP4/base-URL fixes, long-paste attachments, and dictation beside Send | PRs [#124](https://github.com/DF-wu/catalina-mono/pull/124), [#134](https://github.com/DF-wu/catalina-mono/pull/134), [#137](https://github.com/DF-wu/catalina-mono/pull/137), [#144](https://github.com/DF-wu/catalina-mono/pull/144), [#146](https://github.com/DF-wu/catalina-mono/pull/146), [#147](https://github.com/DF-wu/catalina-mono/pull/147); [Native guide](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/native-surface.md) |
| 2026-12-01 | Process RSS is warning-only; per-isolate memory policy remains separate | PR [#143](https://github.com/DF-wu/catalina-mono/pull/143), following [#130](https://github.com/DF-wu/catalina-mono/pull/130) and [#131](https://github.com/DF-wu/catalina-mono/pull/131); [memory diagnostics](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/docker-deployment.md#core-memory-diagnostics) |
| 2026-11-30 | Fork maintenance aligns Telegram attribution and OpenAI search with current upstream owners | PR [#142](https://github.com/DF-wu/catalina-mono/pull/142), following [#133](https://github.com/DF-wu/catalina-mono/pull/133); [current fork differences](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/fork-differences.md) |
| 2026-11-29 | Catalina Mono project name, visual mark, and repository links | PRs [#135](https://github.com/DF-wu/catalina-mono/pull/135), [#138](https://github.com/DF-wu/catalina-mono/pull/138), [#139](https://github.com/DF-wu/catalina-mono/pull/139); [branding guide](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/catalina-mono.md) |
| 2026-11-25 | HEIC/HEIF attachments are converted for model input | PR [#126](https://github.com/DF-wu/catalina-mono/pull/126); [retained fork fixes](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/fork-differences.md) |
| 2026-11-22 | Native conversation search scopes message expansion and reduces SQLite sorting | PRs [#121](https://github.com/DF-wu/catalina-mono/pull/121), [#122](https://github.com/DF-wu/catalina-mono/pull/122); [Native guide](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/native-surface.md) |
| 2026-11-17 | Automatic CodeRabbit review decisions follow the existing OSS review setup | PRs [#104](https://github.com/DF-wu/catalina-mono/pull/104), [#112](https://github.com/DF-wu/catalina-mono/pull/112); [configuration](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/.coderabbit.yaml) |
| 2026-11-16 | SSH termination stops waiting for output held by a ControlMaster | PR [#118](https://github.com/DF-wu/catalina-mono/pull/118); [SSH owner](https://github.com/DF-wu/catalina-mono/tree/13e549640d84578a45e46f346a14fa8000810a52/packages/fs) |
| 2026-11-12 | Persistent Native cache recency remains deterministic across clock ties | PR [#114](https://github.com/DF-wu/catalina-mono/pull/114); [current fork differences](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/fork-differences.md) |
| 2026-11-11 | Native conversations mirror into separate Discord child threads | PRs [#96](https://github.com/DF-wu/catalina-mono/pull/96), [#99](https://github.com/DF-wu/catalina-mono/pull/99), [#103](https://github.com/DF-wu/catalina-mono/pull/103); [recording guide](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/native-discord-mirror.md) |
| 2026-11-11 | GitHub/workflow cancellation delivery uses valid stable UUID identities | Fork [#109](https://github.com/DF-wu/catalina-mono/pull/109) and merged upstream [#36](https://github.com/stanley2058/lilac-mono/pull/36); closed draft [#106](https://github.com/DF-wu/catalina-mono/pull/106) is archived, not merged |
| 2026-11-11 | Reviewed November integration and follow-up completed; legacy blob startup migration retired | PRs [#101](https://github.com/DF-wu/catalina-mono/pull/101), [#102](https://github.com/DF-wu/catalina-mono/pull/102); [domain reports](https://github.com/DF-wu/catalina-mono/tree/13e549640d84578a45e46f346a14fa8000810a52/docs/fork-integration-20261111), whose execution checkpoints are historical |
| 2026-10-23 | Fork integrations follow upstream owners; obsolete watchdog timer injection retired | PR [#93](https://github.com/DF-wu/catalina-mono/pull/93); [integration review](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/fork-review-2026-10-22.md) |
| 2026-10-15 | Image generation adopts upstream's script runner and retains an OpenAI-compatible provider | PR [#91](https://github.com/DF-wu/catalina-mono/pull/91); [current image contract](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/generate-image-openai-compatible.md). The structured tool below is historical and superseded. |
| 2026-10-12 | Verified upstream candidates, conflict analysis, notifications, and workflow-capable review token | PRs [#84](https://github.com/DF-wu/catalina-mono/pull/84), [#86](https://github.com/DF-wu/catalina-mono/pull/86), [#87](https://github.com/DF-wu/catalina-mono/pull/87), [#90](https://github.com/DF-wu/catalina-mono/pull/90); [sync guide](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/upstream-sync.md) |
| 2026-10-06 | Active-input compaction protection and compatible-provider tool-image handling | PRs [#82](https://github.com/DF-wu/catalina-mono/pull/82), [#81](https://github.com/DF-wu/catalina-mono/pull/81), [#83](https://github.com/DF-wu/catalina-mono/pull/83); [retained fork fixes](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/fork-differences.md) |

At the maintenance snapshot, open [#145](https://github.com/DF-wu/catalina-mono/pull/145) (upstream integration) and
[#149](https://github.com/DF-wu/catalina-mono/pull/149) (read aloud) were not included as completed features.

## Historical baseline — 2026-10-06

This is a navigation baseline for capabilities already documented at
[commit 3645dcc5](https://github.com/DF-wu/catalina-mono/commit/3645dcc5), not a reconstruction of every
earlier PR or a claim that these capabilities shipped on this date. Uncommitted work is excluded.
Existing upstream contribution history remains in
[fork differences](docs/fork-differences.md#upstream-contributions).

| Outcome | Durable home | Historical reference |
| --- | --- | --- |
| Telegram surface, router alignment, and conversation memory | [Telegram guide](https://github.com/DF-wu/catalina-mono/blob/3645dcc56e2692b7e700b96faddf78bb13b978b3/docs/telegram-surface.md), [capability comparison](https://github.com/DF-wu/catalina-mono/blob/3645dcc56e2692b7e700b96faddf78bb13b978b3/docs/telegram-feature-parity.md) | PRs [#45](https://github.com/DF-wu/catalina-mono/pull/45), [#75](https://github.com/DF-wu/catalina-mono/pull/75) |
| Structured image generation and compatible-provider routing | [Image generation](https://github.com/DF-wu/catalina-mono/blob/3645dcc56e2692b7e700b96faddf78bb13b978b3/docs/generate-image-openai-compatible.md) | PRs [#47](https://github.com/DF-wu/catalina-mono/pull/47), [#76](https://github.com/DF-wu/catalina-mono/pull/76) |
| OpenAI web search provider | [Web search](https://github.com/DF-wu/catalina-mono/blob/3645dcc56e2692b7e700b96faddf78bb13b978b3/docs/web-search-openai.md) | [Baseline commit](https://github.com/DF-wu/catalina-mono/commit/3645dcc5) |
| External image/video plugin example | [Custom media plugin](https://github.com/DF-wu/catalina-mono/blob/3645dcc56e2692b7e700b96faddf78bb13b978b3/examples/plugins/custom-media/README.md) | PR [#30](https://github.com/DF-wu/catalina-mono/pull/30) |
| GitHub reply permalinks, now accepted upstream | [Reply permalink contract](https://github.com/DF-wu/catalina-mono/blob/3645dcc56e2692b7e700b96faddf78bb13b978b3/docs/github-reply-permalinks.md) | Fork PR [#78](https://github.com/DF-wu/catalina-mono/pull/78), upstream PR [#35](https://github.com/stanley2058/lilac-mono/pull/35) |
| Native Web surface, installer, and optional computer-use desktop | [Native surface](https://github.com/DF-wu/catalina-mono/blob/3645dcc56e2692b7e700b96faddf78bb13b978b3/docs/native-surface.md), [installation](https://github.com/DF-wu/catalina-mono/blob/3645dcc56e2692b7e700b96faddf78bb13b978b3/docs/installation.md), [computer use](https://github.com/DF-wu/catalina-mono/blob/3645dcc56e2692b7e700b96faddf78bb13b978b3/docs/computer-use.md) | [Baseline commit](https://github.com/DF-wu/catalina-mono/commit/3645dcc5); inherited capabilities, not fork-only claims |

The broader current-system map is [PROJECT.md](PROJECT.md). Find all operational guides in
[the documentation index](docs/README.md).
