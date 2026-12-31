import * as React from 'react';
import type { TextStyle } from 'react-native';

const TextClassContext = React.createContext<string | undefined>(undefined);

/** Estilos de texto aplicados por componentes parente (ex.: Button) via tokens do tema. */
const TextStyleContext = React.createContext<TextStyle | undefined>(undefined);

export { TextClassContext, TextStyleContext };
