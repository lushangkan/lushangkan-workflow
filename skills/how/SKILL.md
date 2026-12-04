---
name: how
description: "Read-only architectural walkthrough answering 'how does X work?' or 'where should this live / which layer owns this?' without bloating the main session context."
disable-model-invocation: true
---

# How

Answer architectural, runtime-flow, and module-ownership questions cleanly without mutating files or bloating the main session.

1. If the target scope is ambiguous, state your interpretation briefly and proceed (the user can redirect).
2. Consult `model-routing` (`quick-explore` for routine walkthroughs; stronger model only for subtle cross-system runtime paths) and spawn **one read-only subagent** with this brief:
   > Explore the codebase read-only (including `CONTEXT.md`, `docs/architecture/`, and relevant `docs/adr/` if present; check `hindsight_search_pages` if available) and explain how `<target>` works for an experienced engineer unfamiliar with this subsystem: entrypoints, data/control flow, module ownership, and key invariants. Cite exact `file:line` pointers. Do not edit files.
3. Present the subagent's explanation directly with minimal cleanup (respect `attention-control` when replying in Chinese).

---

Source: Adapted from `cursor/plugins/tree/main/pstack` (`skills/how/SKILL.md`, commit `aa9d1df`).
