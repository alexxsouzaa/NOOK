export type AquariumType =
  'freshwater' | 'saltwater' | 'brackish' | 'paludarium' | 'riparium' | 'vivarium';

export interface Aquarium {
  id: string;
  name: string;
  volume: number;
  dimensions?: {
    width: number;
    height: number;
    depth: number;
  };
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
  createdAt: Date;
  updatedAt: Date;
}

export interface AquariumInput {
  name: string;
  volume: number;
  dimensions?: {
    width: number;
    height: number;
    depth: number;
  };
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
}
