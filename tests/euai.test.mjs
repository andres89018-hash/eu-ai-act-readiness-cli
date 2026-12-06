import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { LEGAL_DISCLAIMER, assessAiSystem } from '../dist/assessor.js';
import { runCli } from '../dist/cli.js';

const HR_PATH = new URL('../examples/hr-screening-high-risk.json', import.meta.url);
const BOT_PATH = new URL('../examples/support-bot-limited.json', import.meta.url);

test('classifies HR screening example as HIGH_RISK_ANNEX_III with missing obligations', async () => {
  const raw = JSON.parse(await readFile(HR_PATH, 'utf8'));
  const res = assessAiSystem(raw);
  assert.equal(res.risk_tier, 'HIGH_RISK_ANNEX_III');
  assert.equal(res.missing_obligations.length, 3);
  assert.equal(res.readiness_score, 40);
  assert.equal(res.disclaimer, LEGAL_DISCLAIMER);
});

test('classifies support bot with ai_disclosure as LIMITED_TRANSPARENCY and 100 readiness', async () => {
  const raw = JSON.parse(await readFile(BOT_PATH, 'utf8'));
  const res = assessAiSystem(raw);
  assert.equal(res.risk_tier, 'LIMITED_TRANSPARENCY');
  assert.equal(res.missing_obligations.length, 0);
  assert.equal(res.readiness_score, 100);
});

test('classifies Article 5 practice as PROHIBITED with score 0', () => {
  const res = assessAiSystem({
    name: 'workplace-mood-tracker',
    domain: 'employment_hr',
    practices: ['emotion_recognition_workplace'],
  });
  assert.equal(res.risk_tier, 'PROHIBITED');
  assert.equal(res.readiness_score, 0);
  assert.equal(res.missing_obligations[0].id, 'REMOVE_PROHIBITED_PRACTICE');
});

test('classifies internal spam filter with no human interaction as MINIMAL_RISK', () => {
  const res = assessAiSystem({
    name: 'internal-spam-filter',
    domain: 'email_filtering',
    interacts_with_humans: false,
    controls: { technical_docs: true },
  });
  assert.equal(res.risk_tier, 'MINIMAL_RISK');
  assert.equal(res.readiness_score, 100);
});

test('flags missing Art. 50 disclosure on synthetic media generator', () => {
  const res = assessAiSystem({
    name: 'video-avatar-gen',
    domain: 'marketing',
    generates_synthetic_media: true,
    controls: { ai_disclosure: false },
  });
  assert.equal(res.risk_tier, 'LIMITED_TRANSPARENCY');
  assert.equal(res.missing_obligations.length, 1);
  assert.equal(res.missing_obligations[0].id, 'AI_TRANSPARENCY');
});

test('fully controlled high-risk system achieves 100 readiness', () => {
  const res = assessAiSystem({
    name: 'credit-engine',
    domain: 'credit_scoring',
    controls: {
      risk_management_system: true,
      technical_docs: true,
      logging_enabled: true,
      human_oversight: true,
      conformity_assessment: true,
    },
  });
  assert.equal(res.risk_tier, 'HIGH_RISK_ANNEX_III');
  assert.equal(res.readiness_score, 100);
  assert.equal(res.missing_obligations.length, 0);
});

test('rejects invalid input missing name or domain', () => {
  assert.throws(() => assessAiSystem({ domain: 'employment_hr' }));
  assert.throws(() => assessAiSystem({ name: 'only-name' }));
});

test('CLI --report writes Markdown checklist and --fail-on-prohibited exits 2', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'euai-'));
  const reportFile = join(dir, 'readiness.md');
  const prohibitedFile = join(dir, 'prohibited.json');
  try {
    const code1 = await runCli(['assess', 'examples/hr-screening-high-risk.json', '--report', reportFile]);
    assert.equal(code1, 0);
    const md = await readFile(reportFile, 'utf8');
    assert.ok(md.includes('HIGH_RISK_ANNEX_III'));
    assert.ok(md.includes('Disclaimer:'));

    await writeFile(
      prohibitedFile,
      JSON.stringify({ name: 'social-scorer', domain: 'public', practices: ['social_scoring'] }),
      'utf8',
    );
    const code2 = await runCli(['assess', prohibitedFile, '--json', '--fail-on-prohibited']);
    assert.equal(code2, 2);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
