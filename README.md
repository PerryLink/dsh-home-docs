<div align="center">

# dsh-home-docs

**面向 DeepSeek Harness 的离线家庭证件、保单、质保、车检与租房合同档案库插件：5 套高频家庭预设、号段自动脱敏、SHA-256 附件去重与 90/30/7 天分级到期 `.ics` 日历提醒。**

**简体中文** | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [市场详情](docs/MARKET-zh.md)

</div>

> **双轴隐私边界**：执行隔离为 `Plugin Local-Only`（全部档案严格保存在本机离线 JSON 库，`.tmp -> rename` 原子替换，零 Docker、零云端上传）；端到端数据边界为 `Egress: Unknown (Host-Managed)`（入库时即对敏感证件号/保单号自动掩码脱敏，仅返回脱敏摘要至宿主 LLM 上下文）。

`dsh-home-docs`（Cordis 行 ID `perrylink-home-docs`）零运维、纯本地运行，围绕家庭高频易过期文件（证件、商业保单、家电质保、车检与交强险、租房合同）提供多成员归档、保单关键条款解析、SHA-256 附件去重与幂等 `.ics` 日历提醒导出。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-home-docs
```

2. 确认 profile 中已挂载 `perrylink-home-docs`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-home-docs'
```

3. 装完后第一句试试：

> 帮我把爸爸的百万医疗险和家用车年检记录录进家庭档案库，检查未来 90 天内哪些证件或保单快到期了，并导出一个可导入手机日历的 `.ics` 提醒文件。

卸载可执行 `dsh plugin --profile <name> remove dsh-home-docs`。

## 核心能力

- **5 套高频家庭预设**：原生内置 `id_card`（证件）、`insurance_policy`（保单）、`warranty`（质保）、`vehicle_inspection`（车检与交强险）、`lease_contract`（租房合同）。
- **敏感号段自动掩码 + SHA-256 去重**：入库自动对身份证号/保单号脱敏保存；关联本地附件时计算 SHA-256，防止同一份 PDF 重复建档。
- **保单文本关键条款解析**：自动抽取承保机构、脱敏保单号、起止日期、年缴保费、等待期、免赔额与核心免责条款。
- **90 / 30 / 7 天分级到期预警与 `.ics` 导出**：按 `expired / urgent_7d / soon_30d / upcoming_90d / safe` 五级预警，生成固定幂等 `UID` 的 RFC 5545 `.ics` 文件。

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

本插件无需必填运行时配置项，默认随 `cordis.patch.yml` 自动挂载：

```yaml
- insert:
    - id: perrylink-home-docs
      name: 'dsh-home-docs'
```

## 安全边界与兼容性

- **自动号段脱敏与纯离线存储**：证件号与保单号入库即掩码；零 Docker、零云端上传，`.tmp -> rename` 原子落盘。
- **非理赔/法律意见**：保单条款抽取结果仅作家庭整理速览，正式理赔与法律效力以保险合同原件为准。
- **互操作**：可与 `dsh-ingest`（纸质扫描件 OCR）、`dsh-cal`（日历直写）及 `dsh-dida`（续费待办提醒）协同使用。
- **兼容版本**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）；Node.js `^24.22.3 || >=26.13.1`。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。市场详情见 [docs/MARKET-zh.md](docs/MARKET-zh.md) 与 [docs/MARKET-en.md](docs/MARKET-en.md)。
