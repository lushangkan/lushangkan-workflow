---
name: ux-design-principles
description: "Core UX design discipline applied from the very start of designing, discussing, prototyping, implementing, or reviewing any user-facing surface (Web UI, desktop app, CLI, or public API/SDK). Enforces zero-user-education UX aligned with mental models, W3C accessibility (WCAG + COGA), experience-first tradeoffs, and 2-round prototype convergence into DESIGN.md."
---

# UX Design Principles

Apply from **the very beginning of UX design** (meeting, spec, prototype, implementation) — never defer usability or accessibility to post-build QA.

## 1. Never Educate the User — Match Their Mental Model

- Design controls, labels, layout hierarchy, and defaults so a first-time user immediately recognizes **what this feature is for**, **what input is expected**, and **what happens next** without reading a manual, tooltip essay, or onboarding tour.
- Speak the user's domain language, never backend jargon (e.g. "Notifications", not "Webhook Config").
- Make interactive elements look interactive, state transitions obvious, and error messages diagnostic + actionable (what failed, why, and the immediate next action).
- If a user or zero-hint black-box tester hesitates over what a screen does or what to provide, treat it as a **design defect to fix**, not a documentation gap.

## 2. W3C Accessibility Baseline (WCAG + W3C COGA)

Every UI and user-facing flow must meet W3C accessibility standards from day one:

- **Perceivable & readable (WCAG AA+):** verified text/control contrast in both light and dark modes; never rely on color alone to convey status; readable type scale and line length; zero unintentional horizontal overflow across desktop and mobile viewports.
- **Operable by keyboard & assistive tech:** native semantic HTML elements first; complete keyboard navigation; visible focus states; dialogs carry accessible names, trap focus, close on `Escape`, and restore focus; touch targets remain comfortably clickable; respect `prefers-reduced-motion`.
- **Cognitively accessible (W3C COGA):** clear visual hierarchy; primary action unmistakable; zero essential controls hidden behind hover; predictable navigation and consistent terminology; explicit feedback for populated, empty, loading, disabled, and error states.

## 3. Experience First (Borrowed from `pstack` `principle-experience-first`)

- When implementation convenience conflicts with user experience, choose user experience.
- Treat **every consumer as a user**: end users for UI, operators for CLI, developers for public APIs/SDKs, and future maintainers for internal abstractions.
- Ship fewer polished, coherent workflows over many rough controls.

## 4. Style-First Prototyping Before UI Architecture (Borrowed from BMAD + GSD Sketch)

For new UI projects or major visual surfaces, settle UX and visual direction **before** locking system architecture:

1. **Round 1 (Diverge):** Run `/prototype` (composing installed `design-artifact` and `html-prototype`) to compare 2–4 distinct visual personalities behind a single switcher with real domain copy, light/dark toggle, and WCAG contrast badges. Support cherry-picking across variants.
2. **Round 2 (Converge):** Refine 2–4 load-bearing screens with a live state switcher (**Populated / Empty / Loading / Error / Light & Dark** + desktop/mobile viewports).
3. **Lock `DESIGN.md`:** Capture final visual tokens (colors, typography, radii, spacing, component rules) in `DESIGN.md` YAML frontmatter + prose, and interaction states in `EXPERIENCE.md` or the spec. **The written contract overrides throwaway mockups** during implementation.
4. **UI migrations:** When pixel-level equivalence with an existing UI is required, freeze a screenshot baseline first and verify via image diff without weakening the baseline.

---

Sources: `bmad-code-org/BMAD-METHOD` (`bmad-agent-ux-designer`, `DESIGN.md`/`EXPERIENCE.md`), `cursor/plugins/tree/main/pstack` (`principle-experience-first`, `playbooks/prototype.md`, `playbooks/visual-parity.md`), `gsd-build/get-shit-done` (`workflows/sketch.md`), and W3C WCAG / W3C COGA.
