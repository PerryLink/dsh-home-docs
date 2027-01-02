# dsh-home-docs 实拍分镜与采集计划（待本机实拍）

本文件用于规划 DSH Desktop 市场展示所需的 3 张 `1440×900` 实拍图（均须使用虚构/脱敏证件与保单样本，严禁暴露真实身份证号、保单号或住址）。**在真实 PNG 落盘前，11 语 README 严禁嵌入占位 `<img>` 块。**

## 采集目标目录

- 本机暂存目录：`C:\dshcap\dsh-home-docs\`
- 仓库落盘目录：`docs/assets/`

## 3 图分镜规划

| 序号 | 文件名建议 | 画面内容 | 脱敏与验收要点 |
| :---: | :--- | :--- | :--- |
| 1 | `01-plugin-installed.png` | DSH Desktop 插件列表页中已启用的 `dsh-home-docs`（`perrylink-home-docs`）卡片与 5 个工具清单 | 确认版本号 `0.1.2`、Apache-2.0 清晰可见，隐藏本机路径用户名 |
| 2 | `02-policy-and-masking.png` | 对话中调用 `homedoc_parse_policy` 与 `homedoc_add_record`，展示虚构保单关键条款抽取与自动掩码后的编号 | 确认保单号与证件号均呈现掩码状态，SHA-256 附件去重标记清晰 |
| 3 | `03-expiry-ics-export.png` | 调用 `homedoc_check_expiring` 与 `homedoc_sync_reminders`，展示 90/30/7 天分级预警及 `.ics` 导出结果 | 画面清晰呈现五级预警分类与生成的幂等 UID `.ics` 提醒摘要 |
