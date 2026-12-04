---
name: orchestrate-agents
description: "解耦式多 Agent 总协调器：基于 .workflow/<issue-slug>/{progress.md,notes.md} 按波次并行调度子任务，依据 model-routing 路由优势模型，执行文件/worktree 隔离与 3+2 修复断路器，并将跨提供商核验结果（涉及交互时叠加零提示黑盒验收）写入父 GitHub Issue。"
disable-model-invocation: true
---

# 多 Agent 总协调（Orchestrate Agents）

协调多个并行执行子代理，端到端交付一个大功能或 **GitHub Issue**。**总协调器只负责规划、派发、核验与状态维护——绝不亲自编写主业务代码。**（若只是单次会话即可搞定的单一明确小任务，请直接用 `/implement`。）

## 1. 起飞前准备与崩溃恢复

1. **定位状态文件：** 打开 `.workflow/<issue-slug>/progress.md` 与 `notes.md`，以及对应的 spec、`CONTEXT.md`、相关 `docs/adr/` 和 `DESIGN.md`（如有 UI）。
2. **信账本和 `git log`，不信上下文记忆（防压缩失忆）：**
   - 若 `progress.md` 已将某任务标为完成，通过 `git log` 复核后**绝不重复派发已完成任务**。
   - **安全恢复闸门（源自 `get-shit-done`）：** 若 `git log` 中已出现某进行中任务的提交，而 `progress.md` 仍显示未完成，先暂停并完成对账（收尾、回滚或续做），再决定是否派发新 worker，防止重复施工。
   - 派发前先清理上次崩溃遗留的孤立锁定 worktree。
3. **一次性批量拿全常驻授权（源自 `tsk-coordinator`）：** 在无人值守或多波次执行开始前，趁用户在场一次性索取所有必需的人工权限、凭据或审批，并用一次低成本探针逐一验证可用。绝不擅自推断合并或推送权限。
4. **吞吐量检查点与起飞前接口扫描（源自 `pstack` + `superpowers`）：**
   - 核验 `progress.md` 中的 4 项吞吐量检查点（阻塞性前置步骤、独立工作流、共享可变状态拆分、最小安全拆解粒度）。
   - 在 `progress.md` 中建立显式的**接口与文件冲突表**，逐对检查所有共享接口（`Produces` 对比 `Consumes`）或共享文件的子任务。对照 spec 化解矛盾，并在 Wave 1 开始前将每条裁决记录为 `Ruling: <decision> — <why> — <cost if wrong>`。

## 2. 波次派发规则

按顺序执行各个 Wave。在每个 Wave 内部：

1. **同波次 `files_modified` 重叠闸门（源自 `get-shit-done`）：** 两两检查当前 Wave 内所有子任务。只要任意两个子任务的 `files_modified` 重叠了哪怕一个文件，立即记录告警并**自动将该 Wave 降级为串行执行**，从源头杜绝合并冲突。
2. **Git Submodule 的 worktree 安全规则（源自 `get-shit-done`）：** 若存在 `.gitmodules` 先读取之。只要某子任务的 `files_modified` 与任一 submodule 路径相交，就对该子任务关闭 worktree 隔离、直接在工作树上串行执行；同波次中不涉及 submodule 的兄弟任务继续保留 worktree 隔离。
3. **错峰创建 worktree：** 在同一 Wave 内启动 2 个及以上带 worktree 隔离的后台子代理时，错开 `git worktree add` 的派发时机（避免并发争抢 `.git/config.lock`）；worktree 就绪后各 worker 并行执行。
4. **优势模型路由：** 按每个子任务的类别查 `model-routing`（`ui-ux` → Gemini、`deep-logic` → OpenAI、`architecture` → 仅高杠杆卡位用 Claude、`quick-explore` → DeepSeek），并按模型家族调整提示词写法。通过元数据或运行记录核验实际执行的模型。
5. **精简文件交接（防 42k 历史膨胀，源自 `superpowers` + `pstack`）：**
   - 将每个子任务的完整任务书写入 `.workflow/<issue-slug>/tasks/T<N>-brief.md`，并指定汇报文件路径 `T<N>-report.md`。
   - **每个 worker 启动提示词的第一行必须原样为：**
     `Read <abs-path-to-worker-discipline.md> and .workflow/<issue-slug>/notes.md before anything else.`
   - 只传递：任务书路径、精确的相邻接口（`Produces`/`Consumes`）、相关的 `notes.md` / `Ruling:` 指针、`DESIGN.md` 路径（如有 UI）以及汇报文件路径。**严禁将前面任务累积的冗长历史贴进后续派发中。**
   - Worker **严禁**修改 `progress.md`（总协调器是唯一写入者），也**严禁**自行派生子代理或代码审查者（禁止递归派发契约）。

## 3. 持续推进、裁决记录与实证核查

- **做裁决，不卡壳（源自 `superpowers`）：** 绝不在任务间隙停下来问“要不要继续？”。遇到轻微歧义直接对照 spec 拍板，将 `Ruling: <what> — <why> — <cost if wrong>` 追加到 `progress.md` 后继续推进。**仅在触及以下四条硬边界时暂停并请示人类：**
  1. 不可逆或破坏性操作；
  2. 安全敏感操作；
  3. 超出当前 worktree 的外部副作用（合并、推送到共享分支、部署、公开发布）；
  4. spec/计划本身残缺矛盾，继续往前只能靠猜。
- **凭真实产物验收（不轻信自报）：** 当 worker 完成时（或若完成信号丢失，直接检查 git 与文件系统状态），必须核验真实的 `git diff`、新鲜的测试输出以及 `T<N>-report.md`。绝不轻信一句孤零零的 `DONE`。
- **只追加的 `notes.md`：** 将 worker 新发现的环境坑、构建陷阱或约束以**仅追加**方式合入 `.workflow/<issue-slug>/notes.md`（若旧记录过时，通过追加新条目加实证覆盖，严禁重写历史）。

## 4. 单任务审查与 3+2 修复断路器

每个子任务落地后：
1. 对 `BASE..HEAD` 运行 `/code-review`（将 diff 存成文件传入；只要可用就选跨提供商模型）。**Minor** 级别问题记入 `progress.md` 为 `T<N>: minor (deferred): <one-liner>`——minor 永不进入修复循环。
2. 任何 **Critical / Important** 缺陷或 spec 缺口进入修复循环（上限 **5 轮**）：
   - **第 1–3 轮：** 恢复或重新派发原实现 worker，原样附上审查发现，且仅针对 `FIX_BASE..HEAD` 做定向复审。
   - **第 4–5 轮：** 升级派发给**更强模型的全新子代理**（“原实现者连续 N 轮修复失败；请阅读报告文件并全面接手修复”）。
   - **第 5 轮断路器：** 立即终止循环。对照 spec 做全局裁决：对有争议或非承重问题记一条 `Ruling:` 挂起到终审；或下达一条结构性 `Ruling:` 为下游任务解阻。严禁静默丢弃问题。
3. 在 `progress.md` 中更新 `T<N>: complete (commits <base7>..<head7>)`，随即进入下一个 Wave。

## 5. 大进展收口（GitHub Issue 跨提供商核验）

当父 **GitHub Issue** 下的所有 Wave 全部完成时：

1. **跨提供商实证核验（非 UX 与 UX Issue 均强制执行）：**
   - 对 `merge-base..HEAD` 使用**非实现提供商**（或按 `model-routing` 走外部 CLI 兜底）跑一次整分支 `/code-review`。所有行为结论都必须附真实命令/测试/探针输出，并实证主安全假设成立。
2. **零提示黑盒验收（当该 Issue 涉及用户交互时）：**
   - 按 `docs/agents/verification.md` 启动真实应用并跑通 doctor 检查，随后运行 `/black-box-acceptance`（零功能提示、非实现方视觉/交互模型）。凡出现用途理解偏差或操作犹豫点，必须优化修复后再收口。
3. **将核验记录写入 GitHub Issue（`gh issue comment <n>`）：**
   - 开头为 `reviewed by <verifier-provider/model> (implementer: <implementer-provider/model>)`，随后列出结论、实际核验的命令/交互面，以及 `## Attention`（残留风险、延后处理的 minor 列表与 `Ruling:` 汇总）。
4. **记忆晋升与交回人类：**
   - 将 `notes.md` 中具有长期价值的跨任务教训（半年后依然成立的规律）晋升到 `docs/adr/` 或 Hindsight（`hindsight_ingest_document`）；丢弃一次性临时笔记。若发现过时的 Hindsight 记忆，用 `Correction: <topic>` 更正。
   - **停在待合并状态（merge-ready）。** 将 PR 列表、`Ruling:` 清单、延后 minor 与核验评论链接交回用户——**最终合入永远由人类拍板**。

---

Sources: Synthesized from `obra/superpowers` (`subagent-driven-development`, `dispatching-parallel-agents`, `verification-before-completion`), `gsd-build/get-shit-done` (`execute-phase`, `review`), `cursor/plugins/tree/main/pstack` (`poteto-mode`, `feature`, `autopilot-stack`, `interrogate`, `show-me-your-work`), `code-yeongyu/oh-my-opencode` (`orchestration`), and local `tsk-coordinator` / `omp-multimodel-party-preflight`.
