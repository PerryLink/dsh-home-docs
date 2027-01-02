<div align="center">

# dsh-home-docs

**Bóveda local sin conexión de documentos familiares, pólizas, garantías, inspecciones vehiculares y contratos de alquiler para DeepSeek Harness: 5 plantillas, enmascaramiento automático, deduplicación SHA-256 y recordatorios `.ics` a 90/30/7 días.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | **Español** | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Detalles del mercado](docs/MARKET-en.md)

</div>

> **Límite de privacidad de doble eje**: El aislamiento de ejecución es `Plugin Local-Only` (almacenamiento JSON local con escritura atómica `.tmp -> rename`, sin Docker ni nube). La salida de extremo a extremo es `Egress: Unknown (Host-Managed)` porque los números de identificación y póliza se enmascaran al ingresar y solo se envían resúmenes enmascarados al LLM anfitrión.

`dsh-home-docs` (ID de fila Cordis `perrylink-home-docs`) ofrece archivado local sin mantenimiento para cinco tipos frecuentes de documentos con vencimiento: documentos de identidad, pólizas de seguro, garantías, inspecciones vehiculares y contratos de alquiler, con análisis de cláusulas y exportación idempotente a `.ics`.

## Inicio rápido

1. Instala el complemento en tu espacio de trabajo DSH:

```bash
dsh plugin --profile <name> add dsh-home-docs
```

2. Verifica que `perrylink-home-docs` esté montado en tu perfil:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-home-docs'
```

3. Prueba esta primera instrucción:

> Registra la póliza médica de mi padre y la inspección del coche familiar en la bóveda, revisa qué documentos vencen en los próximos 90 días y exporta un archivo `.ics` para el calendario del móvil.

Para desinstalar, ejecuta `dsh plugin --profile <name> remove dsh-home-docs`.

## Capacidades principales

- **5 plantillas familiares**: Esquemas integrados `id_card`, `insurance_policy`, `warranty`, `vehicle_inspection` y `lease_contract`.
- **Enmascaramiento automático + deduplicación SHA-256**: Oculta números sensibles al guardar y calcula SHA-256 sobre adjuntos locales para evitar duplicados.
- **Análisis de pólizas**: Extrae aseguradora, número enmascarado, vigencia, prima anual, carencia, deducible y exclusiones clave.
- **Alertas 90 / 30 / 7 días y exportación `.ics`**: Clasifica en `expired / urgent_7d / soon_30d / upcoming_90d / safe` y genera archivos RFC 5545 `.ics` con `UID` idempotente.

## Comandos, herramientas e interfaz

Registra 5 herramientas principales sin interfaz web independiente:

| Herramienta | Nivel de riesgo | Propósito |
| --- | --- | --- |
| `homedoc_add_record` | R1 (escritura local) | Añade registros con 5 plantillas, enmascaramiento y deduplicación SHA-256 |
| `homedoc_check_expiring` | R0 (solo lectura) | Revisa vencimientos en niveles 90/30/7 días y vencidos |
| `homedoc_parse_policy` | R0 (solo lectura) | Extrae aseguradora, prima, carencia, deducible y exclusiones de pólizas |
| `homedoc_search` | R0 (solo lectura) | Busca registros familiares por palabra clave, miembro, plantilla o etiqueta |
| `homedoc_sync_reminders` | R1 (escritura local) | Genera recordatorios 90/30/7 días y exporta archivos RFC 5545 `.ics` |

## Configuración

No requiere claves de configuración obligatorias en tiempo de ejecución; se monta mediante `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-home-docs
      name: 'dsh-home-docs'
```

## Límites de seguridad y compatibilidad

- **Enmascaramiento automático y modo sin conexión**: Los números sensibles se enmascaran al escribir; cero Docker, cero nube, escritura atómica `.tmp -> rename`.
- **No es asesoramiento legal ni de siniestros**: Las cláusulas extraídas son solo referencia rápida; los reclamos formales se rigen por el contrato original.
- **Interoperabilidad**: Compatible con `dsh-ingest` (OCR local), `dsh-cal` y `dsh-dida`.
- **Compatibilidad**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible con modo PTC por defecto de `0.4.1-alpha.1`); Node.js `^24.22.3 || >=26.13.1`.

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE). Consulta [docs/MARKET-en.md](docs/MARKET-en.md) y [docs/MARKET-zh.md](docs/MARKET-zh.md).
