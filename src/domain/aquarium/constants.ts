import type { AquariumType } from '../../types/aquarium';

/** Rótulos exibíveis para cada tipo de aquário. */
export const TYPE_LABEL: Record<AquariumType, string> = {
  freshwater: 'Água doce',
  saltwater: 'Marinho',
  brackish: 'Salobra',
  paludarium: 'Paludário',
  riparium: 'Ripário',
  vivarium: 'Vivário',
};

/** Chaves de parâmetros de medição de água, em ordem de exibição. */
export const PARAM_KEYS = [
  'temperature',
  'ph',
  'ammonia',
  'nitrite',
  'nitrate',
  'kh',
  'gh',
  'tds',
] as const;
