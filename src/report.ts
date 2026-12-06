import type { AssessmentResult } from './types.js';

export function formatMarkdownReport(sourcePath: string, res: AssessmentResult): string {
  const lines = [
    `# EU AI Act Readiness Report — \`${res.system_name}\``,
    '',
    `- **Source:** \`${sourcePath}\``,
    `- **Risk Tier:** \`${res.risk_tier}\``,
    `- **Readiness Score:** \`${res.readiness_score}/100\``,
    `- **Triggers:** ${res.triggered_reasons.join('; ')}`,
    '',
    '## Obligations Checklist',
    '',
    '| Status | Article | Obligation | Action |',
    '|---|---|---|---|',
  ];

  for (const item of res.checklist) {
    const mark = item.satisfied ? '[x] PASS' : '[ ] MISSING';
    lines.push(`| ${mark} | ${item.article} | ${item.title} | ${item.action} |`);
  }

  lines.push('', `> **Disclaimer:** ${res.disclaimer}`);
  return lines.join('\n');
}
