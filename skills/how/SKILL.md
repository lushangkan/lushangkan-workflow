---
name: how
description: "只读架构导览：回答“X 是怎么运作的？”或“这段逻辑该放在哪一层 / 归谁负责？”，且不让探索细节撑爆主会话上下文。"
disable-model-invocation: true
---

# 架构导览（How）

干净利落地回答架构结构、运行时调用链与模块归属问题，既不修改任何文件，也不撑爆主会话上下文。

1. 若目标范围略有歧义，简明陈述你的理解后直接推进（用户随时可纠偏）。
2. 查阅 `model-routing`（常规导览用 `quick-explore`；涉及微妙的跨系统运行时路径时再升档更强模型），派发**一个只读子代理**，发送以下简报：
   > 以只读方式探索代码库（若存在 `CONTEXT.md`、`docs/architecture/` 及相关 `docs/adr/` 一并阅读；如可用则查 `hindsight_search_pages`），向一位不熟悉该子系统的资深工程师讲清 `<target>` 的运作方式：入口点、数据流/控制流、模块归属以及核心不变量。所有论断标注精确的 `file:line` 指针。严禁修改任何文件。
3. 将子代理的梳理结果稍作整理后直接呈现给用户（中文回复遵守 `attention-control`）。

---

Source: Adapted from `cursor/plugins/tree/main/pstack` (`skills/how/SKILL.md`, commit `aa9d1df`).
