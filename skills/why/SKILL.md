---
name: why
description: "Answer 'why was X designed this way?', 'why did we pick Y?', or regression/threshold rationale strictly from historical records (docs/adr/, git commits, PRs, and Hindsight memory) — distinguishing recorded facts from inferences."
disable-model-invocation: true
---

# Why

Answer **from the record, never by guessing from current code alone**.

1. Inspect historical sources in order:
   - `docs/adr/` and `CONTEXT.md` (including condensed discussion notes recorded in ADRs);
   - `git log -S` / `git log -L` / commit messages and linked PR discussions (`gh pr view` / `gh issue view`);
   - Hindsight memory (`hindsight_search_pages`, and `hindsight_reflect` if pages are too shallow) when MCP tools are available. Credit hits visibly with `🧠 From Hindsight memory`.
2. Strictly separate **recorded author rationale** (quote or cite commit SHA / ADR / PR) from **your own inference** (label explicitly as `[推断]` / `[Inference]`).
3. If the record does not answer why, say so plainly instead of inventing a plausible story.
4. If Hindsight returns a stale claim contradicted by current code or a newer ADR, call `hindsight_ingest_document(title="Correction: <topic>", ...)` to fix the record.

---

Source: Adapted from `cursor/plugins/tree/main/pstack` (`skills/why/SKILL.md`, commit `aa9d1df`).
