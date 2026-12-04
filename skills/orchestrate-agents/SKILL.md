---
name: orchestrate-agents
description: "Decoupled multi-agent orchestrator for executing wave-based parallel subtasks under .workflow/<issue-slug>/{progress.md,notes.md}, routing each subtask by model-routing, enforcing file/worktree isolation and 3+2 fix loops, and posting cross-provider verification (plus zero-hint black-box acceptance for interactive features) to the parent GitHub Issue."
disable-model-invocation: true
---

# Orchestrate Agents

Coordinate parallel worker subagents to deliver a major feature or **GitHub Issue** end to end. **The orchestrator plans, dispatches, verifies, and maintains state — it never writes main product code itself.** (For a single well-scoped task in one session, use `/implement` instead.)

## 1. Pre-Flight Setup & Crash Recovery

1. **Locate state:** Open `.workflow/<issue-slug>/progress.md` and `notes.md`, plus the governing spec, `CONTEXT.md`, relevant `docs/adr/`, and `DESIGN.md` (if UI).
2. **Trust the ledger + `git log` over memory (anti-compaction):**
   - If `progress.md` already marks tasks complete, verify via `git log` and **never re-dispatch completed tasks**.
   - **Safe resume gate (from `get-shit-done`):** If commits for an active task exist in `git log` while `progress.md` still shows it incomplete, pause and reconcile (close out, revert, or resume) before spawning a duplicate worker.
   - Sweep any orphaned locked worktrees from crashed prior runs before dispatching.
3. **One-batch standing grants (from `tsk-coordinator`):** Before an unattended or multi-wave run, ask once for any needed human-only access, credentials, or approvals and verify each with one cheap probe while the user is present. Never infer merge/push permission.
4. **Throughput checkpoint & Pre-flight interface scan (from `pstack` + `superpowers`):**
   - Verify the 4-item throughput checkpoint in `progress.md` (blocking first steps, independent workstreams, shared mutable state split, smallest safe decomposition).
   - Build an explicit **interface & file conflict table** in `progress.md` checking every pair of subtasks sharing an interface (`Produces` vs `Consumes`) or file. Resolve contradictions against the spec and record each decision as `Ruling: <decision> — <why> — <cost if wrong>` before Wave 1.

## 2. Wave Dispatch Rules

Execute Waves in order. Within each Wave:

1. **Intra-wave `files_modified` overlap gate (from `get-shit-done`):** Check every pair of subtasks in the current Wave. If any two share even one file in `files_modified`, log a warning and **automatically downgrade that Wave to sequential execution** to prevent merge conflicts.
2. **Git submodule worktree safety (from `get-shit-done`):** Read `.gitmodules` if present. For any subtask whose `files_modified` intersects a submodule path, disable worktree isolation for that subtask and run it sequentially on the working tree; unrelated sibling tasks keep worktree isolation.
3. **Staggered worktree creation:** When launching 2+ worktree-isolated background subagents in a Wave, stagger `git worktree add` dispatches (avoid simultaneous `.git/config.lock` contention); once created, workers execute in parallel.
4. **Advantage-model routing:** Consult `model-routing` for each subtask's category (`ui-ux` → Gemini, `deep-logic` → OpenAI, `architecture` → Claude only for high-leverage slots, `quick-explore` → DeepSeek) and adapt prompt style to the model family. Verify actual running model from metadata/transcript.
5. **Lean file-based handoff (anti-42k-history bloat, from `superpowers` + `pstack`):**
   - Write each subtask's full brief to `.workflow/<issue-slug>/tasks/T<N>-brief.md` and assign a report path `T<N>-report.md`.
   - **First line of every worker kickoff MUST be:**
     `Read <abs-path-to-worker-discipline.md> and .workflow/<issue-slug>/notes.md before anything else.`
   - Pass only: the brief path, exact adjacent interfaces (`Produces`/`Consumes`), relevant `notes.md` / `Ruling:` pointers, `DESIGN.md` path (if UI), and the report path. **Never paste accumulated prior-task histories into later dispatches.**
   - Workers must **never** update `progress.md` (orchestrator is single-writer) and must **never** spawn subagents or reviewers of their own (no-subagents contract).

## 3. Continuous Execution, Rulings & Evidence

- **Rulings, not stalls (from `superpowers`):** Never pause between tasks to ask "should I continue?". Resolve minor ambiguities against the spec, append `Ruling: <what> — <why> — <cost if wrong>` to `progress.md`, and keep going. Stop for the human **only** on four hard boundaries:
  1. Irreversible or destructive operations;
  2. Security-sensitive actions;
  3. Side effects outside this worktree (merge, push to shared branch, deploy, public post);
  4. A broken spec/plan where every path forward is a guess.
- **Verify via real artifacts (not self-reports):** When a worker finishes (or if completion signals drop, check git/filesystem state directly), inspect the actual `git diff`, fresh test output, and `T<N>-report.md`. Never trust a bare "DONE" claim.
- **Append-only `notes.md`:** Merge any newly discovered quirks, build traps, or constraints reported by workers into `.workflow/<issue-slug>/notes.md` by appending only (supersede stale notes with a new entry + evidence; never rewrite history).

## 4. Per-Task Review & 3+2 Fix Loop Breaker

After each subtask lands:
1. Run `/code-review` on `BASE..HEAD` (pass diff as a file; cross-provider whenever available). Record **Minor** items in `progress.md` as `T<N>: minor (deferred): <one-liner>` — minors never enter the fix loop.
2. Any **Critical / Important** or spec-gap finding enters the fix loop (max **5 rounds**):
   - **Rounds 1–3:** Resume or re-dispatch the original implementer with verbatim findings and scoped re-review on `FIX_BASE..HEAD` only.
   - **Rounds 4–5:** Escalate to a **fresh subagent on a stronger model** ("Prior implementer failed N rounds; read the report file and own the fix").
   - **Breaker at Round 5:** Stop looping. Adjudicate globally against the spec: park contestable/non-load-bearing issues with a `Ruling:` for final review, or make a structural `Ruling:` to unblock downstream work. No silent discards.
3. Update `progress.md` with `T<N>: complete (commits <base7>..<head7>)` and move to the next Wave.

## 5. Major Progress Closeout (GitHub Issue Cross-Provider Verification)

When all Waves for the parent **GitHub Issue** finish:

1. **Cross-provider empirical verification (applies to BOTH non-UX and UX issues):**
   - Run a whole-branch `/code-review` on `merge-base..HEAD` using a **non-implementer provider** (or external CLI fallback per `model-routing`). Require real command/test/probe evidence for behavioral claims and prove the primary safety assumption.
2. **Zero-hint black-box acceptance (when the Issue involves user interaction):**
   - Launch and doctor-check the real app (`docs/agents/verification.md`), then run `/black-box-acceptance` (zero feature hints, non-implementer visual/interactive model). Optimize any inferred-purpose mismatch or hesitation point before closing.
3. **Post verification record to the GitHub Issue (`gh issue comment <n>`):**
   - Start with `reviewed by <verifier-provider/model> (implementer: <implementer-provider/model>)`, list verdict, exact commands/surface verified, and `## Attention` (remaining risks, deferred minors, and `Ruling:` summary).
4. **Memory promotion & handoff to human:**
   - Promote durable cross-task lessons from `notes.md` (things still true in 6 months) to `docs/adr/` or Hindsight (`hindsight_ingest_document`); discard one-off temporary notes. Correct any stale Hindsight memory with `Correction: <topic>`.
   - **Stop at merge-ready.** Hand the PR(s), `Ruling:` list, deferred minors, and verification comment link to the user — **the human always owns the final merge**.

---

Sources: Synthesized from `obra/superpowers` (`subagent-driven-development`, `dispatching-parallel-agents`, `verification-before-completion`), `gsd-build/get-shit-done` (`execute-phase`, `review`), `cursor/plugins/tree/main/pstack` (`poteto-mode`, `feature`, `autopilot-stack`, `interrogate`, `show-me-your-work`), `code-yeongyu/oh-my-opencode` (`orchestration`), and local `tsk-coordinator` / `omp-multimodel-party-preflight`.
