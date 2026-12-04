# 2026-12-03 撤销的 Workflow 改动记录

本文件记录 2026-11-26 至 2026-12-01 期间在两个仓库做过、于 2026-12-03 暂时撤销的未提交改动，方便后续重新梳理。

完整代码与文档差异已归档为补丁，可随时查阅或恢复：

- 本仓库补丁：`docs/archive/2026-12-03-reverted/lushangkan-workflow.patch`
- 维护源（`~/Projects/skills`）补丁：`docs/archive/2026-12-03-reverted/projects-skills.patch`

## 改动来源与原因

### 1. 重写主流程说明（去掉 Multica 硬约束）

- **来源对话**：`C:\Users\11490\.omp\agent\sessions\--D--orca-workspaces-lushangkan-workflow-burbot--\2026-11-26T08-24-10-487Z_01a216f4-79f7-73a4-b10c-929deb217135.jsonl`（Turn 2–7，2026-11-26）
- **原因**：
  1. 去掉对 Multica 的硬性依赖，新项目不必须安装 Multica，已有项目可继续沿用。
  2. 确立三条按需原则：小改动留在当前会话做完；给其他人用或需求大到需要先理清楚时才写 spec；任务足够大时才派后台 Agent。
  3. 参考 Matt Pocock 在 AI Hero 上的实战文章重写 README，并预留“控制层”概念（规定何时停下来问人、交付时给什么验证证据）。
- **对应改动**：
  - 本仓库：重写 `README.md`；调整 `AGENTS.md` 中的 Multica 章节为“已在使用 Multica 的项目”。

### 2. 收口讨论入口与初始化入口

- **来源对话**：同上会话（Turn 11，2026-11-27）
- **原因**：讨论和初始化各有多个重叠 Skill，决定收口为统一入口：把 `grill-me` 和 `grilling` 合并进 `grill-with-docs`；把 `setup-matt-pocock-skills` 改为自己的 `setup-workflow`，删掉重复的 `project-init-workflow`。
- **对应改动**：
  - 本仓库：
    - 删除 `skills/project-init-workflow/SKILL.md` 和 `skills/project-init-workflow/reference.md`。
    - 更新 `AGENTS.md` 和 `README.md`，将初始化入口指向 `setup-workflow`。
  - 维护源 `~/Projects/skills`：
    - 删除 `skills/productivity/grill-me/`、`skills/productivity/grilling/` 及对应文档 `docs/productivity/grill-me.md`、`docs/productivity/grilling.md`。
    - 删除 `skills/engineering/setup-matt-pocock-skills/` 及 `docs/engineering/setup-matt-pocock-skills.md`。
    - 新增 `skills/engineering/setup-workflow/`（含 `SKILL.md`、`agents/openai.yaml`、`domain.md`、`issue-tracker-github.md`、`issue-tracker-gitlab.md`、`issue-tracker-local.md`、`triage-labels.md`）及 `docs/engineering/setup-workflow.md`。
    - 同步更新 `README.md`、`CLAUDE.md`、`CONTEXT.md`、`.claude-plugin/plugin.json`、`.agents/`、`.out-of-scope/` 以及 `grill-with-docs`、`ask-matt`、`to-spec`、`to-tickets`、`triage` 等相关引用。

### 3. 合并 `wayfinder` 到 `grill-with-docs`

- **来源对话**：`C:\Users\11490\.omp\agent\sessions\--D--orca-workspaces-lushangkan-workflow-burbot--\2026-11-27T11-50-03-245Z_01a21cd7-52ed-75f4-a943-f4ee0208d2bf.jsonl`（Turn 3–5，2026-12-01）
- **原因**：`wayfinder` 拆得过细，讨论中经常同时需要拆分待定问题。决定把讨论和跨会话续谈统一收口到 `/grill-with-docs`：当次能聊完的直接在会话里逐项问，聊不完的按需读取 `continuing-a-discussion.md`，只记录“已定、待定、下次先问”，不再单独维护 `/wayfinder`。
- **对应改动**：
  - 本仓库：更新 `AGENTS.md`、`README.md`、`docs/workflow-skills.md`，移除 `wayfinder` 入口，说明 `grill-with-docs` 负责跨会话续谈。
  - 维护源 `~/Projects/skills`：
    - 删除 `skills/engineering/wayfinder/` 及 `docs/engineering/wayfinder.md`。
    - 新增 `skills/engineering/grill-with-docs/continuing-a-discussion.md`。
    - 更新 `skills/engineering/grill-with-docs/SKILL.md`、`agents/openai.yaml`、`docs/engineering/grill-with-docs.md`，以及 `ask-matt`、`to-spec`、`to-tickets`、插件清单和总 README。

## 未撤销的关联文件

- `docs/research/2026-11-27-pstack-workflows.md`：来自 2026-11-27 对话 Turn 1 的 `cursor/plugins/pstack` 调研报告。属于只读参考资料，予以保留。
- `draft.md`（原为 0 字节空文件）已清理；`scripts/workflow-next` 仅权限位变化（`100755` → `100644`），已还原。
