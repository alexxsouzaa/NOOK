import { Easing } from 'react-native';

/**
 * Tokens de motion do sistema de design.
 *
 * As curvas são funções válidas para o Animated do React Native
 * (convertidas das curvas cúbicas definidas no design system).
 *
 * Hierarquia de duração:
 *  - fast    → microinterações (press, toggles, checks)
 *  - normal  → transições de componentes (fades, bordas, encolhes)
 *  - slow    → transições de navegação, entrada/saída de superfícies
 *  - slower  → mudanças amplas e contínuas (charts, rings)
 */
export const motion = {
  duration: {
    fast: 120,
    normal: 180,
    slow: 260,
    slower: 400,
  },
  easing: {
    /** Entrada / deceleração — apresentar conteúdo. cubic-bezier(0.16, 1, 0.3, 1) */
    standard: Easing.bezier(0.16, 1, 0.3, 1),
    /** Saída / aceleração — remover conteúdo. cubic-bezier(0.7, 0, 0.84, 0) */
    exit: Easing.bezier(0.7, 0, 0.84, 0),
    /** Entrada + saída simétricas — fades e indicadores. cubic-bezier(0.65, 0, 0.35, 1) */
    inOut: Easing.bezier(0.65, 0, 0.35, 1),
  },
} as const;
