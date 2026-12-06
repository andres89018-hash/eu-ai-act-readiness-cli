# `eu-ai-act-readiness-cli` (`euai`)

Zero-dependency TypeScript/Node CLI to classify AI systems and agents by **EU AI Act** risk tier (`PROHIBITED`, `HIGH_RISK_ANNEX_III`, `LIMITED_TRANSPARENCY`, `MINIMAL_RISK`), detect missing engineering obligations, and export an actionable readiness checklist.

> **Disclaimer:** Engineering readiness screening tool only (Regulation (EU) 2024/1689). Does **not** constitute legal advice.

## Install & Usage

```sh
npm install
npm run build
npx tsc --noEmit

# Assess a High-Risk HR screening system + export Markdown report
node dist/cli.js assess examples/hr-screening-high-risk.json --report readiness.md

# Assess a Limited-Risk support bot as JSON
node dist/cli.js assess examples/support-bot-limited.json --json

# CI gate: exit code 2 if classified as PROHIBITED
node dist/cli.js assess system.json --fail-on-prohibited
```

## Tests

```sh
npm test
```

## License

Apache License 2.0. See [LICENSE](LICENSE).
