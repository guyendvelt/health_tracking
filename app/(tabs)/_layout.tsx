import React from 'react';
import { Tabs } from 'expo-router';
import { Home, Calculator, Camera, User } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#141414',
          borderTopColor:  '#2a2a2a',
          borderTopWidth:  1,
          height:          60,
          paddingBottom:   8,
          paddingTop:      4,
        },
        tabBarActiveTintColor:   '#00d4aa',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.35)',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size - 2} />,
        }}
      />
      <Tabs.Screen
        name="bmr"
        options={{
          title: 'BMR',
          tabBarIcon: ({ color, size }) => <Calculator color={color} size={size - 2} />,
        }}
      />
      <Tabs.Screen
        name="food-vision"
        options={{
          title: 'Food AI',
          tabBarIcon: ({ color, size }) => <Camera color={color} size={size - 2} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User color={color} size={size - 2} />,
        }}
      />
      {/* Hide the scaffold placeholder from the tab bar */}
      <Tabs.Screen name="two" options={{ href: null }} />
    </Tabs>
  );
}
