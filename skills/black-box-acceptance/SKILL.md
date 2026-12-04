---
name: black-box-acceptance
description: "Zero-hint, source-blind black-box UX and end-to-end acceptance testing for user-interactive tasks. Aggregated at major milestones / GitHub Issue closeout (not every micro-ticket), preferring a non-implementer provider model with zero feature hints so the validator discovers and walks the full user path from scratch, then posts a report to the GitHub Issue."
---

# Zero-Hint Black-Box Acceptance

Verify user-interactive features by having a **fresh, zero-context, zero-hint agent** experience the real running product from scratch, walk the full user journey, and report what it understood and where it hesitated.

## When to Trigger (Aggregated, Cost-Aware)

- **Applies to:** tasks involving user interaction (Web UI, desktop app, interactive CLI/TUI).
- **Cadence:** Do **not** run on every small subtask/ticket. Aggregate and run at **major checkpoints** (e.g. after several subtasks land, or when closing a **GitHub Issue** major progress deliverable) to save time and cost.
- **Non-UX tasks** (pure backend, libraries, scripts): use empirical cross-provider verification in `/code-review` and `/orchestrate-agents` instead, also posted to the GitHub Issue.

## Model & Isolation Rules

1. **Cross-provider model first:** Consult `model-routing`. Pick a strong visual/interactive model from a **different provider** than the one that implemented the feature (e.g., if Gemini built the frontend, prefer OpenAI or Claude to test; if no second provider exists, fall back to a fresh same-provider agent and state `same-provider fallback`).
2. **Fresh zero-context agent:** Always dispatch a brand-new validator agent (`black-box-validator` or fresh isolated subagent). The implementing session must **never** self-validate.
3. **Zero-hint anti-leakage hygiene (borrowed from `pstack` `eval.md`):**
   - **Give the validator NOTHING about what the feature is supposed to do.** No spec, no PR description, no implementation docs, no feature list, no hints like "verify that X button saves Y".
   - Sanitize directory names, URLs, and prompt text: avoid leaking expected outcomes or words like `eval`, `expected`, `rubric`, `should-pass`.
   - Hand the validator **only**:
     1. The live entrypoint (URL, running app window, or CLI command — launched and doctor-checked beforehand by the parent agent per `docs/agents/verification.md`);
     2. Test account / allowed fixture credentials (if login is strictly required to enter the app) and safety boundaries (forbidden destructive external actions);
     3. The neutral blind-test brief below.

## Neutral Blind-Test Brief (Sent Verbatim to the Fresh Validator)

> You are a first-time user encountering this product at `<entrypoint>`. You have no documentation and no prior context.
>
> 1. Confirm you have the required surface capability (real browser + screenshots/vision for Web UI, real window + screenshots for desktop, real terminal for CLI). If missing, stop and return `blocked_capability_missing`. Do not inspect source code, git history, docs, or internal DB tables — if you cannot proceed without reading source, return `blocked_source_required`.
> 2. Explore the entrypoint as a real user. Record your **first-impression understanding**: what do you think this feature/app is for, and what does it expect you to provide or do?
> 3. Attempt to walk the complete user journey end to end, including edge interactions (empty/invalid input, refresh/reload persistence, error recovery, keyboard navigation, and mobile/desktop responsiveness where applicable).
> 4. Write a concise **Blind UX & Behavior Report** covering:
>    - **Inferred purpose:** what you believe this feature does (in your own words);
>    - **Journey walked & evidence:** steps taken, real outputs, and sanitized screenshots/logs;
>    - **Confusion & friction log:** every moment where you did not immediately understand what something was for, what input was expected, where to click/type next, or noticed accessibility/layout issues (WCAG/COGA);
>    - **Broken behavior:** crashes, fake states, lost persistence, or dead controls.

## Grading & Mandatory Optimization Rule (Parent Orchestrator)

Compare the blind report against the real spec and `ux-design-principles` (**"never educate the user — design for user habits and mental models"** + W3C WCAG/COGA):

- **Purpose mismatch:** If what the blind validator inferred diverges from what the feature is actually supposed to do → **FAIL — must optimize UX/copy/hierarchy**.
- **Hesitation or unclear affordances:** If the report flags *any* place where the validator wasn't immediately sure what a control does, what input to provide, or what to do next → **FAIL — must optimize UX** (do not wave it away with "users will learn it" or "add docs").
- **Functional or W3C a11y failure:** Crashes, broken persistence, missing focus/contrast/keyboard path, or layout overflow → **FAIL — must fix**.

## GitHub Issue Report & Re-Verification

1. Post the blind test verdict and summary directly to the parent **GitHub Issue** (`gh issue comment <n>`), starting with:
   `reviewed by <validator-provider/model> (implementer: <implementer-provider/model>)`
   followed by inferred purpose vs. actual goal, friction points found, evidence links, and `## Attention`.
2. After fixing failed items, spawn a **new** fresh validator to re-test (never reuse the previous validator that already learned how the UI works).
3. Cleanup stops only test processes started for the run and **never deletes proof screenshots/logs**.

---

Sources: Adapted from `openclaw/agent-skills` (`behavior-validator`, commit `128a4ea`), `cursor/plugins/tree/main/pstack` (`playbooks/eval.md`, `create-verification-skill`), and `ux-design-principles`.
