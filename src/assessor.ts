import type { AiSystemInput, AssessmentResult, ObligationItem, RiskTier } from './types.js';

export const LEGAL_DISCLAIMER =
  'Engineering readiness screening only (EU AI Act Regulation (EU) 2024/1689). This tool does NOT constitute legal advice; consult qualified counsel before EU market placement.';

const PROHIBITED_PRACTICES = new Set([
  'social_scoring',
  'subliminal_manipulation',
  'emotion_recognition_workplace',
  'emotion_recognition_education',
  'untargeted_facial_scraping',
  'predictive_policing_profiling',
  'biometric_categorization_sensitive',
]);

const HIGH_RISK_DOMAINS = new Set([
  'employment_hr',
  'recruitment',
  'education_admissions',
  'credit_scoring',
  'essential_services',
  'biometrics',
  'critical_infrastructure',
  'law_enforcement',
  'migration_asylum',
  'justice_democracy',
  'medical_device',
]);

function norm(s: string | undefined): string {
  return (s ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_');
}

export function assessAiSystem(raw: unknown): AssessmentResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('AI system descriptor must be a JSON object.');
  }
  const sys = raw as Partial<AiSystemInput>;
  const name = (sys.name ?? '').trim();
  const domain = norm(sys.domain);
  if (!name || !domain) {
    throw new Error('Both "name" and "domain" are required.');
  }

  const practices = Array.isArray(sys.practices) ? sys.practices.map((p) => norm(String(p))) : [];
  const controls = sys.controls ?? {};
  const reasons: string[] = [];

  // 1) Classify risk tier
  const prohibitedHits = practices.filter((p) => PROHIBITED_PRACTICES.has(p));
  let tier: RiskTier = 'MINIMAL_RISK';

  if (prohibitedHits.length > 0) {
    tier = 'PROHIBITED';
    reasons.push(`Article 5 prohibited practice(s): ${prohibitedHits.join(', ')}`);
  } else if (HIGH_RISK_DOMAINS.has(domain)) {
    tier = 'HIGH_RISK_ANNEX_III';
    reasons.push(`Annex III high-risk domain: ${domain}`);
  } else if (sys.interacts_with_humans || sys.generates_synthetic_media) {
    tier = 'LIMITED_TRANSPARENCY';
    if (sys.interacts_with_humans) reasons.push('Article 50 direct human interaction (chatbot/assistant)');
    if (sys.generates_synthetic_media) reasons.push('Article 50 synthetic content / deepfake labeling');
  } else {
    reasons.push('No Article 5, Annex III, or Article 50 trigger detected');
  }

  // 2) Build applicable obligations checklist
  const checklist: ObligationItem[] = [];

  if (tier === 'PROHIBITED') {
    checklist.push({
      id: 'REMOVE_PROHIBITED_PRACTICE',
      article: 'Art. 5',
      title: 'Eliminate prohibited AI practice',
      satisfied: false,
      action: `Remove prohibited capability (${prohibitedHits.join(', ')}) before deployment in the EU.`,
    });
  }

  if (tier === 'HIGH_RISK_ANNEX_III') {
    checklist.push(
      {
        id: 'RISK_MANAGEMENT',
        article: 'Art. 9',
        title: 'Risk management system',
        satisfied: controls.risk_management_system === true,
        action: 'Document continuous risk identification, testing, and mitigation lifecycle.',
      },
      {
        id: 'TECHNICAL_DOCS',
        article: 'Art. 11 / Annex IV',
        title: 'Technical documentation',
        satisfied: controls.technical_docs === true,
        action: 'Maintain Annex IV technical dossier (architecture, training data governance, metrics).',
      },
      {
        id: 'LOGGING',
        article: 'Art. 12',
        title: 'Automatic event logging',
        satisfied: controls.logging_enabled === true,
        action: 'Enable immutable audit logs covering inputs, decisions, and operating periods.',
      },
      {
        id: 'HUMAN_OVERSIGHT',
        article: 'Art. 14',
        title: 'Human oversight & override',
        satisfied: controls.human_oversight === true,
        action: 'Implement human-in-the-loop review and stop/override controls for high-impact outputs.',
      },
      {
        id: 'CONFORMITY',
        article: 'Art. 43',
        title: 'Conformity assessment & CE marking',
        satisfied: controls.conformity_assessment === true,
        action: 'Complete internal or notified-body conformity assessment prior to EU launch.',
      },
    );
  }

  if (tier === 'LIMITED_TRANSPARENCY' || (tier === 'HIGH_RISK_ANNEX_III' && (sys.interacts_with_humans || sys.generates_synthetic_media))) {
    checklist.push({
      id: 'AI_TRANSPARENCY',
      article: 'Art. 50',
      title: 'AI interaction / synthetic media disclosure',
      satisfied: controls.ai_disclosure === true,
      action: 'Disclose clearly to users that they are interacting with an AI system or viewing synthetic output.',
    });
  }

  if (tier === 'MINIMAL_RISK') {
    checklist.push({
      id: 'VOLUNTARY_CODE',
      article: 'Art. 95',
      title: 'Voluntary transparency & AI literacy',
      satisfied: controls.ai_disclosure === true || controls.technical_docs === true,
      action: 'Adopt voluntary transparency notes and basic AI literacy documentation.',
    });
  }

  const missing = checklist.filter((item) => !item.satisfied);
  const readinessScore =
    tier === 'PROHIBITED'
      ? 0
      : checklist.length === 0
        ? 100
        : Math.round(((checklist.length - missing.length) / checklist.length) * 100);

  return {
    system_name: name,
    risk_tier: tier,
    readiness_score: readinessScore,
    triggered_reasons: reasons,
    missing_obligations: missing,
    checklist,
    disclaimer: LEGAL_DISCLAIMER,
  };
}
