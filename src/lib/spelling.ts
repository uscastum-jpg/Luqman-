/**
 * Smart spelling correction for scrap items
 */
const scrapItemMap: Record<string, string> = {
  "coper": "Copper",
  "copar": "Copper",
  "rediater": "Radiator",
  "radiater": "Radiator",
  "ac jelly": "AC Jally",
  "ac gelly": "AC Jally",
  "ac jaily": "AC Jally",
  "petel": "Petal",
  "betery": "Battery",
  "stele": "Steel",
  "thamba": "Thamba",
  "thanba": "Thamba",
  "almunium": "Aluminium",
  "aluminum": "Aluminium",
};

export function correctSpelling(input: string): string {
  const normalized = input.toLowerCase().trim();
  return scrapItemMap[normalized] || input;
}
