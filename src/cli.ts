#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { assessAiSystem } from './assessor.js';
import { formatMarkdownReport } from './report.js';

function printHelp(): void {
  console.log(`euai — EU AI Act Engineering Readiness CLI

Usage:
  euai assess <ai-system.json> [--json] [--report out.md] [--fail-on-prohibited]`);
}

export async function runCli(argv: string[]): Promise<number> {
  const [sub, ...rest] = argv;
  if (!sub || sub === '--help' || sub === '-h') {
    printHelp();
    return 0;
  }
  if (sub !== 'assess') {
    console.error(`Unknown subcommand: ${sub}`);
    printHelp();
    return 1;
  }

  let filePath = '';
  let asJson = false;
  let reportPath = '';
  let failOnProhibited = false;

  for (let i = 0; i < rest.length; i++) {
    const tok = rest[i]!;
    if (tok === '--json') asJson = true;
    else if (tok === '--fail-on-prohibited') failOnProhibited = true;
    else if (tok === '--report') {
      reportPath = rest[i + 1] ?? '';
      i++;
    } else if (!tok.startsWith('--') && !filePath) {
      filePath = tok;
    } else {
      console.error(`Unknown argument: ${tok}`);
      return 1;
    }
  }

  if (!filePath) {
    printHelp();
    return 1;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(await readFile(filePath, 'utf8')) as unknown;
  } catch (err) {
    console.error(`Failed to parse ${filePath}: ${err instanceof Error ? err.message : String(err)}`);
    return 1;
  }

  const result = assessAiSystem(parsed);

  if (reportPath) {
    await writeFile(reportPath, formatMarkdownReport(filePath, result), 'utf8');
  }

  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`SYSTEM: ${result.system_name} | TIER: ${result.risk_tier} | READINESS: ${result.readiness_score}/100`);
    for (const item of result.checklist) {
      console.log(`  ${item.satisfied ? '[x]' : '[ ]'} (${item.article}) ${item.title} -> ${item.action}`);
    }
    console.log(`Disclaimer: ${result.disclaimer}`);
  }

  if (failOnProhibited && result.risk_tier === 'PROHIBITED') return 2;
  return 0;
}

const isDirect =
  process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop() ?? '');
if (isDirect) {
  runCli(process.argv.slice(2))
    .then((c) => { process.exitCode = c; })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
    });
}
