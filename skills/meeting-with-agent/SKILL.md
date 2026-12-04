---
name: meeting-with-agent
description: "由用户主动发起的 AI 讨论与规划会议，用于一起想清楚怎么做。整合 grill-with-docs 与渐进式探索（wayfinding），并支持按需加载子模式：party-mode（多角色多模型圆桌）、divergent-ideation（adhd 发散）与 arena（多模型竞技）。"
disable-model-invocation: true
---

# 与 Agent 开会讨论（Meeting With Agent）

与用户协作想清楚**要做什么、以及如何实现**。这是唯一的用户主动规划入口，将穷追不舍的需求打磨（`grill-with-docs`）与大型任务的渐进式拆解（`wayfinder` 核心思想）合二为一。

## 开会前准备

1. **先分清“项目”与“非项目”：** 若请求只是临时脚本、系统微调、问答或文本润色（非软件项目），直接回答或执行，不写 spec、不拆票、不建 ADR。
2. **先自查事实（能查到的绝不反问用户）：** 先读 `CONTEXT.md`、相关 `docs/adr/`、`DESIGN.md`（若存在）；若环境中可用 Hindsight MCP 工具，先调用 `hindsight_search_pages`（深层“为什么”问题用 `hindsight_reflect`）。若召回的记忆与当前代码或 ADR 矛盾，立即通过 `hindsight_ingest_document` 写入一条 `Correction:` 记录。
3. **套用常驻工作范式：**
   - **多 Agent 并行执行：** 方案按“总协调 + 并行子代理”设计，**不要**默认把范围砍成单人开发的极小 MVP。
   - **仅估算人工参与耗时：** 除非某一步需要人类亲自介入，否则绝不按人类开发工时估算时间。
   - **有 UI 则 UX 优先：** 只要涉及面向用户的交互界面，从第一条消息起即加载 `ux-design-principles`；先通过 `/prototype` 锁定视觉方向，再锁定技术架构。

## 默认模式：深度追问 + 渐进式探索

逐轮运行 `grill-with-docs`（每轮把当前无阻塞的前沿问题一次性抛出，并给每个问题附上一个推荐答案）：

- **清晰的小型项目变更：** 达成一致后，写一份精炼的决策文档（涉及架构则更新 ADR），直接交接给 `/implement`，无需拆票。
- **大型或尚处迷雾中的项目（单次会话定不完）：** 打开 [continuing-a-discussion.md](./continuing-a-discussion.md)。只拆分**当下已经清晰**的问题；尚未明朗的下游迷雾保留为 `Not yet specified`，绝不提前拆票。
- **沉淀已敲定的决策：**
  - 架构选择写入 `docs/adr/`，**同时记录决策理由与关键讨论权衡的精炼摘要**。
  - 大型或多服务项目用 **C4 Mermaid 架构图**厘清系统结构（写入 `docs/architecture/`，加载 `c4-architecture`）。
  - 若用户声明“只讨论”或当前没有代码仓库，则不写任何文件。

## 按需加载的可选子模式（仅在触发时加载）

| 子模式 | 触发条件 | 参考文件 |
|---|---|---|
| **多角色多模型圆桌** | 用户要求 `/party-mode`、开圆桌，或需要多角色交锋（内置 BMAD 全 33 位角色 System Prompt 与 8 套房间，启动时必须载入人设并按 `model-routing` 绑不同模型） | [party-mode.md](./party-mode.md)、[party-personas.md](./party-personas.md) |
| **发散构思（`adhd`）** | 默认关闭。用户明确要求“ADHD mode / 发散一下 / 探索更多可能”，或面对多条可行路径的开放式高风险决策（先附成本说明提议一次，获同意后再运行） | [divergent-ideation.md](./divergent-ideation.md) |
| **多模型竞技（`arena`）** | 问题边界已清晰，但 2–3 种高风险设计/架构形态在纸面上难以比较优劣 | [arena.md](./arena.md) |

## 讨论收敛后的交接出口

- **清晰的小改动：** 简短决策文档 → `/implement`。
- **UI 方向未定：** `/prototype`（两轮原型 → 锁定 `DESIGN.md`）。
- **协作或大型项目：** `/to-spec`（渐进式 **Proposal → Design → Spec**，随后触发 `verify-understanding`）→ `/to-tickets`（渐进生成 GitHub Issue 与 `.workflow/<issue-slug>/progress.md`）→ `/orchestrate-agents`。
