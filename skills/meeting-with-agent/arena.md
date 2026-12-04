# Arena Sub-Mode (Multi-Model Bakeoff & Graft)

Load inside `/meeting-with-agent` only when the problem is well-defined, carries high structural stakes, and admits 2–3 competing design shapes whose trade-offs are better judged on concrete outputs than abstract talk.

## Process

1. **Frame:** Define the exact artifact every candidate must produce and write a 3–5 criterion grading rubric. Hold the rubric back from candidates.
2. **Fan out (2–3 distinct providers):** Consult `model-routing` (e.g., Gemini + OpenAI + optional Claude only if stakes justify Claude token cost). Give every candidate the **exact same prompt** and its own isolated output path/worktree. Ask each for the artifact plus a brief rationale of rejected alternatives.
3. **Cross-judge:** Score each candidate criterion-by-criterion against the rubric. When stakes are high, spawn one read-only judge from a vendor distinct from the orchestrator, seeing outputs by sanitized labels only (`Candidate A/B/C`, no model names).
4. **Pick a base & graft:** Choose the base with the cleanest boundaries and lowest maintenance load. Cherry-pick at most 1–2 standout ideas from losing candidates and fold them coherently into the base (do not mechanically Frankenstein them).
   - If candidates converge on one shape → strong consensus, adopt without grafting.
   - If candidates wildly diverge → the prompt was under-specified; sharpen and re-frame instead of averaging.
5. **Present:** Show the winning base, why it won, each grafted element and its source, and what was rejected.

---

Source: Adapted from `cursor/plugins/tree/main/pstack` (`skills/arena/SKILL.md`, commit `aa9d1df`).
