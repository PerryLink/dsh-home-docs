# dsh-home-docs

[![npm version](https://img.shields.io/npm/v/dsh-home-docs?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-home-docs)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-home-docs?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-home-docs?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的离线家庭证件、保单、质保、车检与租房合同档案库插件：内置 5 套高频家庭预设、多成员视图、号段自动脱敏、SHA-256 附件去重归档与 90/30/7 天分级到期 `.ics` 日历提醒，零 Docker 开箱即用。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only`（全部家庭证件、保单与合同台账严格保存在本机离线库，零 Docker、零云端上传）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（入库时即对敏感证件号/保单号自动掩码脱敏，仅返回脱敏摘要至宿主 LLM 上下文）。

## 简介

`dsh-home-docs`（Cordis 行 ID `perrylink-home-docs`）面向家庭主理人与租房族。相比需要自建 Docker + PostgreSQL + Redis 的 Paperless-ngx，本插件零运维、纯本地运行，直接围绕中国家庭最高频的 5 类易过期文件（证件、商业保单、家电数码质保、车检与交强险、租房合同）提供开箱即用的多成员归档、保单关键条款（保费/等待期/免赔额/免责条款）解析、SHA-256 附件去重与 90/30/7 天分级到期 `.ics` 日历提醒导出。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-home-docs
```

2. 确认 profile 中已挂载 `perrylink-home-docs`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-home-docs'
```

### 装完后第一句试试

> 帮我把爸爸的百万医疗险和家用车年检记录录进家庭档案库，检查未来 90 天内哪些证件或保单快到期了，并导出一个可导入手机日历的 `.ics` 提醒文件。

卸载请执行 `dsh plugin --profile <name> remove dsh-home-docs`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **5 套高频家庭预设**：原生内置 `id_card`（证件）、`insurance_policy`（家庭保单）、`warranty`（家电质保）、`vehicle_inspection`（车检与交强险）、`lease_contract`（租房合同）。
- **敏感号段自动掩码 + SHA-256 去重**：入库自动对身份证号/保单号脱敏保存；关联本地附件时计算 SHA-256，防止同一份 PDF 重复建档。
- **保单文本关键条款解析**：`homedoc_parse_policy` 自动抽取承保公司、脱敏保单号、起止日期、年缴保费、等待期、免赔额与核心免责条款。
- **90 / 30 / 7 天分级到期预警与 `.ics` 导出**：按 `expired / urgent_7d / soon_30d / upcoming_90d / safe` 五级预警，一键生成标准 RFC 5545 `.ics` 文件导入苹果/安卓/Outlook 日历。

## 工作原理

档案库以本地 JSON 文件存储，每次写入均走 `.tmp → rename` 原子替换；到期检查以 ISO 日期做确定性整数天差计算；`homedoc_sync_reminders` 按设定提前天数生成幂等 `UID` 的日历事件，重复导入手机日历不会产生重复提醒。

## 命令、工具与界面

插件注册 5 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `homedoc_add_record` | R1（本地写入） | 按 5 套家庭预设录入记录，自动掩码号段并做附件 SHA-256 去重 |
| `homedoc_check_expiring` | R0（只读） | 按 90/30/7 天与已过期分级检查指定成员或分类的临期证件与保单 |
| `homedoc_parse_policy` | R0（只读） | 从保单文本抽取承保机构、保费、等待期、免赔额与核心免责条款 |
| `homedoc_search` | R0（只读） | 按关键词、家庭成员、预设分类或标签检索家庭档案 |
| `homedoc_sync_reminders` | R1（本地写入） | 生成 90/30/7 天续期提醒并可选导出离线 RFC 5545 `.ics` 日历文件 |

## 配置

```yaml
- insert:
    - id: perrylink-home-docs
      name: 'dsh-home-docs'
```

## 安全边界、权限与已知限制

- **自动号段脱敏**：证件号与保单号入库即掩码（仅保留头尾少量字符），降低误传完整身份证号的风险。
- **纯离线无外联**：绝不上传家庭证件与保单至第三方云盘。
- **非理赔/法律意见**：保单条款抽取结果仅作家庭整理速览，正式理赔以保险合同原件为准。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **导出的 `.ics` 文件反复导入手机日历会出现重复日程吗？**
  不会。每条提醒都生成固定幂等 `UID`，日历客户端会自动更新而非重复新建。
- **扫描版纸质保单怎么提取文字？**
  先经 `dsh-ingest` 本地 OCR 提取文本，再交给 `homedoc_parse_policy` 解析入库。
- **需要部署 Docker 或数据库吗？**
  不需要，纯 Node 24 本地离线即装即用。

## 生态与互操作

可与 `dsh-ingest`（纸质证件/保单 OCR）、`dsh-cal`（日历直写）及 `dsh-dida`（续费待办提醒）协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-home-docs`
<!-- /automd:footer -->
