---
name: sharpen
description: "Make a task deeper (expert-grade), not bigger, then rewrite the prompt. Zero always-on context load; invoke explicitly with /sharpen."
disable-model-invocation: true
---

# Sharpen

Deepen the user's task without expanding its scope. Before rewriting the prompt, answer four concrete questions:

1. What would a top specialist in this field do here that the current prompt did not ask for?
2. What is the rawest primary material they would start from (instead of pre-digested summaries)?
3. Which specific methods, standards, or tools would they apply?
4. What independent evidence — other than you or me agreeing — would prove the result is right?

Then rewrite the prompt to ask for exactly that. Instruct the executing agent to prototype any choice an experiment can settle and recommend based on observed evidence, while leaving product or preference calls for the user.

---

Source: Adapted from `cursor/plugins/tree/main/pstack` (`skills/sharpen/SKILL.md`, commit `aa9d1df`).
