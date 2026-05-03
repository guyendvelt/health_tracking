import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Card } from '@/components/ui/Card';
import { useApp } from '@/context/AppContext';
import { formatNumber } from '@/lib/utils';
import type { FoodEntry } from '@/types';

interface FoodAnalysis {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
  notes?: string;
}

interface PendingImage {
  uri: string;
  base64: string;
  mimeType: string;
}

export function FoodVision() {
  const { state, dispatch } = useApp();
  const [pending,  setPending ] = useState<PendingImage | null>(null);
  const [analysis, setAnalysis] = useState<FoodAnalysis | null>(null);
  const [loading,  setLoading ] = useState(false);

  const { consumed, target } = state.calories;
  const remaining = Math.max(target - consumed, 0);
  const pct       = Math.min(consumed / target, 1);
  const overBudget = consumed > target;

  // ── Step 1: pick a photo ────────────────────────────────────────────────
  async function pickImage(fromCamera: boolean) {
    if (fromCamera) {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Camera Permission', 'Please allow camera access in Settings to take a photo.');
        return;
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Photo Library Permission', 'Please allow photo library access in Settings to pick a photo.');
        return;
      }
    }

    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ base64: true, quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.8 });

    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];

    if (!asset.base64) {
      Alert.alert('Could not read image', 'Try picking the photo again.');
      return;
    }

    setPending({
      uri:      asset.uri,
      base64:   asset.base64,
      mimeType: asset.mimeType ?? 'image/jpeg',
    });
    setAnalysis(null);
  }

  function clearImage() {
    setPending(null);
    setAnalysis(null);
  }

  // ── Step 2: call Gemini Vision ──────────────────────────────────────────
  async function calculateCalories() {
    if (!pending) {
      Alert.alert('No photo', 'Please pick a photo first.');
      return;
    }

    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      Alert.alert('API Key Missing', 'Add EXPO_PUBLIC_GEMINI_API_KEY to your .env file and restart Expo.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { inline_data: { mime_type: pending.mimeType, data: pending.base64 } },
                { text: 'Analyze this food image. Return the analysis ONLY as a valid JSON object. Do not include markdown formatting or extra text. Use exactly these fields: {"name":string,"calories":number,"protein":number,"carbs":number,"fat":number,"confidence":number,"notes":string}' },
              ],
            }],
          }),
        }
      );

      const data = await res.json();
      if (!res.ok || data.error) {
        Alert.alert('API Error', data.error?.message ?? `Error ${res.status}`);
        return;
      }

      const raw  = data.candidates[0].content.parts[0].text as string;
      const json = raw.replace(/^```(?:json)?\s*/m, '').replace(/\s*```$/m, '').trim();
      setAnalysis(JSON.parse(json) as FoodAnalysis);

    } catch (e: unknown) {
      Alert.alert('Analysis Failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  // ── Step 3: log food ────────────────────────────────────────────────────
  function logFood() {
    if (!analysis || !pending) return;
    const entry: FoodEntry = {
      id:        Date.now().toString(),
      name:      analysis.name,
      calories:  analysis.calories,
      protein:   analysis.protein,
      carbs:     analysis.carbs,
      fat:       analysis.fat,
      timestamp: new Date().toISOString(),
      imageUri:  pending.uri,
    };
    dispatch({ type: 'ADD_FOOD', payload: entry });
    clearImage();
  }

  const totalProtein = state.foodLog.reduce((s, e) => s + e.protein, 0);
  const totalCarbs   = state.foodLog.reduce((s, e) => s + e.carbs,   0);
  const totalFat     = state.foodLog.reduce((s, e) => s + e.fat,     0);

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

      {/* ── Calorie Summary ── */}
      <Card className="mb-4">
        <Text className="text-white/50 text-xs font-semibold tracking-widest mb-4">
          DAILY CALORIES
        </Text>

        {/* Numbers row */}
        <View className="flex-row justify-between mb-3">
          <View className="items-center flex-1">
            <Text className="text-white/40 text-xs mb-1">Goal</Text>
            <Text className="text-white text-2xl font-bold">{formatNumber(target)}</Text>
            <Text className="text-white/30 text-xs">kcal</Text>
          </View>
          <View className="items-center flex-1">
            <Text className="text-white/40 text-xs mb-1">Consumed</Text>
            <Text
              className="text-2xl font-bold"
              style={{ color: overBudget ? '#ef4444' : '#00d4aa' }}
            >
              {formatNumber(consumed)}
            </Text>
            <Text className="text-white/30 text-xs">kcal</Text>
          </View>
          <View className="items-center flex-1">
            <Text className="text-white/40 text-xs mb-1">{overBudget ? 'Over' : 'Remaining'}</Text>
            <Text
              className="text-2xl font-bold"
              style={{ color: overBudget ? '#ef4444' : 'rgba(255,255,255,0.85)' }}
            >
              {formatNumber(overBudget ? consumed - target : remaining)}
            </Text>
            <Text className="text-white/30 text-xs">kcal</Text>
          </View>
        </View>

        {/* Progress bar */}
        <View className="h-2 bg-line rounded-full overflow-hidden">
          <View
            className="h-full rounded-full"
            style={{
              width:           `${Math.round(Math.min(pct, 1) * 100)}%`,
              backgroundColor: overBudget ? '#ef4444' : '#00d4aa',
            }}
          />
        </View>
        {overBudget && (
          <Text className="text-red-400 text-xs mt-2 text-center">
            {formatNumber(consumed - target)} kcal over budget
          </Text>
        )}
      </Card>

      {/* ── Photo source buttons ── */}
      <View className="flex-row gap-3 mb-4">
        <Pressable
          onPress={() => pickImage(true)}
          className="flex-1 bg-accent/15 border border-accent/30 py-3.5 rounded-xl items-center"
        >
          <Text className="text-accent font-semibold">Camera</Text>
        </Pressable>
        <Pressable
          onPress={() => pickImage(false)}
          className="flex-1 bg-surface border border-line py-3.5 rounded-xl items-center"
        >
          <Text className="text-white/50 font-semibold">Library</Text>
        </Pressable>
      </View>

      {/* ── Preview + action card ── */}
      {pending && (
        <Card className="mb-4">
          <Image
            source={{ uri: pending.uri }}
            style={{ width: '100%', height: 220, borderRadius: 12, marginBottom: 16 }}
            resizeMode="cover"
          />

          {loading ? (
            <View className="items-center py-6">
              <ActivityIndicator color="#00d4aa" size="large" />
              <Text className="text-white/40 text-sm mt-3">Analysing with Gemini…</Text>
            </View>

          ) : analysis ? (
            <View>
              <View className="flex-row justify-between items-start mb-2">
                <Text className="text-white text-xl font-bold flex-1 mr-2">{analysis.name}</Text>
                <View className="bg-accent/20 px-2 py-0.5 rounded-full mt-1">
                  <Text className="text-accent text-xs font-semibold">
                    {Math.round(analysis.confidence * 100)}%
                  </Text>
                </View>
              </View>

              <Text className="text-accent text-4xl font-bold mb-4">
                {analysis.calories}
                <Text className="text-white/40 text-lg font-normal"> kcal</Text>
              </Text>

              <MacroBars protein={analysis.protein} carbs={analysis.carbs} fat={analysis.fat} />

              {analysis.notes ? (
                <Text className="text-white/30 text-xs mt-3 leading-relaxed">{analysis.notes}</Text>
              ) : null}

              <View className="flex-row gap-3 mt-5">
                <Pressable
                  onPress={clearImage}
                  className="flex-1 bg-line py-3.5 rounded-xl items-center"
                >
                  <Text className="text-white/50 font-semibold">Discard</Text>
                </Pressable>
                <Pressable
                  onPress={logFood}
                  className="flex-1 bg-accent py-3.5 rounded-xl items-center"
                >
                  <Text className="font-bold" style={{ color: '#0a0a0a' }}>Add Meal</Text>
                </Pressable>
              </View>
            </View>

          ) : (
            <View>
              <Pressable
                onPress={calculateCalories}
                className="bg-accent py-4 rounded-xl items-center mb-3"
              >
                <Text className="font-bold text-base" style={{ color: '#0a0a0a' }}>
                  Calculate Calories
                </Text>
              </Pressable>
              <Pressable onPress={clearImage} className="items-center py-2">
                <Text className="text-white/30 text-sm">Remove photo</Text>
              </Pressable>
            </View>
          )}
        </Card>
      )}

      {/* ── Daily log ── */}
      {state.foodLog.length > 0 && (
        <Card>
          <Text className="text-white/50 text-xs font-semibold tracking-widest mb-3">
            TODAY'S LOG
          </Text>
          <View className="flex-row gap-2 mb-4">
            <View className="flex-1 items-center bg-line rounded-xl py-2.5">
              <Text className="text-white text-lg font-bold">{totalProtein.toFixed(0)}g</Text>
              <Text className="text-white/30 text-xs mt-0.5">protein</Text>
            </View>
            <View className="flex-1 items-center bg-line rounded-xl py-2.5">
              <Text className="text-white text-lg font-bold">{totalCarbs.toFixed(0)}g</Text>
              <Text className="text-white/30 text-xs mt-0.5">carbs</Text>
            </View>
            <View className="flex-1 items-center bg-line rounded-xl py-2.5">
              <Text className="text-white text-lg font-bold">{totalFat.toFixed(0)}g</Text>
              <Text className="text-white/30 text-xs mt-0.5">fat</Text>
            </View>
          </View>
          {state.foodLog.map(entry => (
            <View key={entry.id} className="flex-row items-center py-2.5 border-b border-line/50">
              <View className="flex-1">
                <Text className="text-white text-sm font-medium">{entry.name}</Text>
                <Text className="text-white/40 text-xs mt-0.5">
                  {entry.calories} kcal · P{entry.protein}g C{entry.carbs}g F{entry.fat}g
                </Text>
              </View>
              <Pressable
                onPress={() => dispatch({ type: 'REMOVE_FOOD', payload: entry.id })}
                hitSlop={12}
                className="ml-3 p-1"
              >
                <Text className="text-white/25 text-xl leading-none">×</Text>
              </Pressable>
            </View>
          ))}
        </Card>
      )}
    </ScrollView>
  );
}

function MacroBars({ protein, carbs, fat }: { protein: number; carbs: number; fat: number }) {
  const total = protein * 4 + carbs * 4 + fat * 9 || 1;
  return (
    <View style={{ gap: 8 }}>
      <MacroRow label="Protein" value={protein} color="#3b82f6" pct={(protein * 4) / total} />
      <MacroRow label="Carbs"   value={carbs}   color="#f59e0b" pct={(carbs   * 4) / total} />
      <MacroRow label="Fat"     value={fat}      color="#ef4444" pct={(fat     * 9) / total} />
    </View>
  );
}

function MacroRow({
  label, value, color, pct,
}: { label: string; value: number; color: string; pct: number }) {
  return (
    <View>
      <View className="flex-row justify-between mb-1">
        <Text className="text-white/50 text-xs">{label}</Text>
        <Text className="text-white text-xs font-medium">{value.toFixed(1)}g</Text>
      </View>
      <View className="h-1.5 bg-line rounded-full overflow-hidden">
        <View
          className="h-full rounded-full"
          style={{ width: `${Math.round(pct * 100)}%`, backgroundColor: color }}
        />
      </View>
    </View>
  );
}
