import React, { useEffect, useState } from 'react';
import { View, Text, Dimensions } from 'react-native';
import Svg, { Rect, Line, Text as SvgText, G } from 'react-native-svg';
import { Pedometer } from 'expo-sensors';
import { Card } from '@/components/ui/Card';
import { useApp } from '@/context/AppContext';

const GOAL        = 10_000;
const ACCENT      = '#00d4aa';
const FALLBACK    = [8500, 11000, 9200, 12500, 7800, 10500, 9000];

const BAR_TODAY  = ACCENT;
const BAR_MET    = '#0d5446';
const BAR_MISSED = '#252f2e';

// Build labels [6 days ago … yesterday, 'Today']
function buildLabels(): string[] {
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now   = new Date();
  return Array.from({ length: 7 }, (_, idx) => {
    const daysAgo = 6 - idx;
    if (daysAgo === 0) return 'Today';
    const d = new Date(now);
    d.setDate(now.getDate() - daysAgo);
    return names[d.getDay()];
  });
}

export function StepsHistoryChart() {
  const { state }                   = useApp();
  const [history, setHistory]       = useState<number[]>(FALLBACK);
  const [usingReal, setUsingReal]   = useState(false);

  // Fetch steps for the past 6 days once on mount
  useEffect(() => {
    async function load() {
      try {
        const available = await Pedometer.isAvailableAsync();
        if (!available) return;
        const { status } = await Pedometer.getPermissionsAsync();
        if (status !== 'granted') return;

        const now  = new Date();
        const data: number[] = [];

        for (let daysAgo = 6; daysAgo >= 1; daysAgo--) {
          const start = new Date(now);
          start.setDate(now.getDate() - daysAgo);
          start.setHours(0, 0, 0, 0);
          const end = new Date(start);
          end.setHours(23, 59, 59, 999);
          try {
            const r = await Pedometer.getStepCountAsync(start, end);
            data.push(r.steps);
          } catch {
            data.push(0);
          }
        }

        // today placeholder — overridden at render time via context
        data.push(0);
        setHistory(data);
        setUsingReal(true);
      } catch {
        // stay on fallback mock data
      }
    }
    load();
  }, []); // runs once on mount

  // today's live value always comes from context (updated by useStepTracker)
  const display = history.map((v, i) => (i === 6 ? state.steps.current : v));
  const DAYS    = buildLabels();

  // ── Chart geometry ────────────────────────────────────────────────────────
  const chartWidth = Dimensions.get('window').width - 64; // screen px-4 + Card p-4
  const BAR_AREA_H = 155;
  const LABEL_H    = 26;
  const SVG_H      = BAR_AREA_H + LABEL_H;
  const H_PAD      = 2;
  const BAR_GAP    = 7;
  const barW       = (chartWidth - H_PAD * 2 - BAR_GAP * 6) / 7;
  const maxVal     = Math.max(...display, GOAL) * 1.18;
  const goalY      = BAR_AREA_H * (1 - GOAL / maxVal);

  return (
    <Card className="mt-4">
      {/* Header */}
      <View className="flex-row justify-between items-center mb-4">
        <View>
          <Text className="text-white/50 text-xs font-semibold tracking-widest">
            LAST 7 DAYS
          </Text>
          {!usingReal && (
            <Text className="text-white/20 text-xs mt-0.5">sample data</Text>
          )}
        </View>
        <View className="flex-row items-center gap-2">
          <View
            style={{
              width: 18,
              borderTopWidth: 2,
              borderColor: ACCENT,
              borderStyle: 'dashed',
              opacity: 0.6,
            }}
          />
          <Text className="text-white/30 text-xs">10k goal</Text>
        </View>
      </View>

      <Svg width={chartWidth} height={SVG_H}>
        {/* Goal dashed line */}
        <Line
          x1={H_PAD}         y1={goalY}
          x2={chartWidth - H_PAD} y2={goalY}
          stroke={ACCENT}
          strokeWidth={1.5}
          strokeDasharray="6,5"
          opacity={0.55}
        />

        {display.map((steps, i) => {
          const isToday = i === 6;
          const metGoal = steps >= GOAL;
          const barH    = Math.max((steps / maxVal) * BAR_AREA_H, 3);
          const x       = H_PAD + i * (barW + BAR_GAP);
          const y       = BAR_AREA_H - barH;
          const fill    = isToday ? BAR_TODAY : metGoal ? BAR_MET : BAR_MISSED;
          const label   = steps >= 1000
            ? `${(steps / 1000).toFixed(1)}k`
            : steps > 0 ? String(steps) : '';
          const labelFill = isToday
            ? ACCENT
            : metGoal
            ? '#4aaa94'
            : 'rgba(255,255,255,0.22)';

          return (
            <G key={i}>
              <Rect x={x} y={y} width={barW} height={barH} fill={fill} rx={5} />
              {label ? (
                <SvgText
                  x={x + barW / 2}
                  y={Math.max(y - 5, 10)}
                  textAnchor="middle"
                  fontSize={9}
                  fill={labelFill}
                >
                  {label}
                </SvgText>
              ) : null}
              <SvgText
                x={x + barW / 2}
                y={BAR_AREA_H + 17}
                textAnchor="middle"
                fontSize={10}
                fontWeight={isToday ? '600' : '400'}
                fill={isToday ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.35)'}
              >
                {DAYS[i]}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </Card>
  );
}
