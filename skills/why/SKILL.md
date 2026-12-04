---
name: why
description: "严格基于历史记录（docs/adr/、git commits、PR 与 Hindsight 记忆）回答“X 当初为什么这么设计？”、“为什么选了 Y？”或某条回归/阈值的来龙去脉——严格区分有据可查的事实与推断。"
disable-model-invocation: true
---

# 追根溯源（Why）

**一切回答必须源自历史记录，绝不单凭现状代码瞎猜。**

1. 按顺序核查历史资料：
   - `docs/adr/` 与 `CONTEXT.md`（包括 ADR 中沉淀的讨论要点摘要）；
   - `git log -S` / `git log -L`、commit message 以及关联的 PR / Issue 讨论（`gh pr view` / `gh issue view`）；
   - 若环境中可用 Hindsight MCP 工具，查询 Hindsight 记忆（先用 `hindsight_search_pages`，若页面信息太浅再用 `hindsight_reflect`）。命中时以 `🧠 From Hindsight memory` 显式标明出处。
2. 严格区分**作者记录在案的真实理由**（直接引用或注明 commit SHA / ADR / PR）与**你自己的推断**（必须显式标注 `[推断]` / `[Inference]`）。
3. 若所有历史记录都查不到原因，直接坦白说“查无记录”，绝不编造看似合理的“事后故事”。
4. 若 Hindsight 返回的记忆已被当前代码或更新的 ADR 推翻，立即调用 `hindsight_ingest_document(title="Correction: <topic>", ...)` 修正记忆。

---

Source: Adapted from `cursor/plugins/tree/main/pstack` (`skills/why/SKILL.md`, commit `aa9d1df`).
