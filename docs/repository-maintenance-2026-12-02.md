# Repository maintenance — 2026-12-02

This is the consolidated maintenance and historical-report index for Catalina Mono. All branch, checkout, and WIP-state claims below refer to the recorded cleanup snapshots,
not the state of the reader’s machine or the later documentation-integration checkout. It records
the cleanup actually performed on 2026-12-02; it does not approve deployment or mark open PRs complete.

## Initial cleanup snapshot

- Canonical repository: [DF-wu/catalina-mono](https://github.com/DF-wu/catalina-mono).
- Initial integrated source baseline: [`13e549640d84578a45e46f346a14fa8000810a52`](https://github.com/DF-wu/catalina-mono/commit/13e549640d84578a45e46f346a14fa8000810a52), the merge of PR #147.
- GitHub PR inventory: **109 PRs — 101 merged, 5 closed without merge, 3 open**. Both API pages were read.
- Remote branches: 41 before cleanup, 5 after; 36 removed. Local branches: 33 removed.
- Published 5 annotated milestone tags and 6 annotated archive tags; existing published tags were not moved or deleted.
- Removed 2 explicitly prunable registrations for missing temporary worktrees; all 27 then-existing worktrees were preserved by this cleanup (see the concurrent update below).

Feature outcomes and their durable documentation are indexed in [CHANGELOG.md](../CHANGELOG.md).
The complete PR index below preserves the path back to every reviewed change, including closed and
superseded proposals. Merge status is not a claim that every old PR has passing checks or is deployed.

## Subsequent concurrent update — 2026-12-02 01:57 Asia/Taipei

After this cleanup, another session merged [PR #148](https://github.com/DF-wu/catalina-mono/pull/148)
at `97df54d0fe8383c6e96d8501113c87dd7f12ade6` and removed its token-usage branch and worktree.
Fresh GitHub and remote-ref checks confirmed **102 merged, 5 closed, 2 open PRs**, **4 remote
branches**, and **26 remaining worktrees**. The 36 remote / 33 local removals above describe this
cleanup only; the other session's cleanup is not included in those counts. The PR index below uses
this later status. Local `main` was safely fast-forwarded to `97df54d0` using the expected previous
SHA, without changing the current WIP checkout. The milestone tags retain their original historical
commits and annotations, including any reference to #148 being open when the tags were created.

## Source checkout and main at the snapshot

The root checkout was on local `main` at `3645dcc56e2692b7e700b96faddf78bb13b978b3`
(2026-10-06), 654 commits behind the pinned remote, with 56 modified/untracked files.
Its branch was renamed to `wip/preserved-local-main-20261006`; `main` was recreated at the pinned
`origin/main` without checking it out. At this snapshot the source directory intentionally remained on the
old WIP checkout; it was not a current-source checkout.

Before any report edits, SHA-256 verification confirmed all 56 existing changed/untracked files
remained byte-for-byte intact after ref cleanup and branch renaming. No stash, reset, checkout,
automatic commit, feature integration, PR merge, or service restart was performed. At this snapshot the maintenance documentation was
uncommitted in the WIP checkout. Its separate tasks required explicit reconciliation before porting
this documentation onto current `main`.

## Remaining remote branches at the snapshot

| Branch | Reason to retain |
| --- | --- |
| `main` | Integrated development baseline |
| `automation/sync-upstream` | Open [PR #145](https://github.com/DF-wu/catalina-mono/pull/145); workflow-owned integration |
| `feat/native-tts` | Open [PR #149](https://github.com/DF-wu/catalina-mono/pull/149); not shipped |
| `perf/pr-docker-smoke-cache` | Unique unpublished change with an existing worktree; no closed/merged PR establishes retirement |

The two remaining open PRs were preserved, not taken over or merged. The cache experiment is unresolved
work, not an obsolete branch merely because no PR is open.

## Published retention points

Milestones point to commits already integrated in the pinned main history. Archive tags preserve
the exact retired commits and do not claim those commits shipped. Annotations record the purpose
and relevant PRs. Existing `build-*`, `DEP/*`, `deprecated/*`, and older `archive/*` tags remain
immutable historical names; use this index instead of renaming published references.

| Tag | Commit | Meaning |
| --- | --- |
| [`milestone/2026-10-15-image-script-provider`](https://github.com/DF-wu/catalina-mono/tree/milestone/2026-10-15-image-script-provider) | [`f16fe4c17746`](https://github.com/DF-wu/catalina-mono/commit/f16fe4c17746ac9d3ce3f24352b3a60febba53ae) | Image generation adopts the upstream script runner with an OpenAI-compatible provider. Merged PR #91; replaces the old structured image contract. |
| [`milestone/2026-11-11-fork-integration`](https://github.com/DF-wu/catalina-mono/tree/milestone/2026-11-11-fork-integration) | [`3201dfc08dcb`](https://github.com/DF-wu/catalina-mono/commit/3201dfc08dcbc3dbeb6b27f4b0bf643dc861193d) | Reviewed November fork integration and follow-up are merged in PR #102 after #101. Historical verification is retained in docs/fork-integration-20261111/. |
| [`milestone/2026-11-11-native-discord-threads`](https://github.com/DF-wu/catalina-mono/tree/milestone/2026-11-11-native-discord-threads) | [`dcaec187166e`](https://github.com/DF-wu/catalina-mono/commit/dcaec187166e22fe51af8da72c88e5cda3bbce68) | Native conversations use separate Discord child threads. Merged PR #103 builds on #96 and #99. |
| [`milestone/2026-11-29-catalina-mono`](https://github.com/DF-wu/catalina-mono/tree/milestone/2026-11-29-catalina-mono) | [`fdca2214c97a`](https://github.com/DF-wu/catalina-mono/commit/fdca2214c97acf5002b94644613cb78a48a02fc5) | Catalina Mono name, mark, and canonical repository links are integrated through PRs #135, #138 and #139. |
| [`milestone/2026-12-02-native-composer`](https://github.com/DF-wu/catalina-mono/tree/milestone/2026-12-02-native-composer) | [`13e549640d84`](https://github.com/DF-wu/catalina-mono/commit/13e549640d84578a45e46f346a14fa8000810a52) | Native composer milestone: microphone dictation, hold-to-dictate, long-paste attachments, and dictation position fixes through merged PR #147. At tag creation, token usage #148 and read-aloud #149 were open and excluded. |
| [`archive/fix/github-reply-permalinks`](https://github.com/DF-wu/catalina-mono/tree/archive/fix/github-reply-permalinks) | [`65a328da2aec`](https://github.com/DF-wu/catalina-mono/commit/65a328da2aecec8fdd4d73b36db11227b2bc10a6) | Retired original GitHub permalink implementation; superseded by merged fork PR #78 and upstream PR #35. Canonical archive alias; existing deprecated tag remains immutable. |
| [`archive/fix/workflow-cancellation-uuid`](https://github.com/DF-wu/catalina-mono/tree/archive/fix/workflow-cancellation-uuid) | [`da655a0fc710`](https://github.com/DF-wu/catalina-mono/commit/da655a0fc710c7c79914105712f2951a557470f7) | Closed draft PR #106. Original review head retained; the replacement was delivered in merged fork PR #109 and upstream PR #36. This exact head was not merged into fork main. |
| [`archive/upstream/fix-request-delivery-uuids`](https://github.com/DF-wu/catalina-mono/tree/archive/upstream/fix-request-delivery-uuids) | [`b1b4b8c08d6a`](https://github.com/DF-wu/catalina-mono/commit/b1b4b8c08d6a6d4625a4795ece83e96a8e245829) | Historical contribution head for merged upstream PR https://github.com/stanley2058/lilac-mono/pull/36, related to fork PR #109. Preserve exact review commits although this head is not an ancestor of fork main. |
| [`archive/chore/sync-upstream-40810555176-1`](https://github.com/DF-wu/catalina-mono/tree/archive/chore/sync-upstream-40810555176-1) | [`9f0b38d176db`](https://github.com/DF-wu/catalina-mono/commit/9f0b38d176dbb239d4961ebbe4797fa6e1242475) | Retired orphan upstream synchronization candidate. Both parents are included in the pinned main baseline, but this merge commit and its tree are not claimed as shipped. Exact candidate preserved before branch cleanup on 2026-12-02. |
| [`archive/chore/sync-upstream-40868716139-1`](https://github.com/DF-wu/catalina-mono/tree/archive/chore/sync-upstream-40868716139-1) | [`6d391b5f0b9c`](https://github.com/DF-wu/catalina-mono/commit/6d391b5f0b9c82ce171a88dbf914d6f8e5d21519) | Retired orphan upstream synchronization candidate. Both parents are included in the pinned main baseline, but this merge commit and its tree are not claimed as shipped. Exact candidate preserved before branch cleanup on 2026-12-02. |
| [`archive/chore/sync-upstream-40923694397-1`](https://github.com/DF-wu/catalina-mono/tree/archive/chore/sync-upstream-40923694397-1) | [`d5a73141e4d6`](https://github.com/DF-wu/catalina-mono/commit/d5a73141e4d6a88b31a1db4ae4f056ad63cf47d6) | Retired orphan upstream synchronization candidate. Both parents are included in the pinned main baseline, but this merge commit and its tree are not claimed as shipped. Exact candidate preserved before branch cleanup on 2026-12-02. |

The three archived synchronization candidates each added a merge commit whose two parents are
already in main. Their merge trees did not exactly match a main commit, so they were archived as
retired candidates rather than classified as merged work. The closed draft #106 was superseded by
fork #109; upstream contribution [#36](https://github.com/stanley2058/lilac-mono/pull/36) is merged,
while its exact review head is retained independently of fork ancestry.

## Historical reports and retired features

Historical report titles describe their execution date, not an outstanding implementation task.
Use the final status below when an old checkpoint still describes an open follow-up.

| Historical artifact | Final disposition and durable home |
| --- | --- |
| [November integration report](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/fork-integration-20261111/README.md) and its CHECKPOINT | PR #101 merged, then [follow-up #102](https://github.com/DF-wu/catalina-mono/pull/102) merged at `3201dfc08dcbc3dbeb6b27f4b0bf643dc861193d` on 2026-11-11. The checkpoint’s open-PR wording/completion plan is an execution snapshot, not active work. Domain reports and verification remain useful historical evidence. |
| Structured image tool and alias-routing catalog | Historical PRs #47/#62/#76. Replaced by [#91](https://github.com/DF-wu/catalina-mono/pull/91) on 2026-10-15; current behavior is the upstream script runner plus the compatible-provider adapter. |
| Automatic legacy-blob startup migration/backups | Retired during November integration. The [migration report](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/docs/fork-integration-20261111/migration.md) retains the historical offline pin `f2c90667ac5616796c992602ca5fb5be726cf40d`; this is not a current startup feature. |
| Fork watchdog timer-injection patch | Retired by [#93](https://github.com/DF-wu/catalina-mono/pull/93); upstream owns the equivalent lifecycle. Later isolate telemetry and warning-only RSS changes are separate current behavior. |
| Atlas, empty-final and working-indicator experiments | Retired/superseded history, retained in existing archive tags. They are not current product features. |
| Active implementation plans | The [current plan index](https://github.com/DF-wu/catalina-mono/blob/13e549640d84578a45e46f346a14fa8000810a52/plan/README.md) lists the November audit and Native remote runner. The old WIP checkout’s “None” does not supersede that index. |

Do not delete historical domain reports merely to remove stale execution wording. New work must
start from the current owning guide/source and an explicitly approved task.

## Removed remote branches

Every merged branch below passed an exact ancestry check against the pinned main. Retirement
branches required a remotely verified archive tag first. Remote deletion was atomic and guarded
by the expected original SHA for each branch; concurrent updates would reject the batch.

| Branch | Original commit | Preservation |
| --- | --- |
| `catalina/pr101-integration-20261111` | `58f2eefa9fc32a845b76d3a1cff69d284478ae21` | Integrated in pinned main |
| `chore/coderabbit-oss-review` | `1fea251b950273e6d401c1326b458a235b57435d` | Integrated in pinned main |
| `chore/coderabbit-review-decisions` | `5c658138d4d343272fb490e477be5c7fc2e8c2c0` | Integrated in pinned main |
| `chore/sync-upstream-40810555176-1` | `9f0b38d176dbb239d4961ebbe4797fa6e1242475` | `archive/chore/sync-upstream-40810555176-1` |
| `chore/sync-upstream-40868716139-1` | `6d391b5f0b9c82ce171a88dbf914d6f8e5d21519` | `archive/chore/sync-upstream-40868716139-1` |
| `chore/sync-upstream-40923694397-1` | `d5a73141e4d6a88b31a1db4ae4f056ad63cf47d6` | `archive/chore/sync-upstream-40923694397-1` |
| `docs/catalina-mono-rebrand` | `20233daed604f04e174a73491ca27fb4b0940259` | Integrated in pinned main |
| `docs/catalina-mono-repository-url` | `10502f44ee26496122879dd8aa84a12cfc1ef7b0` | Integrated in pinned main |
| `docs/individual-star-history-20261111` | `3585acec0156008af93f2342c026fd5902cad154` | Integrated in pinned main |
| `feat/catalina-mono-branding` | `aaf9627c4efc0d0a94f3dc82cdf5d3923be92f71` | Integrated in pinned main |
| `feat/image-script-runner` | `35c9ed0a77bd2b7cf61a17b593dcd15baeff5c9b` | Integrated in pinned main |
| `feat/native-asr` | `aa3fb030e0ed7dc153ae6bb2b632b8a8078cabd4` | Integrated in pinned main |
| `feat/native-asr-push-to-talk` | `5fa0b0fd7682083ef2b64afcb32fea108f0489fa` | Integrated in pinned main |
| `feat/native-discord-conversation-threads-20261111` | `a4ecc2244c1ff08287018cc151ed20363f0632b6` | Integrated in pinned main |
| `feat/native-discord-mirror` | `96f493c824c48d96dc3576222cd8144f6a659a74` | Integrated in pinned main |
| `feat/native-paste-attachment-threshold` | `3611d82023d02828f9d1e750563c46baf21dcb4f` | Integrated in pinned main |
| `fix/111-persistent-cache-recency` | `e9040d22a14a5827c85d4e455297eb11dcc3e573` | Integrated in pinned main |
| `fix/core-config-docs-20261008` | `6ddaba7b26cd6ce7b86822f0e9b8e91095c55367` | Integrated in pinned main |
| `fix/github-delivery-uuid-contract` | `3a5a2d1cd518282f10343412392876fee9adfd6d` | Integrated in pinned main |
| `fix/heic-model-attachments` | `dcc7dc8d2b5838ee1e0cab8a788f9cd111009bd8` | Integrated in pinned main |
| `fix/native-asr-mp4` | `68a1223043befc1078b4e205574be7f324360af4` | Integrated in pinned main |
| `fix/native-dictation-base-url` | `c9a58713c78c10d6f5a44f0b0dc87c3ae3c97e0e` | Integrated in pinned main |
| `fix/native-discord-mirror-container-env` | `4b54270555ee227df95b006b0072ebd8e333ab0c` | Integrated in pinned main |
| `fix/native-global-search-projection` | `e67743b1504bc7515f37724b336c3e4bc4ddb71e` | Integrated in pinned main |
| `fix/native-search-thread-scope` | `99e1042892412130bcb475702d7f667c92a23513` | Integrated in pinned main |
| `fix/ssh-stream-drain-after-termination` | `a934a89b8a6504347f98309c2e1c0610e8fa0a9f` | Integrated in pinned main |
| `fix/sync-upstream-review-token` | `89e0e7a207e81eca19a2a7a2508cc7483cfd825f` | Integrated in pinned main |
| `fix/upstream-rss-watchdog-20261130` | `93f28ca9ff86c1ce5af914ab7d1dfea7ee31a54a` | Integrated in pinned main |
| `fix/upstream-sync-20261029` | `4a9a16df8cf77696511a0b93d6e8b083a109f41f` | Integrated in pinned main |
| `fix/web-dictation-position` | `1980c1a5aafebfb58aa09a393da336d0d6c6caf4` | Integrated in pinned main |
| `fix/workflow-cancellation-uuid` | `da655a0fc710c7c79914105712f2951a557470f7` | `archive/fix/workflow-cancellation-uuid` |
| `refactor/fork-features` | `53bc0ed75f39e22fbe78e2855aabb5395db247fd` | Integrated in pinned main |
| `refactor/fork-maintenance-20261130` | `dae628579e03415680dc2c112d69560a3239da8e` | Integrated in pinned main |
| `refactor/fork-upstream-review-20261022` | `3d061a3173e759f56c64671539f52f760375d3c6` | Integrated in pinned main |
| `sync/upstream-2026-11-22` | `bffbff1704b28326a061d2528b2447e1844ac02d` | Integrated in pinned main |
| `upstream/fix-request-delivery-uuids` | `b1b4b8c08d6a6d4625a4795ece83e96a8e245829` | `archive/upstream/fix-request-delivery-uuids` |

## Removed local branches

Branches attached to existing worktrees were retained. Ordinary deletion used Git’s merged-branch
check against `origin/main`, not the old WIP HEAD. Only the two explicitly retired unique heads
below required archived-branch deletion; their exact tips were first verified in remote tags.

| Branch | Original commit | Preservation |
| --- | --- |
| `cata/pr132-compatible-alignment-20261128` | `faeffd8a0484863a37b706d95e2b968668e524fa` | ancestor of pinned main; no worktree |
| `catalina/pr113-integration-20261113` | `f492e823c4f15f25a3a1acde405174a33a9d7515` | ancestor of pinned main; no worktree |
| `catalina/pr120-openai-search-timeout-20261121` | `4d8c0a8d799fcacd8aa51ca7613f48d7bb3f2327` | ancestor of pinned main; no worktree |
| `catalina/pr127-upstream-conflicts` | `63f28b31ced0fbdada1c1c5e8b53539be8a65c61` | ancestor of pinned main; no worktree |
| `chore/upstream-sync-claude-action` | `40b615c2772a4fd5fadd13ce1caa411ab8677885` | ancestor of pinned main; no worktree |
| `docs/catalina-mono-rebrand` | `20233daed604f04e174a73491ca27fb4b0940259` | ancestor of pinned main; no worktree |
| `docs/refresh-20261005` | `2e028ac237d247f6a21b018432165d13877bc0c7` | ancestor of pinned main; no worktree |
| `feat/native-asr` | `aa3fb030e0ed7dc153ae6bb2b632b8a8078cabd4` | ancestor of pinned main; no worktree |
| `feat/native-asr-push-to-talk` | `5fa0b0fd7682083ef2b64afcb32fea108f0489fa` | ancestor of pinned main; no worktree |
| `feat/native-discord-conversation-threads-20261111` | `a4ecc2244c1ff08287018cc151ed20363f0632b6` | ancestor of pinned main; no worktree |
| `feat/native-discord-mirror` | `96f493c824c48d96dc3576222cd8144f6a659a74` | ancestor of pinned main; no worktree |
| `feat/native-paste-attachment-threshold` | `3611d82023d02828f9d1e750563c46baf21dcb4f` | ancestor of pinned main; no worktree |
| `fix/current-input-compaction` | `ecc1d764e0e2d137c9bbdba2a80045cdb9df9062` | ancestor of pinned main; no worktree |
| `fix/github-delivery-uuid-contract` | `3a5a2d1cd518282f10343412392876fee9adfd6d` | ancestor of pinned main; no worktree |
| `fix/github-reply-permalinks` | `65a328da2aecec8fdd4d73b36db11227b2bc10a6` | retired exact tip preserved by verified remote archive tag |
| `fix/heartbeat-sync-pr140-20261129` | `35f3a971c1990b31ae2a23769928c8b0949e4cf1` | ancestor of pinned main; no worktree |
| `fix/native-dictation-base-url` | `c9a58713c78c10d6f5a44f0b0dc87c3ae3c97e0e` | ancestor of pinned main; no worktree |
| `fix/native-discord-mirror-container-env` | `4b54270555ee227df95b006b0072ebd8e333ab0c` | ancestor of pinned main; no worktree |
| `fix/native-search-thread-scope` | `99e1042892412130bcb475702d7f667c92a23513` | ancestor of pinned main; no worktree |
| `fix/pr119-upstream-integration` | `e29338fdf0cf5b9a763a3acd41c73a1e98cbe83b` | ancestor of pinned main; no worktree |
| `fix/pr95-upstream-integration` | `5608289fbc919b281cfd0e015ed8ab6f63db7ab8` | ancestor of pinned main; no worktree |
| `fix/upstream-rss-watchdog-20261130` | `93f28ca9ff86c1ce5af914ab7d1dfea7ee31a54a` | ancestor of pinned main; no worktree |
| `fix/upstream-sync-claude-startup` | `b7e49154f86cc363c6dcba7f2af55ea1088747ea` | ancestor of pinned main; no worktree |
| `fix/upstream-sync-notifications` | `a06d4ceba3970a951f4658422b5187e2b60064a8` | ancestor of pinned main; no worktree |
| `pr-77-review` | `8626fce5fee61767f5b404165b2dd46343c370d0` | ancestor of pinned main; no worktree |
| `refactor/fork-features` | `53bc0ed75f39e22fbe78e2855aabb5395db247fd` | ancestor of pinned main; no worktree |
| `refactor/fork-upstream-review-20261022` | `3d061a3173e759f56c64671539f52f760375d3c6` | ancestor of pinned main; no worktree |
| `refactor/generate-image-catalog` | `5fd6f37df464f3dde6ec281aba2be1c80b66aa40` | ancestor of pinned main; no worktree |
| `refactor/telegram-upstream-alignment` | `8bf053dbd25b86d5751dc46bd537f78c668f18e7` | ancestor of pinned main; no worktree |
| `sync/pr120-20261125` | `3c310ec5048763681eaab5b5e2d24fd7e2161a5b` | ancestor of pinned main; no worktree |
| `sync/pr136-config-20261129` | `d73565af7bbc3a303606340ed121e9368aaa59dd` | ancestor of pinned main; no worktree |
| `sync/upstream-2026-11-22` | `bffbff1704b28326a061d2528b2447e1844ac02d` | ancestor of pinned main; no worktree |
| `upstream/fix-request-delivery-uuids` | `b1b4b8c08d6a6d4625a4795ece83e96a8e245829` | retired exact tip preserved by verified remote archive tag |

## Retained worktrees at cleanup and pending local cleanup

Existing worktrees may still belong to another editor or agent session. A clean status alone does
not prove a session is finished. Their checkout/branch owners must confirm they are unused before
removal; the merger/session owner is responsible for the remaining local cleanup. A remote
branch can be safely retired while an existing local checkout remains preserved.

| Branch / checkout | Worktree basename | Modified/untracked paths | Reason to retain |
| --- | --- |
| `wip/preserved-local-main-20261006` | `lilac-mono` | 56 | Current WIP and uncommitted work |
| `diag/native-dictation-404-20261130` | `diag-native-dictation-4-0cb9c46bbbf57d65` | 0 | Existing session-owned checkout; inactivity not established |
| `feat/delegation-model-allowlist-preview-20261129` | `feat-delegation-model-a-0da6f7a911e945da` | 0 | Existing session-owned checkout; inactivity not established |
| `feat/native-long-paste-attachment-20261130` | `feat-native-long-paste--dfd05f9d5a5d30ba` | 6 | Dirty worktree; retain local work |
| `feat/subagent-provider-preview-20261129` | `feat-subagent-provider--02d0f707c9599e07` | 16 | Dirty worktree; retain local work |
| `fix/workflow-cancellation-uuid` | `fix-workflow-cancellation-uuid` | 0 | Existing session-owned checkout; inactivity not established |
| `sync/pr145-20261130` | `sync-pr145-20261130-61a4da91eb3bb25a` | 0 | Existing session-owned checkout; inactivity not established |
| `feat/catalina-mono-branding` | `catalina-mono-branding` | 0 | Existing session-owned checkout; inactivity not established |
| `fix/web-dictation-position` | `catalina-mono-dictation-position` | 0 | Existing session-owned checkout; inactivity not established |
| `feat/native-tts` | `catalina-mono-native-tts` | 0 | Existing session-owned checkout; inactivity not established |
| `docs/catalina-mono-repository-url` | `catalina-mono-repository-url` | 0 | Existing session-owned checkout; inactivity not established |
| `detached` | `catalina-mono-sync-preview` | 2 | Dirty worktree; retain local work |
| `feat/native-token-usage` | `catalina-mono-token-usage` | 0 | Existing session-owned checkout; inactivity not established |
| `feat/native-voice-input` | `catalina-mono-voice-input` | 27 | Dirty worktree; retain local work |
| `docs/compaction-merge-status` | `lilac-mono-compaction-fix` | 0 | Existing session-owned checkout; inactivity not established |
| `refactor/fork-maintenance-20261130` | `lilac-mono-fork-maintenance-20261130` | 0 | Existing session-owned checkout; inactivity not established |
| `feat/gpt-image-2.5` | `lilac-mono-gpt-image-25` | 0 | Existing session-owned checkout; inactivity not established |
| `fix/heic-model-attachments` | `lilac-mono-heic-fix` | 0 | Existing session-owned checkout; inactivity not established |
| `feat/image-script-runner` | `lilac-mono-image-script` | 0 | Existing session-owned checkout; inactivity not established |
| `fix/native-asr-mp4` | `lilac-mono-native-asr-mp4` | 0 | Existing session-owned checkout; inactivity not established |
| `fix/native-global-search-projection` | `lilac-mono-native-search-scope` | 0 | Existing session-owned checkout; inactivity not established |
| `perf/pr-docker-smoke-cache` | `lilac-mono-pr-smoke-cache` | 0 | Existing session-owned checkout; inactivity not established |
| `catalina/pr100-conflict-resolution-20261107` | `lilac-mono-pr100-20261107` | 0 | Existing session-owned checkout; inactivity not established |
| `fix/pr101-conflicts` | `lilac-mono-pr101-conflicts` | 0 | Existing session-owned checkout; inactivity not established |
| `catalina/pr101-integration-20261111` | `lilac-mono-pr101-integration-20261111` | 0 | Existing session-owned checkout; inactivity not established |
| `fix/sync-upstream-review-token` | `lilac-mono-sync-fix` | 0 | Existing session-owned checkout; inactivity not established |
| `fix/openai-compatible-tool-images` | `lilac-mono-tool-image-fix` | 0 | Existing session-owned checkout; inactivity not established |

The stale local `automation/sync-upstream` ref is also retained under workflow ownership. It is
not the PR #145 head at the snapshot; the remote ref and `sync/pr145-20261130` checkout identified that work.
No existing worktree directory was removed by this cleanup. The token-usage checkout in the table
was subsequently removed by its own session after #148 merged; the other 26 remained at the 01:57 snapshot.

## Complete PR index

This is a snapshot, ordered by PR number. Dates are omitted here because API update times are not
merge dates. Open rows remain work in progress; closed rows were not merged. Historical merge
status alone does not establish that a feature is still present.

| PR | State | Outcome / original title |
| --- | --- |
| [#149](https://github.com/DF-wu/catalina-mono/pull/149) | open | feat(web): add OpenAI-compatible conversation read aloud |
| [#148](https://github.com/DF-wu/catalina-mono/pull/148) | merged | feat(native): show per-reply token usage |
| [#147](https://github.com/DF-wu/catalina-mono/pull/147) | merged | fix(web): move native dictation next to the send button |
| [#146](https://github.com/DF-wu/catalina-mono/pull/146) | merged | feat(web): attach long Native composer pastes |
| [#145](https://github.com/DF-wu/catalina-mono/pull/145) | open | chore(sync): review upstream merge conflicts |
| [#144](https://github.com/DF-wu/catalina-mono/pull/144) | merged | fix(web): resolve dictation API base URLs before recording |
| [#143](https://github.com/DF-wu/catalina-mono/pull/143) | merged | fix(core): make process RSS warning-only |
| [#142](https://github.com/DF-wu/catalina-mono/pull/142) | merged | refactor(fork): align Telegram attribution and OpenAI search |
| [#140](https://github.com/DF-wu/catalina-mono/pull/140) | merged | chore(sync): review upstream merge conflicts |
| [#139](https://github.com/DF-wu/catalina-mono/pull/139) | merged | docs(fork): update links to the Catalina Mono repository |
| [#138](https://github.com/DF-wu/catalina-mono/pull/138) | merged | feat(branding): introduce the Catalina Mono mark |
| [#137](https://github.com/DF-wu/catalina-mono/pull/137) | merged | feat(web): add hold-to-dictate keyboard shortcut |
| [#136](https://github.com/DF-wu/catalina-mono/pull/136) | merged | chore(sync): integrate media views while preserving fork authority |
| [#135](https://github.com/DF-wu/catalina-mono/pull/135) | merged | chore(fork): adopt the Catalina Mono project name |
| [#134](https://github.com/DF-wu/catalina-mono/pull/134) | merged | fix(web): prefer MP4 for native dictation |
| [#133](https://github.com/DF-wu/catalina-mono/pull/133) | merged | Consolidate fork integrations and refresh maintenance documentation |
| [#132](https://github.com/DF-wu/catalina-mono/pull/132) | merged | chore(sync): review upstream merge conflicts |
| [#131](https://github.com/DF-wu/catalina-mono/pull/131) | merged | feat(core): report per-worker isolate memory |
| [#130](https://github.com/DF-wu/catalina-mono/pull/130) | merged | fix(core): raise the RSS watchdog ceiling for busy deployments |
| [#127](https://github.com/DF-wu/catalina-mono/pull/127) | merged | chore(sync): review upstream merge conflicts |
| [#126](https://github.com/DF-wu/catalina-mono/pull/126) | merged | fix(core): convert HEIF attachments for model input |
| [#124](https://github.com/DF-wu/catalina-mono/pull/124) | merged | feat(web): add opt-in microphone dictation |
| [#123](https://github.com/DF-wu/catalina-mono/pull/123) | merged | chore(sync): merge upstream main through f5292545 |
| [#122](https://github.com/DF-wu/catalina-mono/pull/122) | merged | perf(core): reduce SQLite sorting work in native search |
| [#121](https://github.com/DF-wu/catalina-mono/pull/121) | merged | fix(core): scope native message queries before expanding turns |
| [#120](https://github.com/DF-wu/catalina-mono/pull/120) | merged | chore(sync): review upstream merge conflicts |
| [#119](https://github.com/DF-wu/catalina-mono/pull/119) | merged | chore(sync): integrate upstream native runner and previews |
| [#118](https://github.com/DF-wu/catalina-mono/pull/118) | merged | fix(ssh): stop waiting for output a ControlMaster holds after termination |
| [#114](https://github.com/DF-wu/catalina-mono/pull/114) | merged | fix(web): preserve persistent cache recency across clock ties |
| [#113](https://github.com/DF-wu/catalina-mono/pull/113) | merged | fix(sync): reconcile pinned upstream integration and durable subagent retries |
| [#112](https://github.com/DF-wu/catalina-mono/pull/112) | merged | chore(coderabbit): enable automatic review decisions |
| [#109](https://github.com/DF-wu/catalina-mono/pull/109) | merged | fix(core): normalize GitHub and workflow cancellation delivery UUIDs |
| [#106](https://github.com/DF-wu/catalina-mono/pull/106) | closed | fix(core): publish workflow cancellations with stable UUIDs |
| [#105](https://github.com/DF-wu/catalina-mono/pull/105) | merged | docs: add repository Star History chart |
| [#104](https://github.com/DF-wu/catalina-mono/pull/104) | merged | chore: configure free OSS CodeRabbit reviews |
| [#103](https://github.com/DF-wu/catalina-mono/pull/103) | merged | feat(native): mirror each conversation into a Discord child thread |
| [#102](https://github.com/DF-wu/catalina-mono/pull/102) | merged | fix(fork): complete audited integration after PR #101 |
| [#101](https://github.com/DF-wu/catalina-mono/pull/101) | merged | chore(sync): review upstream merge conflicts |
| [#100](https://github.com/DF-wu/catalina-mono/pull/100) | merged | test(core): integrate concurrent-save conflict assertions |
| [#99](https://github.com/DF-wu/catalina-mono/pull/99) | merged | fix(docker): expose optional native Discord mirror configuration |
| [#98](https://github.com/DF-wu/catalina-mono/pull/98) | merged | chore(sync): review upstream merge conflicts |
| [#96](https://github.com/DF-wu/catalina-mono/pull/96) | merged | feat(core): record native visible messages to an opt-in Discord webhook |
| [#95](https://github.com/DF-wu/catalina-mono/pull/95) | merged | chore(sync): integrate upstream and preserve fork features |
| [#94](https://github.com/DF-wu/catalina-mono/pull/94) | merged | test(core): fix stdin probe blocking upstream sync |
| [#93](https://github.com/DF-wu/catalina-mono/pull/93) | merged | fix(fork): align extensions with synced upstream |
| [#92](https://github.com/DF-wu/catalina-mono/pull/92) | merged | chore(sync): review upstream merge conflicts |
| [#91](https://github.com/DF-wu/catalina-mono/pull/91) | merged | feat(core): adopt upstream's image script runner with an OpenAI-compatible provider |
| [#90](https://github.com/DF-wu/catalina-mono/pull/90) | merged | fix(sync): write the conflict review branch with a workflow-capable token |
| [#89](https://github.com/DF-wu/catalina-mono/pull/89) | merged | fix(sync): integrate upstream search workers and native display streams |
| [#88](https://github.com/DF-wu/catalina-mono/pull/88) | merged | docs(config): refresh Core configuration examples and reference |
| [#87](https://github.com/DF-wu/catalina-mono/pull/87) | merged | fix(sync): avoid repeated reviewer notifications |
| [#86](https://github.com/DF-wu/catalina-mono/pull/86) | merged | fix(sync): start Claude analysis and disable non-streaming fallback |
| [#85](https://github.com/DF-wu/catalina-mono/pull/85) | merged | chore(sync): integrate upstream and preserve fork behavior |
| [#84](https://github.com/DF-wu/catalina-mono/pull/84) | merged | ci(sync): verify clean merges and analyze conflict PRs |
| [#83](https://github.com/DF-wu/catalina-mono/pull/83) | merged | fix(utils): address tool image review feedback |
| [#82](https://github.com/DF-wu/catalina-mono/pull/82) | merged | fix(agent): skip threshold compaction without older history |
| [#81](https://github.com/DF-wu/catalina-mono/pull/81) | merged | fix(utils): send compatible tool images as vision input |
| [#78](https://github.com/DF-wu/catalina-mono/pull/78) | merged | fix(github): build reply permalinks on the configured host without issue lookups |
| [#77](https://github.com/DF-wu/catalina-mono/pull/77) | merged | docs(fork): refresh documentation against main after PRs #75 and #76 |
| [#76](https://github.com/DF-wu/catalina-mono/pull/76) | merged | refactor(generate): catalog-driven generate.image, provider/model routes, named compatible edit uploads |
| [#75](https://github.com/DF-wu/catalina-mono/pull/75) | merged | refactor(telegram): mirror the upstream Discord request router and document Discord parity |
| [#74](https://github.com/DF-wu/catalina-mono/pull/74) | merged | feat(web): resolve tools.web.openai.model as a provider/model spec |
| [#72](https://github.com/DF-wu/catalina-mono/pull/72) | merged | docs(fork): document the OpenAI web.search provider in the README |
| [#71](https://github.com/DF-wu/catalina-mono/pull/71) | merged | chore: sync upstream main (2026-10-04) |
| [#70](https://github.com/DF-wu/catalina-mono/pull/70) | merged | feat(web): add an OpenAI Responses web_search provider for web.search |
| [#69](https://github.com/DF-wu/catalina-mono/pull/69) | merged | docs(fork): refresh documentation after the 2026-09-26 upstream sync |
| [#68](https://github.com/DF-wu/catalina-mono/pull/68) | merged | Sync upstream (2026-09-26), isolate fork modules, add Telegram conversation memory |
| [#66](https://github.com/DF-wu/catalina-mono/pull/66) | merged | merge: sync upstream main through 1f87864f |
| [#65](https://github.com/DF-wu/catalina-mono/pull/65) | merged | refactor(generate): isolate compatible image routing |
| [#64](https://github.com/DF-wu/catalina-mono/pull/64) | merged | merge: sync upstream main through 30a846b3 |
| [#63](https://github.com/DF-wu/catalina-mono/pull/63) | merged | feat(telegram): deliver inbound photos and documents to the model |
| [#62](https://github.com/DF-wu/catalina-mono/pull/62) | merged | feat(generate): complete OpenAI-compatible image routing (aspect ratios, alias mapping) |
| [#61](https://github.com/DF-wu/catalina-mono/pull/61) | merged | merge: sync upstream main through 25d05438 |
| [#60](https://github.com/DF-wu/catalina-mono/pull/60) | merged | fix: verify normalized release image tag |
| [#59](https://github.com/DF-wu/catalina-mono/pull/59) | merged | fix: restore Catalina and Claudia container identities |
| [#58](https://github.com/DF-wu/catalina-mono/pull/58) | merged | fix: restore fork behavior after upstream sync |
| [#57](https://github.com/DF-wu/catalina-mono/pull/57) | merged | chore: sync upstream main (2026-08-16) |
| [#56](https://github.com/DF-wu/catalina-mono/pull/56) | merged | fix(github): prevent duplicate final publications |
| [#55](https://github.com/DF-wu/catalina-mono/pull/55) | merged | feat(telegram): read bot token from core config |
| [#54](https://github.com/DF-wu/catalina-mono/pull/54) | merged | docs: make English the canonical README |
| [#53](https://github.com/DF-wu/catalina-mono/pull/53) | merged | docs: rewrite maintained-fork project guide |
| [#52](https://github.com/DF-wu/catalina-mono/pull/52) | merged | docs(telegram): clarify workflow authorization |
| [#51](https://github.com/DF-wu/catalina-mono/pull/51) | merged | fix(telegram): apply PR #50 with workflow delivery fixes |
| [#50](https://github.com/DF-wu/catalina-mono/pull/50) | merged | fix(telegram): apply PR #45 review fixes |
| [#49](https://github.com/DF-wu/catalina-mono/pull/49) | merged | feat(github): generate canonical reply permalinks |
| [#47](https://github.com/DF-wu/catalina-mono/pull/47) | merged | feat(generate): route image aliases through an OpenAI-compatible provider |
| [#46](https://github.com/DF-wu/catalina-mono/pull/46) | merged | chore: sync main with upstream (2026-07-29) |
| [#45](https://github.com/DF-wu/catalina-mono/pull/45) | merged | feat(telegram): add Telegram bot surface support |
| [#30](https://github.com/DF-wu/catalina-mono/pull/30) | merged | feat(plugin): add custom media Level 2 tools |
| [#29](https://github.com/DF-wu/catalina-mono/pull/29) | merged | chore: sync main with upstream |
| [#25](https://github.com/DF-wu/catalina-mono/pull/25) | closed | feat: complete third-party image provider support |
| [#24](https://github.com/DF-wu/catalina-mono/pull/24) | merged | docs: add PR 23 subagent failure report |
| [#23](https://github.com/DF-wu/catalina-mono/pull/23) | merged | fix: accept empty deferred subagent blocking reason |
| [#22](https://github.com/DF-wu/catalina-mono/pull/22) | merged | feat: support third-party image generation providers |
| [#21](https://github.com/DF-wu/catalina-mono/pull/21) | merged | chore: sync upstream/main (2026-06-19) |
| [#20](https://github.com/DF-wu/catalina-mono/pull/20) | merged | Add smart-search runtime to container image |
| [#19](https://github.com/DF-wu/catalina-mono/pull/19) | merged | fix(discord): remove preview plain stats flag |
| [#18](https://github.com/DF-wu/catalina-mono/pull/18) | closed | fix(github): strip thinking blocks from outbound comments |
| [#17](https://github.com/DF-wu/catalina-mono/pull/17) | closed | draft: upstream GitHub issue_comment self-trigger fix |
| [#16](https://github.com/DF-wu/catalina-mono/pull/16) | merged | fix(discord): gate preview plain nerd stats |
| [#15](https://github.com/DF-wu/catalina-mono/pull/15) | merged | fix(github): prevent issue_comment self-trigger loops |
| [#14](https://github.com/DF-wu/catalina-mono/pull/14) | merged | Revert "fix: stop GitHub issue_comment self-trigger loops" |
| [#13](https://github.com/DF-wu/catalina-mono/pull/13) | merged | fix: stop GitHub issue_comment self-trigger loops |
| [#12](https://github.com/DF-wu/catalina-mono/pull/12) | closed | ci: make upstream sync use PR-based GitHub flow |
| [#11](https://github.com/DF-wu/catalina-mono/pull/11) | merged | chore: sync upstream/main (2026-03-20) |
| [#9](https://github.com/DF-wu/catalina-mono/pull/9) | merged | chore: sync upstream/main (2026-03-17) |
| [#8](https://github.com/DF-wu/catalina-mono/pull/8) | merged | chore(utils): revert default Discord workingIndicators to upstream |
| [#7](https://github.com/DF-wu/catalina-mono/pull/7) | merged | docs: refresh fork README after upstream sync |
| [#4](https://github.com/DF-wu/catalina-mono/pull/4) | merged | chore: sync upstream/main (2026-03-16) |

## Verification

- Verified all 36 remote and 33 local removal-ledger refs are absent, with original SHAs retained in
  this report. Removed heads outside main have exact remotely verified archive tags.
- Verified all 11 new tags are annotated and match their remote object IDs and target commits;
  all five milestones belong to the integrated main history. All 47 pre-existing local tag object
  IDs are unchanged. This cleanup did not move or delete existing published tags.
- Verified at the snapshot that the root remained at `3645dcc56e2692b7e700b96faddf78bb13b978b3` on its WIP branch;
  local `main` then pointed to the separately verified #148 merge `97df54d0`. All 26 then-remaining
  worktree paths and HEADs match the post-cleanup inventory, excluding the token-usage worktree
  removed by its own session. The 51 original files outside the five scoped documentation edits
  retain their original SHA-256 hashes.
- Checked local Markdown links/anchors and pinned Git source targets; checked `git diff --check`.
- Ran `bun run check` to completion in the preserved old WIP checkout. Static/typecheck/architecture
  gates passed, but Core reported **5 failures**, matching the failure names observed before this
  normalization: two transcript-publication rollback tests, caller-CWD skill discovery, operator
  console execution, and prefix-lineage tool authority. The complete repository gate therefore
  **did not pass**. This run does not test the newer main or establish that the failing code is fixed.

At the snapshot, documentation remained uncommitted; no feature code was changed by this normalization.
This maintenance does not establish production deployment state.

## Documentation integration

This report and the lifecycle documentation are recorded in the docs-only
[PR #150](https://github.com/DF-wu/catalina-mono/pull/150), based on
[source `97df54d0`](https://github.com/DF-wu/catalina-mono/commit/97df54d0fe8383c6e96d8501113c87dd7f12ade6).
The inventories and local-machine state above remain dated snapshots; this integration does not
repeat the cleanup or incorporate unrelated source-checkout work.

Fresh integration checks ran in the isolated checkout on the newer baseline, separately from the
old WIP run above. `bun run check` completed with 57 of 58 gates passing. The Core test gate stopped
during its prerequisite Rust build because this host lacks the `x86_64-unknown-linux-musl` standard
library; `rustup` is unavailable. Core tests did not run, so this is not evidence that the five older
failures are fixed. Markdown links/anchors, pinned Git targets, the report’s source-evidence rows,
and `git diff --check` passed. No production source or test repairs were included.
