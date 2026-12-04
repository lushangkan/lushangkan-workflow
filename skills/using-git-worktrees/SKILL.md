---
name: using-git-worktrees
description: "在开始需要与当前工作区隔离的功能开发前，或执行实现计划前使用——通过原生工具或 git worktree 回退方案确保存在隔离工作区。"
---

# 使用 Git Worktree（Using Git Worktrees）

## 概述

确保开发工作在隔离的工作区中进行。优先使用平台提供的原生 worktree 工具；仅在没有原生工具可用时，才回退到手动执行 `git worktree`。

**核心原则**：先检测是否已处于隔离环境，再使用原生工具，最后才回退到手动 git 命令。绝不要与宿主环境（harness）对着干。

**启动时声明**：“我正在使用 `using-git-worktrees` Skill 来配置隔离工作区。”

## 第 0 步：检测是否已处于隔离环境

**在创建任何目录之前，先检查当前是否已经位于隔离工作区中。**

```bash
GIT_DIR=$(cd "$(git rev-parse --git-dir)" 2>/dev/null && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" 2>/dev/null && pwd -P)
BRANCH=$(git branch --show-current)
```

**Submodule 防误判检查**：在 git submodule 中，`GIT_DIR != GIT_COMMON` 同样成立。在判定“已处于 worktree”之前，先确认当前并非位于 submodule 内：

```bash
# If this returns a path, you're in a submodule, not a worktree — treat as normal repo
git rev-parse --show-superproject-working-tree 2>/dev/null
```

**如果 `GIT_DIR != GIT_COMMON`（且不在 submodule 中）**：说明你已经位于一个 linked worktree 内。直接跳到第 2 步（项目初始化），**不要**再嵌套创建新的 worktree。

汇报当前分支状态：
- 位于分支上：“已处于隔离工作区 `<path>`，当前分支 `<name>`。”
- 分离头指针（Detached HEAD）：“已处于隔离工作区 `<path>`（detached HEAD，由外部管理），收尾时需要创建分支。”

**如果 `GIT_DIR == GIT_COMMON`（或位于 submodule 中）**：说明当前处于普通仓库检出目录。

先检查你的指令中是否已明确约定了 worktree 偏好；若未约定，则在创建前征求用户同意：

> “需要我为你创建一个隔离的 worktree 吗？这样可以保护你当前分支不被改动影响。”

若已有明确声明的偏好，直接遵照执行，无需重复询问。若用户拒绝创建 worktree，则在原地工作并跳至第 2 步。

## 第 1 步：创建隔离工作区

**有两种创建机制，按以下优先级依次尝试。**

### 1a. 原生 Worktree 工具（优先）

用户已同意使用隔离工作区（第 0 步）。先检查你是否具备原生创建 worktree 的能力，例如名为 `EnterWorktree`、`WorktreeCreate` 的工具，`/worktree` 命令，或 `--worktree` 参数。如果有，直接使用它并跳至第 2 步。

原生工具会自动处理目录位置、分支创建与后续清理。明明具备原生工具却手动执行 `git worktree add`，会产生宿主环境不可见也无法管理的“幽灵状态”。

仅在确实没有原生 worktree 工具时，才进入第 1b 步。

### 1b. Git Worktree 回退方案

**仅在第 1a 步不适用时使用** —— 即没有可用的原生 worktree 工具，需要通过 git 手动创建。

#### 目录选择

按以下优先级确定存放目录。用户的显式偏好始终高于观测到的文件系统现状。

1. **检查指令中是否声明了 worktree 目录偏好**：若用户已指定，直接使用，无需再问。

2. **检查项目中是否已存在本地 worktree 目录**：
   ```bash
   ls -d .worktrees 2>/dev/null     # Preferred (hidden)
   ls -d worktrees 2>/dev/null      # Alternative
   ```
   若找到则直接使用；若两者并存，优先选 `.worktrees`。

3. **若无其他指引**，默认使用项目根目录下的 `.worktrees/`。

#### 安全校验（仅限项目内本地目录）

**创建 worktree 前，必须确认该目录已被 Git 忽略：**

```bash
git check-ignore -q .worktrees 2>/dev/null || git check-ignore -q worktrees 2>/dev/null
```

**如果未被忽略**：将其加入 `.gitignore` 并提交该修改，然后再继续。

**为何至关重要**：防止意外把整个 worktree 内容提交进主仓库。

#### 创建 Worktree

```bash
# Determine path based on chosen location
path="$LOCATION/$BRANCH_NAME"

git worktree add "$path" -b "$BRANCH_NAME"
cd "$path"
```

**沙箱回退**：如果 `git worktree add` 因权限错误（沙箱拦截）失败，告知用户沙箱阻止了 worktree 创建，将改为在当前目录直接开展工作；随后在原地执行初始化与基线测试。

## 第 2 步：项目初始化

自动识别项目类型并安装/构建依赖：

```bash
# Node.js
if [ -f package.json ]; then npm install; fi

# Rust
if [ -f Cargo.toml ]; then cargo build; fi

# Python
if [ -f requirements.txt ]; then pip install -r requirements.txt; fi
if [ -f pyproject.toml ]; then poetry install; fi

# Go
if [ -f go.mod ]; then go mod download; fi
```

## 第 3 步：验证干净基线

运行测试套件，确认工作区起始状态健康：

```bash
# Use project-appropriate command
npm test / cargo test / pytest / go test ./...
```

**若测试失败**：汇报失败详情，询问用户是继续推进还是先排查原因。

**若测试通过**：汇报就绪状态。

### 汇报模板

```
Worktree ready at <full-path>
Tests passing (<N> tests, 0 failures)
Ready to implement <feature-name>
```

## 速查表

| 场景 | 处理动作 |
|------|----------|
| 已在 linked worktree 中 | 跳过创建（第 0 步） |
| 位于 submodule 中 | 按普通仓库处理（第 0 步防误判） |
| 有原生 worktree 工具 | 使用原生工具（第 1a 步） |
| 无原生工具 | 回退到 git worktree（第 1b 步） |
| `.worktrees/` 已存在 | 使用它（确认已被忽略） |
| `worktrees/` 已存在 | 使用它（确认已被忽略） |
| 两者都存在 | 选用 `.worktrees/` |
| 两者都不存在 | 查指令偏好，否则默认 `.worktrees/` |
| 目录未被忽略 | 添加至 `.gitignore` 并提交 |
| 创建时报权限错误 | 沙箱回退，改为原地工作 |
| 基线测试失败 | 汇报失败并征询意见 |
| 无 `package.json`/`Cargo.toml` 等 | 跳过依赖安装 |

## 常见错误

### 与宿主环境对着干

- **问题**：平台已提供隔离机制，却仍然手动调用 `git worktree add`
- **修正**：第 0 步检测现有隔离；第 1a 步优先交由原生工具处理

### 跳过隔离检测

- **问题**：在已有 worktree 中再嵌套创建一个 worktree
- **修正**：创建任何内容前始终先执行第 0 步

### 跳过忽略校验

- **问题**：worktree 内容被 Git 追踪，污染 `git status`
- **修正**：创建项目内本地 worktree 前，始终先运行 `git check-ignore`

### 擅自假设目录位置

- **问题**：破坏项目约定，导致目录结构混乱
- **修正**：严格遵循优先级：显式指令 > 现有项目本地目录 > 默认 `.worktrees/`

### 基线测试失败仍硬推

- **问题**：后续无法区分新引入的 Bug 和原本就存在的故障
- **修正**：如实汇报失败项，获明确许可后再继续

## 红线（Red Flags）

**严禁**：
- 在第 0 步已检测到隔离环境时再次创建 worktree
- 拥有原生 worktree 工具（如 `EnterWorktree`）却仍使用 `git worktree add` —— 这是头号大忌，有原生工具就必须用原生工具
- 跳过第 1a 步直接跑第 1b 步的 git 命令
- 未验证目录是否被忽略就创建项目内本地 worktree
- 跳过基线测试验证
- 测试失败时未经询问直接继续

**必须**：
- 始终先运行第 0 步检测
- 优先使用原生工具而非 git 回退方案
- 遵循目录优先级：显式指令 > 现有项目本地目录 > 默认目录
- 对项目内本地目录校验是否已被 Git 忽略
- 自动识别并完成项目初始化
- 验证测试基线干净通过
