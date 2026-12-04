# `superpowers` 与 `get-shit-done (GSD)` 多任务 / 多 Agent 深度源码拆解

> 核查基准：
> - `obra/superpowers@22f0b463e7a5e579904dd6211a520321035526f7`（15 个 Skill）
> - `gsd-build/get-shit-done@bdcaab2c752d9a33a1a1ca9acf3a3c81fb991815`（32 个 Agent、80+ Workflow、60+ Reference）
>
> 全部结论来自直接阅读一手源码，聚焦**多任务拆解、波次并行、子代理驱动、防压缩失忆、跨模型核验与共享笔记**，对照草稿 [workflow-v3-draft.md](../workflow-v3-draft.md) 评估可吸收的机制。

## 1. 两套框架的定位与设计取舍

| 维度 | `obra/superpowers` | `gsd-build/get-shit-done (GSD)` | 与我们草稿的关系 |
|---|---|---|---|
| **多任务形态** | 单计划内分小任务（`subagent-driven-development` 逐任务新子代理 + `dispatching-parallel-agents` 独立问题并行） | 多阶段（Phase）× 多波次（Wave）× 波次内多 Plan 并行，带 `/gsd:manager` 总控台 | 我们要的是轻量版波次并行 + 总协调，不要 GSD 整套 SDK |
| **防失忆机制** | 计划级本地账本 `<workspace>/progress.md`（记 commit 范围 + `Ruling:` 裁决 + 延后小项） | `.planning/` 整套状态文件（`STATE.md`、`ROADMAP.md`、`PLAN.md`、`SUMMARY.md`）+ git 提交兜底检测 | 直接印证并强化我们的 `.workflow/<issue-slug>/progress.md` |
| **上下文预算** | **全走文件交接**（brief 文件、report 文件、review-package diff 文件）；严禁把历史摘要贴进派单 prompt | **按窗口分级读取**（`<500k` 只读 frontmatter/摘要）；做阶段前 MCP 工具 Schema 审计 | 极高价值，直接解决多 Agent 长会话上下文爆炸 |
| **跨提供商审查** | 本身主要按任务难度分模型档位（便宜→标准→最强） | `workflows/review.md` 自动探测本机 CLI（`gemini`/`codex`/`claude`/`opencode` 等），跳过自身提供商后串行调用并汇总 | 给我们的跨提供商交叉核验提供了具体工程落法 |
| **代码量与复杂度** | 轻量（15 个 Skill + 少量 bash 辅助脚本） | 极重（`execute-phase.md` 单文件 1802 行 + 自研 `gsd-sdk` CLI） | 学 GSD 的防坑逻辑，绝不搬它的重型状态机 |

## 2. `obra/superpowers` 多任务与多 Agent 核心实现

### 2.1 防上下文污染与“42k 历史粘贴灾难”治理（`subagent-driven-development`）

1. **所有大块交接走文件，不贴进对话**：
   - 每个任务拆出独立 `task-N-brief.md`（需求唯一事实源）、`task-N-report.md`（子代理写完整报告，对话里只回状态 + commit + 一行测试摘要 + 隐患）和 `review-package`（脚本导出 `git log + diff --stat + diff -U10` 到文件，审查者一次 `Read` 读完，不污染总协调上下文）。
   - 明确警告：真实会话中把前序任务总结反复贴进后续派单 prompt，曾把单次派单撑爆到 **42,000 字符（99% 是重复历史）**。新子代理只需拿：本任务 brief 路径、相邻接口契约、全局约束、当前相关避坑指针。
2. **禁止子代理套娃派发（no-subagents contract）**：
   - 实现子代理严禁自行派发辅助代理或审查代理。真实踩坑记录：实现子代理自己派审查者，导致每个任务白跑双份审查。
3. **开工前强制做接口冲突预检（`references/preflight.md`）**：
   - 派发第 1 个任务前，总协调必须扫一遍所有任务的 `Files` 与 `Interfaces`（Produces vs Consumes），画一张“共享文件/接口对照表”写进账本；发现矛盾先以 spec 为准裁决再开工。禁止只写一句“检查通过”糊弄。

### 2.2 抗压缩账本与“裁决不卡死”原则

1. **账本高于对话记忆**：对话压缩会抹掉总协调的记忆，真实事故里最昂贵的错误是“压缩后把已经做完的一整串任务重新派发了一遍”。压缩后只信账本 `progress.md` + `git log`，不信模型回忆。
2. **裁决不卡死（Rulings, not stalls）**：执行中遇到计划小歧义或非破坏性冲突，总协调按 spec 拍板，并在账本里记一行 `Ruling: <决定> — <原因> — <错了的代价>` 继续推进，**绝不每做完一个子任务就停下来问“要不要继续”**；只为四类硬边界停下来问人（不可逆/破坏性操作、安全敏感操作、越出工作树的外溢动作如合并/推公共分支/发布、计划彻底损坏只能瞎猜）。
3. **修复循环 3+2 阶梯升级与 5 轮断路器（`references/fix-loop.md`）**：
   - Minor 发现不进修复循环，直接记入账本留到收尾统一处理。
   - Critical / Important 进修复循环，上限 **5 轮**：
     - 第 1–3 轮：继续找原实现子代理修（保留上下文），每轮只重审增量 diff（`FIX_BASE..HEAD`），不准顺手乱逛。
     - 第 4–5 轮：换**全新子代理 + 更强一档模型**接管（“前任试了 N 次卡住了，读 report 接手”），破除原代理的思维盲区。
     - 第 5 轮仍未收敛：**断路器跳闸**，停止死循环，总协调结合全局裁决（挂起/修补接口并记 `Ruling:`）。
4. **交付前证据铁律（`verification-before-completion`）**：
   - 凡宣称“测试通过/构建成功/子代理已完成”，必须在当前消息里新鲜跑完验证命令并核对输出与 VCS diff，**绝不凭子代理自报“DONE”就放行**。

### 2.3 独立问题并行扇出（`dispatching-parallel-agents`）

- 明确并行门槛：仅在 2 个以上故障/子系统互不关联、无共享写入状态时才同轮并行派发；如果修 A 可能连带影响 B、或需全局排障，则强制串行。
- 每个并行 prompt 必须四要素齐备：聚焦范围、自包含上下文、写边界约束、明确返回格式。

## 3. `get-shit-done (GSD)` 多任务与多 Agent 核心实现

### 3.1 波次（Wave）并行调度与真实踩坑护栏（`workflows/execute-phase.md`）

GSD 的核心执行模型是**把相互独立的计划分到同一 Wave 并行，有依赖的分到下一 Wave 串行**。源码里沉淀了 5 条极具含金量的真实踩坑护栏：

1. **同波次 `files_modified` 交集自动降级（防并发撞车安全网）**：
   - 每波开工前，检查同波次所有子任务声明修改的文件列表。只要任意两个子任务哪怕**只重叠 1 个文件**，立即报警并**仅对该波次自动降级为串行执行**，不让两个 worktree 撞出合并冲突。
2. **多 worktree 派发避开 `.git/config.lock` 竞争**：
   - 同波次有 2+ 个带 `isolation="worktree"` 的后台子代理时，**不要在同一次调用里同时执行多条 `git worktree add`**，避免 `.git/config.lock` 锁冲突；逐个错峰派发（均后台运行），创建完成后它们依然真正并行执行。
3. **Git Submodule 与 Worktree 冲突的精准绕行**：
   - 仅当某个子任务的 `files_modified` 与 `.gitmodules` 中的 submodule 路径相交时，才对该子任务关闭 worktree 隔离（改为串行主树执行）；不碰 submodule 的同波次任务仍保持 worktree 并行。（注意：我们的新架构正好要引入 `submodules/matt-skills`，这条踩坑经验直接救命！）
4. **崩溃恢复门（`safe_resume_gate` + 孤儿 worktree 清理）**：
   - 开工前先扫一次 `git log`：如果已经存在该子任务的提交但进度/SUMMARY 缺失，立刻停下提供恢复选项，防止重复派工；同时清理上次异常退出遗留的死锁孤儿 worktree。
   - 明确**不依赖运行时完成回调信号**：如果子代理其实已经提交代码、写完报告，但平台丢失了完成信号，总协调通过检查 git 与文件系统状态兜底认定完成。
5. **共享状态写权归总协调**：
   - 子代理 prompt 明确写死：`Do NOT update STATE.md or ROADMAP.md`——所有全局进度表由总协调在波次汇总后统一写入（与我们第 4 步已定的 `progress.md` 单写权完全一致）。

### 3.2 跨提供商外部 CLI 交叉审查（`workflows/review.md`）

- 自动探测本机已安装的其他 AI CLI（`gemini`、`codex`、`claude`、`opencode`、`qwen`、`cursor` 以及本地 Ollama/LM Studio/llama.cpp）。
- 根据当前运行环境环境变量自动识别自身提供商并跳过自己（保证审查独立性）。
- **通过 stdin 管道传 prompt 文件**（防止 shell 注入），并按顺序依次调用外部 CLI（避免同时并发触发限流），把各家审查意见汇总成单一 `REVIEWS.md`。

### 3.3 上下文预算治理与知识沉淀（`context-budget.md`、`note.md`、`extract-learnings.md`、`manager.md`）

1. **阶段前 MCP 工具 Schema 审计**：指出一个常被忽视的隐性杀手——每个启用的 MCP 服务器每轮都会向模型注入数千到 2 万+ token 的工具定义，多子代理扇出时会成倍放大开销；长任务开工前建议关掉本阶段不用的重型 MCP（如无 UI 时关掉 browser MCP）。
2. **上下文退化早警信号**：列出三个实测退化信号——“静默部分完成（文件存在但语义漏实现）”“措辞变空泛（开始写‘适当处理’‘按标准模式’）”“跳过协议步骤”。
3. **跨阶段知识流（`note.md` → `extract-learnings.md` → `graduation`）**：
   - `note.md`：零摩擦捕获灵感/问题，不追问，一行确认。
   - `extract-learnings.md`：阶段完成后从产物提炼 4 类结构化条目（Decisions / Lessons / Patterns / Surprises，每条带来源），支持可选写入外部记忆 MCP（我们本机正好有 Hindsight！），并带 `Graduated:` 标记防止重复提炼。
4. **总控台批量确认（`manager.md`）**：把“可并行后台跑的计划/执行”和“需要人参与的讨论”打包成一个合并 `Continue` 选项，减少人反复点确认的次数。

## 4. 对照我们草稿：最值得吸收的 6 项硬核防坑机制

以下 6 项均不需要引入重型框架，直接用轻量规则融入我们草稿里已有的 `orchestrate-agents`、`code-review` 和 `to-tickets`：

| 编号 | 借鉴来源 | 融入我们草稿的位置 | 具体带来的工程价值 |
|---|---|---|---|
| **S1** | `superpowers` 文件交接 + 禁贴历史 + 禁子代理套娃 | `orchestrate-agents` | 子任务要求与大 diff 走文件（`.workflow/<issue-slug>/tasks/`），子代理回报只回摘要与指针；严禁把前序历史粘贴进新子代理 prompt；严禁实现子代理自己再派审查或辅助子代理。 |
| **S2** | `superpowers` 开工前接口冲突预检 + `GSD` 同波次 `files_modified` 交集自动降级 | `orchestrate-agents` + `to-tickets` | 每张小任务声明 `files_modified` 与 `Produces/Consumes` 接口；波次开工前先查接口一致性和文件重叠——同波次只要有文件重叠，该波次自动降级串行；碰到 git submodule 路径的任务自动避开 worktree 隔离。 |
| **S3** | `superpowers` 抗压缩账本 + `Ruling:` 裁决不卡死 + `GSD` 崩溃恢复门 | `.workflow/<issue-slug>/progress.md` + `orchestrate-agents` | 压缩或续跑时以 `progress.md` + `git log` 为唯一事实源（提交在但进度缺失时先核对恢复，不重派）；非破坏性小歧义按 spec 拍板并记 `Ruling:` 继续跑，只在四类不可逆/外溢边界停下来问人。 |
| **S4** | `superpowers` 3+2 阶梯修复循环与 5 轮断路器 | `orchestrate-agents` | 审查打回后：Minor 直接记账本留到收尾；Critical/Important 前 3 轮原代理增量复审，第 4–5 轮换全新子代理 + 更强模型接手，5 轮未收敛断路器跳闸由总协调裁决，彻底消除死循环。 |
| **S5** | `GSD` 外部 CLI 自动探测 + stdin 传参 + 跳过自身提供商 | `code-review` + GitHub Issue 级交叉核验 | 为跨提供商交叉核验补齐具体执行路径：优先用宿主多模型子代理；宿主不支持异构模型时，自动探测本机其他 AI CLI（`gemini`/`codex`/`claude`/`opencode` 等），跳过自身提供商，用文件/stdin 传入评审包并回收结论。 |
| **S6** | `superpowers` 交付前新鲜实证铁律 + `GSD` 阶段前检查退化信号 | `implement` + `orchestrate-agents` | 总协调不凭子代理自报“完成”放行，必须核对 git diff 与新鲜测试输出；收尾时顺手把 `notes.md` 里高价值的跨项目教训沉淀到 ADR 或 Hindsight 记忆。 |

## 5. 明确不照搬的部分

1. **不照搬 GSD 的重型 `.planning/` 体系与 `gsd-sdk` CLI**：GSD 为了支撑 80+ workflow 引入了完整 Node SDK 和十几种状态文件，维护成本极高；我们保持“GitHub Issue（大进展）+ `.workflow/<issue-slug>/{progress.md,notes.md}`（小进展与避坑）+ `docs/adr/`（架构决策）”的极简三件套。
2. **不照搬 `superpowers` 的“单任务串行绝不并行”**：`superpowers` 的 `subagent-driven-development` 强制逐任务串行（把并行留在 `dispatching-parallel-agents`）；我们结合 GSD 的 **Wave 波次模型**——无文件重叠的同波次任务并行，有依赖或文件重叠的串行。
3. **不照搬 GSD 的 32 个细分 Agent 定义**：我们只保留清晰的角色分工（总协调、并行实现子代理、跨提供商审查/核验代理、零提示黑盒体验代理），按需传模型与 brief，不维护几十份重复的 Agent prompt。
