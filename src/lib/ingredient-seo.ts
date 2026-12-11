export function slugifyIngredient(name: string): string {
  return (name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    (value || "").trim(),
  );
}

/**
 * Curated Sri Lankan Singlish / Sinhala / Tamil local names for high-search household ingredients.
 * Used to enrich <title>, meta descriptions, JSON-LD alternateName, and on-page display.
 */
export const SRI_LANKAN_LOCAL_NAMES: Record<string, string[]> = {
  lime: ["Dehi", "දෙහි"],
  "green chili": ["Amu Miris", "අමු මිරිස්"],
  "green chili pepper": ["Amu Miris", "අමු මිරිස්"],
  coconut: ["Pol", "පොල්"],
  "coconut milk": ["Pol Kiri", "පොල් කිරි"],
  "coconut oil": ["Pol Thel", "පොල් තෙල්"],
  "masoor dal": ["Parippu", "Red Lentil", "පරිප්පු"],
  "red lentil": ["Parippu", "Masoor Dhal", "පරිප්පු"],
  lentil: ["Parippu", "Dhal", "පරිප්පු"],
  "red onion": ["Ratu Lunu", "Shallots", "රතු ලූණු"],
  onion: ["Loku Lunu", "Big Onion", "ලොකු ලූණු"],
  garlic: ["Sudu Lunu", "සුදු ලූණු"],
  ginger: ["Inguru", "ඉඟුරු"],
  "curry leaves": ["Karapincha", "කරපිංචා"],
  "curry leaf": ["Karapincha", "කරපිංචා"],
  pandan: ["Rampe", "රම්පේ"],
  "pandan leaf": ["Rampe", "රම්පේ"],
  lemongrass: ["Sera", "සේර"],
  turmeric: ["Kaha", "කහ"],
  cinnamon: ["Kurundu", "කුරුඳු"],
  cardamom: ["Enasal", "එනසාල්"],
  clove: ["Karabu Nati", "කරාබු නැටි"],
  fenugreek: ["Uluhal", "උළුහාල්"],
  "mustard seed": ["Aba", "අබ"],
  "chili powder": ["Miris Kudu", "මිරිස් කුඩු"],
  "black pepper": ["Gammiris", "ගම්මිරිස්"],
  "maldive fish": ["Umbalakada", "උම්බලකඩ"],
  "soy chunk": ["Soya Meat", "TVP"],
  chickpea: ["Kadala", "කඩල"],
  "mung bean": ["Mung Ata", "මුං ඇට"],
  "yellowfin tuna": ["Kelawalla", "කෙළවල්ලා"],
  mackerel: ["Linna", "Bolla"],
  peanut: ["Rata Kaju", "රටකජු"],
  jaggery: ["Hakuru", "හකුරු"],
  eggplant: ["Wambatu", "Brinjal", "වම්බටු"],
  brinjal: ["Wambatu", "වම්බටු"],
  "bitter gourd": ["Karawila", "කරවිල"],
  drumstick: ["Murunga", "මුරුංගා"],
  jackfruit: ["Kos", "Polos", "කොස්"],
  rice: ["Hal", "Bath", "හාල්"],
  potato: ["Ala", "අල"],
  tomato: ["Thakkali", "තක්කාලි"],
  pumpkin: ["Wattakka", "වට්ටක්කා"],
  beans: ["Bonchi", "බෝංචි"],
  "green bean": ["Bonchi", "බෝංචි"],
  cabbage: ["Gova", "ගෝවා"],
  "milk powder": ["Kiri Piti", "කිරිපිටි"],
  milk: ["Kiri", "කිරි"],
  sugar: ["Seeni", "සීනි"],
  salt: ["Lunu", "ලුණු"],
  egg: ["Biththara", "බිත්තර"],
  chicken: ["Kukul Mas", "කුකුල් මස්"],
  fish: ["Malu", "මාළු"],
  bread: ["Paan", "පාන්"],
  "wheat flour": ["Piti", "පිටි"],
  banana: ["Kesel", "කෙසෙල්"],
  papaya: ["Papol", "පැපොල්"],
};

export function getLocalNames(name: string): string[] {
  const key = (name || "").trim().toLowerCase();
  return SRI_LANKAN_LOCAL_NAMES[key] ?? [];
}

export function getPrimaryLocalName(name: string): string | null {
  const names = getLocalNames(name);
  return names.length > 0 ? names[0] : null;
}
