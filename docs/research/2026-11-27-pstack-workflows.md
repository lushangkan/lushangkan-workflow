# pstack 0.15.48：主流程和完整技能清单

**pstack 用 `/poteto-mode` 按任务挑一套流程。** 新功能、修 Bug、只读调查和合并 PR 各走自己的路线。流程里的步骤再调用设计、测试、评审或写作技能。当前上游有 **22 套 playbook**（任务步骤清单），以及 **59 个顶层技能**：1 个主入口、34 个辅助技能和 24 个工程原则。仓库另外收录 2 个子代理和 Benny 自动化的 3 个专用技能。

调查固定在 [`cursor/plugins@9e278fe4d4ecd8bfe98b1b79bf4be662efb338cc`](https://github.com/cursor/plugins/commit/9e278fe4d4ecd8bfe98b1b79bf4be662efb338cc) 的 [`pstack/`](https://github.com/cursor/plugins/tree/9e278fe4d4ecd8bfe98b1b79bf4be662efb338cc/pstack)。版本来自 [插件清单](https://github.com/cursor/plugins/blob/9e278fe4/pstack/plugin.json)。下文按源码说明设计，没有在 Cursor 内运行这些流程。与 [8 月调研](2026-08-19-pstack.md) 相比，当前快照已找不到 `orchestrate.md`，`autopilot` 则有 `autopilot-full` 和 `autopilot-stack` 两份流程。下面以当前文件为准。

## 1. 主入口如何选择流程

```mermaid
flowchart LR
    A[目标与完成条件] --> B["/poteto-mode"]
    B --> C{有合适的流程？}
    C -->|有| D[复制 playbook 步骤到 Todo]
    C -->|没有，或工作跨得太广| E[figure-it-out 设计执行步骤]
    D --> F[按条件调用技能或分派工作]
    E --> F
    F --> G[按所选流程验证并交付]
```

- **使用入口。** 安装后可先运行 `/setup-pstack` 配置各角色的模型，再用 `/poteto-mode` 描述目标、限制和完成判据。Cursor 中按 Enter 只附到当前消息。按 Alt+Enter（Windows）或 Option+Enter（macOS）可保持为 Custom Mode。中途用 `new task` 提醒 Agent 重新选择流程。[使用指南](https://github.com/cursor/plugins/blob/9e278fe4/pstack/docs/guide/02-poteto-mode.md)
- **当前会话负责到底。** 收到 `/poteto-mode` 的会话持有步骤、分工和最终结论。直接派出的 `poteto-agent` 只做指定工作；会话要自己审查结果。`swarm` 和 `interrogate` 按自己的规则分派。[主入口源码](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/SKILL.md)
- **遇到岔路先看能否实测。** 能靠实验分辨的选项，先走 Prototype。代码先定数据形状，跨函数边界调用 `architect`。并行覆盖用 `swarm`，同题比方案用 `arena`，有争议的设计用 `interrogate`，实测数字用 `benchmark-checklist`。写作、提交和前台行为验证也有各自的触发条件。[主入口触发规则](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/SKILL.md#non-negotiables)
- **结束点随任务变化。** 调查停在带来源的答案，原型停在有证据的设计建议，多阶段计划停在计划交接。实现类流程通常以真实验证和开 PR 收尾。`opening-a-pr.md` 写着供其他流程调用，但具体流程的明确停止条件优先。开 PR 不会自动进入 Babysit。[流程目录](https://github.com/cursor/plugins/tree/9e278fe4/pstack/skills/poteto-mode/playbooks)

## 2. 22 套 playbook：什么时候用，做到哪里停

### 调查、故障与性能

| 流程 | 要解决的问题 | 关键步骤与结束点 |
|---|---|---|
| [Investigation](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/investigation.md) | 只读地搞清系统行为、原因或取舍 | 读受影响代码。追问设计原因时用 `why` 查历史。交带引用的解释或建议，不改代码、不开 PR。 |
| [Bug fix](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/bug-fix.md) | 修复可观察的错误 | 在实际界面或入口复现。逐步排除假设，确认根因后才修。原入口验证修复；有便宜的本地测试时先保留失败用例，再提交修复。开 PR。 |
| [Perf issue](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/perf-issue.md) | 修复一次具体的性能问题 | 先测基线，再定位开销。优先删掉工作或减少重复，达到目标即停。交改前、改后、差值和采集文件。开 PR。 |
| [Runtime forensics](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/runtime-forensics.md) | 定位正在发生的卡顿、泄漏或空转 | 从运行中的程序采集数据，加观测来确认机制，再映射到源码。交诊断，不默认修。 |
| [Trace forensics](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/trace-forensics.md) | 分析已有 profile、trace 或堆快照 | 不重跑原场景。把记录转换成可查询数据，再定位热点或引用链。没有成对记录验证时，把结论标成最有依据的假设。 |

### 改动代码与探索方案

| 流程 | 要解决的问题 | 关键步骤与结束点 |
|---|---|---|
| [Feature](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/feature.md) | 增加或改变产品行为 | 追踪现状，先用 `architect` 定数据形状。写清阻塞步骤、独立任务、共享写入和最小分工，再派实现。真实验证，拆成小提交。有争议时复核，然后开 PR。 |
| [Refactoring](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/refactoring.md) | 改代码结构，保持行为不变 | 先固定现有行为，再删冗余、改结构。迁完调用方后当轮删旧 API。用真实产物或新旧输出对照证明等价，然后开 PR。 |
| [Prototype](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/prototype.md) | 用便宜的实验选方案 | 先说明要决定什么，在独立临时目录做样品。用截图、交互或测量比较方案。交建议和可丢弃的样品，正式实现另走 Feature。 |
| [Visual parity](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/visual-parity.md) | 让两套 UI 逐像素一致 | 先冻结各状态的截图基线。逐组件迁移，像素差异为零才通过。不能改基线来让结果通过。按组件或可安全合并的一组开 PR。 |
| [Hillclimb](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/hillclimb.md) | 多轮改善同一个指标 | 冻结测量方式和回归检查。每轮一个假设，测完再保留或撤销，每项接受改动单独提交。达到停止条件，或剩余尝试不值成本时结束；报告偏离与未达标项。 |

### 写技能、做评测和拆计划

| 流程 | 要解决的问题 | 关键步骤与结束点 |
|---|---|---|
| [Authoring a skill](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/authoring-a-skill.md) | 编写或修改 `SKILL.md` | 用 Cursor 的 `create-skill`，校验 `name`、`description` 和引用。结构变化加测试，主观措辞不强制测试。开 PR。 |
| [Eval](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/eval.md) | 测技能或提示改动是否改善 Agent 行为 | 每个候选在隔离环境接同一个自然任务，候选不知道在做评测，评审者不知道模型名。用实际读取记录和产物核对行为，交评分与采用建议。 |
| [Multi-phase plan](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/multi-phase-plan.md) | 跨阶段或跨多个 PR 的工作需要先拆清楚 | 能实测的问题先做原型。计划写 PR 依赖、允许改的文件、可见结果和验证。单测、真实使用和性能各有检查项。交计划后停，明确获准才实现。 |

### 开 PR、推进审核与合并

| 流程 | 要解决的问题 | 关键步骤与结束点 |
|---|---|---|
| [Opening a PR](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/opening-a-pr.md) | 把已验证的改动交给评审 | 从独立 worktree 整理小提交，提交前用 `deslop`。用 Conventional Commits 标题和简短正文，提交可评审的非草稿 PR。不开启跟进循环。 |
| [Babysit](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/babysit.md) | 检查 PR，或把它推进到可合并 | 先选 `check`（查一次）、`threads-only`（只处理评论）或 `drive`（推进到可合并）。顺序是冲突、评论、CI。遇冲突报给负责人，不自行 rebase；不合并。 |
| [Shipping](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/shipping.md) | 合并一串互有依赖的 PR | 独立于作者的验证者逐 PR 实测。下层未通过会阻断上层。确认结果仍适用于当前补丁，只从底部依次合并连续通过的一段，确认实际合并结果。 |
| [Autopilot-full](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/autopilot-full.md) | 经授权，把一批独立 PR 推进到合并 | 每 PR 一个负责人，从主分支并行。独立 `swarm` 在代码就绪时验证。后续改动按程度安排新验证，新提交头需要自己的 CI。由负责人按验证覆盖范围合并。 |
| [Autopilot-stack](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/autopilot-stack.md) | 并行交付 PR，由人决定何时合并 | 复用 Autopilot-full 的构建和验证，只在真实依赖处叠 PR。拿到验证和当前提交头的绿色 CI 后交接，不合并，交接后未经允许不推送。 |

### 长任务、暂停与清理

| 流程 | 要解决的问题 | 关键步骤与结束点 |
|---|---|---|
| [Autonomous run](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/autonomous-run.md) | 单个长任务要持续推进 | 开始前固定可验证的退出条件。用 Cursor 内置 `/loop` 加事件监听或定时唤醒。逐轮验证和记账，达到条件或遇到真正死路才停。 |
| [Session pickup](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/session-pickup.md) | 接手未完工作 | 读原记录、分支和 Todo，分清完成与待办。验证继承结论后，把剩余事情交给匹配的流程。 |
| [Pause safely](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/pause-safely.md) | 用户明确要求暂停 | 在安全边界停下，留 `wip:` 提交和可独立阅读的恢复说明。不开新 PR。 |
| [Worktree cleanup](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/playbooks/worktree-cleanup.md) | 清理旧 worktree 或 iOS 模拟器 | 先审计，再和活跃或固定会话交叉核对。含未提交工作或在用的对象先停。清理确认范围后复查空间。 |

## 3. 34 个辅助技能：解决哪一步

[技能目录](https://github.com/cursor/plugins/tree/9e278fe4/pstack/skills) 的普通技能共 35 个，其中 `/poteto-mode` 是主入口，下面列其余 34 个。表里的 `/` 名称可作手动入口。流程也可以按路径读取同一个技能。`disable-model-invocation` 与流程显式引用是两回事：不能看到技能带这个标记，就判断主流程不会调用它。`poteto-help`、`in-your-own-words`、`sharpen` 和 `reframe` 的手动使用说明见 [上游 README](https://github.com/cursor/plugins/blob/9e278fe4/pstack/README.md#skills)。

### 开工前：找到入口、说准任务

| 技能 | 什么时候用、交什么 |
|---|---|
| [`/setup-pstack`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/setup-pstack/SKILL.md) | 配置可用模型、角色和推理档位。检测能力，确认后写宿主的模型规则。 |
| [`/poteto-help`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-help/SKILL.md) | 不知道该怎么起步。解释一个具体问题，给适用的入口和可直接输入的提示。 |
| [`/in-your-own-words`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/in-your-own-words/SKILL.md) | 开工前确认 Agent 理解的是哪个目标和问题。只复述，不开始做。 |
| [`/sharpen`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/sharpen/SKILL.md) | 目标已定但提示太浅。补专业方法、原始材料和独立检查，改写提示，不扩大范围，不执行任务。 |
| [`/reframe`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/reframe/SKILL.md) | 还说不清是哪种问题。比较可能的问题和区分信号，从真实项目找对应术语，再重写描述。 |

### 理解系统、找回进度

| 技能 | 什么时候用、交什么 |
|---|---|
| [`/how`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/how/SKILL.md) | 查系统怎么运行、模块负责什么、代码该放哪。跟代码解释结构和运行过程。 |
| [`/why`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/why/SKILL.md) | 查为什么这样选、回归从哪开始。追提交、PR 和讨论，区分作者原话与推断。 |
| [`/teach`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/teach/SKILL.md) | 想学会系统而非只看摘要。结合 `how` 与 `why`，逐张图解释。 |
| [`/recall`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/recall/SKILL.md) | 回到一个旧话题。从自己的工作历史、当前状态和共享记录重建简报。 |
| [`/ketchup`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/ketchup/SKILL.md) | 回到本会话。解释自上一条用户消息以来的变化，把待用户决定的事情列齐。 |
| [`/ketchup-video`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/ketchup-video/SKILL.md) | 需要视频版会话简报。做带字幕的短幻灯片视频，待决定事项另列文字。 |

### 设计、分工和审查

| 技能 | 什么时候用、交什么 |
|---|---|
| [`/architect`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/architect/SKILL.md) | 要跨函数边界。先画调用方如何使用，再确定类型、签名和模块布局。 |
| [`/arena`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/arena/SKILL.md) | 同一个问题有多个靠谱方案。多个候选各自做同一题，交叉评价后选底稿，吸收其他方案的优点。 |
| [`/swarm`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/swarm/SKILL.md) | 可以独立分工，或同题并行竞争。分派工作，最后合成一份报告。 |
| [`/interrogate`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/interrogate/SKILL.md) | 要挑战代码或设计。让多个模型寻找问题，保留有运行证据的发现。 |
| [`/blast-radius`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/blast-radius/SKILL.md) | 小 diff 也可能影响别处。找受影响路径，用实际运行证明支撑安全判断的关键事实。 |
| [`/typescript-best-practices`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/typescript-best-practices/SKILL.md) | 读写 TypeScript 时，把类型原则落实到语法和边界。 |

### 测试与验证

| 技能 | 什么时候用、交什么 |
|---|---|
| [`/tdd`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/tdd/SKILL.md) | 用户要求先写失败测试，或 Bug 有便宜的本地测试入口。先确认测试因目标问题失败，再修复并确认通过。 |
| [`/benchmark-checklist`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/benchmark-checklist/SKILL.md) | 要相信一个性能数字。核对瓶颈、参数、错误、重复性、实际工作量和端到端相关性。 |
| [`/create-verification-skill`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/create-verification-skill/SKILL.md) | 仓库没有可重复的真实行为验证。生成项目本地技能和功能验证表，实测后交付。 |
| [`/maintain-verification-skill`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/maintain-verification-skill/SKILL.md) | 项目验证技能或功能表过时。并行读源码，再走一轮真实操作，最多开一份只含已证实修正的 PR。 |
| [`/create-formal-verification-skill`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/create-formal-verification-skill/SKILL.md) | 普通测试难以覆盖某条并发、重试、状态或解析规则。选一种适用工具，检查一个特性，生成可重跑的项目技能。 |
| [`/maintain-formal-verification-skill`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/maintain-formal-verification-skill/SKILL.md) | 代码变了，形式验证没跟上。更新模型、运行工具或待检查规则，重跑并区分模型过时和真实 Bug。 |
| [`/statechart`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/statechart/SKILL.md) | 需要给行为负责人看状态如何变化。检查 TLA+ 模型，画 Mermaid 状态图，标出违规状态和到达它的最短路径。 |

### 记录、写作与改进工作方式

| 技能 | 什么时候用、交什么 |
|---|---|
| [`/figure-it-out`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/figure-it-out/SKILL.md) | 没有合适流程，或任务大、跨领域、无人值守。定完成标准，设计能审查的步骤，按假设推进并交验证证据。 |
| [`/show-me-your-work`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/show-me-your-work/SKILL.md) | 长任务需要交接或追查决定。用 TSV 每行记录一个决定、理由、证据和结果。 |
| [`/reflect`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/reflect/SKILL.md) | 一轮工作已经结束。读本次会话，找长期适用的教训，并归到具体技能修改。 |
| [`/correct`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/correct/SKILL.md) | Agent 重复犯同类错。优先从架构、类型、lint 或测试防住错误，再补文档，并用旧错误证明规则有效。 |
| [`/automate-me`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/automate-me/SKILL.md) | 想做自己的 `-mode`。从对话和直接采访中整理真实做法，生成或更新个人模式。 |
| [`/make-bot-ui`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/make-bot-ui/SKILL.md) | 要用网页或面板按钮唤醒 Grok Bot。说明 Webhook、发送密钥交接和 Tailscale 部署。 |
| [`/no-comments`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/no-comments/SKILL.md) | Review 前检查注释。派 Comment Sicko，修认可的发现，并考虑用类型、测试或结构表达约束。 |
| [`/unslop`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/unslop/SKILL.md) | 清理模板腔和重复表达。用于回复或其他文本。 |
| [`/bro`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/bro/SKILL.md) | 上一条消息太难懂。用日常话重述，不新增工作。 |
| [`/technical-writing`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/technical-writing/SKILL.md) | 写或审查文档、RFC、README、PR 描述或提交说明。使用分层的技术写作规则组织信息和句子。 |

## 4. 24 个工程原则，以及不计入顶层清单的组件

原则各有独立 `SKILL.md`，主入口内有触发索引。Agent 运用某条原则时要读对应文件，汇报时说明这个原则改变了哪项决定。以下命名和分组来自 [主入口的 Principles](https://github.com/cursor/plugins/blob/9e278fe4/pstack/skills/poteto-mode/SKILL.md#principles)。每个名字对应 `skills/principle-<名字>/SKILL.md`。

| 上游分组 | 原则 | 对工作有什么要求 |
|---|---|---|
| Core | `laziness-protocol` | 优先删除，选择解决问题的最小改动。 |
| Core | `foundational-thinking` | 写逻辑前定核心类型、数据结构和并发共享范围。 |
| Core | `redesign-from-first-principles` | 新要求改变原假设时，从有这个要求的起点重新设计。 |
| Core | `attack-the-premise` | 同一假设下的修复两次碰到同一个检查失败时，直接验证假设。 |
| Core | `subtract-before-you-add` | 先删冗余，再加新结构。 |
| Core | `minimize-reader-load` | 缩短从入口到答案的距离，减少隐藏状态和只有一个调用方的包装。 |
| Core | `outcome-oriented-execution` | 改造按目标结构收敛，不为过渡状态留下临时兼容层。 |
| Core | `experience-first` | 产品取舍优先考虑用户体验。 |
| Core | `exhaust-the-design-space` | 对新交互或架构选择，先做 2 到 3 个方案对照。 |
| Core | `build-the-lever` | 用可重复的脚本、生成器或技能替代手工步骤，让评审者也能复查。 |
| Architecture | `model-the-domain` | 用状态机、类型或表表达规则，减少散落的条件判断。 |
| Architecture | `boundary-discipline` | 在输入边界验证，内部依赖类型和纯逻辑。 |
| Architecture | `type-system-discipline` | 用类型排除不合法状态，在边界解析外部数据。 |
| Architecture | `make-operations-idempotent` | 同一操作重试或接着做，仍收敛到同一结果。 |
| Architecture | `migrate-callers-then-delete-legacy-apis` | 同一轮迁完调用方并删旧接口。 |
| Architecture | `separate-before-serializing-shared-state` | 先消除并发写入者的共享状态，必须共享才串行。 |
| Verification | `prove-it-works` | 在真实产物上验证，编译成功不是用户行为证明。 |
| Verification | `fix-root-causes` | 找到系统最早出错的位置再修。 |
| Verification | `sequence-verifiable-units` | 切成小单元，每段完成都能验证，提交顺序让评审能跟着检查。 |
| Verification | `test-behavior-not-implementation` | 测用户能观察到的行为，不绑内部写法。 |
| Verification | `explain-the-number` | 确认数字受什么限制，排除测错对象后才使用。 |
| Delegation | `guard-the-context-window` | 大批量材料给子代理，主会话保留结论而非原始数据。 |
| Delegation | `never-block-on-the-human` | 可撤销的决定先做并说明，遇到不可逆操作再暂停。 |
| Meta | `encode-lessons-in-structure` | 重复出现的规则尽量改由 lint、运行检查或脚本保证。 |

### 独立组件与宿主依赖

| 组件 | 边界 |
|---|---|
| [`poteto-agent`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/agents/poteto-agent.md) 与 [`comment-sicko`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/agents/comment-sicko.md) | 前者读完整模式后执行分派任务，不接管主流程。后者只读审查注释，通常由 `no-comments` 派出。 |
| `cursor-team-kit` 与 Cursor 内置命令 | `deslop`、`control-ui` 和 `control-cli` 来自另一个插件。`create-skill`、`/loop` 和 Cursor 自带的 `/autopilot` 不计入 pstack；pstack 的 `Babysit`、`Autopilot-full` 和 `Autopilot-stack` 是自己的 playbook。[上游依赖说明](https://github.com/cursor/plugins/blob/9e278fe4/pstack/README.md#not-shipped-here) |
| [Claude Code 适配](https://github.com/cursor/plugins/blob/9e278fe4/pstack/docs/harness/claude-code.md) | 命令加 `/pstack:` 前缀。部分 Cursor 云端工作映射到本地 worktree；确实需要 Cursor Automations、云端专有能力或没有对应记录的 Bugbot 步骤时，适配说明会跳过并报告。不是所有流程都与 Cursor 等价。 |
| [Benny](https://github.com/cursor/plugins/tree/9e278fe4/pstack/automations/benny) | 随仓库提供，默认不启用，不注册成斜杠技能。依赖 Cursor Automations，从 Slack 问题报告进入分流与复现流程。 |

### Benny 的 3 个专用技能

| 技能 | 什么时候用、交什么 |
|---|---|
| [`setup-benny`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/automations/benny/skills/setup-benny/SKILL.md) | 首次设置或修改 Slack、跟踪器、仓库、分流、模型和控制入口。准备两套自动化与配置。 |
| [`triage-issue-reports`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/automations/benny/skills/triage-issue-reports/SKILL.md) | 从配置好的分流自动化进入。查阅 Slack 问题证据，按问题原因分流，在跟踪器查重，只在符合条件时建票，在原线程给一份结论。 |
| [`reproduce-and-fix-issues`](https://github.com/cursor/plugins/blob/9e278fe4/pstack/automations/benny/skills/reproduce-and-fix-issues/SKILL.md) | 从配置好的复现自动化进入。先查是否有人在修或已有补丁，再用指定入口复现。只在修改范围明确、改前改后都拿到证据时开草稿 PR。 |
