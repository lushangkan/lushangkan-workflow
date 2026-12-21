# Agent 规范

本仓库维护 lushangkan 的个人 AI Workflow 资产（规则、个人控制层 Skill、多 Agent 编排、跨平台同步脚本），并以 git submodule 接入定制版 Matt Pocock Skill 仓库 `submodules/matt-skills`。不在本仓库实现具体业务功能。

## 核心规则

1. **中文输出无障碍**：面向用户的中文内容（回复、README、docs、Issue、PR、review comment）一律遵守 `skills/attention-control/SKILL.md`（含**无人工参与环节不按人类开发工时估算时间**）。给子代理的指令和写给模型读的文档用 `writing-for-agents`。
2. **先分“项目”与“非项目”**：系统更改、小脚本、手写答疑、文本润色、写简历等非项目工作在当前会话直接完成，不走工程流水线、不拆票。仅在明确是项目时进入工程流。
3. **多 Agent 并行范式**：项目规划默认按并行子代理 + 总协调设计，不按人类单人敏捷把范围砍成极小 MVP。
4. **UX 设计前置**：涉及 UI、CLI 或用户流程时，从讨论和设计起点即加载 `ux-design-principles`（不教育用户怎么用 + W3C WCAG/COGA 无障碍 + 体验优先 + 两轮原型锁 `DESIGN.md`）。
5. **跨提供商交叉核验**：`code-review` 与 GitHub Issue 级收口核验（非 UX 与 UX 均执行）优先查 `model-routing` 选非实现提供商模型并附运行实证，结论写入对应 GitHub Issue；涉及交互的大进展叠加零提示 `black-box-acceptance`。合并 PR 始终由人拍板。
6. **四层载体边界**：
   - Git 契约文档（`CONTEXT.md`、`docs/adr/`、`DESIGN.md`、`specs/`、`docs/architecture/`）：长期硬契约。
   - GitHub Issue + `.workflow/<issue-slug>/{progress.md,notes.md}`：大进展与波次执行期状态机（`progress.md` 总协调单写，`notes.md` append-only）。
   - Hindsight 项目 Bank（可选增强，无 MCP 时跳过）：背景查询先 `hindsight_search_pages`；仅在拍板/大变（`capture_initiative`）、Issue 收尾晋升半年后仍有效的教训、以及发现记忆与代码/ADR 矛盾时写 `Correction:`（`ingest_document`）。日常只用主 `hindsight`。
   - 本机 `~/.local/share/omp/experience/`：通过 `experience-archive` 查找和保存工具操作与排障经验。仅入口入库，原始记录和附件留在本机。

## Skill 入口索引

| Skill | 位置 | 何时用 |
|---|---|---|
| `attention-control` | 本仓库 | 每次面向用户输出中文内容前（自动加载） |
| `experience-archive` | 本仓库 | 查找或保存本机经验时按需读取，写入前脱敏 |
| `ux-design-principles` | 本仓库 | 设计、讨论、原型、实现或评审任何用户交互前（自动加载） |
| `model-routing` | 本仓库 | 派发子代理、开圆桌、跨提供商核验前查优势模型表（无 Kimi、Claude 低频高杠杆、DeepSeek 快查识图、Gemini UI/UX） |
| `meeting-with-agent` | 本仓库 | 主动开会讨论如何实现（整合 `grill-with-docs` + `wayfinder`；按需加载 `/party-mode`、`adhd` 发散、`arena` 竞技） |
| `party-mode` | 本仓库 | 快捷入口：拉起多角色多模型圆桌（强制载入 `meeting-with-agent/party-personas.md` 中 BMAD 全 33 位角色 System Prompt 与 8 套房间） |
| `setup-workflow` | `submodules/matt-skills` | 项目首次配置：GitHub Issue + `.workflow/`、ADR（含讨论要点）、C4 Mermaid、Verification Doctor |
| `prototype` / `to-spec` / `to-tickets` | `submodules/matt-skills` | 两轮原型锁 `DESIGN.md` / 三步递进 **Proposal → Design → Spec**（触发 `verify-understanding`）/ 渐进拆波次小任务 |
| `verify-understanding` | 本仓库 | 除极小需求外，spec/计划开工前必跑（teach-back + 3–5 题取舍快测） |
| `implement` | `submodules/matt-skills` | 单个明确小任务/单票实现（TDD + 新鲜实证 + `code-review`） |
| `orchestrate-agents` | 本仓库 | 多 Agent 波次总协调（与 `implement` 解耦；文件交接、防重叠降级、3+2 断路器、GitHub Issue 交叉核验） |
| `code-review` | `submodules/matt-skills` | 双轴 + KISS + 跨提供商实证审查（非 UX 与 UX 均适用） |
| `black-box-acceptance` | 本仓库 | 涉及交互的大进展零提示黑盒体验盲测（非实现模型优先，报告写进 GitHub Issue） |
| `sharpen` / `how` / `why` | 本仓库 | 任务加深重写 / 只读架构导览 / 查 ADR、git 与 Hindsight 历史原因 |
| `c4-architecture` / `windows-pwsh` / `git-master` / `using-git-worktrees` / `project-context-docs` | 本仓库 | C4 Mermaid 架构图 / 原生 Windows PowerShell 防坑 / Git 与 worktree / 项目上下文 |

其余 Matt 通用工程与效率 Skill（`grill-with-docs`、`ask-matt`、`tdd`、`domain-modeling`、`codebase-design`、`diagnosing-bugs`、`improve-codebase-architecture`、`research`、`resolving-merge-conflicts`、`triage`、`wizard`、`handoff`、`teach`、`to-questionnaire`、`wait-what`、`writing-for-agents`）位于 `submodules/matt-skills/skills/`。

## 同步与维护

- 跨平台激活命令（Windows Junction / Linux Symlink）：`node scripts/sync-skills.mjs`（先用 `--dry-run` 预览）。只管理本仓库与 `submodules/matt-skills` 内的 Skill，不碰第三方 Skill。
- 改完任何 Skill 后，检查本文件入口表和 `README.md` 清单是否保持一致。
- 自己能完成的工作当场完成，不把可代劳步骤推回给用户。

## 旧项目可选兼容（Multica）

仅适用于仍在沿用 Multica 的旧项目：里程碑 = Multica Project，票 = Multica Issue（`SOUL-N`），开工脚本保留在 `scripts/workflow-next`。新项目不要求 Multica。

## Git 约定

- 默认分支 `main`；commit message 使用 Conventional Commits（`feat:`、`fix:`、`docs:`、`chore:`）。
