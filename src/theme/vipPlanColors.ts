import { PaidVipPlan } from '../utils/premium';

/**
 * Per-plan colour tones for the VIP paywall so every tier is recognisable
 * at a glance (owner request 2026-12-02):
 * weekly = sky blue, monthly = violet, yearly = emerald, lifetime = gold.
 */
export interface VipPlanColors {
  /** Solid tone for borders, badges, plan name and the CTA button. */
  solid: string;
  /** Text / icon colour drawn on top of `solid`. */
  onSolid: string;
  /** Tinted card background when the plan is selected. */
  soft: string;
  /** Subtle border for unselected cards. */
  faint: string;
  /** Plan name / hint text on the card surface (readable in light & dark). */
  text: string;
}

interface PlanTone {
  solid: string;
  onSolid: string;
  rgb: string;
  textLight: string;
  textDark: string;
}

const PLAN_TONES: Record<PaidVipPlan, PlanTone> = {
  weekly: {
    solid: '#0EA5E9',
    onSolid: '#FFFFFF',
    rgb: '14, 165, 233',
    textLight: '#0369A1',
    textDark: '#38BDF8',
  },
  monthly: {
    solid: '#8B5CF6',
    onSolid: '#FFFFFF',
    rgb: '139, 92, 246',
    textLight: '#6D28D9',
    textDark: '#A78BFA',
  },
  yearly: {
    solid: '#10B981',
    onSolid: '#FFFFFF',
    rgb: '16, 185, 129',
    textLight: '#047857',
    textDark: '#34D399',
  },
  lifetime: {
    solid: '#F59E0B',
    onSolid: '#1C1917',
    rgb: '245, 158, 11',
    textLight: '#B45309',
    textDark: '#FBBF24',
  },
};

export function getVipPlanColors(
  plan: PaidVipPlan,
  isDark: boolean
): VipPlanColors {
  const tone = PLAN_TONES[plan];
  return {
    solid: tone.solid,
    onSolid: tone.onSolid,
    soft: `rgba(${tone.rgb}, ${isDark ? 0.2 : 0.12})`,
    faint: `rgba(${tone.rgb}, ${isDark ? 0.45 : 0.35})`,
    text: isDark ? tone.textDark : tone.textLight,
  };
}
