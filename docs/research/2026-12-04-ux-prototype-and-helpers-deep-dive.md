# 原型、BMAD UI/UX 设计定型与 `sharpen`/`how`/`why` 一手源码拆解

> 核查基准：
> - `bmad-code-org/BMAD-METHOD@c978bf8542c3f13f734dc70356266d40514c3a94`（`skills/method/bmad-agent-ux-designer/` 与 `docs/plan/design-ux-and-architecture.md`）
> - `cursor/plugins@aa9d1df` 下的 `pstack`（`playbooks/prototype.md`、`playbooks/visual-parity.md`、`skills/sharpen`、`skills/how`、`skills/why`）
> - `gsd-build/get-shit-done@bdcaab2`（`workflows/sketch.md`、`workflows/ui-phase.md`）
> - 本机已安装的 `~/.agents/skills/design-artifact/` 与 `~/.agents/skills/html-prototype/`

## 1. UX 设计风格先行与渐进式原型闭环（BMAD + pstack + GSD 对比）

三套框架在“写正式代码前怎么通过原型把风格和体验定死”上高度互补：

| 环节 | BMAD (`sally-ux-designer`) | pstack (`prototype` + `visual-parity`) | GSD (`sketch` + `ui-phase`) |
|---|---|---|---|
| **触发时机** | **UX 先于架构**：涉及界面的项目，在系统架构前先定 UX 和视觉方向，小改动直接跳过 | 凡能靠跑起来分辨的设计/交互分叉，直接做原型，不靠嘴聊 | 先聊 3 题定情绪/参考站点/核心动作，再把设计拆成 2–5 个具体视觉问题逐个出图 |
| **多方向对比** | `color-themes.md` 出 4–6 套带 WCAG 对比度徽章的配色；`design-directions.md` 出 3–6 套视觉人格完全不同的同屏对比（非简单换色） | `exhaust-the-design-space`：把 2–3 个变体放进**同一个切换器**（按钮/快捷键切换），截图对比后给推荐 | 第 1 轮出**跨度大**的 2–3 个变体（单 HTML 内置 Tab 切换）；支持跨变体 **cherry-pick 混搭**，第 2 轮在选中方向内微调 |
| **状态与真实感** | `key-screens.md` 为 2–4 个核心页面做交互 HTML，内置**状态切换栏**（有数据 / 空状态 / 加载 / 报错 / 明暗模式）+ 桌面/手机切换，禁用 lorem ipsum | 独立临时目录用最轻 HTML/CSS/JS 快速产出，**反转常规洁癖**（速度优先，明确声明原型可丢弃，不写生产架构与单测） | 复用技术调研里的真实字段名与目标技术栈限制（至少 1 个变体走技术栈阻力最小路径），保留所有落选变体只给胜出者打 ★ |
| **风格锁定产物** | 两份同行契约文档：**`DESIGN.md`**（YAML frontmatter 存机器可读 Token：colors/typography/rounded/spacing/components + 正文规则）与 **`EXPERIENCE.md`**（流程、全状态、无障碍）。**原型与文档冲突时以文档为准** | 产出 = 决策结论 + 一次性样品路径，正式构建交给 Feature | 锁定为 `UI-SPEC.md`，并用 `ui-checker` 审查，后续规划器不得擅自改样式 |
| **旧界面迁移** | `ux-audit` 6 维评审旧界面 | **`visual-parity`**：先冻结各状态截图基线，严禁改基线凑通过，按组件并行迁移直到像素 diff 为 0 | — |

### 与本机已有 Skill 的关系（不重复造轮子）

本机 `~/.agents/skills/` 已装有极高质量的 **`design-artifact`**（防 AI 模板腔、双主题 Token 机制、排版与微文案规范）和 **`html-prototype`**（区分静态 Mockup 与可交互 Prototype、键盘无障碍、真实状态建模）。因此我们**不需要重写 HTML 渲染指令**，只需在流程层补齐：

1. **项目前“先定风格 → 渐进式多变体原型 → 锁定 `DESIGN.md`”的轻量闭环**（融入 `ux-design-principles` + 升级 `prototype`）；
2. **明确文档高于原型代码**：原型放在独立临时目录（或 `prototype/<name>` 分支），只带走锁定后的 `DESIGN.md`（Token 与风格约束）和体验结论，生产代码按正式工程标准重做；
3. **旧 UI 迁移场景按需启用 `visual-parity` 规则**：先锁截图基线，再以图像 diff 验收，禁止改基线。

## 2. pstack 三个轻量辅助 Skill 源码拆解（总共仅 46 行）

| Skill | 源码行数 | 核心实现机制 | 解决什么日常痛点 | 与我们现有体系的关系 |
|---|---|---|---|---|
| **`sharpen`** | 16 行 | 不扩大任务范围，只在**把任务变深**前回答 4 题：①顶级专家还会多做什么 ②最原始的一手材料是什么 ③用什么具体方法/工具 ④除人机对话外什么外部证据证明对了；再重写提示词，并要求能实验的直接做原型 | 需求太浅、怕 AI 交出泛泛而谈的平庸回答 | 与 `meeting-with-agent` 互补：`meeting-with-agent` 靠多轮提问理清“做什么”，`sharpen` 一键把已有任务“拔高到专家深度” |
| **`how`** | 21 行 | 派 1 个只读子代理一次性探索代码库，按“给资深工程师建立心智模型”的标准讲清架构、运行流和模块归属（该放哪层），主会话直接呈现不大幅重写 | 接手陌生模块、改代码前想快速摸清运行流和归属，同时不想撑爆主会话上下文 | 本仓库目前缺失；极适合配合我们的非项目答疑和项目开工前摸底 |
| **`why`** | 9 行 | **从历史记录而非当前代码回答**：强制查 git commits、PR 讨论和 ADR，逐条引用作者原话，严格区分“记录原文”与“Agent 推断”，记录没写就直说无答案 | 追查“为什么当初选了这个方案”“这个诡异阈值怎么来的”“回归从哪开始”，防止 AI 看代码瞎编理由 | 与我们 `setup-workflow` 的 **ADR + 聊天精简记录**天然形成读写闭环（写入靠 ADR，追查靠 `why`） |

## 3. 建议并入 [workflow-v3-draft.md](../workflow-v3-draft.md) 的具体方案

1. **升级 `ux-design-principles` + `prototype`（吸收 BMAD + pstack + GSD 精华，复用本机 `design-artifact` / `html-prototype`）**：
   - **项目前风格锁定流程**：涉及 UI 的新项目/大界面模块，在技术架构定型前先跑一轮“方向与原型收敛”：
     1. **第 1 轮（大跨度选方向）**：调用 `design-artifact` + `html-prototype`，在临时目录产出单文件交互 HTML，内置**一键切换条对比 2–4 个视觉人格截然不同的方向**（真实内容、明暗切换、WCAG 对比度标识）；支持用户选定或跨变体混搭（cherry-pick）。
     2. **第 2 轮（细化定稿 + 状态切换）**：对核心承载界面做 1:1 交互原型，内置**实时状态切换栏**（有数据 / 空状态 / 加载中 / 报错 / 桌面与手机视口），迭代确认直到风格与交互预期完全贴合。
     3. **落盘锁定 **`DESIGN.md`****（参考 BMAD `design-md-spec.md` 的 YAML frontmatter Token + 精简规则正文），体验流程与边界状态写入 spec（或 `EXPERIENCE.md`）。正式开发时所有实现子代理直接消费 `DESIGN.md`，原型源码明确声明为一次性可丢弃。
   - **旧 UI 迁移附加条款**（吸收 pstack `visual-parity`）：涉及视觉对齐迁移时，先冻结各状态截图基线并禁改基线，用图像 diff 校验。
2. **收编轻量版 `sharpen`、`how`、`why`（3 个独立小 Skill，设 `disable-model-invocation: true` 零常驻负载）**：
   - 放在本仓库 `skills/` 下，各 10–25 行，全部保持用户主动触发（零上下文税），其中 `why` 显式优先读取项目的 `docs/adr/`、`CONTEXT.md` 与 git 历史。
