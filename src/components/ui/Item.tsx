import * as React from 'react';
import { View } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { cn } from '../../lib/utils';

function Item({
  className,
  size = 'md',
  ...props
}: React.ComponentProps<typeof View> & { size?: 'xs' | 'sm' | 'md' | 'lg' }) {
  return (
    <View
      className={cn(
        'w-full flex-row items-center gap-3 p-3',
        size === 'xs' && 'gap-2 p-1',
        size === 'sm' && 'p-2',
        size === 'lg' && 'p-4',
        className
      )}
      {...props}
    />
  );
}

function ItemContent({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn('flex-1 gap-1', className)} {...props} />;
}

function ItemTitle({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Text> & { children: React.ReactNode }) {
  return (
    <Text variant="bodySmall" className={cn('font-medium', className)} {...props}>
      {children}
    </Text>
  );
}

function ItemDescription({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Text> & { children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <Text variant="caption" color={colors.textMuted} className={className} {...props}>
      {children}
    </Text>
  );
}

export { Item, ItemContent, ItemTitle, ItemDescription };
