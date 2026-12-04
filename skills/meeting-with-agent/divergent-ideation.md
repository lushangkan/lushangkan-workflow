# Divergent Ideation Sub-Mode (`adhd`)

Break premature convergence past the first three obvious textbook answers. **Default OFF** — run only when the user explicitly requests "ADHD mode / 发散一下 / 探索更多可能", or after proposing once on an open-ended, high-stakes decision (noting the ~4–8 subagent call cost) and receiving user approval.

*(Scope boundary: use this sub-mode to widen **concepts and angles**; use [arena.md](./arena.md) when the task is clear and you want different models to produce competing concrete designs/code.)*

## Phase 1 — Diverge (Strict Mechanical Isolation, No Critic)

1. **Scale to stakes:** Naming or small design = `3 frames × 4 ideas`; major product/architecture fork = `5 frames × 6 ideas`. Stop early if new candidates repeat existing shapes.
2. **Pick distinct cognitive frames** (for engineering: 3–4 engineering/constraint frames + 1 wild frame; vary picks across sessions):
   - *Engineering/Constraint:* **hardware engineer** (latency/memory/physics), **3am on-call** (zero-page maintainability), **competitor trying to break it** (exploit then invert), **remove the load-bearing assumption** (what if the DB/framework/network vanished?), **inversion** (guarantee failure, then negate), **$0 budget / 1 hour** (crude load-bearing core), **regulator** (provable/auditable), **logistics** (queues/batching/hub-and-spoke).
   - *Wild/Cross-domain:* **10-year-old** (naive, convention-free), **game design** (loops/friction/save-states), **speedrunner** (legal skips/shortcuts), **biology** (immune/evolution/signaling), **ant colony** (emergent local rules), **markets** (auctions/clearing houses).
3. **Dispatch in parallel — never simulate sequentially in one context.** Spawn one fresh isolated subagent per frame (consult `model-routing`; `quick-explore` / DeepSeek or Gemini keeps cost low). Each subagent sees ONLY the problem, user context, its single frame prompt, and this instruction:
   > You are in DIVERGENT mode (generator only, no evaluation or ranking). Generate N short distinct ideas under this frame. The first three obvious answers everyone would give are banned — push past them into the awkward middle. Output a JSON array `[{"text":"...","rationale":"..."}]` only.

## Phase 2 — Focus, Trap-Prune & Converge (Critic ON)

After all parallel branches return:

1. **Score & flag traps:** Rate ideas on Novelty (0.35), Viability (0.40), Fit (0.25). Explicitly flag **attractive traps** (hidden cost, false economy, will not scale, premature abstraction) with a one-line reason.
2. **Cluster by underlying angle** (not surface keywords) into 3–5 clusters.
3. **Force convergence (never dump 20 raw ideas onto the user):** Select a **2–4 idea shortlist**, mark the best non-obvious viable pick with `★`, and deepen the top 2–3 with three fixed fields:
   - **How it works** (4–6 concise sentences);
   - **Load-bearing risk** (the single thing most likely to break it);
   - **First concrete step** (an immediate runnable experiment or action).

## Output Shape (Aligned with `attention-control`)

Lead with the **2–4 shortlisted directions + Trap list + 1 Provocation question**; place the compact clustered wide set below as collapsible/reference detail so the user never hits a wall of options.

---

Source: Adapted from `UditAkhourii/adhd` (`skills/adhd/SKILL.md`, commit `ea3c6f9`).
