import { useCallback, useState } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

interface UseTopBarScrollResult {
  /** true quando o scroll passou do topo (usar na prop `scrolled` do TopBar). */
  scrolled: boolean;
  /** Handler que deve ser passado a `onScroll` do FlatList/ScrollView. */
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  /** Atualiza manualmente o estado (para containers que notificam via callback). */
  setScrolled: (scrolled: boolean) => void;
}

/**
 * Estado compartilhado de scroll para a borda do TopBar.
 * Centraliza a detecção de scroll (offset > threshold) em um único ponto,
 * evitando duplicar a lógica em cada tela.
 */
export function useTopBarScroll(threshold = 0): UseTopBarScrollResult {
  const [scrolled, setScrolled] = useState(false);

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      setScrolled(event.nativeEvent.contentOffset.y > threshold);
    },
    [threshold]
  );

  return { scrolled, onScroll, setScrolled };
}
