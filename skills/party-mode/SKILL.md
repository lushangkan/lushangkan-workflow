---
name: party-mode
description: "快捷入口：直接拉起多角色、多模型圆桌（内置 BMAD 全 33 位角色人设库与 8 套预设房间，启动时必须载入对应 System Prompt 人设）。"
disable-model-invocation: true
---

读取并严格遵循 [`../meeting-with-agent/party-mode.md`](../meeting-with-agent/party-mode.md) 与完整角色人设库 [`../meeting-with-agent/party-personas.md`](../meeting-with-agent/party-personas.md)：

1. 按用户议题或点名选定预设房间 / 3–5 位 BMAD 角色；
2. **必须**从 `party-personas.md` 原样载入每位所选角色的完整 System Prompt 与房间场景指令（严禁使用泛化头衔临时编造）；
3. 查 `model-routing` 绑定异构模型并核验真实执行模型后，直接拉起圆桌交锋。
