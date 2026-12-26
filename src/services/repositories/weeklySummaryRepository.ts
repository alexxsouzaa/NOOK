import { localGetDocs, localAddDoc, localUpdateDoc } from '~/services/local/localDb';
import {
  WeeklySummaryConfig,
  WeeklySummaryParam,
  DEFAULT_WEEKLY_SUMMARY_CONFIG,
} from '~/types/weeklySummary';

function weeklySummaryPath(userId: string, aquariumId: string): string {
  return `users/${userId}/aquariums/${aquariumId}/weeklySummary`;
}

function sanitizeParams(params: unknown): WeeklySummaryParam[] | null {
  if (!Array.isArray(params) || params.length === 0) return null;
  const valid: WeeklySummaryParam[] = [];
  for (const p of params) {
    if (
      p === 'health' ||
      p === 'temperature' ||
      p === 'ph' ||
      p === 'ammonia' ||
      p === 'nitrite' ||
      p === 'nitrate' ||
      p === 'kh' ||
      p === 'gh' ||
      p === 'tds'
    ) {
      valid.push(p);
    }
  }
  return valid.length > 0 ? valid : null;
}

export async function getWeeklySummaryConfig(
  userId: string,
  aquariumId: string
): Promise<WeeklySummaryConfig> {
  const docs = await localGetDocs(weeklySummaryPath(userId, aquariumId));
  const doc = docs[0];
  const params = sanitizeParams(doc?.params);
  if (!params) return DEFAULT_WEEKLY_SUMMARY_CONFIG;
  return { params };
}

export async function saveWeeklySummaryConfig(
  userId: string,
  aquariumId: string,
  config: WeeklySummaryConfig
): Promise<void> {
  const path = weeklySummaryPath(userId, aquariumId);
  const docs = await localGetDocs(path);
  if (docs[0]) {
    await localUpdateDoc(path, docs[0].id, { params: config.params });
  } else {
    await localAddDoc(path, { params: config.params });
  }
}
