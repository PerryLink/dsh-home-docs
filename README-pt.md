<div align="center">

# dsh-home-docs

**Cofre local offline de documentos familiares, apólices, garantias, vistorias veiculares e contratos de aluguel para DeepSeek Harness: 5 predefinições, mascaramento automático, deduplicação SHA-256 e lembretes `.ics` de 90/30/7 dias.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | **Português** | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Detalhes de mercado](docs/MARKET-en.md)

</div>

> **Fronteira de privacidade de duplo eixo**: O isolamento de execução é `Plugin Local-Only` (armazenamento JSON local com gravação atômica `.tmp -> rename`, sem Docker ou nuvem). A saída ponta a ponta é `Egress: Unknown (Host-Managed)` com mascaramento automático de documentos e apólices na gravação.

`dsh-home-docs` (ID de linha Cordis `perrylink-home-docs`) oferece arquivamento offline sem manutenção para cinco tipos de documentos familiares com validade—documentos de identidade, apólices de seguro, garantias, vistorias veiculares e contratos de locação—com leitura de cláusulas e exportação idempotente `.ics`.

## Início rápido

1. Instale o plugin no seu workspace DSH:

```bash
dsh plugin --profile <name> add dsh-home-docs
```

2. Verifique se `perrylink-home-docs` está montado no perfil:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-home-docs'
```

3. Experimente este primeiro comando:

> Adicione a apólice de seguro médico do meu pai e o registro de vistoria do carro da família ao cofre, verifique o que vence em 90 dias e exporte um arquivo `.ics` para o calendário do celular.

Para desinstalar, execute `dsh plugin --profile <name> remove dsh-home-docs`.

## Recursos principais

- **5 predefinições familiares**: Esquemas integrados `id_card`, `insurance_policy`, `warranty`, `vehicle_inspection` e `lease_contract`.
- **Mascaramento automático + deduplicação SHA-256**: Mascara números sensíveis ao salvar e calcula SHA-256 de anexos locais para evitar duplicatas.
- **Leitor de cláusulas de apólice**: Extrai seguradora, número mascarado, vigência, prêmio anual, carência, franquia e exclusões principais.
- **Alertas 90 / 30 / 7 dias e exportação `.ics`**: Classifica em `expired / urgent_7d / soon_30d / upcoming_90d / safe` e gera `.ics` RFC 5545 com `UID` idempotente.

## Comandos, ferramentas e interface

Registra 5 ferramentas principais sem interface Web independente:

| Ferramenta | Nível de risco | Finalidade |
| --- | --- | --- |
| `homedoc_add_record` | R1 (escrita local) | Grava registros nas 5 predefinições com mascaramento e SHA-256 |
| `homedoc_check_expiring` | R0 (somente leitura) | Verifica vencimentos nos níveis 90/30/7 dias e expirados |
| `homedoc_parse_policy` | R0 (somente leitura) | Extrai seguradora, prêmio, carência, franquia e exclusões |
| `homedoc_search` | R0 (somente leitura) | Pesquisa arquivos familiares por palavra-chave, membro, categoria ou tag |
| `homedoc_sync_reminders` | R1 (escrita local) | Gera lembretes 90/30/7 dias e exporta arquivos RFC 5545 `.ics` |

## Configuração

Nenhuma chave de configuração obrigatória em tempo de execução; o plugin é montado via `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-home-docs
      name: 'dsh-home-docs'
```

## Limites de segurança e compatibilidade

- **Mascaramento automático e armazenamento offline**: Números sensíveis mascarados na gravação; sem Docker ou nuvem; gravação atômica `.tmp -> rename`.
- **Não é aconselhamento jurídico ou de sinistros**: Os termos extraídos servem apenas para organização rápida; sinistros formais seguem o contrato original.
- **Interoperabilidade**: Combina com `dsh-ingest` (OCR local), `dsh-cal` e `dsh-dida`.
- **Compatibilidade**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatível com modo PTC padrão de `0.4.1-alpha.1`); Node.js `^24.22.3 || >=26.13.1`.

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE). Veja [docs/MARKET-en.md](docs/MARKET-en.md) e [docs/MARKET-zh.md](docs/MARKET-zh.md).
