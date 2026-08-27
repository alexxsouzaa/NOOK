import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { useAquariums } from './useAquariums';
import * as measurementRepo from '../services/repositories/measurementRepository';
import * as limitsRepo from '../services/repositories/parameterLimitsRepository';
import { getEffectiveLimits } from '../services/repositories/parameterLimitsRepository';
import { evaluateAllParameters } from '../utils/parameterRules';
import { ParameterLimits } from '../types/measurement';

export type RealAlert = {
  aquariumId: string;
  aquarium: string;
  parameter: string;
  value: number;
  unit: string;
  limitText: string;
  severity: 'danger' | 'warning';
  at: string;
};

const PARAM_FIELDS: { key: string; label: string; unit: string }[] = [
  { key: 'temperature', label: 'Temperatura', unit: '°C' },
  { key: 'ph', label: 'pH', unit: '' },
  { key: 'ammonia', label: 'Amônia', unit: 'ppm' },
  { key: 'nitrite', label: 'Nitrito', unit: 'ppm' },
  { key: 'nitrate', label: 'Nitrato', unit: 'ppm' },
  { key: 'kh', label: 'KH', unit: 'dKH' },
  { key: 'gh', label: 'GH', unit: 'dGH' },
  { key: 'tds', label: 'TDS', unit: 'ppm' },
];

function limitText(l: ParameterLimits | undefined): string {
  if (!l) return '';
  if (l.warningMin !== undefined && l.warningMax !== undefined)
    return `faixa: ${l.warningMin} – ${l.warningMax}`;
  if (l.warningMax !== undefined) return `máximo: ${l.warningMax}`;
  if (l.warningMin !== undefined) return `mínimo: ${l.warningMin}`;
  return '';
}

export function useRealAlerts() {
  const { user } = useAuth();
  const { data: aquariums } = useAquariums();
  const [alerts, setAlerts] = useState<RealAlert[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!user || !aquariums) return;

    let active = true;
    if (aquariums.length === 0) {
      return () => {
        active = false;
      };
    }

    (async () => {
      const items: RealAlert[] = [];
      for (const aq of aquariums) {
        const ms = await measurementRepo.getMeasurements(user.uid, aq.id, 1);
        const latest = ms[0];
        if (!latest) continue;
        const overrides = await limitsRepo.getAquariumLimits(user.uid, aq.id);
        const effective = getEffectiveLimits(overrides);
        const statuses = evaluateAllParameters(latest, effective);
        for (const p of PARAM_FIELDS) {
          const value = (latest as unknown as Record<string, unknown>)[p.key];
          if (value === undefined || value === null) continue;
          const st = statuses[p.key];
          if (st === 'warning' || st === 'critical') {
            items.push({
              aquariumId: aq.id,
              aquarium: aq.name,
              parameter: p.label,
              value: value as number,
              unit: p.unit,
              limitText: limitText(effective[p.key]),
              severity: st === 'critical' ? 'danger' : 'warning',
              at: latest.measuredAt.toISOString(),
            });
          }
        }
      }
      if (active) {
        setAlerts(items);
        setDone(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [user, aquariums]);

  return { alerts, done };
}
