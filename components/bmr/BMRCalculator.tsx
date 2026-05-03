import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Card } from '@/components/ui/Card';
import { calculateBMROutput, ACTIVITY_LEVELS, lbsToKg, ftInToCm } from '@/lib/bmr';
import type { Sex, ActivityLevel, BMROutput } from '@/lib/bmr';
import { formatNumber } from '@/lib/utils';

export function BMRCalculator() {
  const [sex,           setSex          ] = useState<Sex>('male');
  const [age,           setAge          ] = useState('');
  const [weight,        setWeight       ] = useState('');
  const [weightUnit,    setWeightUnit   ] = useState<'kg' | 'lbs'>('kg');
  const [height,        setHeight       ] = useState('');
  const [heightInches,  setHeightInches ] = useState('');
  const [heightUnit,    setHeightUnit   ] = useState<'cm' | 'ft'>('cm');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const [result,        setResult       ] = useState<BMROutput | null>(null);

  function calculate() {
    const ageN = parseFloat(age);
    const wN   = parseFloat(weight);
    const hN   = parseFloat(height);
    if (isNaN(ageN) || isNaN(wN) || isNaN(hN)) return;
    const weightKg = weightUnit === 'lbs' ? lbsToKg(wN) : wN;
    const heightCm = heightUnit === 'ft'  ? ftInToCm(hN, parseFloat(heightInches) || 0) : hN;
    setResult(calculateBMROutput({ sex, age: ageN, weightKg, heightCm, activityLevel }));
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Sex */}
        <Card className="mb-3">
          <Text className="text-white/50 text-xs font-semibold tracking-widest mb-3">
            BIOLOGICAL SEX
          </Text>
          <View className="flex-row gap-3">
            {(['male', 'female'] as Sex[]).map(s => (
              <Pressable
                key={s}
                onPress={() => setSex(s)}
                className={`flex-1 py-2.5 rounded-xl items-center ${
                  sex === s ? 'bg-accent' : 'bg-line'
                }`}
              >
                <Text
                  className="font-semibold capitalize"
                  style={{ color: sex === s ? '#0a0a0a' : 'rgba(255,255,255,0.4)' }}
                >
                  {s}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>

        {/* Age */}
        <Card className="mb-3">
          <Text className="text-white/50 text-xs font-semibold tracking-widest mb-2">AGE</Text>
          <TextInput
            value={age}
            onChangeText={setAge}
            keyboardType="numeric"
            placeholder="Years"
            placeholderTextColor="rgba(255,255,255,0.2)"
            className="text-white text-lg bg-line rounded-xl px-4 py-3"
          />
        </Card>

        {/* Weight */}
        <Card className="mb-3">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-white/50 text-xs font-semibold tracking-widest">WEIGHT</Text>
            <View className="flex-row gap-1">
              {(['kg', 'lbs'] as const).map(u => (
                <Pressable
                  key={u}
                  onPress={() => setWeightUnit(u)}
                  className={`px-3 py-1 rounded-lg ${weightUnit === u ? 'bg-accent/20' : ''}`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      weightUnit === u ? 'text-accent' : 'text-white/30'
                    }`}
                  >
                    {u}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
          <TextInput
            value={weight}
            onChangeText={setWeight}
            keyboardType="numeric"
            placeholder={weightUnit === 'kg' ? 'Kilograms' : 'Pounds'}
            placeholderTextColor="rgba(255,255,255,0.2)"
            className="text-white text-lg bg-line rounded-xl px-4 py-3"
          />
        </Card>

        {/* Height */}
        <Card className="mb-3">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-white/50 text-xs font-semibold tracking-widest">HEIGHT</Text>
            <View className="flex-row gap-1">
              {(['cm', 'ft'] as const).map(u => (
                <Pressable
                  key={u}
                  onPress={() => setHeightUnit(u)}
                  className={`px-3 py-1 rounded-lg ${heightUnit === u ? 'bg-accent/20' : ''}`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      heightUnit === u ? 'text-accent' : 'text-white/30'
                    }`}
                  >
                    {u}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
          {heightUnit === 'ft' ? (
            <View className="flex-row gap-3">
              <TextInput
                value={height}
                onChangeText={setHeight}
                keyboardType="numeric"
                placeholder="Feet"
                placeholderTextColor="rgba(255,255,255,0.2)"
                className="flex-1 text-white text-lg bg-line rounded-xl px-4 py-3"
              />
              <TextInput
                value={heightInches}
                onChangeText={setHeightInches}
                keyboardType="numeric"
                placeholder="Inches"
                placeholderTextColor="rgba(255,255,255,0.2)"
                className="flex-1 text-white text-lg bg-line rounded-xl px-4 py-3"
              />
            </View>
          ) : (
            <TextInput
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
              placeholder="Centimeters"
              placeholderTextColor="rgba(255,255,255,0.2)"
              className="text-white text-lg bg-line rounded-xl px-4 py-3"
            />
          )}
        </Card>

        {/* Activity level */}
        <Card className="mb-4">
          <Text className="text-white/50 text-xs font-semibold tracking-widest mb-3">
            ACTIVITY LEVEL
          </Text>
          {ACTIVITY_LEVELS.map(level => {
            const active = activityLevel === level.value;
            return (
              <Pressable
                key={level.value}
                onPress={() => setActivityLevel(level.value)}
                className={`flex-row items-center p-3 rounded-xl mb-2 ${
                  active
                    ? 'bg-accent/10 border border-accent/30'
                    : 'bg-line/50'
                }`}
              >
                <View className="flex-1">
                  <Text
                    className={`text-sm font-semibold ${
                      active ? 'text-accent' : 'text-white/80'
                    }`}
                  >
                    {level.label}
                  </Text>
                  <Text className="text-white/40 text-xs mt-0.5">{level.description}</Text>
                </View>
                {active && (
                  <View className="w-5 h-5 rounded-full bg-accent items-center justify-center ml-2">
                    <Text style={{ color: '#0a0a0a', fontSize: 11, fontWeight: '700' }}>✓</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </Card>

        {/* Calculate button */}
        <Pressable
          onPress={calculate}
          className="bg-accent py-4 rounded-2xl items-center mb-5"
        >
          <Text className="font-bold text-base" style={{ color: '#0a0a0a' }}>
            Calculate
          </Text>
        </Pressable>

        {/* Results */}
        {result && (
          <>
            {/* BMR + TDEE summary */}
            <View className="flex-row gap-3 mb-3">
              <Card className="flex-1 items-center py-4">
                <Text className="text-white/40 text-xs mb-1">BMR</Text>
                <Text className="text-white text-2xl font-bold">{formatNumber(result.bmr)}</Text>
                <Text className="text-white/30 text-xs">kcal / day</Text>
              </Card>
              <Card className="flex-1 items-center py-4">
                <Text className="text-white/40 text-xs mb-1">TDEE</Text>
                <Text className="text-accent text-2xl font-bold">{formatNumber(result.tdee)}</Text>
                <Text className="text-white/30 text-xs">kcal / day</Text>
              </Card>
            </View>

            {/* Weight loss tiers */}
            {result.tiers.map(tier => (
              <Card
                key={tier.label}
                className={`mb-3 ${tier.tag ? 'border border-accent/40' : ''}`}
              >
                <View className="flex-row items-center justify-between mb-1">
                  <Text className="text-white font-semibold">{tier.label}</Text>
                  {tier.tag && (
                    <View className="bg-accent/20 px-2.5 py-0.5 rounded-full">
                      <Text className="text-accent text-xs font-semibold">{tier.tag}</Text>
                    </View>
                  )}
                </View>
                <Text className="text-accent text-3xl font-bold mt-1">
                  {formatNumber(tier.calories)}
                  <Text className="text-white/30 text-base font-normal"> kcal</Text>
                </Text>
                <View className="flex-row gap-4 mt-2">
                  <Text className="text-white/50 text-xs">~{tier.weeklyLossKg} kg / week</Text>
                  {tier.deficit > 0 && (
                    <Text className="text-white/50 text-xs">~{tier.monthlyLossKg} kg / month</Text>
                  )}
                </View>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
