# Workflow 优化底稿（2026-12-04）

本文件记录本轮重新梳理 workflow 的已定决策与待讨论专题。每完成一步更新一次，全部定稿后再统一改 Skill 和规则。

## 一、已定：主线与载体（第 1 步）

### 1. 先区分“项目”与“非项目”

| 场景 | 例子 | 处理方式 |
|---|---|---|
| 非工程 / 细碎工作 / 许愿式小脚本 | 系统更改（如 CachyOS 通过 WSL 挂载）、手写代码答疑、小脚本（如 MBA 摄像头传输）、文本润色、写简历 | 直接在当前会话解决，**不走拆票和工程流水线** |
| 明确是“项目”的小改动（目标清楚） | 已有项目里的明确小功能或修复 | 讨论结论简单落成文档（doc）后直接实现，不拆票 |
| 明确是“项目”的大任务或模糊需求 | 新项目、大模块、需求未想清楚的任务 | 先讨论和规划（含 `wayfinder` 拆解），再**渐进式开票**，多 Agent 并行实现 |

### 2. 开发主线与 AI 协作前提

- **主线底座**：沿用 Matt Pocock 的工程 Skill 骨架。
- **讨论入口方向**（具体命名与职责切分在第 3 步定稿）：
  - 把 `grilling` 和 `grill-me` 合并进 `grill-with-docs`。
  - 新增主动触发的 Skill **`meeting-with-agent`**，整合 `grill-with-docs` 与 `wayfinder`，用于和 AI 一起讨论如何实现一件事。
- **多 Agent 范式声明**（写进全局规则与规划类 Skill）：
  - 明确告知 AI 当前采用**并行子代理 + 总协调**的多 Agent 开发模式。
  - **禁止套用人类单人编码的“极小 MVP + 敏捷小步慢跑”思维**来砍范围或分期。
  - **时间估算规则**：除非涉及人工参与环节，不按人类开发工时做时间预估。

### 3. 任务与进度载体

- **取消 Multica 强制绑定**（仅旧项目可选保留）。
- **双层记录**：
  - **GitHub Issue**：只记录**大进展**（里程碑级或阶段性大目标）。
  - **共享 Markdown**：记录**小进展**（细粒度子任务、状态与交接）。

## 二、已定：个人控制层（第 2 步）

### 1. 开工前理解确认（`verify-understanding`）

- 除非常小的需求外，**全部触发** `verify-understanding`，确认人对需求、范围和关键取舍有真实理解后再开工。

### 2. 跨提供商交叉核验（`code-review` + GitHub Issue 级核验）

- **不限于 UX，非 UX 任务也必须执行**。
- `code-review` 阶段：只要环境存在其他模型提供商，优先使用非实现提供商的模型做双轴交叉审查（例如 OpenAI 实现用 Gemini/Claude 审查，反之亦然）。
- **GitHub Issue 级交叉核验**：在一个 GitHub Issue（大进展）交付收口时，必须使用非实现提供商模型（无其他提供商时回退实现模型）做独立交叉核验（非 UX 任务核验规格、测试、契约与真实 CLI/API 入口；UX 任务叠加零提示黑盒交互体验盲测），并把核验模型、结论和整改记录写入对应的 GitHub Issue。

### 3. 独立的 UX 设计前置规范（`ux-design-principles`）

- 从**一开始设计 UX**（讨论、原型、规格、实现）就必须遵循，不留到验收才补救：
  - **不教育用户应该怎么用，而是顺应用户的习惯和心理预期设计 UX**。
  - **遵循 W3C 无障碍标准**（WCAG + W3C COGA）。

### 4. 零提示黑盒交互验收（`black-box-acceptance`）

- **适用场景**：涉及用户交互的任务。
- **触发时机**：不必每张小票都跑，改为**阶段聚合触发**（例如多张小票完成后、或一个 GitHub Issue 大进展完成时执行一次），控制时间和成本。
- **模型选择**：优先使用**非实现提供商的模型**；无其他提供商时回退到实现模型。
- **盲测规则**：**不提供实现文档，不给功能说明或操作提示**。只给真实入口，让黑盒模型从零开始通过交互理解功能、走完整条用户路径并输出体验报告，并将报告写入对应 GitHub Issue。
- **通过与整改标准**：对照 `ux-design-principles`，报告理解出的功能与实际目标有偏差，或指出“看不出这是什么功能”“不知道要提供什么”“没有第一时间反应过来用途”等困惑点时，必须优化。

### 5. 输出规范收口（`attention-control`）

- **删除旧的 `skills/output-style`**，全流程中文输出统一收口到 **`attention-control`**。
- **合并时间估算规则进 `attention-control`**：除非涉及人工参与环节，不按人类开发工时预估时间；涉及人工环节且有依据时，再给具体时间单位。

## 三、已定：Skill 清单与同步机制（第 3 步）

### 1. Skill 合并、替换与增强清单

| 类别 | 定案 | 关键细节 |
|---|---|---|
| 讨论与规划 | `grilling` + `grill-me` 并入 `grill-with-docs`；新增主动入口 `meeting-with-agent` | `meeting-with-agent` 整合 `grill-with-docs` 与 `wayfinder`，负责与 AI 一起讨论如何实现一件事；`wayfinder` 收作内部能力，不留重复顶层入口 |
| 项目初始化 | 删 `project-init-workflow` 与 `setup-matt-pocock-skills`，统一改为 `setup-workflow` | 配置 GitHub Issue 大进展、共享 Markdown 小进展、共享 Note；引入 **ADR** 记录决策过程和精简后的聊天关键内容；大型项目理顺架构时使用 **C4 模型**，尽量用 **Mermaid** 绘制 |
| 个人控制层 | 收编并升级 `attention-control`、`verify-understanding`、`black-box-acceptance`；删 `output-style`、`plan-understanding-quiz`、`behavior-validator`、`kiss-review` | `verify-understanding` 合并 `plan-understanding-quiz` 的核对机制；`kiss-review` 检查点并入 `code-review`（含跨提供商模型交叉验证） |
| 通用工具 | 保留 `git-master`、`using-git-worktrees`、`project-context-docs` | 与本机 `orca-cli`、`hindsight-coding-agent` 共存 |

### 2. 仓库组织与跨平台同步

- **单仓统管 + 子项目接入**：
  - `lushangkan/skills`（fork 自 `mattpocock/skills`，含个人定制）作为 **git submodule** 接入 `lushangkan-workflow`（如 `submodules/matt-skills/`）。
  - `lushangkan-workflow` 自身维护总控 `AGENTS.md`、设计文档，以及个人独有 Skill（`attention-control`、`verify-understanding`、`black-box-acceptance`、`meeting-with-agent`、多 Agent 协作规范与实用工具）。
- **跨平台同步脚本（Windows + Linux 通用）**：
  - 提供跨平台脚本（如 `scripts/sync-skills.mjs`），在 Windows 上使用目录联接（Junction）、在 Linux 上使用符号链接（Symlink），把本仓库与子项目的 Skill 统一同步到 `~/.agents/skills/`（按需兼顾 `~/.claude/skills/`），并自动清理已移除的旧入口。

## 四、已定：多 Agent 并行开发与共享笔记（第 4 步）

### 1. 轻量 2 文件制（挂在每个大进展下）

在项目内为每个 GitHub Issue（大进展）或活跃大任务建目录 `.workflow/<issue-slug>/`，只放 2 个共享文件：

| 文件 | 用途 | 并发读写规则 |
|---|---|---|
| `progress.md` | 小进展：并行子任务清单、依赖关系、worktree/文件边界、当前状态 | 只由总协调更新，避免多子代理并发写冲突 |
| `notes.md` | 共享避坑笔记（参考 Oh My OpenCode）：环境怪癖、构建/测试坑点、隐性约束、接口细节 | 子代理开工前必须先读；遇到新坑写进回报，由总协调合并或追加进 `notes.md`；长期架构决策仍写进 `docs/adr/` |

### 2. 独立的多 Agent 总协调入口（`orchestrate-agents`）

- 将多 Agent 并行编排独立为新 Skill **`orchestrate-agents`**（放在本仓库 `skills/`），与单任务实现 Skill `implement` 解耦。
- **职责分工**：
  - `implement`：只负责单个明确任务/单票的实现与测试。
  - `orchestrate-agents`：主会话担任总协调，读取 `progress.md` 与 `notes.md` → 按依赖与文件/worktree 边界分波次派发并行子代理 → 合并结果并更新 `progress.md` 与 `notes.md` → 阶段完成时触发跨提供商 `code-review` → 涉及交互的大进展完成时触发零提示 `black-box-acceptance`。
- **统一范式声明**：在 `meeting-with-agent`、`to-spec`、`to-tickets`、`orchestrate-agents` 中统一明确——按多 Agent 并行粒度规划（禁止按人类单人敏捷砍极小 MVP），无人工参与不估开发时间。

### 3. 已从 `pstack 0.15.51` 吸收的强化机制（2026-12-04 拍板）

详细一手源码分析见 [2026-12-04-pstack-deep-dive.md](research/2026-12-04-pstack-deep-dive.md)。以下 5 项直接并入对应 Skill，不额外增加 Skill 数量：

- **A（融入 `orchestrate-agents`）**：开工前在 `progress.md` 强制写清 4 项吞吐量检查点（阻塞前置步、独立并行流、共享可变状态如何拆分、最小安全拆解）；派发每个子代理时首行强制要求先读 `.workflow/<issue-slug>/notes.md` 与统一子代理纪律（不自增门禁、只改分配范围、遇坑回报、不估人类工时）。
- **B（融入 `code-review` + GitHub Issue 级交叉核验）**：明确**同厂商不同模型不算跨提供商**；要求核验模型用真实命令/测试/探针脚本实证发现（没跑出实证的猜测单独降级标注，吸收 `interrogate` 与 `blast-radius` 思想）；GitHub Issue 交叉核验评论首行固定写 `reviewed by <model>` 与 `Attention` 风险点。
- **C（融入 `setup-workflow` + `black-box-acceptance`）**：为大项目保留极简“启动 + Doctor 健康检查 + 清理不删证据”运行说明；零提示黑盒验收的目录名与提示词严格防泄露预期功能和行为暗示（吸收 `eval.md` 盲测卫生）。
- **D（融入 `.workflow/<issue-slug>/notes.md`）**：采用 **append-only** 追加规则，旧结论被推翻时追加新行替代并附证据指针，不覆写历史。
- **E（融入 `ux-design-principles`）**：并入 `experience-first` 原则——体验优先于实现便利，把 CLI 与内部 API 的调用方和维护者同样视作用户。
- **辅助招式取舍**：将 `arena`（重大分叉时 2–3 个模型并行出方案 + 跨厂商评委挑底稿嫁接精华）作为 `meeting-with-agent` 的可选招式；`reflect`（复盘反哺 Skill）与 `ketchup`（离开后人话汇总待拍板项）记入二期迭代清单，暂不单建 Skill。

### 4. 已从 `superpowers` 与 `get-shit-done (GSD)` 吸收的多任务/多 Agent 护栏（2026-12-04 拍板）

详细一手源码分析见 [2026-12-04-superpowers-gsd-deep-dive.md](research/2026-12-04-superpowers-gsd-deep-dive.md)。以下 6 项直接并入对应 Skill，不增加额外 Skill 数量：

- **S1（融入 `orchestrate-agents`）**：任务单与大 diff 走文件（`.workflow/<issue-slug>/tasks/`），子代理只回报摘要与指针；严禁把前序任务历史贴进新派单 prompt；禁止实现子代理自己再派发辅助或审查子代理。
- **S2（融入 `orchestrate-agents` + `to-tickets`）**：每项小任务声明 `files_modified` 与 `Produces/Consumes` 接口；开工前先做接口冲突预检；同波次只要存在文件重叠，该波次自动降级串行；触及 git submodule 路径的子任务自动关闭 worktree 隔离；多 worktree 错峰派发避免 `.git/config.lock` 竞争。
- **S3（融入 `progress.md` + `orchestrate-agents`）**：压缩或续跑以 `progress.md` + `git log` 为唯一事实源（提交存在但进度缺失先触发恢复门，不重复派工）；非破坏性小歧义按 spec 拍板并记 `Ruling:` 继续推进，只在不可逆/安全/合并外溢/计划损坏四类边界停下来问人。
- **S4（融入 `orchestrate-agents`）**：审查打回后 Minor 记账本留收尾；Critical/Important 进 3+2 阶梯修复（前 3 轮原代理增量复审，第 4–5 轮换全新子代理 + 更强模型），满 5 轮断路器跳闸由总协调裁决。
- **S5（融入 `code-review` + GitHub Issue 级交叉核验）**：优先用宿主异构模型子代理；不支持时自动探测本机其他 AI CLI（`gemini`/`codex`/`claude`/`opencode` 等），跳过自身提供商，用文件/stdin 传参并回收结论。
- **S6（融入 `implement` + `orchestrate-agents`）**：总协调不凭子代理自报“完成”放行，必须核对 git diff 与新鲜测试输出；收尾把 `notes.md` 里高价值的跨项目教训沉淀进 ADR 或 Hindsight。

### 5. 已从 BMAD / pstack 原型 / GSD Sketch 吸收的 UX 原型闭环与轻量辅助（2026-12-04 拍板）

详细一手源码分析见 [2026-12-04-ux-prototype-and-helpers-deep-dive.md](research/2026-12-04-ux-prototype-and-helpers-deep-dive.md)。

- **UX 风格先行 + 两轮交互原型收敛（融入 `ux-design-principles` + 升级 `prototype`，复用本机 `design-artifact` / `html-prototype`）**：
  - 涉及界面的项目，UX 与设计风格先于技术架构。
  - **第 1 轮（选方向）**：在临时目录生成单文件交互 HTML，内置一键切换条对比 2–4 个视觉人格完全不同的方向（真实业务文案、明暗切换、WCAG 对比度标识）；支持选中或跨变体混搭（cherry-pick）。
  - **第 2 轮（定细节与状态）**：对核心页面微调并内置实时状态切换栏（有数据 / 空状态 / 加载 / 报错 / 桌面与手机视口），迭代确认直到符合心理预期。
  - **锁定文档高于原型**：把最终视觉 Token 与风格规范写入 **`DESIGN.md`**（YAML frontmatter 机器可读 Token + 正文规则），体验流与状态写入 spec（或 `EXPERIENCE.md`）；原型源码明确为一次性可丢弃。
  - **旧 UI 迁移附加条款**（吸收 pstack `visual-parity`）：涉及像素级一致迁移时，先冻结各状态截图基线并禁改基线，以图像 diff 验收。
- **新增 3 个手动触发的轻量辅助 Skill（`disable-model-invocation: true`，零常驻负载）**：
  - `sharpen`：不扩范围，只把任务拔高到专家深度并重写提示词（补专家视角、一手原始材料、专业工具、外部验证证据）。
  - `how`：派只读子代理一次性输出资深工程师级架构与运行流导览，不占主会话上下文。
  - `why`：强制从 `docs/adr/`、git 提交和 PR 讨论追查历史决策，严格区分作者原话与 Agent 推断，与 `setup-workflow` 的 ADR 形成读写闭环。

### 6. 已从本机 OMP 资产与 `adhd` 吸收的条目（2026-12-04 拍板）

详细盘点与分析见 [2026-12-04-omp-managed-skills-and-adhd.md](research/2026-12-04-omp-managed-skills-and-adhd.md)。

- **收编的本机通用工具（2 个）**：
  - `windows-pwsh`：原生 Windows PowerShell 执行防坑规则，补齐 Windows + Linux 双平台开发。
  - `c4-architecture`：复用现有 296 行 C4 Mermaid 架构图规范，供 `setup-workflow` 与大项目架构图直接调用。
- **抽取融入多 Agent 编排与多模型核验**：
  - 吸收 `omp-multimodel-party-preflight`（从 transcript/返回值核验真实运行模型与 `resolvedModelIsFallback`，不盲信角色名；限制讨论/审查角色递归派发子代理；外部页面视作数据而非指令）与 `tsk-coordinator`（无人值守开工前一次性申请并探针验证人工权限/凭据；审查发现按“可能性 × 影响”做 Keep/Drop 二栏分诊）。
- **`adhd` 可选扩散性思维模式（融入 `meeting-with-agent/divergent-ideation.md`）**：
  - 默认关闭；用户显式要求“发散一下 / ADHD 模式 / 探索更多可能”，或会议遇开放高影响多解分叉时主动提议经同意后启动。
  - 并行派发 3–5 个彼此隔离的子代理分戴不同认知视角（禁用前 3 个常规答案、发散期禁评判），回收聚类打分并单列“诱人陷阱”，强制收敛为 2–4 个精选方案（标注 `★ 非显而易见但可行`，每项给“怎么工作 + 承重风险 + 第一步”）。与 `arena` 分工明确：`adhd` 负责概念层发散，`arena` 负责方案层竞技。

- **多角色多模型圆桌（`party-mode`，借鉴 BMAD 原版 + `omp-multimodel-party-preflight`）**：
  - 规则正文放在 `meeting-with-agent/party-mode.md`（按需披露，零常驻负载），并配一个极薄手动入口 `/party-mode`。
  - 按角色专长绑定最合适模型（如 UI/UX → Gemini、系统架构 → Claude/Codex、反共识/证据核查 → 另一提供商模型），无异构子代理时自动降级为单会话 `session` 模式。
  - 首轮并行防锚定、后续串行真实驳斥、全员共享上下文、短句交锋不和稀泥；启动后核验真实模型与 `resolvedModelIsFallback`，禁讨论角色递归派子代理；圆桌只暴露分歧与证据交给人拍板，结论落入 ADR / spec。

- **优势模型与任务路由单独拆分（`skills/model-routing/SKILL.md`，单一事实来源）**：
  - 不在各 Skill 中写死模型名，统一按任务类别（Category）查表派工，并遵循本机真实成本与能力约束：**尽量不用 Kimi（无会员）；Claude 较贵，仅用于低频高杠杆节点并严控 Token；DeepSeek 便宜、快且支持图片识别，作高频检索/轻量执行/低成本识图主力；Gemini 主攻 UI/UX 前端与原型**。
  - 默认 5 类别路由表（`orchestrate-agents`、`party-mode`、`code-review`、`black-box-acceptance` 统一查阅）：
    - `ui-ux`（前端、UI/UX 设计、交互原型、视觉调整）：首选 **Google Gemini** → 降级 OpenAI / Claude；跨提供商核验优先 **OpenAI**（省 Claude 额度，关键场景再上 Claude）。
    - `architecture`（低频高杠杆：系统架构定型、核心模块拆解、重大取舍）：首选 **Anthropic Claude**（严控上下文与频率）→ 降级 OpenAI GPT；跨提供商核验用 **OpenAI / Gemini**。
    - `deep-logic`（后端核心逻辑、算法、疑难排障、常规多文件实现与严格审查）：首选 **OpenAI GPT** → 降级 DeepSeek / Claude；跨提供商核验用 **Gemini / Claude**。
    - `writing`（文档、规格、中文写作，配 `attention-control`）：首选 **Gemini** → 降级 DeepSeek / MiniMax / Claude。
    - `quick-explore`（高频：只读代码库搜索 `how`/`why`、资料检索、单文件机械改动、低成本截图初筛）：首选 **DeepSeek**（便宜、快、支持识图）→ 降级轻量 GPT / MiniMax。
  - 派单写法按家族适配：给快模型写编号步骤与禁止偏离项；给强推理 GPT 给清晰目标、原则与成功判据；启动后实证核验真实运行模型，防静默 fallback。

### 7. 已定：Hindsight 记忆与 Git 文档四层边界（2026-12-04 拍板）

- **四层唯一权威分工**：
  1. **Git 契约文档**（`CONTEXT.md`、`docs/adr/`、`DESIGN.md`、`specs/`）：硬契约，长期有效；代码与文档冲突时以最新代码和 ADR 为准。
  2. **GitHub Issue + `.workflow/<issue-slug>/{progress.md,notes.md}`**：执行期精确状态机，大进展合并后归档或清理。
  3. **Hindsight 项目 Bank（`coding-agent::<repo>`）**：跨会话语义记忆，会话结束自动留存，不手动灌水。
  4. **OMP `managed-skills`**：本机单机环境排障手册，留在 `~/.omp/agent/managed-skills/`，不进通用 workflow 仓库。
- **Hindsight 3 节点联动（可选增强层，无 Hindsight 工具时自动降级跳过；默认只用主 `hindsight`）**：
  - **读**：`meeting-with-agent`、`how`、`why` 与排障前先调 `hindsight_search_pages`，追查深层原因再调 `hindsight_reflect`。
  - **写**：仅在两处显式写入——① `to-spec`/计划拍板或方向大变时调 `hindsight_capture_initiative`（同一 `page_id` 更新）；② GitHub Issue 收尾时把 `notes.md` 中半年后仍有效的跨任务教训调 `hindsight_ingest_document` 晋升。
  - **纠偏**：发现召回记忆与最新代码/ADR 矛盾时，立即调 `hindsight_ingest_document(title="Correction: <主题>")` 覆盖旧事实。

> 完整定稿蓝图已整合至 [workflow-v3-blueprint.md](workflow-v3-blueprint.md)。

## 五、暂存落地清单（待通读最终蓝图确认后执行）

> 状态：草稿已冻结，尚未修改任何正式 Skill、AGENTS.md 或子项目。下一步对照 `cursor/plugins/pstack` 的具体实现，决定要吸收哪些写法和机制，再统一落地。

1. **接入 Matt Fork 子项目（`submodules/matt-skills`）并在其中完成定制**：
   - 将 `https://github.com/lushangkan/skills.git` 作为 git submodule 接入本仓库 `submodules/matt-skills`。
   - 合并 `grilling` + `grill-me` 到 `grill-with-docs`；移除独立的 `grill-me`、`grilling`、`wayfinder`、`setup-matt-pocock-skills`、`kiss-review`、`behavior-validator`、`plan-understanding-quiz`。
   - 新增定制版 `setup-workflow`（配置 GitHub Issue 大进展、`.workflow/<issue-slug>/{progress.md,notes.md}` 共享 Markdown + Note、ADR 决策过程与精简聊天要点记录、大型项目 C4 + Mermaid 架构图）。
   - 更新 `code-review`（合并 `kiss-review` 检查点 + 跨提供商模型交叉验证，不限于 UX）、`to-spec`、`to-tickets`（渐进式开票 + 反人类极小 MVP 与反工时估算）、`ask-matt`（指向新入口与非项目任务边界）。
2. **在本仓库 `skills/` 收编与新建个人资产**：
   - 删除旧的 `skills/output-style` 和 `skills/project-init-workflow`。
   - 收编并升级 `skills/attention-control`（合并无人工参与不估时间的规则）。
   - 新增 `skills/ux-design-principles`（独立前置规范，从一开始设计 UX 即遵循：不教育用户怎么用、顺应用户习惯与心理预期 + W3C 无障碍标准 WCAG/COGA）。
   - 收编并升级 `skills/verify-understanding`（合并 `plan-understanding-quiz`，除极小需求外必触发）。
   - 收编并升级 `skills/black-box-acceptance`（零提示盲测 + 跨提供商模型优先 + GitHub Issue 大进展聚合触发 + 对照 `ux-design-principles` 输出报告并写入对应 GitHub Issue）。
   - 新增主动触发 `skills/meeting-with-agent`（融合 `grill-with-docs` + `wayfinder`，区分小改动出 doc 直接实现 vs 大/模糊任务渐进拆解）。
   - 新增独立编排 `skills/orchestrate-agents`（总协调 + 并行子代理 + `.workflow/<issue-slug>/{progress.md,notes.md}` + GitHub Issue 级跨提供商交叉核验，非 UX 与 UX 任务均执行并记录到对应 GitHub Issue）。
   - 保留 `skills/git-master`、`skills/using-git-worktrees`、`skills/project-context-docs`。
3. **重写总控文档与跨平台同步脚本**：
   - 更新根目录 `AGENTS.md` 与 `README.md`（补齐项目/非项目分界、新 Skill 入口表、submodule 说明，Multica 降级为旧项目可选）。
   - 新增跨平台 `scripts/sync-skills.mjs`（Windows 用 Junction、Linux 用 Symlink，同步本仓库 `skills/` + `submodules/matt-skills/skills/` 到 `~/.agents/skills/`，自动清理已移除的旧 Skill，不动第三方 Skill）。
4. **验证**：
   - 运行 `node submodules/matt-skills/scripts/sync-plugin-version.mjs --check` 检查子项目插件清单。
   - 运行 `node scripts/sync-skills.mjs --dry-run` 预览同步结果，确认后实际执行同步并抽检关键链接。
