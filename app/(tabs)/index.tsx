import React from 'react';
import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StepsCard } from '@/components/dashboard/StepsCard';
import { StepsHistoryChart } from '@/components/dashboard/StepsHistoryChart';

export default function DashboardScreen() {
  return (
    <SafeAreaView className="flex-1 bg-base" edges={['top']}>
      <ScrollView
        className="flex-1 px-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <Text className="text-white text-2xl font-bold mt-5 mb-5">Dashboard</Text>
        <StepsCard />
        <StepsHistoryChart />
      </ScrollView>
    </SafeAreaView>
  );
}
