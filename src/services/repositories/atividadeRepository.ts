import { localAddDoc, localGetDocs } from '~/services/local/localDb';
import { Activity, ActivityInput } from '~/types/atividade';

function userAtividadesPath(userId: string): string {
  return `users/${userId}/atividades`;
}

const DEFAULT_ATIVIDADES: ActivityInput[] = [
  { type: 'medicao', text: 'Medição registrada', time: 'Hoje, 08:30', aquarium: 'Aquário Nature' },
  { type: 'troca', text: 'Troca de água', time: 'Ontem, 17:20', aquarium: 'Aquário Nature' },
  {
    type: 'alimentacao',
    text: 'Alimentação registrada',
    time: 'Ontem, 18:00',
    aquarium: 'Aquário Marinho',
  },
  { type: 'manutencao', text: 'Filtro limpo', time: '23/08, 09:15', aquarium: 'Aquário Nature' },
];

function mapAtividade(doc: Record<string, unknown>): Activity {
  return {
    id: doc.id as string,
    type: doc.type as Activity['type'],
    text: doc.text as string,
    time: doc.time as string,
    aquarium: doc.aquarium as string,
    createdAt: doc.createdAt as string,
  };
}

export async function getAtividades(userId: string): Promise<Activity[]> {
  let docs = await localGetDocs(userAtividadesPath(userId));

  if (docs.length === 0) {
    const now = new Date().toISOString();
    for (const a of DEFAULT_ATIVIDADES) {
      await localAddDoc(userAtividadesPath(userId), { ...a, createdAt: now });
    }
    docs = await localGetDocs(userAtividadesPath(userId));
  }

  return docs.map(mapAtividade).sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1));
}

export async function createAtividade(userId: string, data: ActivityInput): Promise<Activity> {
  const now = new Date().toISOString();
  const id = await localAddDoc(userAtividadesPath(userId), { ...data, createdAt: now });
  return { id, ...data, createdAt: now };
}
