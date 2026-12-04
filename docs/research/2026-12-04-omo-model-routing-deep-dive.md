# Oh My OpenCode 一手源码拆解：优势模型路由与多 Agent 总协调

> 核查基准：`code-yeongyu/oh-my-opencode@20c2dc1dc00f1ec5ecd31630ac5b625f47c84cb6`
> 核心源码：`docs/guide/agent-model-matching.md`、`packages/model-core/src/category-model-requirements.ts`、`packages/model-core/src/agent-model-requirements.ts`、`docs/guide/orchestration.md`、`docs/guide/team-mode.md`、`packages/omo-opencode/src/agents/atlas/agent.ts`

## 1. 最核心的架构洞见：按“任务类别（Category）”派工，把优势模型彻底抽离

Oh My OpenCode 不让总协调或各个 Skill 直接写死模型名，而是抽出一层 **Category（任务意图类别）**：

> *“A model name in a prompt carries the model's own idea of its limits. A category carries intent.”*

调用方只声明任务属于哪类工作（如 `visual-engineering`、`architect`、`deep`、`quick`），由**独立的路由表**将其映射到各厂商优势模型的 **有序 Fallback Chain**。模型换代时只需改这一张表，所有 Skill（`orchestrate-agents`、`party-mode`、`code-review`、`black-box-acceptance`）自动生效。

### 1.1 Oh My OpenCode 真实的任务类别与优势模型分工

| 任务类别 | 适用工作 | Oh My OpenCode 首选家族与链路 | 派单写法要点（源码实战经验） |
|---|---|---|---|
| `visual-engineering` | 前端、UI/UX、样式、动效、设计系统 | **Gemini** → Claude → Kimi | 视觉与布局审美强，搭配 `ux-design-principles` / `DESIGN.md` |
| `architect` | 大局架构、模块边界、跨模块排障 | **Claude**（Fable / Opus） | 吃结构化清单与多步检查，擅长长流程规划与协调 |
| `deep` / `ultrabrain` | 高难逻辑、后端、算法、深度排障、严格计划/代码审查 | **OpenAI GPT**（Sol / Astra） | **只给清晰目标、原则和成功判据，不给冗长步骤食谱**（过多细则反而诱发过度编排） |
| `writing` | 技术文档、说明、长文写作 | **Gemini** / **Claude Opus** | 设 `requiresAnyModel` 门禁，不随便退回不擅长写作的模型 |
| `quick` / `explore` / `librarian` | 单文件机械改动、速查代码库、查官方文档 | **轻量快速模型**（GPT Luna Fast / Haiku / DeepSeek Flash / Kimi Highspeed） | **必须给编号步骤、禁止偏离项和具体验收标准** |

### 1.2 三条极具价值的模型路由原则

1. **绝不静默降级到不匹配的家族**：对高要求类别标明最小能力门槛，环境没有对应模型时明确上报，不静默换成完全不擅长的模型糊弄（与我们已收编的 `omp-multimodel-party-preflight` 核验真实模型形成闭环）。
2. **把稀缺顶级额度花在“低频高杠杆”节点**：顶级强模型优先给计划缺口分析、架构定型和跨厂商终审；高频并发执行和代码库检索交给主力模型与 `quick` 快模型。
3. **总协调专注编排与裁决（`/ulw-execute`）**：主会话负责选计划、维护状态、拆解、按类别派发、独立验证与记账，**自己不写业务代码**；任何子代理自报“完成”都必须经过独立审查与实证检查才能翻勾。

## 2. 为我们 Workflow 设计的独立 `model-routing` 方案

在本仓库新增一份独立的模型路由资产（例如 **`skills/model-routing/SKILL.md`**，设为按需引用的单一事实来源；本机可放一份可选覆写配置映射具体模型 ID / OMP `modelRoles`），由 4 个上游消费者统一查询：

1. **`orchestrate-agents`**：派发并行子任务时，按每个子任务的类别标签查表选优势模型（并按模型家族微调派单方式：给快模型写编号步骤，给强推理模型给目标与约束）。
2. **`party-mode`**：按会议角色查表绑模型（UI/UX 设计师 → `visual-engineering`、架构师 → `architect`、反共识挑刺者 → 与架构师异构的 `deep/review` 模型）。
3. **`code-review` + GitHub Issue 级交叉核验**：读取实现子任务的提供商，从路由表的**跨提供商配对规则**里挑选另一家提供商的强审查模型（宿主不支持异构子代理时按 S5 探测本机外部 CLI）。
4. **`black-box-acceptance`**：前端/UI 交互任务按实现提供商选另一家提供商的强视觉/多模态模型做零提示盲测。

### 贴合本机现有 `modelRoles` 的默认任务路由示例

*(基于本机 `~/.omp/agent/config.yml` 已有通道，具体模型名集中在路由表一处维护，随时可换)*：

| 任务类别 | 适用场景 | 首选家族 / 本机角色映射 | 降级链路 | 跨提供商核验配对（非同厂商） |
|---|---|---|---|---|
| `ui-ux` | 前端实现、UI/UX 设计、交互原型、视觉调整 | **Google Gemini**（`@GEMINI` / Gemini 4） | Claude → Kimi | 实现用 Gemini → 核验用 **Claude / OpenAI** |
| `architecture` | 系统架构、模块拆解、大流程总协调、多文件特性 | **Anthropic Claude**（`@CLAUDE` / `@ADVISOR-OPUS`） | OpenAI GPT → Kimi | 实现用 Claude → 核验用 **OpenAI / Gemini** |
| `deep-logic` | 后端核心逻辑、算法、疑难排障、严格代码/规格审查 | **OpenAI GPT**（`@slow` / `@advisor` / `@task`） | Claude → DeepSeek | 实现用 OpenAI → 核验用 **Claude / Gemini** |
| `writing` | 文档、规格整理、中文写作（配 `attention-control`） | **Gemini / Claude**（`@GEMINI` / `@WRITER`） | MiniMax → 主会话模型 | — |
| `quick-explore` | 代码库只读搜索（`how`/`why`）、资料检索、单文件机械改动 | **快模型**（`@smol` / `@commit` / `@tiny`） | 主会话模型 | — |

## 3. 明确不照搬的部分

- 不照搬 Oh My OpenCode 庞大的 TypeScript 插件引擎、12 个 `team_*` 邮箱工具和 `Kibitzer` 常驻 sidecar（我们是跨宿主 Skill 体系，不绑死 OpenCode 运行时）；只吸收它的**任务类别路由思想、模型家族派单差异、以及稀缺额度分配原则**。
