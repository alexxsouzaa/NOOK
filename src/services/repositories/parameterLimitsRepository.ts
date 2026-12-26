import { localGetDocs, localAddDoc, localUpdateDoc } from '~/services/local/localDb';
import { defaultParameterLimits, ParameterLimits } from '~/types/measurement';

export interface IdealRangeOverride {
  idealMin?: number;
  idealMax?: number;
}

export type ParameterLimitsOverrides = Record<string, IdealRangeOverride>;

function aquariumLimitsPath(userId: string, aquariumId: string): string {
  return `users/${userId}/aquariums/${aquariumId}/parameterLimits`;
}

export async function getAquariumLimits(
  userId: string,
  aquariumId: string
): Promise<ParameterLimitsOverrides> {
  const docs = await localGetDocs(aquariumLimitsPath(userId, aquariumId));
  const doc = docs[0];
  return (doc?.limits as ParameterLimitsOverrides | undefined) ?? {};
}

export async function saveAquariumLimits(
  userId: string,
  aquariumId: string,
  limits: ParameterLimitsOverrides
): Promise<void> {
  const path = aquariumLimitsPath(userId, aquariumId);
  const docs = await localGetDocs(path);
  if (docs[0]) {
    await localUpdateDoc(path, docs[0].id, { limits });
  } else {
    await localAddDoc(path, { limits });
  }
}

/**
 * Merges a single aquarium's saved overrides over the shared default limits,
 * returning a fresh per-aquarium limits object. This is what screens should
 * pass to evaluateParameter/evaluateAllParameters.
 */
export function getEffectiveLimits(
  overrides: ParameterLimitsOverrides
): Record<string, ParameterLimits> {
  const out: Record<string, ParameterLimits> = {};
  for (const key of Object.keys(defaultParameterLimits)) {
    const base = defaultParameterLimits[key];
    const o = overrides[key];
    out[key] = {
      min: base.min,
      max: base.max,
      ...(o?.idealMin !== undefined && o.idealMin !== null
        ? { warningMin: o.idealMin }
        : base.warningMin !== undefined
          ? { warningMin: base.warningMin }
          : {}),
      ...(o?.idealMax !== undefined && o.idealMax !== null
        ? { warningMax: o.idealMax }
        : base.warningMax !== undefined
          ? { warningMax: base.warningMax }
          : {}),
    };
  }
  return out;
}
