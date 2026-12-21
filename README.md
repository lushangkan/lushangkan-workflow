# lushangkan-workflow

个人 AI 开发工作流（v3）：**把需求和最终拍板留给人，把多 Agent 并行实现与跨提供商交叉核验做成稳定流水线。**

- **非项目不走重流程**：系统更改、小脚本、手写代码答疑、文本润色、写简历等直接在当前会话做完，不拆票。
- **项目按规模分流**：目标清楚的小改动写完短文档直接实现；大任务或模糊需求开会理清、锁定风格与规格、渐进拆波次，由多 Agent 并行交付。
- **多 Agent 思维**：不按人类单人敏捷砍极小 MVP；无人工参与的 AI 开发环节不做人类工时估算。
- **跨平台单仓统管**：个人控制层与编排 Skill 放在本仓库 `skills/`，定制版 Matt Pocock Skill 通过 git submodule 接入 `submodules/matt-skills/`，一条 Node 脚本同步到 Windows 与 Linux。

---

## 工作流全景（Workflow）

```mermaid
flowchart TD
    IN[收到需求或问题] --> T{明确是项目任务?}
    T -->|否: 系统更改/小脚本/答疑/润色| DIRECT[当前会话直接完成<br/>不拆票]
    T -->|是: 项目任务| SZ{需求清楚且是小改动?}

    SZ -->|是| DOC[讨论结论落短 doc<br/>直接 /implement + TDD + /code-review]
    SZ -->|否: 模糊或大任务| MEET["/meeting-with-agent<br/>默认盘问 + 渐进拆解<br/>可选: /party-mode | adhd发散 | arena"]

    MEET --> UI{涉及 UI/UX?}
    UI -->|是| UX["ux-design-principles + /prototype<br/>两轮交互原型收敛 → 锁定 DESIGN.md"]
    UI -->|否| SPEC["/to-spec 三步递进<br/>Proposal(提案) → Design(设计+ADR/C4) → Spec(规格)"]
    UX --> SPEC

    SPEC --> VU["/verify-understanding<br/>理解确认 + 3-5题关键取舍快测"]
    VU --> TKT["/to-tickets 渐进拆波次<br/>GitHub Issue(大进展) + .workflow/(小进展与避坑)"]

    TKT --> ORC["/orchestrate-agents 总协调<br/>查 model-routing 按类别派并行子代理"]
    ORC --> REV["跨提供商交叉核验 (写入 GitHub Issue)<br/>非UX: 代码审查 + 实证命令<br/>涉及交互: 叠加零提示 /black-box-acceptance"]
    REV --> DONE["人拍板合并 PR<br/>持久教训晋升 Hindsight / ADR"]
```

### 常见场景怎么走

| 遇到什么情况 | 推荐走法 |
|---|---|
| 系统更改、小脚本、答疑、文本润色、写简历 | 在当前会话直接完成，不进工程流程 |
| 新建或接手项目，配置目录与规则 | 运行 `/setup-workflow`（配置 GitHub Issue + `.workflow/`、ADR、C4 Mermaid、验证 Doctor） |
| 项目内目标清楚的小改动 | 聊清结论落短 doc → `/implement`（TDD + 实证测试 + `/code-review`） |
| 需求模糊、方案难选或跨会话大项目 | 运行 `/meeting-with-agent`；需要多角色交锋加 `/party-mode`，需要打破常规加 `adhd` 发散，需要比拼完整方案加 `arena` |
| 涉及界面的新项目或大模块 | 遵循 `ux-design-principles`，在架构前跑 `/prototype` 两轮原型收敛并锁定 `DESIGN.md` |
| 需要写清规格并交付多 Agent 并行实现 | `/to-spec`（**Proposal → Design → Spec** 三步递进确认，自动触发 `verify-understanding`）→ `/to-tickets` → `/orchestrate-agents` |
| 大进展收口验收 | 非 UX 与 UX 均由**非实现提供商模型**做实证交叉核验并评论到 GitHub Issue；涉及交互时叠加零提示 `/black-box-acceptance` |

### 四层信息与记忆分工

| 载体 | 存什么 | 权威规则 |
|---|---|---|
| Git 契约文档（`CONTEXT.md`、`docs/adr/`、`DESIGN.md`、`specs/`、`docs/architecture/`） | 领域术语、ADR（含精简聊天要点）、锁定视觉 Token、规格、C4 Mermaid 图 | 长期硬契约；代码/原型与文档冲突时以最新代码和 ADR/DESIGN 为准 |
| GitHub Issue + `.workflow/<issue-slug>/{progress.md,notes.md}` | GitHub Issue 记**大进展**与跨提供商核验结论；`progress.md` 记波次与 `Ruling:`；`notes.md` 记并发踩坑（只追加） | 执行期精确状态机；大进展合并后归档或清理 |
| Hindsight 项目 Bank（可选增强，无 MCP 时跳过） | 跨会话语义记忆、大特性 Initiative 页、从 `notes.md` 晋升的长期教训、过时记忆 `Correction:` | 查背景前先 `search_pages`；发现与最新代码/ADR 矛盾时当场纠偏 |
| 本机 `~/.local/share/omp/experience/` | 工具操作、环境配置和排障经验 | 只按需读取相关主题，记录和附件不入库。见 [ADR 0002](docs/adr/0002-local-experience-archive.md) |

---

## 完整 Skill 清单与原仓库引用

### 1. 主线编排与核心控制层（本仓库 `skills/`）

| Skill | 触发方式 | 用途 | 借鉴 / 原仓库来源 |
|---|---|---|---|
| [`attention-control`](skills/attention-control/SKILL.md) | 自动 | 全局中文无障碍输出规范（ADHD/阅读障碍友好、自然现代汉语、疲劳降载，合并**无人工参与不估开发时间**规则） | [aaddrick/attention-control](https://github.com/aaddrick/attention-control)、[softcane/human-state-skills](https://github.com/softcane/human-state-skills)、[W3C COGA](https://www.w3.org/TR/coga-usable/) |
| [`experience-archive`](skills/experience-archive/SKILL.md) | 按需 | 查找和保存本机经验，写入前脱敏 | 本仓库 |
| [`ux-design-principles`](skills/ux-design-principles/SKILL.md) | 自动 | UX 设计前置规范：不教育用户怎么用、顺应用户心理预期、遵循 W3C WCAG/COGA 无障碍、体验优先（含 CLI/API）、两轮原型锁 `DESIGN.md` | [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD)、[cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)、[gsd-build/get-shit-done](https://github.com/gsd-build/get-shit-done)、[W3C WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/) |
| [`model-routing`](skills/model-routing/SKILL.md) | 按需引用 | 独立优势模型路由表（5 类任务：Gemini 主攻 UI/UX、Claude 仅低频高杠杆省 Token、OpenAI 负责深度逻辑与严审、DeepSeek 负责高频快查与低成本识图、剔除 Kimi）+ 跨提供商配对与外部 CLI 兜底 | [code-yeongyu/oh-my-opencode](https://github.com/code-yeongyu/oh-my-opencode)、[cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)、[gsd-build/get-shit-done](https://github.com/gsd-build/get-shit-done) |
| [`meeting-with-agent`](skills/meeting-with-agent/SKILL.md) | 手动 | 开会讨论总入口：默认整合 `grill-with-docs` 与渐进 `wayfinder`，按需披露 `party-mode`（多角色多模型圆桌）、`divergent-ideation`（`adhd` 发散）与 `arena`（同题竞技） | [mattpocock/skills](https://github.com/mattpocock/skills)、[bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD)、[UditAkhourii/adhd](https://github.com/UditAkhourii/adhd)、[cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack) |
| [`party-mode`](skills/party-mode/SKILL.md) | 手动 | 薄快捷入口，直接启动 `meeting-with-agent/party-mode.md` 多角色多模型圆桌；内置 BMAD 全 33 位角色完整 System Prompt 人设库（`party-personas.md`）与 8 套预设房间，强制载入对应人设并核验实际运行模型 | [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD)（`bmad-party-mode` 及全模块角色人设） |
| [`verify-understanding`](skills/verify-understanding/SKILL.md) | 自动/流程 | 除极小需求外必跑的理解确认门：需求层 teach-back + 3–5 题关键技术取舍快测 | [eai-org/agent-toolkit](https://github.com/eai-org/agent-toolkit)（`verify-understanding`）、[PolyArch/humanize](https://github.com/PolyArch/humanize)（`plan-understanding-quiz`） |
| [`orchestrate-agents`](skills/orchestrate-agents/SKILL.md) | 手动 | 独立多 Agent 波次总协调（与 `implement` 解耦）：文件交接、同波次文件重叠降级、submodule 绕开 worktree、抗压缩账本与 `Ruling:`、3+2 修复 5 轮断路器、GitHub Issue 级跨提供商核验 | [obra/superpowers](https://github.com/obra/superpowers)、[gsd-build/get-shit-done](https://github.com/gsd-build/get-shit-done)、[cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)、[code-yeongyu/oh-my-opencode](https://github.com/code-yeongyu/oh-my-opencode) |
| [`black-box-acceptance`](skills/black-box-acceptance/SKILL.md) | 流程/手动 | 零提示黑盒交互验收：在大进展/GitHub Issue 聚合触发，优先非实现提供商模型、零文档零功能提示从真实入口盲测，发现理解偏差或犹豫点即整改并把报告写入 GitHub Issue | [openclaw/agent-skills](https://github.com/openclaw/agent-skills)（`behavior-validator`）、[cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)（`eval`、`create-verification-skill`） |

### 2. 辅助与通用工具 Skill（本仓库 `skills/`）

| Skill | 触发方式 | 用途 | 借鉴 / 原仓库来源 |
|---|---|---|---|
| [`sharpen`](skills/sharpen/SKILL.md) | 手动 | 不扩大范围，用 4 问法把浅提示加深到专家级别并重写提示词 | [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)（`skills/sharpen`） |
| [`how`](skills/how/SKILL.md) | 手动 | 派只读子代理输出资深工程师级架构、运行流与模块归属导览，不污染主上下文 | [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)（`skills/how`） |
| [`why`](skills/why/SKILL.md) | 手动 | 严格从 `docs/adr/`、git 历史、PR 和 Hindsight 查历史决策原因，区分作者原话与推断 | [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)（`skills/why`） |
| [`c4-architecture`](skills/c4-architecture/SKILL.md) | 按需 | 用 Mermaid 语法绘制 C4 模型架构图（Context / Container / Component / Dynamic / Deployment） | 本机导入收编（C4 Model Mermaid 规范） |
| [`windows-pwsh`](skills/windows-pwsh/SKILL.md) | 按需 | 原生 Windows PowerShell 执行铁律（UTF-8 解码、`$LASTEXITCODE`、引号与 JSON、跨平台命令边界） | 本机 OMP 经验沉淀收编 |
| [`git-master`](skills/git-master/SKILL.md) | 按需 | 原子化提交、变基整理与 git 历史排查 | 自维护保留 |
| [`using-git-worktrees`](skills/using-git-worktrees/SKILL.md) | 按需 | 创建并校验隔离的 git worktree 工作环境 | [obra/superpowers](https://github.com/obra/superpowers)（`using-git-worktrees`） |
| [`project-context-docs`](skills/project-context-docs/SKILL.md) | 按需 | 维护项目长期上下文文档（`CONTEXT.md`、`docs/adr/` 等） | 自维护保留 |

### 3. 工程主线与效率 Skill（子项目 `submodules/matt-skills/`）

源自 [mattpocock/skills](https://github.com/mattpocock/skills)（fork 维护于 [lushangkan/skills](https://github.com/lushangkan/skills)），在本工作流中进行了定制与精简（移除重复的 `grill-me`、`grilling`、`wayfinder`、`setup-matt-pocock-skills`、`kiss-review`、`behavior-validator`、`plan-understanding-quiz`）：

| Skill | 触发方式 | 用途（带 `定制` 标明本仓库改造点） | 原仓库 |
|---|---|---|---|
| `ask-matt` | 手动 | 总路由导览（**定制**：先区分项目/非项目，指向全部 v3 新入口） | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `setup-workflow` | 手动 | 项目初始化（**定制**：GitHub Issue + `.workflow/`、ADR 含讨论要点、C4 Mermaid、验证 Doctor） | [mattpocock/skills](https://github.com/mattpocock/skills) + [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack) |
| `grill-with-docs` | 自动/复用 | 逐轮盘问澄清（**定制**：合并 `grilling` + `grill-me`，支持只讨论不写文件，有项目时同步 `CONTEXT.md` 与 ADR） | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `prototype` | 手动 | 一次性原型验证（**定制**：支持两轮交互原型收敛锁 `DESIGN.md` 与旧 UI `visual-parity` 基线，复用本机 `design-artifact`/`html-prototype`） | [mattpocock/skills](https://github.com/mattpocock/skills) + [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) + [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack) |
| `to-spec` | 手动 | 对话收敛成三步递进规格（**定制**：吸收 OpenSpec 的 **Proposal → Design → Spec** 递进确认与 `ADDED/MODIFIED/REMOVED` 增量标注，不依赖 CLI；接入 `ux-design-principles`、发布前跑 `verify-understanding`、Hindsight Initiative 联动） | [mattpocock/skills](https://github.com/mattpocock/skills) + [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) |
| `to-tickets` | 手动 | 渐进式拆波次小任务（**定制**：GitHub Issue 大进展 + `.workflow/<issue-slug>/progress.md` 小进展，声明 `files_modified` 与接口） | [mattpocock/skills](https://github.com/mattpocock/skills) + [obra/superpowers](https://github.com/obra/superpowers) + [gsd-build/get-shit-done](https://github.com/gsd-build/get-shit-done) |
| `implement` | 手动 | 单个明确任务/单票实现（**定制**：与多 Agent 解耦，专注 TDD + 新鲜实证验证 + `/code-review`） | [mattpocock/skills](https://github.com/mattpocock/skills) + [obra/superpowers](https://github.com/obra/superpowers) |
| `code-review` | 按需/手动 | 双轴代码审查（**定制**：并入 `kiss-review` 检查、跨提供商交叉验证、实证命令铁律、Keep/Drop 分诊、写 GitHub Issue 核验评论） | [mattpocock/skills](https://github.com/mattpocock/skills) + [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack) + [gsd-build/get-shit-done](https://github.com/gsd-build/get-shit-done) |
| `tdd` | 按需 | 红-绿-重构测试驱动开发，按垂直切片推进 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `domain-modeling` | 按需 | 打磨项目领域术语表（`CONTEXT.md`）与架构决策记录（ADR） | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `codebase-design` | 按需 | 深度模块设计词汇（接口、深度、接缝、适配器、可测试性） | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `diagnosing-bugs` | 按需 | 疑难 Bug 与性能回归诊断循环（先建必红反馈循环再定位根因） | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `improve-codebase-architecture` | 手动 | 扫描代码库寻找模块深化与重构机会 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `research` | 按需 | 派后台代理针对一手来源做调研并产出带引用的 Markdown 报告 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `resolving-merge-conflicts` | 按需 | 按两侧提交意图逐块解决 git 合并/变基冲突 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `triage` | 手动 | 分诊外部提来的 Bug 报告与功能请求，补齐信息后转成可开发任务 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `wizard` | 按需 | 为只有人能执行的手动步骤（凭据、第三方控制台、切换）生成交互脚本 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `handoff` | 手动 | 跨会话/跨目录交接，压缩当前上下文为可携 Markdown 交接文件 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `teach` | 手动 | 跨会话交互式教学，用于系统学习新技术栈或概念 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `to-questionnaire` | 手动 | 向其他干系人生成结构化异步问卷以补齐缺失信息 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `wait-what` | 手动 | 消息没听懂时触发，结合 `CONTEXT.md` 用大白话重新解释 | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `writing-for-agents` | 按需 | 编写 Skill、`AGENTS.md` 与代理参考文档的工程规范 | [mattpocock/skills](https://github.com/mattpocock/skills) |

---

## 安装与跨平台同步（Windows + Linux）

### 1. 克隆仓库（含子项目）

```bash
git clone --recurse-submodules https://github.com/lushangkan/lushangkan-workflow.git
cd lushangkan-workflow
```

### 2. 同步 Skill 到 `~/.agents/skills/`

使用跨平台脚本 [scripts/sync-skills.mjs](scripts/sync-skills.mjs)（Windows 使用目录联接 Junction，Linux/macOS 使用符号链接 Symlink）。脚本**只管理本仓库与 `submodules/matt-skills/` 的 Skill**，并自动清理本工作流移除的旧入口，不会触碰你安装的第三方 Skill（如 Cloudflare、`orca-cli`、`hindsight-coding-agent`、`design-artifact`、`html-*` 等）：

```bash
# 先预览将新增、更新和清理哪些入口
node scripts/sync-skills.mjs --dry-run

# 确认无误后执行同步（默认同步到 ~/.agents/skills）
node scripts/sync-skills.mjs

# 如需同时同步到 ~/.claude/skills
node scripts/sync-skills.mjs --also-claude
```

---

## 仓库目录与设计档案

- [AGENTS.md](AGENTS.md)：Agent 每次读取的总控规则与入口索引
- [docs/workflow-v3-blueprint.md](docs/workflow-v3-blueprint.md)：Workflow v3 完整蓝图
- [docs/research/](docs/research/)：一手源码调研档案（含 `pstack`、`superpowers`、`get-shit-done`、`BMAD`、`oh-my-opencode`、`adhd` 与本机 OMP 资产盘点）
- [docs/workflow-v2.md](docs/workflow-v2.md) 与 [scripts/workflow-next](scripts/workflow-next)：旧版 Multica 流程存档及兼容脚本（仅服务仍在使用 Multica 的旧项目）
