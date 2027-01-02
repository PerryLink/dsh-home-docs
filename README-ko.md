<div align="center">

# dsh-home-docs

**DeepSeek Harness용 오프라인 가족 신분증·보험증권·보증서·차량검사·임대계약 보관함 플러그인: 5종 가족 프리셋, 번호 자동 마스킹, SHA-256 첨부 중복 제거 및 90/30/7일 만료 `.ics` 캘린더 알림.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | **한국어** | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [마켓 상세](docs/MARKET-en.md)

</div>

> **이중 축 프라이버시 경계**: 실행 격리는 `Plugin Local-Only`(로컬 JSON 저장소에 `.tmp -> rename` 원자적 기록, Docker·클라우드 업로드 없음)입니다. 종단 간 경계는 `Egress: Unknown (Host-Managed)`이며 입력 시 신분증·증권번호를 자동 마스킹해 마스킹된 요약만 호스트 LLM 컨텍스트에 전달합니다.

`dsh-home-docs`(Cordis 행 ID `perrylink-home-docs`)는 신분증, 보험증권, 가전 보증서, 차량검사, 임대차계약 등 5가지 가족 핵심 문서를 로컬에서 관리하고 약관 파싱, SHA-256 첨부 중복 제거, 멱등 `.ics` 캘린더 알림 내보내기를 제공합니다.

## 빠른 시작

1. DSH 워크스페이스에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-home-docs
```

2. 프로필에 `perrylink-home-docs`가 등록되었는지 확인합니다:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-home-docs'
```

3. 첫 실행 예시:

> 아버지 실손보험과 가족 차량 정기검사 기록을 보관함에 등록하고 향후 90일 내 만료 예정 문서를 확인해 휴대폰 캘린더용 `.ics` 파일을 내보내 주세요.

제거는 `dsh plugin --profile <name> remove dsh-home-docs`를 실행합니다.

## 핵심 기능

- **5종 가족 프리셋**: `id_card`, `insurance_policy`, `warranty`, `vehicle_inspection`, `lease_contract` 기본 제공.
- **자동 마스킹 + SHA-256 중복 제거**: 등록 시 민감 번호를 마스킹하고 로컬 첨부 파일의 SHA-256 해시로 중복 등록을 차단합니다.
- **보험 약관 핵심 추출**: 보험사, 마스킹된 증권번호, 보장 기간, 연 보험료, 대기기간, 자기부담금 및 면책조항을 추출합니다.
- **90 / 30 / 7일 만료 등급 및 `.ics` 내보내기**: `expired / urgent_7d / soon_30d / upcoming_90d / safe` 5단계로 분류하고 고정 멱등 `UID`의 RFC 5545 `.ics`를 생성합니다.

## 명령, 도구 및 UI

독립 Web UI 없이 5개의 핵심 도구를 등록합니다:

| 도구명 | 권한/위험 | 용도 |
| --- | --- | --- |
| `homedoc_add_record` | R1(로컬 쓰기) | 5종 프리셋으로 기록 등록, 번호 자동 마스킹 및 SHA-256 중복 제거 |
| `homedoc_check_expiring` | R0(읽기 전용) | 90/30/7일 및 만료 5단계 기준으로 임박한 문서 점검 |
| `homedoc_parse_policy` | R0(읽기 전용) | 보험 텍스트에서 보험사·보험료·대기기간·자기부담금·면책조항 추출 |
| `homedoc_search` | R0(읽기 전용) | 키워드·구성원·프리셋·태그로 가족 문서 검색 |
| `homedoc_sync_reminders` | R1(로컬 쓰기) | 90/30/7일 갱신 알림 생성 및 오프라인 RFC 5545 `.ics` 내보내기 |

## 설정

필수 런타임 설정 키는 없으며 `cordis.patch.yml`을 통해 자동 마운트됩니다:

```yaml
- insert:
    - id: perrylink-home-docs
      name: 'dsh-home-docs'
```

## 보안 경계 및 호환성

- **자동 마스킹 및 순수 오프라인 저장**: 민감 번호는 저장 즉시 마스킹되며 Docker·클라우드 없이 `.tmp -> rename` 원자적 저장을 사용합니다.
- **청구·법률 자문 아님**: 추출된 약관 요약은 참고용이며 공식 청구는 보험계약 원본을 기준으로 합니다.
- **연동**: `dsh-ingest`(스캔 OCR), `dsh-cal`(캘린더 직접 기록), `dsh-dida`(갱신 할 일)와 함께 활용할 수 있습니다.
- **호환성**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환); Node.js `^24.22.3 || >=26.13.1`.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다. 자세한 내용은 [docs/MARKET-en.md](docs/MARKET-en.md) 및 [docs/MARKET-zh.md](docs/MARKET-zh.md)를 참고하세요.
