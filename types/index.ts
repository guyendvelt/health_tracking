export interface StepsData {
  current: number;
  goal: number;
  date: string;
}

export interface UserProfile {
  name?: string;
  age?: number;
  weight?: number;
  weightUnit: 'kg' | 'lbs';
  height?: number;
  heightUnit: 'cm' | 'ft';
  sex?: 'male' | 'female';
  activityLevel?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
}

export interface FoodEntry {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  timestamp: string;
  imageUri?: string;
}

export interface CalorieData {
  consumed: number;
  target: number;
  date: string;
}

export interface AppState {
  steps:    StepsData;
  profile:  UserProfile;
  foodLog:  FoodEntry[];
  calories: CalorieData;
}
