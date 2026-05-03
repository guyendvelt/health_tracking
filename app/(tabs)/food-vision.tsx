import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FoodVision } from '@/components/food-vision/FoodVision';

export default function FoodVisionScreen() {
  return (
    <SafeAreaView className="flex-1 bg-base" edges={['top']}>
      <View className="flex-1 px-4">
        <Text className="text-white text-2xl font-bold mt-5 mb-4">Food Vision AI</Text>
        <FoodVision />
      </View>
    </SafeAreaView>
  );
}
