<div align="center">

# dsh-home-docs

**DeepSeek Harness 向けのオフライン家庭書類・保険証券・保証書・車検・賃貸契約保管庫プラグイン：5 種の家庭プリセット、番号自動マスク、SHA-256 添付重複排除、90/30/7 日段階期限 `.ics` リマインダー出力。**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | **日本語** | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [マーケット詳細](docs/MARKET-en.md)

</div>

> **二軸プライバシー境界**：実行分離は `Plugin Local-Only`（全記録をローカル JSON へ `.tmp -> rename` で原子保存、Docker・クラウド不要）。エンドツーエンド境界は `Egress: Unknown (Host-Managed)`（登録時に本人確認番号や証券番号を自動マスクし、マスク済み要約のみをホスト LLM 文脈へ返却）。

`dsh-home-docs`（Cordis 行 ID `perrylink-home-docs`）は、本人確認書類・保険証券・家電保証書・車検・賃貸契約の 5 領域をローカルで一元管理し、保険約款の主要項目抽出・SHA-256 重複排除・冪等な `.ics` カレンダー出力を提供します。

## クイックスタート

1. DSH ワークスペースにインストールします：

```bash
dsh plugin --profile <name> add dsh-home-docs
```

2. プロファイルに `perrylink-home-docs` が登録されていることを確認します：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-home-docs'
```

3. 最初のプロンプト例：

> 父の医療保険と自家用車の車検記録を家庭保管庫に登録し、90 日以内に期限切れとなる書類を確認してスマホカレンダー用の `.ics` ファイルを出力してください。

アンインストールは `dsh plugin --profile <name> remove dsh-home-docs` を実行します。

## 主な機能

- **5 種の家庭プリセット**：`id_card`、`insurance_policy`、`warranty`、`vehicle_inspection`、`lease_contract` を標準搭載。
- **自動マスク＋SHA-256 重複排除**：番号を登録時にマスクし、ローカル添付ファイルの SHA-256 で重複登録を防止。
- **保険約款パーサー**：保険会社、マスク済み証券番号、有効期間、年額保険料、待機期間、免責額、主な免責条項を抽出。
- **90 / 30 / 7 日期限アラートと `.ics` 出力**：`expired / urgent_7d / soon_30d / upcoming_90d / safe` の 5 段階で分類し、冪等 UID の RFC 5545 `.ics` を生成。

## コマンド・ツール・UI

独立 Web UI なしで 5 つのコアツールを登録します：

| ツール名 | 権限/リスク | 用途 |
| --- | --- | --- |
| `homedoc_add_record` | R1（ローカル書込） | 5 プリセットで記録を登録し、番号マスクと SHA-256 重複排除を実施 |
| `homedoc_check_expiring` | R0（読取専用） | 90/30/7 日および期限切れの 5 段階で更新対象を点検 |
| `homedoc_parse_policy` | R0（読取専用） | 保険テキストから保険会社・保険料・待機期間・免責額・免責条項を抽出 |
| `homedoc_search` | R0（読取専用） | キーワード・メンバー・プリセット・タグで家庭書類を検索 |
| `homedoc_sync_reminders` | R1（ローカル書込） | 90/30/7 日リマインダー生成とオフライン RFC 5545 `.ics` 出力 |

## 設定

必須のランタイム設定キーはありません。`cordis.patch.yml` により自動でマウントされます：

```yaml
- insert:
    - id: perrylink-home-docs
      name: 'dsh-home-docs'
```

## セキュリティ境界と互換性

- **自動マスクと完全ローカル保存**：機微番号は保存時にマスク、Docker・クラウド不要、`.tmp -> rename` 原子書き込み。
- **請求・法的助言ではありません**：抽出された保険条項は整理用の参考情報であり、正式な請求は契約原本に基づきます。
- **連携**：`dsh-ingest`（紙書類 OCR）、`dsh-cal`（カレンダー連携）、`dsh-dida`（更新タスク）と併用可能です。
- **互換性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルト対応）；Node.js `^24.22.3 || >=26.13.1`。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。詳細は [docs/MARKET-en.md](docs/MARKET-en.md) および [docs/MARKET-zh.md](docs/MARKET-zh.md) を参照してください。
