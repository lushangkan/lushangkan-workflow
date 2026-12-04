---
name: meeting-with-agent
description: "User-invoked discussion & planning meeting with AI to figure out how to build something. Unifies grill-with-docs and progressive wayfinding, with optional on-demand sub-modes: party-mode (multi-role multi-model roundtable), divergent-ideation (adhd), and arena (multi-model bakeoff)."
disable-model-invocation: true
---

# Meeting With Agent

Collaborate with the user to figure out **what to build and how to build it**. This is the single user-invoked planning entry — combining relentless requirement sharpening (`grill-with-docs`) with progressive large-effort decomposition (the core of `wayfinder`).

## Before Starting

1. **Check project vs. non-project:** If the request is an ad-hoc script, system tweak, Q&A, or text polish (not a software project), answer or execute directly without creating specs, tickets, or ADRs.
2. **Ground yourself first (never ask for facts you can look up):** Read `CONTEXT.md`, relevant `docs/adr/`, `DESIGN.md` (if present), and — when Hindsight MCP tools exist — run `hindsight_search_pages` (or `hindsight_reflect` for deep WHY questions). If any recalled memory contradicts current code or ADRs, record a `Correction:` via `hindsight_ingest_document`.
3. **Apply standing paradigms:**
   - **Multi-agent parallel execution:** Design for parallel subagents coordinated by an orchestrator — do **not** default to shrinking scope into a tiny human-solo MVP.
   - **Human-only time estimates:** Never estimate human coding hours unless a step requires human participation.
   - **UX first when UI exists:** Load `ux-design-principles` from the first message on any user-facing surface; settle visual direction via `/prototype` before locking technical architecture.

## Default Mode: Grill + Progressive Wayfinding

Run `grill-with-docs` round by round (ask the whole unblocked frontier each round with a recommended answer per question):

- **Clear, small project change:** Once aligned, write a concise decision doc (or update an ADR if architectural) and hand off straight to `/implement`. No tickets needed.
- **Large or foggy effort (cannot finish in one session):** Open [continuing-a-discussion.md](./continuing-a-discussion.md). Only split questions that are sharp **now**; keep unresolved downstream fog as `Not yet specified` rather than pre-creating tickets.
- **Documenting settled decisions:**
  - Record architectural choices in `docs/adr/` with **both the decision rationale and a condensed summary of the key discussion trade-offs**.
  - For large or multi-service projects, clarify system structure using **C4 Mermaid diagrams** (`docs/architecture/`, load `c4-architecture`).
  - If the user says "discussion only" or there is no repo, do not write files.

## Optional On-Demand Sub-Modes (Load Only When Triggered)

| Sub-Mode | When to Load | File |
|---|---|---|
| **Multi-Role Multi-Model Roundtable** | User asks for `/party-mode`, roundtable, or multi-role clash (UI/UX, Architect, Anti-Consensus, Pragmatist on distinct models) | [party-mode.md](./party-mode.md) |
| **Divergent Ideation (`adhd`)** | Default OFF. User asks for "ADHD mode / 发散一下 / 探索更多可能", or open high-stakes problem with multiple viable angles (propose once with cost note; run only on consent) | [divergent-ideation.md](./divergent-ideation.md) |
| **Multi-Model Bakeoff (`arena`)** | Problem is sharp, but 2–3 competing high-stakes design/architecture shapes are hard to compare on paper | [arena.md](./arena.md) |

## Hand-Offs When the Meeting Converges

- **Clear small change:** short doc → `/implement`.
- **UI direction still open:** `/prototype` (2 rounds → lock `DESIGN.md`).
- **Shared or large project:** `/to-spec` (progressive **Proposal → Design → Spec**, then `verify-understanding`) → `/to-tickets` (progressive GitHub Issue + `.workflow/<issue-slug>/progress.md`) → `/orchestrate-agents`.
