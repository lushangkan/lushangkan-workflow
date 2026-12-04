---
name: windows-pwsh
description: "Use before executing shell commands on native Windows or adapting Bash/Linux skill examples to Windows PowerShell; covers shell boundaries, paths, quoting, native exit codes, and prerequisite discovery."
---

# Windows PowerShell execution

## Select the execution target

Detect the current runtime from session evidence. On native Windows use PowerShell 7 (`pwsh.exe -NoProfile -NonInteractive`); use Windows PowerShell 5.1 (`powershell.exe`) only for modules requiring it. A tool named `bash` is a transport, not evidence that its commands execute in PowerShell. Invoke `pwsh.exe` explicitly through that transport. Use a supplied `cwd`; directory changes do not persist across tool calls.

Before adapting another skill, distinguish the host shell from the target shell. WSL, SSH, containers and remote terminals run their own commands: Linux package managers, systemd, Wayland, `/proc`, chmod and Unix sockets stay on that Linux target. Native Windows has no equivalent repair for those facilities. Do not install WSL or redirect a host-desktop task to WSL solely to execute an example.

Completion: identify host OS, command target and shell before execution.

## PowerShell rules

- Environment variables: `$env:NAME`; home: `$HOME`; temporary files: `Join-Path ([IO.Path]::GetTempPath()) <name>`. Derive application locations from documented overrides and observed files, not a remembered username. `%APPDATA%` is cmd syntax; in PowerShell use `$env:APPDATA`. Expand paths yourself before passing them to native programs; those programs need not expand `~`.
- Use `Join-Path`, `Test-Path -LiteralPath`, `Get-ChildItem -LiteralPath`, `Select-String`, `Select-Object -First`, and `Sort-Object -Unique` for Windows file operations. The harness's read/glob/grep tools remain preferred for repository inspection. Use edit for existing-file mutations, never shell text rewriting. Backup copies use `Copy-Item -LiteralPath` with a timestamp before the edit.
- Create a directory with `New-Item -ItemType Directory -Path $path -Force`. `mkdir -p`, `export`, command substitution `$(command)` in Unix examples, heredocs and trailing backslash continuations are not portable. Prefer separate statements or arrays over fragile backtick continuations. `&&`/`||` require PowerShell 7; a semicolon does not stop on failure.
- `$ErrorActionPreference = 'Stop'` controls PowerShell errors, not every native exit code. Check `$LASTEXITCODE` immediately after each native invocation. Interpret documented statuses (for example a search with no matches) explicitly. Do not report an absent optional dependency as a failed mutation, or ignore a failed build because a later command succeeded.
- Invoke an executable path using `& $exe @arguments`, where each array item is one argument. Discover executables with `Get-Command -CommandType Application -ErrorAction SilentlyContinue`. Test a harmless `--version`/`--help` before relying on an alias or app-execution stub. Do not assume python/python3, rg, jq, curl, tar or 7z exist. Use `curl.exe` when curl syntax is intended; `curl` is a web cmdlet alias in Windows PowerShell 5.1.
- Use single-quoted PowerShell strings for literal JSON and text; double-quoted strings expand `$variables` and subexpressions. Prefer `ConvertTo-Json -Compress` over hand-escaped JSON. Preserve one argument per value; PowerShell 7.3+ native argument passing differs from 5.1 and legacy wrappers. For nested shells use an existing `.ps1` with `-File`, or UTF-16LE `-EncodedCommand` generated from the actual script, rather than stacking quote escapes. Do not use `Invoke-Expression`.
- PowerShell has no Bash `< file` stdin syntax. `Get-Content -LiteralPath $file -Raw | & $exe ...` is appropriate only when line ending/encoding normalization is acceptable. For binary/exact-byte transfers use a documented file option or byte streams; do not pipe binary data through a text pipeline. Use explicit UTF-8 for text artifacts; Windows PowerShell 5.1 and PowerShell 7 have different output-encoding defaults.
- Native stdout decoding is separate from argument passing and `$OutputEncoding`. Before capturing output from a known UTF-8 CLI in a short-lived PowerShell process, set `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`; set `$OutputEncoding` likewise when feeding UTF-8 stdin. Do not assume PowerShell 7's file defaults configure the console decoder. Observed on this Windows host: console encoding was `gb2312` while pipeline output was UTF-8; Bun received correct Chinese argument code points but its captured stdout was corrupted until the console decoder was set to UTF-8. Match a legacy CLI's actual output encoding instead of forcing UTF-8 globally. Keep this setting scoped to the child process, not user profiles or persistent code-page settings.
- Python venv on Windows: `python -m venv $venv`, then `& (Join-Path $venv 'Scripts/python.exe') ...`; activation is unnecessary. Linux uses `bin/python`. Discover Python first. Launchers and distribution packages may differ.

Completion: arguments survive the actual shell boundary; exit codes are checked; required commands and paths are observed rather than assumed.

## Read-only smoke example

The following block is PowerShell source. Through the bash transport, wrap it in an explicit `pwsh.exe -NoProfile -NonInteractive -Command` call with quoting appropriate to that transport, or pass a script file.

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

## Desktop and safety boundary

For screenshots, windows, keyboard or mouse, read `skill://computer-use` and use Eval's `computer` API first. PowerShell shell success does not prove UI success. Never replace a requested UI workflow with shell mutations. Use native PowerShell desktop fallback only when explicitly requested or after the computer route is unavailable, without bypassing permissions, a lock screen or interruption.

Use `gsudo` only for an already authorized operation that actually requires elevation. Elevation is not authorization. Do not change execution policy, install software, restart services, or terminate user processes to make a smoke test pass.
