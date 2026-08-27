import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { View } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { useIsFocused } from 'expo-router';

interface BlurTargetValue {
  target: View | null;
  setTarget: (node: View | null) => void;
}

const BlurTargetContext = createContext<BlurTargetValue>({
  target: null,
  setTarget: () => {},
});

export function BlurTargetProvider({ children }: { children: React.ReactNode }) {
  const [target, setTarget] = useState<View | null>(null);
  const value = useMemo(() => ({ target, setTarget }), [target]);
  return <BlurTargetContext.Provider value={value}>{children}</BlurTargetContext.Provider>;
}

export function useBlurTarget() {
  return useContext(BlurTargetContext);
}

export function BlurredScreen({ children }: { children: React.ReactNode }) {
  const { setTarget } = useBlurTarget();
  const isFocused = useIsFocused();

  const ref = useCallback(
    (node: View | null) => {
      if (isFocused && node) setTarget(node);
    },
    [isFocused, setTarget]
  );

  return (
    <BlurTargetView ref={ref as unknown as React.RefObject<View | null>} style={{ flex: 1 }}>
      {children}
    </BlurTargetView>
  );
}
