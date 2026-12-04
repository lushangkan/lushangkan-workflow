# Continuing a Large or Multi-Session Discussion (Wayfinding)

Load this reference inside `/meeting-with-agent` only when a project is too big or foggy to settle in one session.

## Core Rule: Only Split What Is Sharp Now

Never create implementation tickets or GitHub Issues for undecided fog. Separate the space into four crisp buckets:

1. **Destination:** 1–2 sentences fixing what "ready to build" looks like.
2. **Settled decisions (已定):** One-line gist per settled decision, linking to its ADR in `docs/adr/` if architectural.
3. **Open sharp questions (待定):** Questions that can be stated precisely right now, ordered by dependency (note if a question needs `/research` or `/prototype` before deciding).
4. **Not yet specified (远期迷雾) & Out of scope:** Fog that depends on open questions stays coarse until earlier decisions clear it; ruled-out work stays in Out of scope and never returns unless the destination changes.

## Cross-Session Checkpoint

When pausing a multi-session meeting, save (if write-permitted, in `docs/discussions/<slug>.md` or `.workflow/<slug>/notes.md`; otherwise in the final reply) **only**:

- **Settled (已定)**
- **Open (待定)**
- **Ask first next session (下次先问什么)**

Resume in the next session with `/meeting-with-agent` pointing at that note. When all blocking decisions settle, collapse the settled decisions into `/to-spec` (and progressive `/to-tickets`).

---

Adapted from `mattpocock/skills` (`wayfinder`).
