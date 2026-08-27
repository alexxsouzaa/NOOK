export interface Livestock {
  id: string;
  aquariumId: string;
  name: string;
  species?: string;
  commonName?: string;
  quantity: number;
  addedAt: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LivestockInput {
  aquariumId: string;
  name: string;
  species?: string;
  commonName?: string;
  quantity: number;
  addedAt?: Date;
  notes?: string;
}
