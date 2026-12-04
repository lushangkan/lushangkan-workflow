# 延续大型或跨会话讨论（Wayfinding）

仅在 `/meeting-with-agent` 中，当项目过大或过于模糊、无法在单次会话中定案时加载本参考。

## 核心原则：只拆分当下已清晰的部分

绝不为尚未定案的迷雾提前创建实现工单或 GitHub Issue。将讨论空间清晰划分为四个桶：

1. **终点（Destination）：** 用 1–2 句话定义什么状态才算“可以开工”。
2. **已定决策（已定）：** 每条已敲定的决策写一句摘要；若涉及架构，附上其在 `docs/adr/` 中的 ADR 链接。
3. **当前明确的待决问题（待定）：** 列出当下就能精准表述的问题，并按依赖顺序排列（若某问题决策前需要先做 `/research` 或 `/prototype`，直接注明）。
4. **远期迷雾（`Not yet specified`）与范围之外（Out of scope）：** 依赖前置待决问题的迷雾暂时保持粗粒度，等前置决策落地后再细化；已排除的工作留在 Out of scope 中，除非终点发生变化，否则不再翻旧账。

## 跨会话检查点

暂停跨会话会议时，**仅保存**以下三项内容（若有写入权限，存入 `docs/discussions/<slug>.md` 或 `.workflow/<slug>/notes.md`；否则直接写在最终回复里）：

- **已定（Settled）**
- **待定（Open）**
- **下次先问什么（Ask first next session）**

下次会话用 `/meeting-with-agent` 指向该记录即可续上。待所有阻塞性决策全部敲定后，将已定决策收束进入 `/to-spec`（以及渐进式 `/to-tickets`）。

---

Adapted from `mattpocock/skills` (`wayfinder`).
