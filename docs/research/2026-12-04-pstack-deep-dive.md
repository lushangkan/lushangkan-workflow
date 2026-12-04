# pstack 0.15.51 深度源码拆解与借鉴方案

> 核查基准：`cursor/plugins@aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb` 下的 `pstack/`（`plugin.json` 版本 `0.15.51`）。
> 全部结论来自直接阅读一手源码，对照草稿 [workflow-v3-draft.md](../workflow-v3-draft.md) 评估可借鉴写法。

## 1. 整体架构：pstack 为什么不臃肿

pstack 一共包含 **60 个顶层 Skill**（1 个总入口 + 35 个辅助 Skill + 24 个工程原则）、**22 套 Playbook** 和 **2 个专用 Agent**（`poteto-agent`、`comment-sicko`）。数量很庞大，但实际运行时上下文负载极低，靠四条设计实现：

1. **几乎全部 Skill 关闭自动注入**：60 个 Skill 中，59 个都声明了 `disable-model-invocation: true`（只有 `setup-pstack` 允许模型自动触发）。常驻系统提示几乎零膨胀，全部靠主入口 `/poteto-mode` 按场景索引按需读取。
2. **主入口按任务选 Playbook，先抄步骤进 Todo**：`/poteto-mode` 本身只有 110 行，只放“不可违背的触发规则 + 原则索引 + 模型配置读取 + Playbook 名称表”。收到任务后匹配对应 `playbooks/<name>.md`，先将步骤写入 Todo，再逐项执行；没有匹配的模板就转交 `figure-it-out` 现场设计可审计流程。
3. **`worker.md` 强制传递纪律给所有子代理**：因为规则都在斜杠 Skill 里，普通子代理读不到。pstack 规定：每派发一个子代理，提示词第一行必须是 `Read <绝对路径>/worker.md before anything else.`。`worker.md` 只有 11 行，写死底线：你是为人类干活、不能自己往上加额外门禁、遇不可逆操作才停、PR 正文上限 40 行。
4. **原则按需打开且必须挂钩决策**：24 条原则（`principle-*.md`）每条仅 12–19 行。主入口规定：只有本轮真正读过对应文件并改变了具体选择，才允许在回复中引用，杜绝空喊口号。

```mermaid
flowchart TD
    U[用户提出任务] --> M["/poteto-mode (总入口 110行)"]
    M --> P{匹配 22 套 Playbook?}
    P -->|是| PB["读取 playbooks/<name>.md 并写入 Todo"]
    P -->|否 / 跨领域大任务| F["/figure-it-out 现场设计阶段与断言"]
    PB --> EX["按触发条件读取辅助 Skill / 原则 Skill"]
    F --> EX
    EX --> SUB["派发子代理 (首行强制读 worker.md + 按角色指定模型)"]
    SUB --> VER["真实入口验证 / 跨厂商模型审查"]
    VER --> END["按 Playbook 停止点交付 (不越权合并)"]
```

## 2. 主流程（22 套 Playbook）怎么运转

按任务性质分为 5 组，每套 Playbook 只有 8–25 行，核心只定三件事：**谁负责（主会话 vs 子代理）、关键步骤、停在哪里**。

| 分组 | 包含 Playbook | 核心实现亮点 |
|---|---|---|
| **调查与排障** | `investigation`、`bug-fix`、`perf-issue`、`runtime-forensics`、`trace-forensics` | `investigation` 明确只读不改代码不开 PR；`bug-fix` 要求先在真实入口复现再排除假设；`perf-issue` 要求基线→改动→实测差值与采集文件。 |
| **实现与探索** | `feature`、`refactoring`、`prototype`、`visual-parity`、`hillclimb` | `feature` 强制先写 **4 项吞吐量检查点**（阻塞前置、独立并行流、共享可变状态拆分、最小安全拆解）再派实现；`prototype` 强调凡能靠运行分辨的分叉，先写样品实测不空谈。 |
| **计划与评测** | `multi-phase-plan`、`authoring-a-skill`、`eval` | `multi-phase-plan` 规定“计划即交付物，交完计划即停”，且每个 PR 必须同时勾齐单测、真实表面操作、性能三类框；`eval` 给出了极严格的防泄露盲测规范。 |
| **PR 推进与并行交付** | `opening-a-pr`、`babysit`、`shipping`、`autopilot-full`、`autopilot-stack` | `autopilot-full` 实行**构建与验证彻底分离**（每个 PR 一个独立 owner，验证交给没写过代码的独立 `swarm`）；`autopilot-stack` 复用同一套并行机制但**停在“验证通过且 CI 绿”，把合并权留给人**。 |
| **长任务、恢复与清理** | `autonomous-run`、`session-pickup`、`pause-safely`、`worktree-cleanup` | `session-pickup` 强令**继承已有工作和决策轨迹，不要重头重做**；`pause-safely` 要求打 `wip:` 提交并写可独立阅读的恢复说明。 |

## 3. 35 个辅助 Skill 与 24 条原则全景功能

### 3.1 入口校准与理解类（9 个）

- `setup-pstack`：探测可用模型，按预算档位（`large`/`medium`/`small`）生成角色-模型映射配置文件（含跨厂商评审池）。
- `poteto-help`：不会选入口时，根据现状推荐具体 Playbook、Skill 和可直接复制的提示词。
- `in-your-own-words`：开工前只复述 Agent 对目标和问题的理解，不行动。
- `sharpen`：把浅提示加深（补专业方法、原始材料、独立检查），不扩大范围。
- `reframe`：问题定性不清时，引入行业/邻近领域准确术语重写描述。
- `how` / `why` / `teach`：分别解决“系统怎么跑”“历史为什么这么设计”“带人真正学会”。
- `bro`：把上一条晦涩回复用纯日常大白话重述，不新增任务。

### 3.2 多 Agent 编排与多模型对抗类（4 个）

- `swarm`：标准四阶段（Frame → Fan out → Aggregate → Report）并行扇出。支持切片覆盖与同题竞速，要求结果必须是 `PASS`/`ISSUES`/`BLOCKED` 加实证，结果未按契约带 SHA 与方法时直接丢弃重跑。
- `arena`：六阶段（Frame → Fan out → Cross-judge → Pick → Graft → Verify）多模型同题竞技。**不同提供商模型并行出方案 → 另一厂商只读评委按评分表盲打分 → 选最强底稿，再手动嫁接落选者的 1–2 个亮点**。
- `interrogate`：多模型对抗审查。**铁律：只有通过实际运行命令/测试/复现脚本证明的缺陷才保留，没跑出来的一律丢弃**（风格、命名、猜测性风险不留）。
- `architect`：跨函数边界前先定类型、签名、数据形状和模块边界，再进入实现。

### 3.3 真实入口验证与风控类（7 个）

- `create-verification-skill` / `maintain-verification-skill`：访谈代码库（不烦人），为项目生成本地 `verify-<app>` Skill 和用户视角功能地图（含 Launch、Doctor 健康检查、Drive 真实操作、Evidence 证据、Cleanup 且**清理绝不删证据**）。
- `create-formal-verification-skill` / `maintain-formal-verification-skill` / `statechart`：对高代价并发/状态机代码生成 TLA+ 或 Lean 4 形式化验证，并画出指向违规状态最短路径的 Mermaid 状态图。
- `blast-radius`：发版前追查“grep 找不到的隐性破坏”（库源码、wire format、时序、下游三跳），**必须找出“这次改动之所以安全的唯一关键前提”并写一段脚本实跑证明**，把确信度标在 1–5 级量表上。
- `tdd`：仅在要求先写失败测试或存在低成本本地复现入口时，严格执行红→绿。
- `benchmark-checklist`：信任任何性能数字前，逐项核对瓶颈、参数、重复性与端到端相关性。

### 3.4 追踪、复盘与规则治理类（9 个）

- `figure-it-out`：无现成 Playbook 时，先定义可证伪的完成断言，再设计分阶段假设实验循环。
- `show-me-your-work`：用单文件 **append-only TSV**（`ts / phase / decision / why / evidence / result`）记录长任务决策轨迹；结束前做两道审计：**对照 transcript 核对轨迹真实性** + **跨厂商模型审查轨迹**，回复结尾必须带 `reviewed by <model>` 和 `Attention` 风险提示。
- `recall` / `ketchup` / `ketchup-video`：`recall` 跨会话重建背景；`ketchup` 用 100 字内人话 + 小图汇总离开期间的变化，并把等用户拍板的事项按“决定 + 推荐值 + 证据 + 风险”列齐。
- `reflect`：读完整会话 transcript，只保留 6 个月后依然有效的教训，路由到具体 Skill 修改；能用 lint/脚本强制的扔进 backlog，不写进文档。
- `correct`：Agent 重复犯同一类错（出现 2 次）时，按**架构消除 → 类型/lint 强制 → 行为测试 → 文档兜底**的顺序根治，并用真实历史错误证明新检查会失败。
- `no-prose`（`0.15.51` 新增）：审计 `AGENTS.md`/规则/Skill 里的散文，把可机械检查的规则转成代码/lint/测试后删掉对应文字，剩余散文用**盲测消融实验（完整版 vs 精简版 vs 零 Skill）**淘汰无增益废话。
- `automate-me`：从历史对话与访谈中自动提炼个人 `-mode`。

### 3.5 写作、注释与专项类（6 个）

- `unslop`（去 AI 腔）、`technical-writing`（Diátaxis + Google 风格）、`no-comments`（派 `comment-sicko` 删冗余注释、把注释里的约束升维成类型或测试）、`typescript-best-practices`、`make-bot-ui`（Cursor/Grok Bot 专用）、以及 24 条独立 `principle-*.md`（核心包括 `laziness-protocol`、`foundational-thinking`、`experience-first`、`separate-before-serializing-shared-state`、`prove-it-works`、`encode-lessons-in-structure` 等）。

## 4. 对照我们草稿：最值得吸收的 6 项硬核写法

| 序号 | pstack 机制 | 落地到我们草稿的对应位置 | 具体怎么改会明显更强 |
|---|---|---|---|
| **1** | **`worker.md` 强制首行注入 + 禁止子代理加戏** | `orchestrate-agents`（总协调） | 总协调派发每个子代理时，提示词第一行固定要求先读项目 `.workflow/<issue-slug>/notes.md` 与统一子代理纪律（不擅自加门禁、只改分配范围、遇坑写入回报、不估人类工时）。 |
| **2** | **吞吐量检查点 + 先分离共享状态**（`feature.md` + `separate-before-serializing-shared-state`） | `orchestrate-agents` 开工前 | 在派并行子代理前，强制先在 `progress.md` 写清 4 项：前置阻塞步、互不重叠的并行切片、共享可变状态如何拆开、若只派 1 个代理的原因。从源头消除合并冲突。 |
| **3** | **跨厂商模型池 + 证据驱动对抗审查**（`setup-pstack` + `interrogate` + `arena` Phase C） | `setup-workflow`、`code-review`、GitHub Issue 级交叉核验 | 1) 明确**同厂商不同模型不算跨提供商**；2) 在 `code-review` 和非 UX 任务的 GitHub Issue 交叉核验中吸收 `interrogate` 铁律：**要求核验模型跑真实命令/测试/探针脚本证明问题，没跑出实证的猜测降级标注，不拿猜测拦单**；3) 重大分叉时在 `meeting-with-agent` 中按需调用简版 `arena`（多模型出方案 + 跨厂商评委）。 |
| **4** | **项目级真实入口驱动脚手架 + 防泄露盲测卫生**（`create-verification-skill` + `eval.md`） | `setup-workflow` + `black-box-acceptance` | 1) 大项目初始化或首次验收前，给项目留一份极简“启动 + Doctor 健康检查 + 清理不删证据”的运行说明，避免黑盒模型卡在环境启动；2) 吸收 `eval.md` 的防泄露规则：零提示黑盒验收的提示词和目录名不得含预期行为、功能说明或“检查 X 是否工作”等暗示词，确保盲测真实有效。 |
| **5** | **Append-only 轨迹 + `notes.md` 信任校验**（`show-me-your-work`） | `.workflow/<issue-slug>/notes.md` + GitHub Issue 交付摘要 | 规定 `notes.md` **只追加不改写历史**（旧结论被推翻时追加新条目覆盖，保留时间与证据指针）；GitHub Issue 的最终交叉核验评论固定带首行 `reviewed by <model>` 与 `Attention` 风险点，让人一眼扫清。 |
| **6** | **高杠杆辅助 Skill 选装**（`blast-radius`、`ketchup`、`reflect`、`correct`/`no-prose`、`experience-first`） | 分别融入已有 Skill 或按需新增 | 1) 把 `experience-first`（“体验优先于实现便利，把 API/CLI 使用者和维护者都当用户”）并入 `ux-design-principles`；2) 把 `blast-radius` 的“找出并实跑证明唯一安全前提”融入非 UX 的 GitHub Issue 交叉核验；3) 后续按需增加轻量版 `reflect`（复盘会话反哺 Skill）与 `ketchup`（多子代理跑完后按 `attention-control` 风格汇总变化与待拍板项）。 |

## 5. 明确不照搬的部分（避免维护税）

1. **不照搬 60 个零碎 Skill 与 22 套 Playbook**：pstack 靠 Cursor Custom Mode 驱动大索引；我们保留“Matt 精简主线 + 少量个人控制层”的紧凑结构，避免维护成本反噬。
2. **不照搬 Cursor 专属绑定**：跳过 `environment: "cloud"`、`~/.cursor/rules/*.mdc`、`cursor-team-kit`、`/loop` 与 Benny Slack 自动化，保持跨工具（OMP / Antigravity / Claude Code）与跨平台（Windows + Linux）。
3. **不照搬 `autopilot-full` 的自动合并**：采用 `autopilot-stack` 的原则——多 Agent 并行交付并完成独立验证后**停在 merge-ready，最终合并永远由人决定**。
