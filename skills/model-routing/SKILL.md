---
name: model-routing
description: "Single source of truth mapping task categories and roundtable roles to advantage model families, fallback chains, cross-provider verification pairs, and family-specific prompting tips. Consult before dispatching subagents in orchestrate-agents, party-mode, code-review, or black-box-acceptance."
---

# Model Routing (Advantage-Model & Cross-Provider Table)

Skills declare **task categories** instead of hardcoding model IDs. Update model versions here in one place.

## Cost & Availability Guardrails

- **Avoid Kimi:** No active Kimi subscription; do not place Kimi in default chains or fallbacks.
- **Conserve Claude tokens:** Claude is expensive; reserve it for **low-frequency, high-leverage** slots (architecture lock-in, complex orchestration trade-offs, critical cross-reviews). Do not spend Claude on high-volume search, mechanical edits, or routine retries.
- **Leverage DeepSeek:** Fast, inexpensive, and supports **image understanding**; default workhorse for high-frequency exploration, small mechanical edits, and low-cost visual pre-checks.
- **Verify actual execution (from `omp-multimodel-party-preflight`):** Never assume a role name bound the right model. Check subagent metadata / transcript `model_change` / `resolvedModelIsFallback` and report the exact `provider/model` that ran. Never silently fall back to an unsuitable family on high-rigor slots.

## Task Category Routing Table

| Category | Use For | Preferred Family | Fallback Chain | Cross-Provider Verifier Pair (Different Vendor) |
|---|---|---|---|---|
| `ui-ux` | Frontend code, UI/UX design, interactive HTML prototypes, visual polish | **Google Gemini** | OpenAI → Claude | **OpenAI** first (saves Claude tokens; use Claude for critical UX gates) |
| `architecture` | Low-frequency high-leverage: system boundaries, C4 architecture, major trade-offs | **Anthropic Claude** | OpenAI GPT | **OpenAI** or **Google Gemini** |
| `deep-logic` | Backend logic, algorithms, hard debugging, multi-file features, strict code/spec review | **OpenAI GPT** | DeepSeek → Claude | **Google Gemini** or **Anthropic Claude** |
| `writing` | Docs, specs, Chinese prose (paired with `attention-control`) | **Google Gemini** | DeepSeek → MiniMax → Claude | — |
| `quick-explore` | High-frequency: read-only codebase search (`how`/`why`), doc lookup, single-file mechanical edits, low-cost screenshot triage | **DeepSeek** | Fast GPT → MiniMax | — |

### Cross-Provider Vendor Identity Rule

Two models from the same vendor (e.g., two Claude models or two OpenAI models) are **one vendor** and do **not** satisfy cross-provider verification.

### External CLI Fallback (Borrowed from `get-shit-done` `review.md`)

When the current host harness cannot dispatch a heterogeneous subagent model directly:
1. Probe installed CLIs: `gemini`, `codex`, `claude`, `opencode` (skip the implementing provider's own CLI).
2. Write the review package / prompt to a file and pipe via stdin (avoid shell escaping bugs).
3. Record the exact CLI & model invoked. If no second provider exists anywhere on the host, run a fresh same-provider subagent and explicitly mark `same-provider fallback`.

## Prompting Calibration by Model Family (Borrowed from `oh-my-opencode`)

- **Fast / budget models (`quick-explore`, DeepSeek / fast tiers):** give explicit numbered must-do steps, exact file scope, forbidden deviations, and concrete pass commands.
- **Strong reasoning GPT models (`deep-logic`):** state the goal, invariants, boundaries, and verification criteria cleanly; avoid overly prescriptive micro-recipes that trigger over-orchestration.
- **Claude models (`architecture`):** respond well to structured checklists, explicit contracts, and multi-constraint specs; keep input prompts tight to save tokens.
- **Gemini models (`ui-ux`, `writing`):** anchor with `DESIGN.md`, `ux-design-principles`, real domain copy, and explicit visual/accessibility criteria.

---

Sources: `code-yeongyu/oh-my-opencode` (`docs/guide/agent-model-matching.md`, `packages/model-core/src/category-model-requirements.ts`), `cursor/plugins/tree/main/pstack` (`setup-pstack`), `gsd-build/get-shit-done` (`workflows/review.md`), and local `omp-multimodel-party-preflight`.
