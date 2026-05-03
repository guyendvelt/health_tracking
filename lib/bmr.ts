export type Sex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

export const ACTIVITY_LEVELS = [
  { value: 'sedentary'   as ActivityLevel, label: 'Sedentary',         description: 'Little or no exercise',         multiplier: 1.2   },
  { value: 'light'       as ActivityLevel, label: 'Lightly Active',    description: 'Light exercise 1–3× / week',    multiplier: 1.375 },
  { value: 'moderate'    as ActivityLevel, label: 'Moderately Active', description: 'Moderate exercise 3–5× / week', multiplier: 1.55  },
  { value: 'active'      as ActivityLevel, label: 'Very Active',       description: 'Hard exercise 6–7× / week',     multiplier: 1.725 },
  { value: 'very_active' as ActivityLevel, label: 'Extra Active',      description: 'Physical job + daily training', multiplier: 1.9   },
] as const;

export interface BMRInput {
  sex: Sex;
  age: number;
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
}

export interface WeightLossTier {
  label: string;
  tag?: string;
  deficit: number;
  calories: number;
  weeklyLossKg: number;
  monthlyLossKg: number;
}

export interface BMROutput {
  bmr: number;
  tdee: number;
  tiers: WeightLossTier[];
}

const KCAL_PER_KG = 7_700;

export function calculateBMR({ sex, age, weightKg, heightCm }: BMRInput): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

export function calculateBMROutput(input: BMRInput): BMROutput {
  const bmr   = Math.round(calculateBMR(input));
  const level = ACTIVITY_LEVELS.find(l => l.value === input.activityLevel)!;
  const tdee  = Math.round(bmr * level.multiplier);

  const make = (label: string, deficit: number, tag?: string): WeightLossTier => ({
    label, tag, deficit,
    calories:      tdee - deficit,
    weeklyLossKg:  +(deficit * 7  / KCAL_PER_KG).toFixed(2),
    monthlyLossKg: +(deficit * 30 / KCAL_PER_KG).toFixed(1),
  });

  return {
    bmr, tdee,
    tiers: [make('Maintain', 0), make('Mild Deficit', 250, 'Recommended'), make('Moderate Deficit', 500)],
  };
}

export const lbsToKg   = (lbs: number) => lbs / 2.2046;
export const ftInToCm  = (ft: number, inches: number) => ft * 30.48 + inches * 2.54;
