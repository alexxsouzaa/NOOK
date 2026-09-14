export type AquariumType =
  'freshwater' | 'saltwater' | 'brackish' | 'paludarium' | 'riparium' | 'vivarium';

/** Dimensões em centímetros. */
export interface AquariumDimensions {
  /** comprimento (cm) */
  length: number;
  /** largura (cm) */
  width: number;
  /** altura (cm) */
  height: number;
  /** altura do substrato (cm) */
  substrateHeight: number;
}

export interface FaunaEntry {
  species: string;
  quantity: number;
  /** Referência opcional ao catálogo de espécies. */
  speciesId?: string;
  notes?: string;
}

export interface FloraEntry {
  plant: string;
  quantity: number;
  /** Referência opcional ao catálogo de espécies. */
  speciesId?: string;
  notes?: string;
}

export interface Aquarium {
  id: string;
  name: string;
  /** capacidade total (L) — calculada a partir das dimensões */
  volume: number;
  /** capacidade útil estimada (L) — descontando substrato */
  usableVolume?: number;
  photo?: string;
  dimensions?: AquariumDimensions;
  type: AquariumType;
  setupDate?: Date;
  substrate?: string;
  filtration?: string;
  lighting?: string;
  co2?: boolean;
  heater?: boolean;
  temperatureTarget?: number;
  phTarget?: number;
  khTarget?: number;
  ghTarget?: number;
  fauna?: FaunaEntry[];
  flora?: FloraEntry[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AquariumInput {
  name: string;
  volume: number;
  usableVolume?: number;
  photo?: string;
  dimensions?: AquariumDimensions;
  type: AquariumType;
  setupDate?: Date;
  substrate?: string;
  filtration?: string;
  lighting?: string;
  co2?: boolean;
  heater?: boolean;
  temperatureTarget?: number;
  phTarget?: number;
  khTarget?: number;
  ghTarget?: number;
  fauna?: FaunaEntry[];
  flora?: FloraEntry[];
}
