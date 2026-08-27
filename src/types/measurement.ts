export type ParameterStatus = 'normal' | 'warning' | 'critical' | 'no_data';

export interface Measurement {
  id: string;
  aquariumId: string;
  measuredAt: Date;
  temperature?: number;
  ph?: number;
  ammonia?: number;
  nitrite?: number;
  nitrate?: number;
  kh?: number;
  gh?: number;
  tds?: number;
  notes?: string;
  createdAt: Date;
}

export interface MeasurementInput {
  aquariumId: string;
  measuredAt?: Date;
  temperature?: number;
  ph?: number;
  ammonia?: number;
  nitrite?: number;
  nitrate?: number;
  kh?: number;
  gh?: number;
  tds?: number;
  notes?: string;
}

export interface ParameterLimits {
  min: number;
  max: number;
  warningMin?: number;
  warningMax?: number;
}

export const defaultParameterLimits: Record<string, ParameterLimits> = {
  temperature: { min: 0, max: 50, warningMin: 22, warningMax: 30 },
  ph: { min: 0, max: 14, warningMin: 6.0, warningMax: 8.5 },
  ammonia: { min: 0, max: 10, warningMax: 0.5 },
  nitrite: { min: 0, max: 10, warningMax: 0.5 },
  nitrate: { min: 0, max: 200, warningMax: 50 },
  kh: { min: 0, max: 50, warningMin: 3, warningMax: 12 },
  gh: { min: 0, max: 50, warningMin: 4, warningMax: 15 },
  tds: { min: 0, max: 5000, warningMax: 500 },
};
