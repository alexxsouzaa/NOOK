export interface Plant {
  id: string;
  aquariumId: string;
  name: string;
  species?: string;
  commonName?: string;
  quantity: number;
  addedAt: Date;
  location?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlantInput {
  aquariumId: string;
  name: string;
  species?: string;
  commonName?: string;
  quantity: number;
  addedAt?: Date;
  location?: string;
  notes?: string;
}
