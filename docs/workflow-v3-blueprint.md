# Workflow v3 最终蓝图总览

> 状态：**设计已定稿（待通读确认后正式落地）** · 日期：2026-12-04
> 本蓝图综合了 Matt Pocock 工程骨架、`pstack 0.15.51`、`superpowers`、`get-shit-done (GSD)`、`BMAD`、`UditAkhourii/adhd`、`oh-my-opencode` 及本机 OMP/Hindsight 资产，所有设计决策均已完成核查与取舍。

## 1. 端到端主流程

先分清“非项目”与“项目”，再按任务规模走最短路径；取消 Multica 硬绑定，默认多 Agent 并行开发（禁止按人类单人敏捷砍极小 MVP，无人工参与不估开发时间）。

```mermaid
flowchart TD
    IN[收到需求或问题] --> T{明确是项目任务?}
    T -->|否: 系统更改/小脚本/答疑/润色| DIRECT[当前会话直接完成<br/>不拆票]
    T -->|是: 项目任务| SZ{需求清楚且是小改动?}

    SZ -->|是| DOC[讨论结论落短 doc<br/>直接 /implement + TDD + /code-review]
    SZ -->|否: 模糊或大任务| MEET["/meeting-with-agent<br/>默认盘问+wayfinder<br/>可选: /party-mode | adhd发散 | arena"]

    MEET --> UI{涉及 UI/UX?}
    UI -->|是| UX["ux-design-principles + /prototype<br/>两轮原型收敛 → 锁定 DESIGN.md"]
    UI -->|否| SPEC["/to-spec 三步递进<br/>Proposal → Design(+ADR/C4) → Spec"]
    UX --> SPEC

    SPEC --> VU["/verify-understanding<br/>理解确认 + 关键取舍快测 (极小需求外必跑)"]
    VU --> CAP["hindsight_capture_initiative<br/>建 GitHub Issue (大进展)"]
    CAP --> TKT["/to-tickets 渐进拆小任务<br/>写入 .workflow/issue/progress.md + notes.md"]

    TKT --> ORC["/orchestrate-agents 总协调<br/>查 model-routing 按类别派并行子代理"]
    ORC --> REV["跨提供商交叉核验 (写入 GitHub Issue)<br/>非UX: 代码审查+实证命令/安全前提<br/>涉及交互: 叠加零提示 /black-box-acceptance"]
    REV --> DONE["人拍板合并 PR<br/>持久教训晋升 Hindsight / ADR"]
```

## 2. 四层载体与记忆唯一权威边界

每类信息只归一个权威位置，杜绝双源同步税：

| 层级与载体 | 存什么 | 谁读写 / 生命周期 |
|---|---|---|
| **1. Git 长期契约**（`CONTEXT.md`、`docs/adr/`、`DESIGN.md`、`specs/`） | 领域术语、架构决策与精简聊天要点、锁定的视觉 Token、已批准规格、C4 Mermaid 架构图 | 讨论/规划/原型阶段写入；所有 Agent 开工必读；长期随代码演进 |
| **2. 执行期状态机**（GitHub Issue + `.workflow/<issue-slug>/{progress.md,notes.md}`） | GitHub Issue 记**大进展**与跨提供商核验结论；`progress.md` 记波次小任务/文件边界/commit/`Ruling:`；`notes.md` 记当次并发踩坑（**append-only**） | `progress.md` 由总协调单写；子代理开工前必读 `notes.md` 遇坑回报追加；大进展合并后归档或清理 |
| **3. Hindsight 项目 Bank**（`coding-agent::<repo>`，无工具时自动降级） | 历史会话推理、大特性 Initiative 页、从 `notes.md` 晋升的跨任务长期教训、过期记忆 `Correction:` | 查背景前调 `search_pages`/`reflect`；仅在拍板/大变（`capture_initiative`）、Issue 收尾晋升持久教训与发现冲突纠偏（`ingest_document`）时显式写入 |
| **4. 本机环境记忆**（`~/.omp/agent/managed-skills/`） | Windows/Linux/网络/硬件/宿主等单机排障经验 | 留在 OMP 本机目录，不进通用 workflow 仓库 |

## 3. 独立优势模型路由（`skills/model-routing/SKILL.md`）

各 Skill 不写死模型名，只声明任务类别，统一查表解析并核验实际运行模型（防静默 fallback）；**不用 Kimi；Claude 仅用于低频高杠杆节点并省 Token；DeepSeek 作高频快查与低成本识图主力；Gemini 主攻 UI/UX 前端**。

| 任务类别 | 适用场景 | 首选家族 | 降级链路 | 跨提供商核验配对（同厂商不算） |
|---|---|---|---|---|
| `ui-ux` | 前端实现、UI/UX 设计、交互原型、视觉调整 | **Google Gemini** | OpenAI → Claude | 优先 **OpenAI**（省 Claude 额度，关键场景用 Claude） |
| `architecture` | 低频高杠杆：架构定型、核心模块拆解、重大取舍 | **Anthropic Claude** | OpenAI GPT | **OpenAI / Gemini** |
| `deep-logic` | 后端核心逻辑、算法、排障、多文件实现与严格审查 | **OpenAI GPT** | DeepSeek → Claude | **Gemini / Claude** |
| `writing` | 技术文档、规格、中文写作（配 `attention-control`） | **Gemini** | DeepSeek → MiniMax → Claude | — |
| `quick-explore` | 高频：`how`/`why` 代码搜索、资料检索、单文件机械改动、低成本截图初筛 | **DeepSeek** | 轻量 GPT → MiniMax | — |

*(派单风格按家族适配：给快模型写编号步骤与禁偏离项；给强推理 GPT 只给目标、原则与成功判据。)*

## 4. 核心控制层与多 Agent 护栏

1. **输出无障碍（`attention-control`）**：全流程中文输出唯一规范，删除旧 `output-style`；并入**无人工参与不估开发时间**规则。
2. **UX 设计前置（`ux-design-principles`）**：从设计起点即生效——**不教育用户怎么用，顺应用户习惯与心理预期** + **W3C 无障碍标准（WCAG/COGA）** + **体验优先（把 CLI/API 维护者也当用户）**；涉及界面的项目 UX 先于架构，经两轮交互原型（复用本机 `design-artifact` 与 `html-prototype`）收敛后锁定 `DESIGN.md`（旧 UI 迁移加截图基线锁）。
3. **理解确认门（`verify-understanding`）**：合并 `plan-understanding-quiz`，兼顾需求层 teach-back 与 3–5 题关键技术取舍检验，**除非常小的需求外全部触发**。
4. **多 Agent 总协调（`orchestrate-agents`，与单任务 `implement` 解耦）**：
   - 开工前在 `progress.md` 写 4 项吞吐量检查点 + 接口冲突预检 + 同波次 `files_modified` 重叠自动降级串行 + 触及 git submodule 关闭 worktree 隔离 + 错峰建 worktree 防锁冲突；无人值守前一次性申请并探针验证人工权限。
   - 派单首行强制子代理先读 `notes.md` 与统一纪律；大块任务单与 diff 走文件，禁贴前序历史，禁子代理套娃派发；总协调不写业务代码。
   - 压缩/续跑以 `progress.md` + `git log` 为唯一事实源（提交在但进度缺失触发恢复门）；非破坏性小歧义按 spec 裁决记 `Ruling:` 继续推进；审查打回走 **3+2 阶梯修复 + 5 轮断路器**。
5. **全场景跨提供商交叉核验（记录到 GitHub Issue）**：
   - **非 UX 与 UX 任务均执行**；优先用宿主异构模型，不支持时自动探测本机其他 AI CLI（`gemini`/`codex`/`claude`/`opencode`）跳过自身、stdin 传参。
   - 吸收 `interrogate` 与 `blast-radius` 铁律：要求跑真实命令/测试证明发现，猜测单独降级标注；按“可能性 × 影响”分 Keep/Drop；GitHub Issue 评论首行固定写 `reviewed by <model>` 与 `Attention` 风险点。
   - **涉及交互的任务**在大进展节点叠加**零提示黑盒验收（`black-box-acceptance`）**：不给实现文档、不给功能提示、目录与提示防泄露，只给真实入口让非实现提供商模型从零交互走完整条路径并写报告进 GitHub Issue；凡理解偏差或未第一时间反应出用途/所需输入的点，全部整改。

## 5. 最终仓库分工与完整 Skill 目录

采用**单仓统管 + 子项目接入 + 跨平台同步脚本**（`scripts/sync-skills.mjs`，Windows 用 Junction、Linux 用 Symlink，只同步托管清单到 `~/.agents/skills/`，不动 Cloudflare、`orca-cli`、`hindsight-coding-agent`、`design-artifact`、`html-*` 等第三方 Skill）。

### A. 本仓库 `lushangkan-workflow/skills/`（个人控制层、新增编排与通用工具，共 13 个）

| Skill | 触发方式 | 职责 | 变动类型 |
|---|---|---|---|
| `attention-control` | 自动（模型调用） | 全局中文无障碍输出规范 + 无人工参与不估时间 | 收编并升级（替换 `output-style`） |
| `ux-design-principles` | 自动（模型调用） | UX 设计前置规范（不教育用户 + W3C 无障碍 + 体验优先 + 风格原型闭环） | 新增 |
| `model-routing` | 按需引用（模型调用） | 优势模型路由表、降级链、跨提供商配对与家族派单提示 | 新增 |
| `verify-understanding` | 自动/流程调用 | 需求 teach-back + 关键技术取舍快测（合并 `plan-understanding-quiz`） | 收编并合并升级 |
| `black-box-acceptance` | 流程/手动调用 | 零提示黑盒交互体验盲测（大进展聚合 + 非实现模型 + 防泄露 + 写 Issue） | 收编并升级 |
| `meeting-with-agent` | 手动（`disable-model-invocation`） | 开会讨论总入口（默认盘问 + `wayfinder`；按需披露 `party-mode.md`、`divergent-ideation.md`、`arena`） | 新增 |
| `party-mode` | 手动（薄入口） | 10 行快捷入口，直接指向 `meeting-with-agent/party-mode.md` 多角色多模型圆桌 | 新增 |
| `orchestrate-agents` | 手动 | 多 Agent 波次总协调（`.workflow/<issue-slug>/` + 跨提供商 GitHub Issue 核验） | 新增 |
| `sharpen` | 手动 | 4 问法把已有任务拔高到专家深度并重写提示词 | 新增（源自 pstack） |
| `how` | 手动 | 派只读子代理输出资深工程师级架构与运行流导览 | 新增（源自 pstack） |
| `why` | 手动 | 查 `docs/adr/`、git 历史与 Hindsight 回答历史决策原因，区分原话与推断 | 新增（源自 pstack） |
| `windows-pwsh` / `c4-architecture` | 按需（模型调用） | 原生 Windows PowerShell 防坑规则 / C4 Mermaid 架构图规范 | 从本机 OMP 收编 |
| `git-master` / `using-git-worktrees` / `project-context-docs` | 保留 | Git 历史与提交管理、worktree 隔离准备、项目长期上下文维护 | 原样保留 |

*(注：本仓库删除旧的 `skills/output-style` 与 `skills/project-init-workflow`。以上合计 16 个目录，其中 8 个设为手动触发零常驻负载。)*

### B. 子项目 `submodules/matt-skills/`（`lushangkan/skills`，fork 自 `mattpocock/skills`）

- **合并与新增**：
  - `grill-with-docs`：合并 `grilling` + `grill-me`（设为模型可调用，供 `meeting-with-agent`、`triage` 等复用；只讨论时不写文件）。
  - `setup-workflow`：替代 `setup-matt-pocock-skills`（配置 GitHub Issue 大进展、`.workflow/<issue-slug>/`、ADR 决策与聊天精简记录、大项目 C4 Mermaid、极简运行与 Doctor 健康检查脚手架）。
- **定制升级**：
  - `code-review`：并入 `kiss-review` 三项检查 + 跨提供商交叉验证 + 实证铁律与 Keep/Drop 分诊。
  - `to-spec`：移除 Multica 硬绑定、融合 OpenSpec 的 **Proposal → Design → Spec** 三步递进确认与 `ADDED/MODIFIED/REMOVED` 增量标注（不引入 OpenSpec CLI）、引用 `ux-design-principles`、发布前调用 `verify-understanding`、声明多 Agent 范式、拍板后触发 `hindsight_capture_initiative`。
  - `to-tickets`：移除 Multica 硬绑定、改为 GitHub Issue（大进展）+ `.workflow/<issue-slug>/progress.md`（小进展）渐进拆解、每项声明 `files_modified` 与 `Produces/Consumes`、禁砍人类极小 MVP 与禁估人类工时。
  - `implement`：保持纯净单任务实现（TDD + 新鲜验证实证 + `/code-review`），移除旧强制 `behavior-validator` 门禁（交由大进展节点与 `orchestrate-agents`）。
  - `prototype`：升级支持两轮交互原型收敛 + 锁定 `DESIGN.md` + 旧 UI 迁移 `visual-parity` 截图基线条款，底层复用 `design-artifact` / `html-prototype`。
  - `ask-matt`：更新总路由表，先区分项目 vs 非项目，再指向全部新版入口。
- **清理移除**：删除 `grill-me`、`grilling`、`wayfinder`、`setup-matt-pocock-skills`、`kiss-review`、`behavior-validator`、`plan-understanding-quiz` 及其旧文档。
- **原样保留 Matt 通用 Skill**：`tdd`、`domain-modeling`、`codebase-design`、`diagnosing-bugs`、`improve-codebase-architecture`、`research`、`resolving-merge-conflicts`、`triage`、`wizard`、`handoff`、`teach`、`to-questionnaire`、`wait-what`、`writing-for-agents`。

## 6. 落地顺序与验收标准（获准后执行，先停在本地暂不 push）

1. 接入 `submodules/matt-skills` 并完成子项目清理、新增与升级，通过 `node submodules/matt-skills/scripts/sync-plugin-version.mjs --check`。
2. 在本仓库 `skills/` 完成删旧、收编、新建与升级（严格按 `writing-for-agents` 编写，控制精简度与正面提示）。
3. 重写根目录 `AGENTS.md`（精简高优先级索引）与 `README.md`（人类可读入口与使用手册），Multica 降级为旧项目可选说明。
4. 编写跨平台 `scripts/sync-skills.mjs`，先跑 `--dry-run` 核对变更清单（确认零触碰第三方 Skill），再实际同步到 `~/.agents/skills/` 并逐项抽检链接有效性。
