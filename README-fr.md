<div align="center">

# dsh-home-docs

**Coffre local hors ligne de documents familiaux, polices d'assurance, garanties, contrôles techniques et baux pour DeepSeek Harness : 5 préréglages, masquage automatique, déduplication SHA-256 et rappels `.ics` à 90/30/7 jours.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | **Français** | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Détails marché](docs/MARKET-en.md)

</div>

> **Frontière de confidentialité à double axe** : L'isolation d'exécution est `Plugin Local-Only` (stockage JSON local atomique `.tmp -> rename`, sans Docker ni cloud). La sortie de bout en bout est `Egress: Unknown (Host-Managed)` avec masquage automatique des numéros d'identité et de police dès l'enregistrement.

`dsh-home-docs` (ID de ligne Cordis `perrylink-home-docs`) assure l'archivage hors ligne sans maintenance de cinq catégories familiales clés—pièces d'identité, assurances, garanties, contrôles techniques et baux—avec extraction de clauses et export `.ics` idempotent.

## Démarrage rapide

1. Installez le plugin dans votre espace de travail DSH :

```bash
dsh plugin --profile <name> add dsh-home-docs
```

2. Vérifiez que `perrylink-home-docs` est monté dans le profil :

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-home-docs'
```

3. Premier essai recommandé :

> Ajoute la police d'assurance santé de mon père et le contrôle technique de la voiture familiale au coffre, vérifie les échéances sous 90 jours et exporte un fichier `.ics` pour mon téléphone.

Pour désinstaller, exécutez `dsh plugin --profile <name> remove dsh-home-docs`.

## Capacités principales

- **5 préréglages familiaux** : Schémas intégrés `id_card`, `insurance_policy`, `warranty`, `vehicle_inspection` et `lease_contract`.
- **Masquage automatique + déduplication SHA-256** : Masque les numéros sensibles à l'écriture et calcule le SHA-256 des pièces jointes locales.
- **Analyse de polices d'assurance** : Extrait assureur, numéro masqué, dates, prime annuelle, délai de carence, franchise et exclusions principales.
- **Alertes 90 / 30 / 7 jours et export `.ics`** : Classe selon `expired / urgent_7d / soon_30d / upcoming_90d / safe` et génère des fichiers RFC 5545 `.ics` à `UID` idempotent.

## Commandes, outils et interface

Enregistre 5 outils principaux sans interface Web dédiée :

| Outil | Niveau de risque | Usage |
| --- | --- | --- |
| `homedoc_add_record` | R1 (écriture locale) | Enregistre dans 5 préréglages avec masquage et déduplication SHA-256 |
| `homedoc_check_expiring` | R0 (lecture seule) | Contrôle les échéances sur les niveaux 90/30/7 jours et expirés |
| `homedoc_parse_policy` | R0 (lecture seule) | Extrait assureur, prime, carence, franchise et exclusions |
| `homedoc_search` | R0 (lecture seule) | Recherche par mot-clé, membre, catégorie ou étiquette |
| `homedoc_sync_reminders` | R1 (écriture locale) | Génère des rappels 90/30/7 jours et exporte en RFC 5545 `.ics` |

## Configuration

Aucune clé de configuration obligatoire à l'exécution ; le montage s'effectue via `cordis.patch.yml` :

```yaml
- insert:
    - id: perrylink-home-docs
      name: 'dsh-home-docs'
```

## Limites de sécurité et compatibilité

- **Masquage automatique et stockage hors ligne** : Numéros sensibles masqués dès l'écriture ; sans Docker ni cloud ; écriture atomique `.tmp -> rename`.
- **Ni avis juridique ni gestion de sinistre** : Les clauses extraites servent de synthèse familiale ; le contrat original fait foi.
- **Interopérabilité** : S'associe à `dsh-ingest` (OCR local), `dsh-cal` et `dsh-dida`.
- **Compatibilité** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible mode PTC par défaut `0.4.1-alpha.1`) ; Node.js `^24.22.3 || >=26.13.1`.

## Développement et licence

```bash
pnpm install
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE). Voir [docs/MARKET-en.md](docs/MARKET-en.md) et [docs/MARKET-zh.md](docs/MARKET-zh.md).
