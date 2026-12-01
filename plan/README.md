# Plans

This directory contains work that has not shipped. Current behavior belongs in `PROJECT.md`; manual Core
config upgrades belong in `docs/core-config-migrations.md`; persisted-data, wire, and protocol
consequences belong in `MIGRATIONS.md`. Completed and superseded plans are removed after their durable
facts are incorporated into those documents and remain available in Git history.

Before removing a completed plan, add its outcome, durable-document links, and PR/commit reference to
[CHANGELOG.md](../CHANGELOG.md), following [development closeout](../DEVELOPMENT.md#change-lifecycle-and-closeout).

## Active

- [Repository audit fixes (2026-11)](audit-2026-11.md): approved fixes from the November audit, split
  into lanes A to I.
- [Native remote runner](remote-runner.md): replace the JS SSH runners with a Rust binary that Core
  uploads, and make remote commands cancellable.

Native surface implementation is complete. See [setup and operation](../docs/native-surface.md)
and [verification](../docs/native-surface-verification.md).

Only plans listed under **Active** are repository-wide implementation plans. A task-specific plan is
authoritative only when the user explicitly approves it for that task.

## Confirmed Residuals

These are confirmed non-active residuals only. They are not approved implementation plans or
promises to implement:

- Conversation-thread search has no top-N reranker beyond its current scoring pipeline.
- Core compaction-checkpoint persistence retains a stale `responseStartIndex` edge for cancelled or
  failed runs after canonical messages were replaced by compaction.
- Core tool-triggered checkpoint deletion depends on receiving the Discord gateway deletion event;
  the deletion tool does not unlink the checkpoint mapping directly.
- Persistent compaction checkpoints have limited end-to-end deletion and time-based cleanup coverage.
- Telegram checks allowlists before accepting ingress. Its local outbox can replay previously
  accepted events after an allowlist changes. Revocation semantics for accepted work need a policy decision.
- Discord conversation summaries represent `.heic` attachments labeled `application/octet-stream`
  as metadata. Using the filename as a hint there would expand which generic attachments Core downloads.
- The memory collector can finish a probe after all known workers answer, before a newly started
  worker replies. That worker may be absent from later samples if the same response order repeats.
