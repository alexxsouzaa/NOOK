import type { AquariumType } from '../types/aquarium';

export type SpeciesKind = 'fauna' | 'flora';
export type SpeciesWater = 'freshwater' | 'saltwater' | 'brackish' | 'any';

/**
 * Catálogo de espécies — a referência única de busca (autocomplete).
 * Usado apenas na experiência de seleção; os registros do aquário continuam
 * guardando o nome (`species`/`plant`) e, opcionalmente, o `speciesId`.
 */
export interface Species {
  id: string;
  commonName: string;
  scientificName: string;
  kind: SpeciesKind;
  waterType: SpeciesWater;
  /** Apelidos populares e/ou científicos alternativos para busca. */
  synonyms?: string[];
  /** Categorias de busca livre (ex.: "peixe", "camarão", "flutuante"). */
  tags?: string[];
  avgSizeCm?: number;
  bioloadFactor?: number;
}

export const SPECIES_CATALOG: Species[] = [
  // ─────────────────────────── Fauna de água doce ───────────────────────────
  {
    id: 'neon-tetra',
    commonName: 'Neon Tetra',
    scientificName: 'Paracheirodon innesi',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['neon', 'tetra neon'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 3,
    bioloadFactor: 0.4,
  },
  {
    id: 'cardinal-tetra',
    commonName: 'Cardinal Tetra',
    scientificName: 'Paracheirodon axelrodi',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['cardinal', 'tetra cardinal'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 3.5,
    bioloadFactor: 0.4,
  },
  {
    id: 'black-neon-tetra',
    commonName: 'Black Neon Tetra',
    scientificName: 'Hyphessobrycon herbertaxelrodi',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['black neon'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 4,
    bioloadFactor: 0.5,
  },
  {
    id: 'green-neon-tetra',
    commonName: 'Green Neon Tetra',
    scientificName: 'Paracheirodon simulans',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['green neon', 'neon verde'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 3,
    bioloadFactor: 0.4,
  },
  {
    id: 'guppy',
    commonName: 'Guppy',
    scientificName: 'Poecilia reticulata',
    kind: 'fauna',
    waterType: 'any',
    synonyms: ['lebiste', 'gupi', 'poecilia reticulada'],
    tags: ['peixe', 'resistente'],
    avgSizeCm: 4,
    bioloadFactor: 0.4,
  },
  {
    id: 'endler',
    commonName: 'Endler',
    scientificName: 'Poecilia wingei',
    kind: 'fauna',
    waterType: 'any',
    synonyms: ['guppy endler'],
    tags: ['peixe'],
    avgSizeCm: 3,
    bioloadFactor: 0.3,
  },
  {
    id: 'platy',
    commonName: 'Plati',
    scientificName: 'Xiphophorus maculatus',
    kind: 'fauna',
    waterType: 'any',
    synonyms: ['platy'],
    tags: ['peixe', 'resistente'],
    avgSizeCm: 5,
    bioloadFactor: 0.5,
  },
  {
    id: 'molly',
    commonName: 'Molinésia',
    scientificName: 'Xiphophorus sphenops',
    kind: 'fauna',
    waterType: 'any',
    synonyms: ['molly', 'molinesia', 'mollies'],
    tags: ['peixe', 'salobra'],
    avgSizeCm: 6,
    bioloadFactor: 0.5,
  },
  {
    id: 'swordtail',
    commonName: 'Espada',
    scientificName: 'Xiphophorus helleri',
    kind: 'fauna',
    waterType: 'any',
    synonyms: ['espadachim', 'swordtail'],
    tags: ['peixe'],
    avgSizeCm: 7,
    bioloadFactor: 0.6,
  },
  {
    id: 'danio-zebra',
    commonName: 'Danio-zebra',
    scientificName: 'Danio rerio',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['zebrafish', 'danio'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 5,
    bioloadFactor: 0.4,
  },
  {
    id: 'rasbora-arlequim',
    commonName: 'Rasbora-arlequim',
    scientificName: 'Trigonostigma heteromorpha',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['harlequin', 'rasbora'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 4,
    bioloadFactor: 0.4,
  },
  {
    id: 'galaxy-rasbora',
    commonName: 'Rasbora-galaxy',
    scientificName: 'Danio margaritatus',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['galaxy', 'micro rasbora'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 3,
    bioloadFactor: 0.3,
  },
  {
    id: 'betta',
    commonName: 'Betta',
    scientificName: 'Betta splendens',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['beta', 'peixe-de-briga', 'betta splendens'],
    tags: ['peixe', 'solitario'],
    avgSizeCm: 6,
    bioloadFactor: 0.7,
  },
  {
    id: 'tetra-buenos-aires',
    commonName: 'Tetra Buenos Aires',
    scientificName: 'Hyphessobrycon anisitsi',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['buenos aires'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 7,
    bioloadFactor: 0.6,
  },
  {
    id: 'tetra-negro',
    commonName: 'Tetra-negro',
    scientificName: 'Gymnocorymbus ternetzi',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['black tetra'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 5,
    bioloadFactor: 0.5,
  },
  {
    id: 'tetra-vidro',
    commonName: 'Tetra-vidro',
    scientificName: 'Pristella maxillaris',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['x-ray tetra', 'pristella'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 5,
    bioloadFactor: 0.4,
  },
  {
    id: 'corydoras-panda',
    commonName: 'Corydoras-panda',
    scientificName: 'Corydoras panda',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['cory panda', 'panda'],
    tags: ['peixe', 'fundo', 'limpeza'],
    avgSizeCm: 4,
    bioloadFactor: 0.4,
  },
  {
    id: 'corydoras-bronze',
    commonName: 'Corydoras-bronze',
    scientificName: 'Corydoras aeneus',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['cory', 'corydoras'],
    tags: ['peixe', 'fundo', 'limpeza'],
    avgSizeCm: 5,
    bioloadFactor: 0.5,
  },
  {
    id: 'corydoras-pigmeu',
    commonName: 'Corydoras-pigmeu',
    scientificName: 'Corydoras pygmaeus',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['cory pigmeu', 'pigmeu'],
    tags: ['peixe', 'fundo'],
    avgSizeCm: 3,
    bioloadFactor: 0.3,
  },
  {
    id: 'otocinclus',
    commonName: 'Otocinclus',
    scientificName: 'Otocinclus affinis',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['oto', 'otociclos'],
    tags: ['peixe', 'limpeza', 'alga'],
    avgSizeCm: 4,
    bioloadFactor: 0.3,
  },
  {
    id: 'pleco-comum',
    commonName: 'Pleco-comum',
    scientificName: 'Hypostomus plecostomus',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['pleco', 'cascudo'],
    tags: ['peixe', 'limpeza', 'fundo'],
    avgSizeCm: 15,
    bioloadFactor: 0.8,
  },
  {
    id: 'ancistrus',
    commonName: 'Ancistrus',
    scientificName: 'Ancistrus sp.',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['cascudo-anão', 'cascudo bolha'],
    tags: ['peixe', 'limpeza', 'fundo'],
    avgSizeCm: 12,
    bioloadFactor: 0.6,
  },
  {
    id: 'barbo-cereja',
    commonName: 'Barbo-cereja',
    scientificName: 'Puntius titteya',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['cherry barb', 'barbo cereja'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 5,
    bioloadFactor: 0.5,
  },
  {
    id: 'barbo-sumatra',
    commonName: 'Barbo-sumatra',
    scientificName: 'Systomus tetrazona',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['tiger barb', 'sumatra'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 6,
    bioloadFactor: 0.5,
  },
  {
    id: 'acara-bandeira',
    commonName: 'Acará-bandeira',
    scientificName: 'Pterophyllum scalare',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['angelfish', 'escalar'],
    tags: ['peixe', 'ciclideo'],
    avgSizeCm: 10,
    bioloadFactor: 0.8,
  },
  {
    id: 'acara-disco',
    commonName: 'Acará-disco',
    scientificName: 'Symphysodon aequifasciatus',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['disco', 'discus'],
    tags: ['peixe', 'ciclideo'],
    avgSizeCm: 15,
    bioloadFactor: 1.0,
  },
  {
    id: 'ramirezi',
    commonName: 'Ramirezi',
    scientificName: 'Mikrogeophagus ramirezi',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['bolivian ram', 'microgeophagus'],
    tags: ['peixe', 'ciclideo'],
    avgSizeCm: 5,
    bioloadFactor: 0.6,
  },
  {
    id: 'acara-geophagus',
    commonName: 'Acará-terra',
    scientificName: 'Geophagus sp.',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['acara', 'geophagus'],
    tags: ['peixe', 'ciclideo'],
    avgSizeCm: 15,
    bioloadFactor: 1.0,
  },
  {
    id: 'oscar',
    commonName: 'Oscar',
    scientificName: 'Astronotus ocellatus',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['apaiari'],
    tags: ['peixe', 'predador', 'grande'],
    avgSizeCm: 25,
    bioloadFactor: 2.0,
  },
  {
    id: 'jack-dempsey',
    commonName: 'Jack Dempsey',
    scientificName: 'Rocio octofasciata',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['acara jack'],
    tags: ['peixe', 'ciclideo'],
    avgSizeCm: 20,
    bioloadFactor: 1.3,
  },
  {
    id: 'diabo-vermelho',
    commonName: 'Diabo-vermelho',
    scientificName: 'Amphilophus labiatus',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['red devil', 'red devil cichlid'],
    tags: ['peixe', 'ciclideo', 'predador'],
    avgSizeCm: 25,
    bioloadFactor: 1.5,
  },
  {
    id: 'mbuna',
    commonName: 'Mbuna',
    scientificName: 'Pseudotropheus sp.',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['mbuna amarelo', 'yellow lab'],
    tags: ['peixe', 'ciclideo', 'africano'],
    avgSizeCm: 10,
    bioloadFactor: 0.8,
  },
  {
    id: 'peacock',
    commonName: 'Peacock',
    scientificName: 'Aulonocara sp.',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['ciclideo pavão'],
    tags: ['peixe', 'ciclideo', 'malawi'],
    avgSizeCm: 12,
    bioloadFactor: 0.9,
  },
  {
    id: 'goldfish',
    commonName: 'Goldfish',
    scientificName: 'Carassius auratus',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['kinguio', 'peixe-dourado', 'carassius'],
    tags: ['peixe', 'resistente', 'frio'],
    avgSizeCm: 20,
    bioloadFactor: 1.5,
  },
  {
    id: 'gourami-anao',
    commonName: 'Gourami-anão',
    scientificName: 'Trichogaster lalius',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['dwarf gourami', 'gourami'],
    tags: ['peixe'],
    avgSizeCm: 6,
    bioloadFactor: 0.7,
  },
  {
    id: 'gourami-perola',
    commonName: 'Gourami-pérola',
    scientificName: 'Trichopodus leerii',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['pearl gourami', 'gourami perola'],
    tags: ['peixe'],
    avgSizeCm: 10,
    bioloadFactor: 0.8,
  },
  {
    id: 'peixe-lapis',
    commonName: 'Peixe-lápis',
    scientificName: 'Nannostomus beckfordi',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['pencil fish', 'pencilfish'],
    tags: ['peixe', 'cardume'],
    avgSizeCm: 4,
    bioloadFactor: 0.4,
  },
  {
    id: 'camarao-cherry',
    commonName: 'Camarão-cherry',
    scientificName: 'Neocaridina davidi',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['cherry shrimp', 'red cherry', 'neocaridina'],
    tags: ['camarao', 'invertebrado', 'limpeza'],
    avgSizeCm: 3,
    bioloadFactor: 0.1,
  },
  {
    id: 'camarao-amano',
    commonName: 'Camarão-amanô',
    scientificName: 'Caridina multidentata',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['amanô', 'amano shrimp'],
    tags: ['camarao', 'invertebrado', 'alga'],
    avgSizeCm: 4,
    bioloadFactor: 0.1,
  },
  {
    id: 'caracol-neritina',
    commonName: 'Caracol-neritina',
    scientificName: 'Neritina natalensis',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['nerite', 'caracol zebra', 'neritina'],
    tags: ['caracol', 'invertebrado', 'limpeza'],
    avgSizeCm: 2,
    bioloadFactor: 0.1,
  },
  {
    id: 'caramujo-maca',
    commonName: 'Caramujo-maçã',
    scientificName: 'Pomacea bridgesii',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['apple snail', 'caramujo'],
    tags: ['caracol', 'invertebrado'],
    avgSizeCm: 5,
    bioloadFactor: 0.2,
  },
  {
    id: 'camarao-fantasma',
    commonName: 'Camarão-fantasma',
    scientificName: 'Palaemonetes paludosus',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['ghost shrimp', 'glass shrimp'],
    tags: ['camarao', 'invertebrado'],
    avgSizeCm: 4,
    bioloadFactor: 0.1,
  },
  {
    id: 'trichopsis',
    commonName: 'Peixe-roncador',
    scientificName: 'Trichopsis vittata',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['croaking gourami', 'roncador'],
    tags: ['peixe'],
    avgSizeCm: 6,
    bioloadFactor: 0.6,
  },
  {
    id: 'killi',
    commonName: 'Killifish',
    scientificName: 'Fundulopanchax gardneri',
    kind: 'fauna',
    waterType: 'freshwater',
    synonyms: ['killi', 'fundulo'],
    tags: ['peixe'],
    avgSizeCm: 6,
    bioloadFactor: 0.6,
  },

  // ─────────────────────────── Fauna marinha ───────────────────────────
  {
    id: 'peixe-palhaco',
    commonName: 'Peixe-palhaço',
    scientificName: 'Amphiprion ocellaris',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['clownfish', 'nemo'],
    tags: ['peixe', 'marinho', 'anemona'],
    avgSizeCm: 8,
    bioloadFactor: 0.9,
  },
  {
    id: 'chromis-azul',
    commonName: 'Chromis-azul',
    scientificName: 'Chromis viridis',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['green chromis', 'blue green chromis'],
    tags: ['peixe', 'marinho', 'cardume'],
    avgSizeCm: 7,
    bioloadFactor: 0.8,
  },
  {
    id: 'tang-azul',
    commonName: 'Tang-azul',
    scientificName: 'Paracanthurus hepatus',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['blue tang', 'dory'],
    tags: ['peixe', 'marinho', 'surgeonfish'],
    avgSizeCm: 25,
    bioloadFactor: 1.2,
  },
  {
    id: 'tang-amarelo',
    commonName: 'Tang-amarelo',
    scientificName: 'Zebrasoma flavescens',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['yellow tang'],
    tags: ['peixe', 'marinho', 'surgeonfish'],
    avgSizeCm: 20,
    bioloadFactor: 1.0,
  },
  {
    id: 'gobio-vigia',
    commonName: 'Góbio-vigia',
    scientificName: 'Cryptocentrus cinctus',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['watchman goby', 'gobio pistol'],
    tags: ['peixe', 'marinho', 'fundo'],
    avgSizeCm: 8,
    bioloadFactor: 0.5,
  },
  {
    id: 'gobio-neon',
    commonName: 'Góbio-neon',
    scientificName: 'Elacatinus oceanops',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['neon goby'],
    tags: ['peixe', 'marinho', 'limpeza'],
    avgSizeCm: 5,
    bioloadFactor: 0.3,
  },
  {
    id: 'firefish',
    commonName: 'Firefish',
    scientificName: 'Nemateleotris magnifica',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['dartfish', 'fogo'],
    tags: ['peixe', 'marinho'],
    avgSizeCm: 7,
    bioloadFactor: 0.6,
  },
  {
    id: 'bodiao',
    commonName: 'Bodião',
    scientificName: 'Halichoeres sp.',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['wrasse'],
    tags: ['peixe', 'marinho', 'limpeza'],
    avgSizeCm: 10,
    bioloadFactor: 0.8,
  },
  {
    id: 'anjinho-anao',
    commonName: 'Anjinho-anão',
    scientificName: 'Centropyge loriculus',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['flame angel', 'anjinho'],
    tags: ['peixe', 'marinho', 'anjo'],
    avgSizeCm: 10,
    bioloadFactor: 0.8,
  },
  {
    id: 'peixe-leao',
    commonName: 'Peixe-leão',
    scientificName: 'Pterois volitans',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['lionfish', 'peixe leao'],
    tags: ['peixe', 'marinho', 'predador'],
    avgSizeCm: 25,
    bioloadFactor: 1.3,
  },
  {
    id: 'baiacu-valentini',
    commonName: 'Baiacu-valentini',
    scientificName: 'Canthigaster valentini',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['saddle puffer', 'baiacu'],
    tags: ['peixe', 'marinho'],
    avgSizeCm: 12,
    bioloadFactor: 1.0,
  },
  {
    id: 'camarao-palhaco',
    commonName: 'Camarão-palhaço',
    scientificName: 'Lysmata amboinensis',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['skunk cleaner shrimp', 'cleaner shrimp'],
    tags: ['camarao', 'marinho', 'limpeza'],
    avgSizeCm: 5,
    bioloadFactor: 0.1,
  },
  {
    id: 'caracol-turbo',
    commonName: 'Caracol-turbo',
    scientificName: 'Turbo sp.',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['turbo snail', 'estrela'],
    tags: ['caracol', 'marinho', 'limpeza'],
    avgSizeCm: 5,
    bioloadFactor: 0.1,
  },
  {
    id: 'estrela-serpente',
    commonName: 'Estrela-serpente',
    scientificName: 'Ophiocoma sp.',
    kind: 'fauna',
    waterType: 'saltwater',
    synonyms: ['brittle star'],
    tags: ['equinodermo', 'marinho', 'fundo'],
    avgSizeCm: 15,
    bioloadFactor: 0.2,
  },

  // ──────────────────────────────── Flora ────────────────────────────────
  {
    id: 'anubias-nana',
    commonName: 'Anubias-nana',
    scientificName: 'Anubias barteri var. nana',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['anubias', 'anubia'],
    tags: ['rizoma', 'sombra'],
    avgSizeCm: 10,
  },
  {
    id: 'anubias',
    commonName: 'Anubias',
    scientificName: 'Anubias barteri',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['anubia'],
    tags: ['rizoma', 'sombra'],
    avgSizeCm: 25,
  },
  {
    id: 'java-feto',
    commonName: 'Samambaia-de-java',
    scientificName: 'Microsorum pteropus',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['java fern', 'samambaia', 'feto'],
    tags: ['rizoma', 'tronco'],
    avgSizeCm: 25,
  },
  {
    id: 'musgo-de-java',
    commonName: 'Musgo-de-java',
    scientificName: 'Taxiphyllum barbieri',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['java moss', 'musgo'],
    tags: ['musgo', 'tronco'],
    avgSizeCm: 5,
  },
  {
    id: 'musgo-de-chamas',
    commonName: 'Musgo-de-chamas',
    scientificName: 'Taxiphyllum sp. Flame',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['flame moss', 'musgo chama'],
    tags: ['musgo'],
    avgSizeCm: 5,
  },
  {
    id: 'cabomba',
    commonName: 'Cabomba',
    scientificName: 'Cabomba caroliniana',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['cabomba fanwort'],
    tags: ['tronco', 'fundo', 'co2'],
    avgSizeCm: 40,
  },
  {
    id: 'cryptocoryne-wendtii',
    commonName: 'Cryptocoryne-wendtii',
    scientificName: 'Cryptocoryne wendtii',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['crypt', 'criptocorine'],
    tags: ['fundo', 'desafio'],
    avgSizeCm: 15,
  },
  {
    id: 'espada-amazonica',
    commonName: 'Espada-amazônica',
    scientificName: 'Echinodorus amazonicus',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['amazon sword', 'echinodorus'],
    tags: ['fundo', 'iniciante'],
    avgSizeCm: 30,
  },
  {
    id: 'vallisneria',
    commonName: 'Vallisneria',
    scientificName: 'Vallisneria spiralis',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['val', 'cinta'],
    tags: ['fundo', 'alto'],
    avgSizeCm: 60,
  },
  {
    id: 'ludwigia',
    commonName: 'Ludwigia',
    scientificName: 'Ludwigia repens',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['ludwigia red'],
    tags: ['tronco', 'vermelha'],
    avgSizeCm: 25,
  },
  {
    id: 'rotala',
    commonName: 'Rotala',
    scientificName: 'Rotala rotundifolia',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['rotala red'],
    tags: ['tronco', 'fundo'],
    avgSizeCm: 30,
  },
  {
    id: 'elodea',
    commonName: 'Elódea',
    scientificName: 'Egeria densa',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['elodea', 'egeria'],
    tags: ['fundo', 'resistente', 'iniciante'],
    avgSizeCm: 40,
  },
  {
    id: 'ambulia',
    commonName: 'Ambulia',
    scientificName: 'Limnophila sessiliflora',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['limnophila'],
    tags: ['tronco', 'facil'],
    avgSizeCm: 30,
  },
  {
    id: 'riccia',
    commonName: 'Riccia-flutuante',
    scientificName: 'Riccia fluitans',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['crystalwort', 'riccia'],
    tags: ['flutuante'],
    avgSizeCm: 5,
  },
  {
    id: 'salvinia',
    commonName: 'Salvinia',
    scientificName: 'Salvinia natans',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['salvinia flutuante'],
    tags: ['flutuante', 'superficie'],
    avgSizeCm: 3,
  },
  {
    id: 'lentilha-dagua',
    commonName: 'Lentilha-d’água',
    scientificName: 'Lemna minor',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['duckweed', 'lemna'],
    tags: ['flutuante'],
    avgSizeCm: 1,
  },
  {
    id: 'hemianthus-cuba',
    commonName: 'Hemianthus Cuba',
    scientificName: 'Hemianthus callitrichoides',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['hc cuba', 'tapete'],
    tags: ['tapete', 'co2', 'desafio'],
    avgSizeCm: 3,
  },
  {
    id: 'monte-carlo',
    commonName: 'Monte Carlo',
    scientificName: 'Micranthemum tweediei',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['micranthemum'],
    tags: ['tapete', 'co2'],
    avgSizeCm: 3,
  },
  {
    id: 'staurogyne',
    commonName: 'Staurogyne-repens',
    scientificName: 'Staurogyne repens',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['staurogyne'],
    tags: ['tapete', 'fundo'],
    avgSizeCm: 10,
  },
  {
    id: 'bucephalandra',
    commonName: 'Bucephalandra',
    scientificName: 'Bucephalandra sp.',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['buce'],
    tags: ['rizoma', 'tronco'],
    avgSizeCm: 8,
  },
  {
    id: 'hygrophila',
    commonName: 'Hygrophila',
    scientificName: 'Hygrophila difformis',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['water wisteria'],
    tags: ['tronco', 'facil'],
    avgSizeCm: 35,
  },
  {
    id: 'sagittaria',
    commonName: 'Sagittaria',
    scientificName: 'Sagittaria subulata',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['sag'],
    tags: ['fundo', 'tapete', 'iniciante'],
    avgSizeCm: 15,
  },
  {
    id: 'microsorum-trident',
    commonName: 'Microsórum-tridente',
    scientificName: 'Microsorum pteropus Trident',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['trident fern'],
    tags: ['rizoma', 'tronco'],
    avgSizeCm: 15,
  },
  {
    id: 'cryptocoryne-parva',
    commonName: 'Cryptocoryne-parva',
    scientificName: 'Cryptocoryne parva',
    kind: 'flora',
    waterType: 'freshwater',
    synonyms: ['crypt parva'],
    tags: ['tapete', 'primeiro plano'],
    avgSizeCm: 5,
  },
  {
    id: 'caulerpa',
    commonName: 'Caulerpa',
    scientificName: 'Caulerpa prolifera',
    kind: 'flora',
    waterType: 'saltwater',
    synonyms: ['grape caulerpa', 'macroalga'],
    tags: ['marinho', 'macroalga'],
    avgSizeCm: 20,
  },
  {
    id: 'halimeda',
    commonName: 'Halimeda',
    scientificName: 'Halimeda sp.',
    kind: 'flora',
    waterType: 'saltwater',
    synonyms: ['cactus algae'],
    tags: ['marinho', 'macroalga'],
    avgSizeCm: 15,
  },
];

/** Atalhos exibidos quando o campo de busca está vazio (sugestão secundária). */
export const POPULAR_FAUNA_IDS: string[] = [
  'neon-tetra',
  'guppy',
  'corydoras-panda',
  'betta',
  'cardinal-tetra',
  'camarao-cherry',
];

export const POPULAR_FLORA_IDS: string[] = [
  'anubias-nana',
  'musgo-de-java',
  'cabomba',
  'vallisneria',
  'cryptocoryne-wendtii',
  'ludwigia',
];

export function findSpeciesById(id: string): Species | undefined {
  return SPECIES_CATALOG.find((s) => s.id === id);
}

/** Localiza a espécie pelo nome popular exato (fallback: parcial no nome popular). */
export function findSpeciesByName(name: string): Species | undefined {
  const n = normalize(name.trim());
  if (!n) return undefined;
  let fallback: Species | undefined;
  for (const s of SPECIES_CATALOG) {
    const common = normalize(s.commonName);
    if (common === n) return s;
    if (!fallback && common.includes(n)) fallback = s;
  }
  return fallback;
}

/* ------------------------------ Busca ------------------------------ */

const DIACRITICS = /[\u0300-\u036f]/g;

function normalize(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(DIACRITICS, '');
}

/**
 * Busca no catálogo com ordenação por relevância.
 *
 * Prioridade: nome popular exato → nome científico exato → sinônimo exato →
 * início do nome popular/científico/sinônimo → correspondência parcial →
 * todos os termos aparecem → qualquer termo parcial.
 */
export function searchSpecies(
  query: string,
  opts: { kind: SpeciesKind; water?: SpeciesWater } = { kind: 'fauna' }
): Species[] {
  const q = normalize(query.trim());
  if (!q) return [];

  const { kind, water } = opts;
  const terms = q.split(/\s+/).filter(Boolean);

  const scored = SPECIES_CATALOG.filter((s) => s.kind === kind)
    .map((s) => ({ s, score: scoreSpecies(s, q, terms) }))
    .filter((r) => r.score > 0);

  scored.sort((a, b) => {
    if (water && water !== 'any') {
      const aOk = isWaterCompatible(water, a.s.waterType) ? 1 : 0;
      const bOk = isWaterCompatible(water, b.s.waterType) ? 1 : 0;
      if (aOk !== bOk) return bOk - aOk;
    }
    if (b.score !== a.score) return b.score - a.score;
    return a.s.commonName.localeCompare(b.s.commonName, 'pt-BR');
  });

  return scored.map((r) => r.s);
}

function scoreSpecies(species: Species, q: string, terms: string[]): number {
  const common = normalize(species.commonName);
  const sci = normalize(species.scientificName);
  const syns = (species.synonyms ?? []).map(normalize);

  const allFields = [common, sci, ...syns];

  // Correspondência exata
  if (common === q) return 100;
  if (sci === q) return 95;
  if (syns.includes(q)) return 90;

  // Início do nome
  if (common.startsWith(q)) return 80;
  if (sci.startsWith(q)) return 75;
  if (syns.some((s) => s.startsWith(q))) return 70;

  // Correspondência parcial
  if (common.includes(q)) return 50;
  if (sci.includes(q)) return 45;
  if (syns.some((s) => s.includes(q))) return 40;

  // Palavra a palavra — todos os termos em algum campo
  if (terms.every((t) => allFields.some((f) => f.includes(t)))) return 30;

  // Qualquer termo começa em algum campo
  if (terms.some((t) => allFields.some((f) => f.startsWith(t)))) return 20;

  return 0;
}

/* --------------------------- Compatibilidade --------------------------- */

export type SpeciesCompatibility = 'compatible' | 'caution' | 'unknown';

export function mapAquariumTypeToWater(type?: AquariumType): SpeciesWater | undefined {
  switch (type) {
    case 'freshwater':
    case 'paludarium':
    case 'riparium':
    case 'vivarium':
      return 'freshwater';
    case 'saltwater':
      return 'saltwater';
    case 'brackish':
      return 'brackish';
    default:
      return undefined;
  }
}

export function isWaterCompatible(
  aquariumWater: SpeciesWater,
  speciesWater: SpeciesWater
): boolean {
  if (speciesWater === 'any') return true;
  if (aquariumWater === 'brackish') return speciesWater !== 'saltwater';
  if (aquariumWater === 'freshwater') return speciesWater !== 'saltwater';
  if (aquariumWater === 'saltwater') return speciesWater === 'saltwater';
  return true;
}

export function speciesCompatibility(
  species: Species,
  aquariumType?: AquariumType
): SpeciesCompatibility {
  const water = mapAquariumTypeToWater(aquariumType);
  if (!water || !species.waterType || species.waterType === 'any') return 'unknown';
  return isWaterCompatible(water, species.waterType) ? 'compatible' : 'caution';
}
