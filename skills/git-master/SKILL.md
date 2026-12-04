---
name: git-master
description: "凡涉及提交代码或排查 Git 历史的任务必须使用。涵盖原子提交、暂存、提交信息规范、rebase、squash、fixup/autosquash、blame、bisect、reflog、git log -S/-G，以及解答‘这段代码是谁写的’或‘什么时候加入的’等问题。除非用户明确要求执行 Git 操作，否则普通代码编辑不要使用。"
---

# Git Master

当用户要求操作 Git 历史或解答 Git 历史相关问题时使用本 Skill。操作必须严谨、克制、以事实为依据：在做出任何推断之前，先读取仓库当前状态。

## 本地提交规范

在本工作流中，提交信息必须使用 Conventional Commits 风格的前缀，例如 `fix:`、`feat:`、`docs:`、`chore:`、`refactor:`、`test:` 或 `ci:`。

若仓库近期历史风格与本规则冲突，保留本 Skill 的原子拆分与安全检查原则，但优先采用本工作流要求的前缀格式。

## 模式判定（Mode Gate）

先对请求归类：

- `COMMIT`：暂存并提交本地变更。
- `REBASE`：执行 rebase、squash、fixup、autosquash、重排、拆分或任何改写分支历史的操作。
- `HISTORY`：回答某处代码在何时、何地、由谁、为何修改，或定位具体提交。
- `STATUS`：仅查看分支、diff 或工作区状态，不做任何改动。

除非用户明确要求，否则绝不执行 commit、rebase、push、force-push、reset、stash-pop 或删除操作。如果请求仅是调查历史，汇报查证结果后即停止。

## 事实基线（Ground Truth）

在工具允许的前提下，并行采集以下独立事实：

```bash
git status --short
git diff --stat
git diff --staged --stat
git branch --show-current
git log -30 --oneline
git log -30 --pretty=format:%s
git rev-parse --abbrev-ref @{upstream}
git merge-base HEAD origin/main
git merge-base HEAD origin/master
```

缺少 upstream 或不存在 `main`/`master` 均属正常情况。回退到当前可用的基准分支，或如实报告缺失信息；绝不把查询失败当作结论依据。

## PR 正文证据附件

当 PR 正文需要附带截图或终端 PNG 时，遵循仓库参考文档 `docs/reference/github-attachment-upload.md`。唯一允许的托管路径是经过身份验证的 GitHub Web 附件上传流程（GitHub user attachments）；绝不将临时图片提交进仓库，绝不使用 GitHub Releases 存放 PR 证据，也绝不使用第三方图床。严禁在日志中输出浏览器 Cookie、CSRF Token、S3 表单字段或上传请求头。

## 提交模式（Commit Mode）

只提交用户要求的变更，完整保留无关的未提交改动。

1. 从近期提交历史识别提交信息风格，沿用仓库主流的表达模式、语言和大小写习惯；但在本工作流中，最终提交信息仍须遵循“本地提交规范”的前缀格式。
2. 审阅完整 diff，而不只看文件名；将用户的无关改动与本次要求提交的变更剥离。
3. 按行为、模块和可回滚性划分原子提交组；实现代码与其直接对应的测试放在同一组。
4. 不相关的关注点优先拆为多个提交。仅当所有改动构成不可分割的单一行为，或用户明确要求合并为单个提交时，才使用单提交。
5. 按路径或 hunk 精准暂存，确保每次提交只包含对应的原子组。
6. 每次提交前，核对 `git diff --staged --stat` 及足够详细的已暂存 diff，确认分组准确无误。
7. 按要求的前缀风格提交，并在每次提交后运行 `git log -1 --oneline` 确认。

分组原则：

- 除非不可分割，否则将不同功能、模块、生成产物、配置、文档以及纯测试变更拆开提交。
- 若省略生成文件会导致仓库状态不一致，则将生成文件与产生它的源码改动一并提交。
- 绝不把失败的改动或无关变更夹带进一个大提交中。

最终汇报：列出所有提交哈希、提交信息，以及剩余未提交的文件。

## 变基模式（Rebase Mode）

改写历史属于具有共享影响的高风险操作。

- 绝不对 `main`、`master`、`dev`、发布分支或受保护分支执行 rebase 或历史改写，除非用户明确指明了该具体操作。
- 若提交可能已经推送到远端，执行强推前必须先征得同意，且只能使用 `--force-with-lease`，严禁使用裸 `--force`。
- 若工作区存在未提交改动，变基前必须妥善保护；不要在存在冲突的情况下盲目执行 `stash pop`，须先检查变动内容。
- 处理 fixup 时，优先使用 `git commit --fixup=<hash>`，再配合 `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash <base>`。
- 遇到冲突时，阅读冲突文件并按代码意图解决，切勿盲目选择 ours/theirs。
- 变基出错时，优先执行 `git rebase --abort`；仅在向用户说明恢复路径后才使用 reflog 恢复。

历史改写完成后，运行相关测试（或至少执行项目成本最低的冒烟检查），并展示从基准提交到 `HEAD` 的新分支提交记录。

## 历史排查模式（History Mode）

按问题类型选用对应的 Git 工具：

- `git log -S "text"`：查找某个精确字符串出现次数发生变化的提交。
- `git log -G "regex"`：查找 diff 中触及匹配正则的行的提交。
- `git blame -L start,end -- file`：定位指定行区间最后一次由谁修改。
- `git log --follow -- file`：追踪单个文件跨重命名的完整历史。
- `git show <hash>`：查看疑似相关提交的具体内容。
- `git bisect`：在具备确定性通过/失败校验命令以及已知好/坏边界时，二分定位首个引入缺陷的提交。
- `git reflog`：找回或解释近期本地历史指针的变动。

回答时必须附带确切的命令证据：提交哈希、标题、文件路径，以及相关的行号或 diff 上下文。若证据不足以定论，明确说明哪些部分尚未证实。

## 安全检查

执行任何写入 Git 历史的操作前，确认以下条件全部满足：

- 明确当前所在分支。
- 摸清所有未提交的脏改动。
- 明确上游分支与推送状态（或显式标注为未知）。
- 所执行操作严格匹配用户请求。
- 明确回退路径（`rebase --abort`、reflog 哈希，或未触碰的工作区状态）。

结束任务前：

- 针对改动行为或历史操作运行最相关的可用验证。
- 如实汇报通过的命令以及未能运行的命令。
- 明确说明最终工作区状态。
