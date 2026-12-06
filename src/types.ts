export type RiskTier =
  | 'PROHIBITED'
  | 'HIGH_RISK_ANNEX_III'
  | 'LIMITED_TRANSPARENCY'
  | 'MINIMAL_RISK';

export interface AiSystemControls {
  human_oversight?: boolean;
  logging_enabled?: boolean;
  ai_disclosure?: boolean;
  technical_docs?: boolean;
  conformity_assessment?: boolean;
  risk_management_system?: boolean;
}

export interface AiSystemInput {
  name: string;
  description?: string;
  domain: string;
  practices?: string[];
  interacts_with_humans?: boolean;
  generates_synthetic_media?: boolean;
  eu_market?: boolean;
  controls?: AiSystemControls;
}

export interface ObligationItem {
  id: string;
  article: string;
  title: string;
  satisfied: boolean;
  action: string;
}

export interface AssessmentResult {
  system_name: string;
  risk_tier: RiskTier;
  readiness_score: number;
  triggered_reasons: string[];
  missing_obligations: ObligationItem[];
  checklist: ObligationItem[];
  disclaimer: string;
}
