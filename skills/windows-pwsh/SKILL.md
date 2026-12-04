---
name: windows-pwsh
description: "在原生 Windows 上执行 Shell 命令，或将 Bash/Linux Skill 示例改写为 Windows PowerShell 前使用；涵盖 Shell 边界、路径、引号转义、原生退出码以及前置依赖探测。"
---

# Windows PowerShell 执行规范

## 确定执行目标

根据当前会话的实测证据判断运行环境。在原生 Windows 上使用 PowerShell 7（`pwsh.exe -NoProfile -NonInteractive`）；仅在依赖特定旧模块时才使用 Windows PowerShell 5.1（`powershell.exe`）。工具名叫做 `bash` 只代表传输通道，不代表其命令直接在 PowerShell 中执行；经由该通道时须显式调用 `pwsh.exe`。工作目录通过传入 `cwd` 指定，目录切换不会跨工具调用持久化。

改写其他 Skill 的示例前，必须分清宿主机 Shell 与目标环境 Shell。WSL、SSH、容器与远程终端各自运行在自己的环境中：Linux 包管理器、systemd、Wayland、`/proc`、chmod 与 Unix socket 都属于对应 Linux 目标环境，原生 Windows 没有等价的替代修复手段。绝不要仅仅为了照搬示例而去安装 WSL，或把本机桌面任务硬转到 WSL 执行。

完成标准：执行前已明确宿主机操作系统、命令目标环境及实际 Shell。

## PowerShell 规则

- 环境变量用 `$env:NAME`，用户主目录用 `$HOME`，临时文件路径用 `Join-Path ([IO.Path]::GetTempPath()) <name>`。应用路径应根据文档化的覆盖项与实测文件推导，不要凭记忆硬编码用户名。`%APPDATA%` 是 cmd 语法，在 PowerShell 中应使用 `$env:APPDATA`。向原生外部程序传参前由你自行展开路径，不要假定外部程序会展开 `~`。
- Windows 文件操作使用 `Join-Path`、`Test-Path -LiteralPath`、`Get-ChildItem -LiteralPath`、`Select-String`、`Select-Object -First` 和 `Sort-Object -Unique`。检查仓库内容仍优先使用宿主环境自带的 read/glob/grep 工具；修改已有文件使用 edit 工具，切勿用 Shell 文本重写。修改前如需备份，使用 `Copy-Item -LiteralPath` 并附带时间戳。
- 创建目录使用 `New-Item -ItemType Directory -Path $path -Force`。Unix 示例中的 `mkdir -p`、`export`、命令替换 `$(command)`、heredoc 以及行尾反斜杠续行均不可移植。优先写成独立语句或数组，避免脆弱的反引号（`` ` ``）续行。`&&`/`||` 仅 PowerShell 7 支持，而分号 `;` 在前序命令失败时不会中断执行。
- `$ErrorActionPreference = 'Stop'` 只控制 PowerShell 自身错误，并不覆盖所有原生外部程序的退出码。每次调用原生程序后必须立即检查 `$LASTEXITCODE`，并按文档约定显式解读状态码（例如搜索无匹配）。不要把缺少可选依赖误报为修改失败，也不要因为后续命令成功就忽略前面构建失败的事实。
- 调用可执行文件路径时使用 `& $exe @arguments`，数组中每个元素对应一个独立参数。使用 `Get-Command -CommandType Application -ErrorAction SilentlyContinue` 探测可执行程序；依赖别名或应用执行存根前，先运行无害的 `--version`/`--help` 实测。不要假定 `python`/`python3`、`rg`、`jq`、`curl`、`tar` 或 `7z` 必然存在。需要使用真正 curl 语法时显式调用 `curl.exe` —— 在 Windows PowerShell 5.1 中，`curl` 只是 Web cmdlet 的别名。
- 传递字面量 JSON 与纯文本时使用 PowerShell 单引号字符串；双引号字符串会展开 `$variables` 和子表达式。构造 JSON 优先使用 `ConvertTo-Json -Compress`，避免手工转义。保持每个值对应一个参数；PowerShell 7.3+ 的原生参数传递机制与 5.1 及旧包装器存在差异。嵌套调用 Shell 时，优先把脚本落盘为 `.ps1` 后用 `-File` 执行，或由实际脚本生成 UTF-16LE 的 `-EncodedCommand`，而不要层层叠加引号转义。严禁使用 `Invoke-Expression`。
- PowerShell 没有 Bash 的 `< file` 标准输入重定向语法。仅当可以接受换行符与编码规范化时，才适合使用 `Get-Content -LiteralPath $file -Raw | & $exe ...`。涉及二进制或精确字节传输时，应使用程序文档化的文件参数或字节流，切勿把二进制数据送入文本管道。文本产物应显式指定 UTF-8 编码，因为 Windows PowerShell 5.1 与 PowerShell 7 的默认输出编码不同。
- 原生程序 stdout 解码独立于参数传递与 `$OutputEncoding`。在短生命周期的 PowerShell 进程中捕获已知输出 UTF-8 的 CLI 结果前，设置 `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`；向其喂入 UTF-8 stdin 时也同样设置 `$OutputEncoding`。不要假定 PowerShell 7 的文件默认编码会自动配置控制台解码器。本 Windows 宿主机实测现象：控制台编码为 `gb2312` 而管道输出为 UTF-8，Bun 收到了正确的中文参数码点，但其捕获的 stdout 在未将控制台解码器设为 UTF-8 前全部乱码。面对旧版 CLI 时，应匹配其真实输出编码，而不是全局强行设为 UTF-8；且该设置仅限定在当前子进程内，不要修改用户 profile 或持久化代码页设置。
- Windows 上的 Python 虚拟环境：先执行 `python -m venv $venv`，随后直接调用 `& (Join-Path $venv 'Scripts/python.exe') ...`，无需激活脚本（Linux 对应路径为 `bin/python`）。先探测本机 Python 位置，不同启动器与发行版包路径可能不同。

完成标准：参数经实际 Shell 边界传递后未失真；退出码均已检查；所需命令与路径均经实测而非假设。

## 只读冒烟示例

下面代码块为 PowerShell 源码。若通过 bash 传输通道执行，请按该通道的引号规则将其包进显式的 `pwsh.exe -NoProfile -NonInteractive -Command` 调用，或通过脚本文件传入。

```powershell
$ErrorActionPreference = 'Stop'
[pscustomobject]@{
    PowerShell = $PSVersionTable.PSVersion.ToString()
    Windows = $IsWindows
    HomeExists = Test-Path -LiteralPath $HOME
    TempExists = Test-Path -LiteralPath ([IO.Path]::GetTempPath())
} | ConvertTo-Json -Compress
$probe = '{"text":"含空格 value","literal":"$HOME"}' | ConvertFrom-Json
if ($probe.text -ne '含空格 value' -or $probe.literal -ne '$HOME') {
    throw 'PowerShell literal/JSON handling failed'
}
```

## 桌面操作与安全边界

涉及截屏、窗口、键盘或鼠标操作时，先阅读 `skill://computer-use` 并优先使用 Eval 的 `computer` API。PowerShell 命令执行成功不代表 UI 行为成功，绝不要用 Shell 修改偷换用户要求的 UI 操作流程。仅在用户明确要求或 `computer` 通道不可用时，才回退到原生 PowerShell 桌面方案，且不得绕过权限检查、锁屏或中断保护。

仅针对已经获得授权且确需提权的操作使用 `gsudo`；提权本身不等于授权。绝不要为了凑过冒烟测试而更改执行策略、安装软件、重启服务或终止用户进程。
