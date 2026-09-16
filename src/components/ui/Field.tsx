import * as React from 'react';
import { View } from 'react-native';
import { cn } from '../../lib/utils';

function Field({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn('w-full', className)} {...props} />;
}

export { Field };
