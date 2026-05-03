import React from 'react';
import { View, ViewProps } from 'react-native';
import { cn } from '@/lib/utils';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className, style, ...props }: CardProps) {
  return (
    <View className={cn('bg-surface rounded-2xl p-4', className)} style={style} {...props}>
      {children}
    </View>
  );
}
