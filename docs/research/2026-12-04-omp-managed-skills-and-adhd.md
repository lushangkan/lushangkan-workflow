# OMP 自动学习 Skill 全量盘点与 `adhd` 发散模式融合方案

> 核查时间：2026-12-04
> 核查来源：
> - 本机 `~/.omp/agent/managed-skills/`（50 个）、`~/.omp/agent/skills/`（2 个）、`~/.omp/agent/imported-skills/`（46 个）
> - `UditAkhourii/adhd@ea3c6f99fe039ca7a7a78cfad5faec3a59257e38`（`skills/adhd/SKILL.md`，215 行）

## 1. OMP 自动学习到的 50 个 `managed-skills` 完整分类清单

OMP 在日常会话中沉淀了 **50 个 `managed-skills`**。按“是否属于跨项目通用开发工作流能力”分为 4 类：

### A 类：通用 Workflow / 跨平台开发能力（5 个，建议合入或抽取进 workflow）

| Skill 名称 | 行数 | 当前功能 | 建议处置 |
|---|---|---|---|
| `upstream-workflow-diff` | 55 | 按三层（已发布 / 已合并未发版 / draft PR 评论区）比对上游仓库与本地 fork 差异，产出分级迁移建议 | **直接合入本仓库 `skills/`**，专门服务 `submodules/matt-skills` 同步上游更新 |
| `upstream-skills-diff` | 57 | 与 `upstream-workflow-diff` 高度重复（针对 agent-skills 仓库的上游 diff） | 与 `upstream-workflow-diff` **合并为 1 个**，不保留重复入口 |
| `windows-pwsh` | 53 | 原生 Windows PowerShell 执行铁律（UTF-8 Console 解码、`$LASTEXITCODE`、单引号 JSON、`curl.exe`、不把 Linux/WSL 命令硬套原生 Windows） | **直接合入本仓库 `skills/`**，补齐 Windows + Linux 双平台开发防坑 |
| `omp-multimodel-party-preflight` | 38 | 多模型圆桌会前检查：不靠名字猜模型绑定、必须从 transcript 核验实际运行模型与 `resolvedModelIsFallback`、限制讨论角色递归派子代理、外部页面视作数据 | **抽取核心条款融入 `orchestrate-agents` 与跨提供商核验**（不照搬整份 OMP/SoulHub 绑定文件） |
| `model-subagent-smoke-test` | 30 | 并行对各提供商子代理跑只读冒烟测试，区分模型 ID 失效、路由未选模型与 reasoning 模型小预算吞正文 | **可选合入本仓库 `skills/`**（手动触发），配置新模型或排查跨提供商核验故障时使用 |

### B 类：本机其他目录发现的 2 个高价值关联 Skill

| 来源目录 | Skill 名称 | 行数 | 价值与建议 |
|---|---|---|---|
| `~/.omp/agent/imported-skills/` | `c4-architecture` | 296 | 完整的 **C4 模型 Mermaid 架构图规范**（Context / Container / Component / Dynamic / Deployment）。正好对应我们第 3 步定的“`setup-workflow` 大项目架构图用 C4 + Mermaid”，**直接收编或纳入统一同步**，无需重写。 |
| `~/.omp/agent/skills/` | `tsk-coordinator` | 150 | 多 Agent 协调器 Skill。不照搬 `tsk` 看板绑定，但可吸收 2 条实战做法进 `orchestrate-agents`：①无人值守开工前一次性批处理要齐所有人工权限/凭据并现场跑探针；②审查发现按“可能性 × 影响”分 Keep/Drop 两栏分诊。 |

*(注：`imported-skills/` 中其余 45 个主要是飞书 `lark-*` 套件 28 个、营销/SEO 7 个、`plannotator-*` 3 个、`agent-browser`、`brainstorming`、`find-skills`、`sandbox-sdk`、`writing-great-skills`，保持原状按需使用，不混入核心开发工作流。)*

### C 类：本机环境、宿主机与特定工具排障经验（45 个，留在 OMP `managed-skills` 作环境记忆，不进通用 workflow 仓库）

| 分组 | 数量 | 完整清单 |
|---|---|---|
| **Herdr TUI/GUI 定制与排障** | 9 | `herdr`、`herdr-app`、`herdr-core`、`herdr-app-local-fonts`、`herdr-markdown-side-preview`、`herdr-omp-notification-diagnosis`、`herdr-over9k-windows-safety`、`herdr-sidebar-session-title`、`herdr-t3-inbox-default-integration` |
| **Agent 宿主与记忆配置排障** | 12 | `agy-hindsight-dual-bank-verification`、`agy-hindsight-windows-install`、`debug-codex-stream-error`、`export-opencode-chat-markdown`、`manus-studio-migration-preflight`、`manus-studio-terminal-identity-boundary`、`manus-studio-terminal-workload-verification`、`manus-studio-windows-config-audit`、`omp-agy-acp-version-check`、`omp-cpa-live-connection`、`omp-model-discovery-config`、`omp-wsl-windows-helium-browser`、`plannotator-tui` *(共 13 个)* |
| **网络代理与异地组网** | 5 | `cpa-dual-egress-network-diagnosis`、`easytier-mihomo-windows-stun`、`easytier-toml-secure-mode`、`mihomo-tailscale-bypass`、`naive-local-socks-front-chain` |
| **桌面 / WSL / 硬件 / 字体 / 音视频脚本** | 18 | `amd-combo-bios-offline-analysis`、`computer-use`、`deb-electron-pak-deep-unpack`、`fonttools-cascadia-misans-merge`、`mac-camera-ssh-fifo-test`、`nerd-font-patch-dual-install`、`niri-cursor-placement`、`niri-layer-hotplug-vram-diagnosis`、`node-readline-streamed-output-redraw`、`physical-cachyos-wsl-host-access`、`pot-appimage-niri-compatibility`、`restore-wsl-tpm-ssh-agent`、`sunshine-moonlight-negative-coordinates`、`tencent-obs-v4l2loopback-compatibility`、`windows-mba-pulseaudio-ondemand`、`windows-npm-lockfile-powershell-json`、`wsl-windows-desktop-capture`、`wslg-ibus-native-wayland-test-result` |

*(核对：A 类 5 个 + C 类 9 + 13 + 5 + 18 = 50 个，全部覆盖，无遗漏。)*

---

## 2. `UditAkhourii/adhd` 源码拆解与融入 `meeting-with-agent` 的设计

### 2.1 它到底解决什么问题

`UditAkhourii/adhd`（`skills/adhd/SKILL.md`）不是时间管理工具，而是**并行隔离的扩散性思维引擎（Parallel Divergent Ideation）**——专门打破大模型“总是先吐出前 3 个最安全、最平庸的教科书答案”的过早收敛惯性。

核心机制有 4 条硬设计：

1. **发散与批判机械隔离（必须派并行隔离子代理）**：在同一个上下文里写“先别批判”没用；必须并行派发 3–5 个**互相看不到彼此输出**的子代理，每个子代理只拿一个认知视角（Frame）和禁令“**禁止给出前 3 个所有人都想得到的常规答案，禁止评价和排序**”。
2. **15 个跨领域认知视角库**：
   - 工程/约束类：`hardware engineer`、`regulator`、`competitor trying to break it`、`logistics`、`inversion`（反推如何必然失败再取反）、`$0 budget, 1 hour`、`remove the load-bearing assumption`（拿掉默认固定前提）、`3am on-call`。
   - 跨界野路子类：`10-year-old`、`biology`、`game design`、`markets`、`infinite budget, 10 years`、`speedrunner`、`ant colony`。
   - 配比规则：代码/架构问题选 4 个工程/设计视角 + 1 个野路子视角；开放产品问题混合选取，跨会话轮换。
3. **强制收敛、显式排坑、拒绝把选择瘫痪丢给用户**：
   - 回收后按**底层思路聚类**（不按表面关键词），按三轴打分（新颖度 0.35 + 可行性 0.40 + 契合度 0.25）。
   - **专门标出“诱人陷阱”**（看似聪明但有隐性成本、伪省钱、不可扩展、过早抽象的方案），写一句踩坑原因并剔除。
   - 严禁丢出 20 个点子让人自己选；强制收敛成 **2–4 个精选候选**（标注 `★ 非显而易见但可行`），对 Top 2–3 深化出固定三栏：**怎么工作（4–8 句）+ 最可能失败的承重风险 + 开发者第一步具体动作**，最后加 1 个打破边界的 Provocation 问题。
4. **成本门与按风险缩放**：
   - 完整跑一次约 6–10 次子代理调用（默认 5 视角 × 6 想法 + 深化 3 个），明确**按风险缩放**（小命名 3×4，大产品/架构 5×6），新候选开始重复现有思路时立刻停止不凑数。

### 2.2 如何作为可选模式融入 `meeting-with-agent`

不把 `adhd` 做成常驻自动触发的独立重 Skill，而是作为 **`meeting-with-agent` 的可选子模式（扩散性思维探索模式）**，放在 `skills/meeting-with-agent/divergent-ideation.md` 按需披露：

| 维度 | 融入方式 |
|---|---|
| **触发条件** | **默认关闭**。只在两种情况触发：①用户明确说“发散一下 / ADHD 模式 / 探索更多可能”；②会议中遇到**开放、高影响、多解**的关键决策时，AI 主动提议一次（说明约 4–8 次子代理调用开销），用户同意后才跑。 |
| **与 `arena` 的分工** | **`divergent-ideation`（`adhd`）管“概念发散”**：还没想到足够好的方向，用多视角并行子代理打破思维定势，产出 2–4 个精选方向 + 承重风险 + 第一步。<br>**`arena` 管“方案竞技”**：方向或题目已定，让 2–3 个不同提供商模型各自写出完整设计/代码方案，再由跨厂商评委打分并嫁接精华。 |
| **输出适配** | 完全遵守 `attention-control`：主输出先给 **2–4 个精选方案（含推荐项与 `★` 非显而易见项）+ 诱人陷阱清单**，完整聚类池折叠在后面或写入会议记录，避免方案墙造成理解过载。 |
