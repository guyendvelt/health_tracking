import { useState, useEffect, useRef } from 'react';
import { Pedometer } from 'expo-sensors';
import { useApp } from '@/context/AppContext';

export type StepPermission = 'loading' | 'granted' | 'denied' | 'unavailable';

export function useStepTracker() {
  const { dispatch } = useApp();
  const [permission, setPermission] = useState<StepPermission>('loading');
  const subscriptionRef = useRef<ReturnType<typeof Pedometer.watchStepCount> | null>(null);
  const baseStepsRef = useRef(0);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const isAvail = await Pedometer.isAvailableAsync();
      if (!isAvail) { setPermission('unavailable'); return; }

      const { status } = await Pedometer.requestPermissionsAsync();
      if (status !== 'granted') { setPermission('denied'); return; }
      if (cancelled) return;

      setPermission('granted');

      // Load today's total as baseline
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      try {
        const result = await Pedometer.getStepCountAsync(start, new Date());
        baseStepsRef.current = result.steps;
        dispatch({ type: 'SET_STEPS', payload: result.steps });
      } catch { /* ignore */ }

      // Subscribe for live updates
      subscriptionRef.current = Pedometer.watchStepCount((result) => {
        dispatch({ type: 'SET_STEPS', payload: baseStepsRef.current + result.steps });
      });
    }

    init();
    return () => {
      cancelled = true;
      subscriptionRef.current?.remove();
      subscriptionRef.current = null;
    };
  }, [dispatch]);

  return { permission };
}
