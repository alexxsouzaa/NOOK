import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Retorna `true` quando o usuário habilitou redução de movimento no sistema.
 *
 * Componentes compartilhados devem consultar este hook para:
 *  - remover animações decorativas (skeletons, pop, deslocamentos);
 *  - manter apenas transições essenciais (opacidade de superfícies);
 *  - nunca depender da animação para funcionar.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduced(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      if (mounted) setReduced(enabled);
    });
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return reduced;
}
