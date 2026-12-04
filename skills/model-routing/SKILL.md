---
name: model-routing
description: "单一真相源：将任务类别与圆桌角色映射到优势模型家族、降级链、跨提供商交叉核验组合以及分家族提示词调校建议。在 orchestrate-agents、party-mode、code-review 或 black-box-acceptance 派发子代理前必查。"
---

# 模型路由表（优势模型与跨提供商核验）

各 Skill 只声明**任务类别**，不硬编码具体模型 ID；模型版本统一在此一处维护。

## 成本与可用性护栏

- **不用 Kimi：** 当前无有效 Kimi 订阅，严禁将 Kimi 放入默认路由或降级链。
- **节约 Claude token：** Claude 价格较高，仅保留给**低频、高杠杆**卡位（架构定型、复杂编排权衡、关键交叉审查）。不要把 Claude 浪费在高频检索、机械编辑或常规重试上。
- **善用 DeepSeek：** 速度快、成本低且支持**图像理解**；作为高频探索、小范围机械编辑与低成本视觉初筛的默认主力。
- **核验真实执行模型（源自 `omp-multimodel-party-preflight`）：** 绝不能想当然地认为角色名就等于绑定了目标模型。检查子代理元数据/记录中的 `model_change` / `resolvedModelIsFallback`，并如实报告实际运行的 `provider/model`。在高严谨度卡位上，严禁静默降级到不合适的模型家族。

## 任务类别路由表

| 类别 | 适用场景 | 首选家族 | 降级链 | 跨提供商核验配对（不同厂商） |
|---|---|---|---|---|
| `ui-ux` | 前端代码、UI/UX 设计、交互式 HTML 原型、视觉打磨 | **Google Gemini** | OpenAI → Claude | 优先 **OpenAI**（省 Claude token；关键 UX 关卡再用 Claude） |
| `architecture` | 低频高杠杆：系统边界、C4 架构、重大权衡 | **Anthropic Claude** | OpenAI GPT | **OpenAI** 或 **Google Gemini** |
| `deep-logic` | 后端逻辑、算法、疑难排障、跨文件功能、严格代码/spec 审查 | **OpenAI GPT** | DeepSeek → Claude | **Google Gemini** 或 **Anthropic Claude** |
| `writing` | 文档、spec、中文技术写作（配合 `attention-control`） | **Google Gemini** | DeepSeek → MiniMax → Claude | — |
| `quick-explore` | 高频场景：只读代码库检索（`how`/`why`）、文档查询、单文件机械编辑、低成本截图初筛 | **DeepSeek** | Fast GPT → MiniMax | — |

### 跨提供商厂商同一性规则

同一厂商旗下的两个模型（例如两个 Claude 模型或两个 OpenAI 模型）仍算**同一厂商**，**不满足**跨提供商交叉核验要求。

### 外部 CLI 兜底（借鉴 `get-shit-done` `review.md`）

当当前宿主框架无法直接派发异构子代理模型时：
1. 探测本机已安装的 CLI：`omp`、`gemini`、`codex`、`claude`、`opencode`（跳过实现方自身所属厂商的 CLI）。
2. 将审查材料包或提示词写入文件，通过 stdin 管道喂给 CLI（避免 shell 转义 bug）。
3. 记录实际调用的 CLI 与模型。若本机完全不存在第二厂商，则派发同提供商的全新子代理，并明确标记 `same-provider fallback`。

## 分模型家族提示词调校（借鉴 `oh-my-opencode`）

- **快速 / 低成本模型（`quick-explore`、DeepSeek / 快速档）：** 给出编号明确的必做步骤、精确的文件范围、禁止偏离项以及具体的验收通过命令。
- **强推理 GPT 模型（`deep-logic`）：** 清晰陈述目标、不变量、边界与验收标准；避免过于琐碎的微操指令，以防触发过度编排。
- **Claude 模型（`architecture`）：** 对结构化检查表、清晰契约与多约束 spec 响应极佳；输入提示词尽量精炼以节省 token。
- **Gemini 模型（`ui-ux`、`writing`）：** 用 `DESIGN.md`、`ux-design-principles`、真实业务文案以及明确的视觉与无障碍标准做好锚定。

---

Sources: `code-yeongyu/oh-my-opencode` (`docs/guide/agent-model-matching.md`, `packages/model-core/src/category-model-requirements.ts`), `cursor/plugins/tree/main/pstack` (`setup-pstack`), `gsd-build/get-shit-done` (`workflows/review.md`), and local `omp-multimodel-party-preflight`.
