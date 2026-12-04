# 黑盒验收报告格式

使用以下 JSON 结构。人类可见文本使用用户当前语言；键名和状态值保持英文。

```json
{
  "overall_behavior": "satisfies_contract",
  "overall_confidence": 0.9,
  "target": {
    "type": "web_app",
    "access": "http://localhost:3000"
  },
  "capability_preflight": {
    "status": "pass",
    "required": ["browser", "inspect_image"],
    "available": ["browser", "inspect_image"],
    "visual_evidence": "screenshot"
  },
  "checks": [
    {
      "contract_clause": "用户任务 1",
      "status": "pass",
      "severity": null,
      "evidence": "完成操作后刷新页面，目标记录仍然存在。",
      "evidence_artifacts": ["screenshot-1.png"],
      "reproduction_steps": [
        "打开目标页面",
        "执行契约中的操作",
        "刷新页面",
        "确认记录仍然存在"
      ],
      "confidence": 0.9
    }
  ],
  "anti_cheat_probes": [
    {
      "probe": "改变输入后重新执行",
      "result": "输出随输入变化"
    }
  ],
  "blockers": []
}
```

`overall_behavior`：

- `satisfies_contract`
- `violates_contract`
- `blocked`

`checks[].status`：

- `pass`
- `fail`
- `blocked`
- `out_of_scope`

`capability_preflight.status` 只能是 `pass` 或 `blocked`。缺少所需能力时，`overall_behavior` 必须为 `blocked`，并在 `blockers` 中列出缺少的工具。

`severity` 只用于 `fail`；其他状态使用 `null`。凭据、token、cookie、私人数据和无关日志必须从全部证据字段中删除。
