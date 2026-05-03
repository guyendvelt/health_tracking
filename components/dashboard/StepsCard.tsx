import React from 'react';
import { View, Text } from 'react-native';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Card } from '@/components/ui/Card';
import { useStepTracker } from '@/hooks/useStepTracker';
import { useApp } from '@/context/AppContext';
import { getStepsPercentage, getMotivationMessage, formatNumber } from '@/lib/utils';

export function StepsCard() {
  const { state } = useApp();
  const { current, goal } = state.steps;
  const { permission } = useStepTracker();

  const pct       = getStepsPercentage(current, goal);
  const remaining = Math.max(goal - current, 0);

  return (
    <Card>
      <Text className="text-white/50 text-xs font-semibold tracking-widest mb-5 text-center">
        TODAY'S STEPS
      </Text>

      {/* Circular progress ring */}
      <View className="items-center justify-center mb-6">
        <ProgressRing size={200} strokeWidth={14} progress={pct / 100} />
        <View className="absolute items-center">
          <Text className="text-white text-5xl font-bold">{formatNumber(current)}</Text>
          <Text className="text-white/30 text-sm">/ {formatNumber(goal)}</Text>
          <Text className="text-accent text-xs font-medium mt-1">{getMotivationMessage(pct)}</Text>
        </View>
      </View>

      {/* Stats row */}
      <View className="flex-row justify-around border border-line rounded-xl py-3">
        <View className="items-center">
          <Text className="text-accent text-xl font-bold">{pct}%</Text>
          <Text className="text-white/40 text-xs mt-0.5">Complete</Text>
        </View>
        <View className="w-px bg-line" />
        <View className="items-center">
          <Text className="text-white text-xl font-bold">{formatNumber(remaining)}</Text>
          <Text className="text-white/40 text-xs mt-0.5">Remaining</Text>
        </View>
      </View>

      {/* Status indicators (only shown when there's an issue) */}
      {permission === 'unavailable' && (
        <View className="mt-3 bg-line/50 py-2.5 rounded-xl items-center">
          <Text className="text-white/40 text-xs">Pedometer not available on this device</Text>
        </View>
      )}
      {permission === 'denied' && (
        <View className="mt-3 bg-red-500/10 py-2.5 rounded-xl items-center border border-red-500/20">
          <Text className="text-red-400 text-xs">Motion permission denied — enable in Settings</Text>
        </View>
      )}
    </Card>
  );
}
