import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, FoodEntry, UserProfile } from '@/types';

const DEFAULT_STEP_GOAL   = 10_000;
const DEFAULT_CALORIE_TARGET = 2_000;

function todayStr() { return new Date().toISOString().split('T')[0]; }

const initialState: AppState = {
  steps:    { current: 0, goal: DEFAULT_STEP_GOAL, date: todayStr() },
  profile:  { weightUnit: 'kg', heightUnit: 'cm' },
  foodLog:  [],
  calories: { consumed: 0, target: DEFAULT_CALORIE_TARGET, date: todayStr() },
};

type Action =
  | { type: 'SET_STEPS';          payload: number }
  | { type: 'INCREMENT_STEPS';    payload?: number }
  | { type: 'SET_STEPS_GOAL';     payload: number }
  | { type: 'SET_PROFILE';        payload: Partial<UserProfile> }
  | { type: 'ADD_FOOD';           payload: FoodEntry }
  | { type: 'REMOVE_FOOD';        payload: string }
  | { type: 'SET_CALORIE_TARGET'; payload: number }
  | { type: 'SET_CALORIE_DATA';   payload: { consumed: number; target: number; date: string } };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_STEPS':
      return { ...state, steps: { ...state.steps, current: action.payload } };
    case 'INCREMENT_STEPS':
      return { ...state, steps: { ...state.steps, current: state.steps.current + (action.payload ?? 1) } };
    case 'SET_STEPS_GOAL':
      return { ...state, steps: { ...state.steps, goal: action.payload } };
    case 'SET_PROFILE':
      return { ...state, profile: { ...state.profile, ...action.payload } };

    case 'ADD_FOOD': {
      const today = todayStr();
      const cal   = state.calories;
      const base  = cal.date === today ? cal.consumed : 0;
      const newConsumed = base + action.payload.calories;
      return {
        ...state,
        foodLog:  [...state.foodLog, action.payload],
        calories: { ...cal, consumed: newConsumed, date: today },
      };
    }
    case 'REMOVE_FOOD': {
      const entry   = state.foodLog.find(e => e.id === action.payload);
      const removed = entry?.calories ?? 0;
      return {
        ...state,
        foodLog:  state.foodLog.filter(e => e.id !== action.payload),
        calories: { ...state.calories, consumed: Math.max(0, state.calories.consumed - removed) },
      };
    }

    case 'SET_CALORIE_TARGET':
      return { ...state, calories: { ...state.calories, target: action.payload } };

    case 'SET_CALORIE_DATA':
      return { ...state, calories: action.payload };

    default:
      return state;
  }
}

const STORAGE_KEY = '@fittrack_calories';

interface Ctx { state: AppState; dispatch: React.Dispatch<Action>; }
const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load persisted calorie data on mount; reset if new day
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(raw => {
      if (!raw) return;
      try {
        const saved = JSON.parse(raw) as { consumed: number; target: number; date: string };
        const today = todayStr();
        dispatch({
          type: 'SET_CALORIE_DATA',
          payload: {
            consumed: saved.date === today ? saved.consumed : 0,
            target:   saved.target ?? DEFAULT_CALORIE_TARGET,
            date:     today,
          },
        });
      } catch { /* ignore corrupt data */ }
    });
  }, []);

  // Persist calorie data whenever it changes
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state.calories));
  }, [state.calories]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
