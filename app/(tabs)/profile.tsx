import React from 'react';
import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/ui/Card';

export default function ProfileScreen() {
  return (
    <SafeAreaView className="flex-1 bg-base" edges={['top']}>
      <ScrollView
        className="flex-1 px-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <Text className="text-white text-2xl font-bold mt-5 mb-5">Profile</Text>
        <Card>
          <Text className="text-white/40 text-xs font-semibold tracking-widest mb-2">
            COMING SOON
          </Text>
          <Text className="text-white/50 text-sm leading-relaxed">
            Profile customization — name, age, weight, height, and activity level — will be
            available in a future update.
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
