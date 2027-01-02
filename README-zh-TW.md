<div align="center">

# dsh-home-docs

**面向 DeepSeek Harness 的離線家庭證件、保單、保固、車檢與租屋合約檔案庫外掛：5 套高頻家庭預設、號段自動脫敏、SHA-256 附件去重與 90/30/7 天分級到期 `.ics` 行事曆提醒。**

[简体中文](README.md) | [English](README-en.md) | **繁體中文** | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [市場詳情](docs/MARKET-zh.md)

</div>

> **雙軸隱私邊界**：執行隔離為 `Plugin Local-Only`（全部檔案保存於本機離線 JSON 庫，`.tmp -> rename` 原子寫入，零 Docker、零雲端上傳）；端到端資料邊界為 `Egress: Unknown (Host-Managed)`（入庫即自動遮罩證件號/保單號，僅回傳脫敏摘要至宿主 LLM 上下文）。

`dsh-home-docs`（Cordis 行 ID `perrylink-home-docs`）零維運、純本地執行，針對家庭高頻易過期文件（證件、商業保單、家電保固、車檢與強制險、租屋合約）提供多成員歸檔、保單條款解析、SHA-256 附件去重與冪等 `.ics` 行事曆提醒匯出。

## 快速上手

1. 在 DSH 工作區安裝外掛：

```bash
dsh plugin --profile <name> add dsh-home-docs
```

2. 確認 profile 已掛載 `perrylink-home-docs`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-home-docs'
```

3. 安裝後第一句試試：

> 幫我把爸爸的醫療險和家用車驗車紀錄錄入家庭檔案庫，檢查未來 90 天內哪些證件或保單快到期，並匯出可匯入手機行事曆的 `.ics` 提醒檔。

移除可執行 `dsh plugin --profile <name> remove dsh-home-docs`。

## 核心能力

- **5 套高頻家庭預設**：內建 `id_card`、`insurance_policy`、`warranty`、`vehicle_inspection`、`lease_contract`。
- **敏感號段自動遮罩 + SHA-256 去重**：入庫自動對證件號/保單號脫敏；計算附件 SHA-256 防止重複建檔。
- **保單關鍵條款解析**：自動抽取承保機構、脫敏保單號、起迄日、年繳保費、等待期、自負額與核心除外條款。
- **90 / 30 / 7 天分級到期預警與 `.ics` 匯出**：依 `expired / urgent_7d / soon_30d / upcoming_90d / safe` 五級預警，產生固定冪等 `UID` 的 RFC 5545 `.ics` 檔案。

## 命令、工具與介面

外掛註冊 5 個核心工具，無獨立 Web UI：

| 工具名 | 權限/風險 | 用途 |
| --- | --- | --- |
| `homedoc_add_record` | R1（本地寫入） | 依 5 套家庭預設錄入紀錄，自動遮罩號段並做附件 SHA-256 去重 |
| `homedoc_check_expiring` | R0（唯讀） | 依 90/30/7 天與已過期分級檢查臨期證件與保單 |
| `homedoc_parse_policy` | R0（唯讀） | 從保單文字抽取承保機構、保費、等待期、自負額與除外條款 |
| `homedoc_search` | R0（唯讀） | 依關鍵字、成員、預設分類或標籤檢索家庭檔案 |
| `homedoc_sync_reminders` | R1（本地寫入） | 產生 90/30/7 天續期提醒並匯出離線 RFC 5545 `.ics` 行事曆檔 |

## 配置

本外掛無必填執行期設定鍵，預設透過 `cordis.patch.yml` 自動掛載：

```yaml
- insert:
    - id: perrylink-home-docs
      name: 'dsh-home-docs'
```

## 安全邊界與相容性

- **自動號段脫敏與純離線儲存**：證件號與保單號入庫即遮罩；零 Docker、零雲端上傳，`.tmp -> rename` 原子落盤。
- **非理賠/法律意見**：保單條款抽取結果僅供家庭整理速覽，正式理賠以保險契約正本為準。
- **互操作**：可與 `dsh-ingest`（掃描件 OCR）、`dsh-cal`（行事曆直寫）及 `dsh-dida`（續費待辦）協同使用。
- **相容版本**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）；Node.js `^24.22.3 || >=26.13.1`。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

依 [Apache-2.0](LICENSE) 授權條款發布。市場詳情見 [docs/MARKET-zh.md](docs/MARKET-zh.md) 與 [docs/MARKET-en.md](docs/MARKET-en.md)。
