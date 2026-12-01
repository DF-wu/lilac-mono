# Fork integration execution checkpoint

> Historical status (2026-12-02): the follow-up [PR #102](https://github.com/DF-wu/catalina-mono/pull/102)
> merged at `3201dfc08dcbc3dbeb6b27f4b0bf643dc861193d` on 2026-11-11. Open-work wording below records
> the execution snapshot; it does not describe an active follow-up.

The broad integration was merged externally in PR #101 by DF-wu at 2026-11-11T06:16:22Z. This agent did not merge or deploy. Remaining work is delivered in a separate open follow-up PR.

- Original fork: `3c01ce2c29a66fa9be573f573c9865b7cb20c030`.
- Refreshed main: `2e5159be7b23fa34a25a517275d20f327858f9f7`.
- Externally merged head: `691b9bdaff804485d646e8d69351e0ea73649a3a`.
- Upstream: `3493c0c6c06260e6c472bd230dc02d4b0308db43`.
- Original merge base: `05c41baa7a45b728d1722d69d5e55d5dc9e580b4`.
- Candidate snapshot: `abb6ddd3`, saved after a successful full required check.
- Branch: `catalina/pr101-integration-20261111`.
- Implementation checkout: `/home/df/workspace/lilac-mono-pr101-integration-20261111`.
- Existing main, older conflict worktree and delayed native handoff checkout remain untouched.
- GitHub writes use the authorized `DF-wu` fallback: Catalina-df is unavailable locally. Git author and committer are Catalina.
- No operator model/alias/preset/agentCanSelect or secret/runtime configuration changes. No live migration, production restart, merge or deployment by this agent.

## Reconciliation

Tracked/index/unstaged patches and untracked files were saved outside the repository before reconciliation. The candidate was committed, then refreshed main was merged normally. The externally merged source is retained; equivalent source formatting, subject-entry/native-window documentation, and Telegram multi-subject/revision tests from main were preserved. The reviewed authorization, publication and debounce fixes remain. Legacy migration tools and exact registrations are retired under the documented historical offline support boundary.

## Verification and review

The pre-reconciliation full check passed with Bun 1.4.4: 7,878 passed, four skipped, zero failed. The earlier domain reviews found Telegram publication ordering, cross-client alias authorization, release-CI evidence and stale migration claims. Their fixes and limits are in REVIEW.md. Final reconciled checks, exact committed-HEAD review and image provenance are recorded in VERIFICATION.md and the follow-up PR.

The reconciled full gate passed 7,880 tests before commit `2313d208`. Fresh committed-HEAD review
passed 426 Core and 643 delivery/provider tests and verified every inventory set. It found an
overlapping image-upload race; the follow-up now serializes publisher jobs by repository/variant
without canceling an active upload. The regression failed before the change and all 11 delivery
gate tests passed after it. Three exact-HEAD test timeouts overlapped image builds; all affected
suites passed 101 tests in isolation with unchanged budgets. All three `2313d208` images passed
smoke, but final provenance must identify the later publication-fix commit.

Tests run in a disposable init-managed container with clean image home and explicit fixture Redis. The Docker CLI/socket is available only for disposable test containers; production-only backend-socket configuration is cleared. Host-only operator port and compaction-overlay failures were reproduced against pinned upstream; the operator test now uses an ephemeral listener and the compaction test remains unchanged. No live service is used for verification.

## Completion plan

1. Regenerate all-path inventory and exact upstream-owned footprint against the refreshed baseline.
2. Run required checks/builds; commit the reconciliation and final evidence.
3. Review the exact final HEAD independently, fix consequential findings and reverify.
4. Rebuild and smoke all three image identities from that commit.
5. Verify account/target/ref freshness; push this own branch normally and create the follow-up PR. Record exact pins, tested SHA, image IDs, reviews, support limits and deployment gates. Leave the PR open.
