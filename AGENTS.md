# AGENTS.md — `eu-ai-act-readiness-cli`

## Spec
| Key | Value |
|---|---|
| Binary | `euai` (`./dist/cli.js`), Node `>=20`, 0 runtime deps |
| License | `Apache-2.0` (`Andrés Valero`, `2026`) |
| Tiers | `PROHIBITED`, `HIGH_RISK_ANNEX_III`, `LIMITED_TRANSPARENCY`, `MINIMAL_RISK` |

## Files
| Path | Role |
|---|---|
| `src/types.ts` | `AiSystemInput`, `AssessmentResult`, `ObligationItem` interfaces |
| `src/assessor.ts` | Offline EU AI Act risk tier classifier, readiness score, obligations + legal disclaimer |
| `src/report.ts` | Markdown report generator (`--report`) |
| `src/cli.ts` | `euai assess <file> [--json] [--report out.md] [--fail-on-prohibited]` |
| `examples/` | `hr-screening-high-risk.json`, `support-bot-limited.json` |
| `tests/euai.test.mjs` | `node --test` suite (8+ tests) |

## Checks
```sh
npx tsc --noEmit
npm test
```
