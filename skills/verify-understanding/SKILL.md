---
name: verify-understanding
description: "Mandatory pre-implementation understanding check for all non-tiny requirements and specs. Combines product teach-back (user journey, scope, exclusions) with 3-5 concrete trade-off questions (merged from plan-understanding-quiz) so approval reflects genuine shared mental models."
---

# Verify Understanding

Confirm that the user genuinely understands both **what is being built** and **the load-bearing technical trade-offs** before implementation starts.

## Trigger Rule

Run on **every requirement, spec, or plan except very small, obvious changes** (e.g., one-line bug fix, typo, trivial rename). Trigger automatically before `/to-spec` publishes or before `/orchestrate-agents` / `/implement` starts on a non-trivial task.

Always ground in the frozen source document (spec draft, approved plan, GitHub Issue, or `.workflow/<issue-slug>/progress.md`). Never fabricate requirements absent from the source.

## Two-Part Verification

### Part 1 — Product Teach-Back (What & Why)

Ask the user to state in their own words:
- Who uses it, why it exists, and the end-to-end user journey (including what the user sees and does).
- Scope boundaries and explicit exclusions.
- When multiple waves/subtasks exist: what each major piece delivers.

Let the user answer first. Probe **one weak point at a time**, correcting strictly from the source document. If the source itself has a gap that changes implementation, pause and resolve the source first.

### Part 2 — Key Trade-Off Quiz (3–5 Questions, Merged from `plan-understanding-quiz`)

Extract **3 to 5** load-bearing technical or design decisions from the frozen spec/plan whose misunderstanding would change the implementation or its failure modes (core mechanism, component boundary, preserved constraint, rejected alternative, or failure consequence).

Ask multiple-choice or true/false questions — **testing trade-offs, not wording recall**:
1. State the concrete scenario.
2. Give plausible, materially different options.
3. Mark the **Recommended** answer with a one-sentence rationale from the plan.

Example:
> **Q1.** When the upstream provider times out, which layer owns the retry? A) UI request handler; B) background worker; C) both. **Recommended: B** — keeping retries in the worker prevents a closed browser tab from dropping jobs.

### Evaluate Before Proceeding

- **All accurate:** mark understanding verified and hand control back to `/to-spec` or implementation.
- **Misunderstanding or uncertainty:** pause, re-explain only that trade-off in fresh words with concrete consequences, and ask one replacement check before proceeding.
- **Intentional disagreement with the plan:** treat it as a spec/plan change — update and re-approve the affected section, then verify that change.

## Boundaries

- Conversation is the artifact; do not edit code or mutate trackers during verification.
- Never silently rewrite the spec to match a wrong guess.

---

Sources: Merged from `eai-org/agent-toolkit` (`verify-understanding`, commit `4c6e388`) and `PolyArch/humanize` (`plan-understanding-quiz`).
