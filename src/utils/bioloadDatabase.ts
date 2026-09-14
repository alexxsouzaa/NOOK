/**
 * Tabela de referência de bioload para peixes de aquário comuns.
 *
 * Cada entrada contém:
 * - `patterns`: substrings para busca case-insensitive no campo `species` da fauna
 * - `avgSizeCm`: tamanho médio adulto em centímetros
 * - `bioloadFactor`: fator de produção de resíduo (1.0 = referência padrão)
 *   Peixes mais poluidores (ex.: oscars) têm factor > 1;
 *   peixes limpadores (ex.: plecos pequenos) < 1.
 *
 * A primeira correspondência vence (ordem importa para substrings sobrepostas).
 */

export interface SpeciesEntry {
  patterns: string[];
  commonName: string;
  avgSizeCm: number;
  bioloadFactor: number;
}

export const SPECIES_DB: SpeciesEntry[] = [
  // Tétridos pequenos
  { patterns: ['neon', 'paracheirodon'], commonName: 'Neon', avgSizeCm: 3, bioloadFactor: 0.4 },
  {
    patterns: ['cardinal', 'paracheirodon axelrodi'],
    commonName: 'Cardinal',
    avgSizeCm: 3.5,
    bioloadFactor: 0.4,
  },
  { patterns: ['corydoras', 'cory'], commonName: 'Corydoras', avgSizeCm: 5, bioloadFactor: 0.5 },
  {
    patterns: ['rasbora', 'harlequin'],
    commonName: 'Rasbora',
    avgSizeCm: 4,
    bioloadFactor: 0.4,
  },
  {
    patterns: ['guppy', 'poecilia reticulata'],
    commonName: 'Guppy',
    avgSizeCm: 4,
    bioloadFactor: 0.4,
  },
  {
    patterns: ['platy', 'xiphophorus maculatus'],
    commonName: 'Platy',
    avgSizeCm: 5,
    bioloadFactor: 0.5,
  },
  {
    patterns: ['molly', 'xiphophorus sphenops'],
    commonName: 'Molly',
    avgSizeCm: 6,
    bioloadFactor: 0.5,
  },
  {
    patterns: ['swordtail', 'xiphophorus helleri'],
    commonName: 'Espadachim',
    avgSizeCm: 7,
    bioloadFactor: 0.6,
  },
  {
    patterns: ['tetra', 'hyphessobrycon'],
    commonName: 'Tetra',
    avgSizeCm: 4,
    bioloadFactor: 0.4,
  },
  {
    patterns: ['buenos aires', 'hypostomus'],
    commonName: 'Tetra Buenos Aires',
    avgSizeCm: 7,
    bioloadFactor: 0.6,
  },

  // Peixes medianos
  {
    patterns: ['betta', 'betta splendens'],
    commonName: 'Betta',
    avgSizeCm: 6,
    bioloadFactor: 0.7,
  },
  {
    patterns: ['angelfish', 'angelfish', 'pira'],
    commonName: 'Angelfish',
    avgSizeCm: 10,
    bioloadFactor: 0.8,
  },
  {
    patterns: ['discus', 'symphysodon'],
    commonName: 'Disco',
    avgSizeCm: 15,
    bioloadFactor: 1.0,
  },
  {
    patterns: ['gourami', 'trichogaster'],
    commonName: 'Gourami',
    avgSizeCm: 8,
    bioloadFactor: 0.7,
  },
  {
    patterns: ['barb', 'barbus'],
    commonName: 'Barbo',
    avgSizeCm: 6,
    bioloadFactor: 0.5,
  },
  {
    patterns: ['danio', 'danio rerio'],
    commonName: 'Danio',
    avgSizeCm: 5,
    bioloadFactor: 0.4,
  },
  {
    patterns: ['pencil', 'trigonostigma'],
    commonName: 'Lápis',
    avgSizeCm: 4,
    bioloadFactor: 0.4,
  },

  // Limpadores / bottom dwellers
  {
    patterns: ['pleco', 'plecostomus', 'hypostomus plecostomus'],
    commonName: 'Pleco',
    avgSizeCm: 15,
    bioloadFactor: 0.8,
  },
  {
    patterns: ['otocinclus', 'oto'],
    commonName: 'Otocinclus',
    avgSizeCm: 4,
    bioloadFactor: 0.3,
  },
  {
    patterns: ['cory', 'corydoras'],
    commonName: 'Corydoras',
    avgSizeCm: 5,
    bioloadFactor: 0.5,
  },
  {
    patterns: ['shrimp', 'camarão', 'cherry', 'neocaridina'],
    commonName: 'Camarão',
    avgSizeCm: 3,
    bioloadFactor: 0.1,
  },
  {
    patterns: ['snail', 'caracol', 'nerite', 'neritina'],
    commonName: 'Caracol',
    avgSizeCm: 2,
    bioloadFactor: 0.1,
  },

  // Grandes / predadores
  { patterns: ['oscar', 'astronotus'], commonName: 'Oscar', avgSizeCm: 25, bioloadFactor: 2.0 },
  {
    patterns: ['goldfish', 'carassius', 'common goldfish'],
    commonName: 'Goldfish',
    avgSizeCm: 20,
    bioloadFactor: 1.5,
  },
  {
    patterns: ['cichlid', 'acara', 'geophagus'],
    commonName: 'Acará',
    avgSizeCm: 15,
    bioloadFactor: 1.0,
  },
  {
    patterns: ['convict', 'amphilophus'],
    commonName: 'Acara presidiário',
    avgSizeCm: 12,
    bioloadFactor: 1.0,
  },
  {
    patterns: ['jack dempsey', 'robustum'],
    commonName: 'Jack Dempsey',
    avgSizeCm: 20,
    bioloadFactor: 1.3,
  },
  {
    patterns: ['red devil', 'amphilophus labiatus'],
    commonName: 'Diabo Vermelho',
    avgSizeCm: 25,
    bioloadFactor: 1.5,
  },
  {
    patterns: ['peacock', 'aulonocara'],
    commonName: 'Peacock',
    avgSizeCm: 12,
    bioloadFactor: 0.9,
  },
  {
    patterns: ['mbuna', 'pseudotropheus'],
    commonName: 'Mbuna',
    avgSizeCm: 10,
    bioloadFactor: 0.8,
  },

  // Marinhos (usam fator mais alto porque produzem mais resíduo proporcional)
  {
    patterns: ['clown', 'amphiprion'],
    commonName: 'Palhaço',
    avgSizeCm: 8,
    bioloadFactor: 0.9,
  },
  {
    patterns: ['blue tang', 'paracanthurus'],
    commonName: 'Acábia-azul',
    avgSizeCm: 25,
    bioloadFactor: 1.2,
  },
  {
    patterns: ['goby', 'gobius'],
    commonName: 'Góbio',
    avgSizeCm: 6,
    bioloadFactor: 0.6,
  },
  {
    patterns: ['watchman', 'periglyptus'],
    commonName: 'Góbioalerta',
    avgSizeCm: 6,
    bioloadFactor: 0.5,
  },
  {
    patterns: ['dartfish', 'nemateleotris'],
    commonName: 'Dartfish',
    avgSizeCm: 7,
    bioloadFactor: 0.6,
  },
  {
    patterns: ['wrasse', 'thalassoma'],
    commonName: 'Bodião',
    avgSizeCm: 10,
    bioloadFactor: 0.8,
  },
  {
    patterns: ['tang', 'zebrasoma', 'acanthurus'],
    commonName: 'Tang',
    avgSizeCm: 20,
    bioloadFactor: 1.0,
  },
  {
    patterns: ['angel', 'pygoplites', 'genicanthus'],
    commonName: 'Anjinho',
    avgSizeCm: 18,
    bioloadFactor: 0.9,
  },
  {
    patterns: ['lionfish', 'pterois'],
    commonName: 'Leão',
    avgSizeCm: 25,
    bioloadFactor: 1.3,
  },
  {
    patterns: ['puffer', 'diodon', 'takifugu'],
    commonName: 'Baiacu',
    avgSizeCm: 15,
    bioloadFactor: 1.2,
  },
];

/**
 * Busca uma espécie na tabela de referência.
 * Retorna a primeira entrada cujo `patterns` tenha match com o nome informado.
 */
export function lookupSpecies(name: string): SpeciesEntry | null {
  const lower = name.toLowerCase().trim();
  for (const entry of SPECIES_DB) {
    for (const pattern of entry.patterns) {
      if (lower.includes(pattern)) return entry;
    }
  }
  return null;
}

/** Fallback genérico para espécies não encontradas na tabela. */
export const DEFAULT_SPECIES: SpeciesEntry = {
  patterns: [],
  commonName: 'Desconhecido',
  avgSizeCm: 8,
  bioloadFactor: 1.0,
};

/** Capacidade de peixes em cm por litro (água doce, regra 2.5 cm/L). */
export const FRESHWATER_CAPACITY_CM_PER_LITER = 2.5;

/** Capacidade para água marinha (mais rigorosa: ~1.5 cm/L). */
export const SALTWATER_CAPACITY_CM_PER_LITER = 1.5;
