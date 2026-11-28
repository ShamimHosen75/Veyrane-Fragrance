export type IngredientKind =
  | 'flower'
  | 'white-flower'
  | 'wood'
  | 'citrus'
  | 'vanilla'
  | 'resin'
  | 'musk'
  | 'spice'
  | 'green'
  | 'marine'
  | 'fruit'
  | 'leather';

const RULES: [RegExp, IngredientKind][] = [
  [/jasmine|neroli|blossom|orris|iris|tuberose/i, 'white-flower'],
  [/rose|peony|flower|floral/i, 'flower'],
  [/oud|cedar|sandal|vetiver|patchouli|wood|cashmeran/i, 'wood'],
  [/bergamot|mandarin|lemon|orange|citrus|grapefruit/i, 'citrus'],
  [/vanilla|tonka/i, 'vanilla'],
  [/musk|ambergris/i, 'musk'],
  [/amber|resin|benzoin|labdanum/i, 'resin'],
  [/pepper|saffron|cardamom|spice|cinnamon/i, 'spice'],
  [/lavender|leaf|green|mint|herb/i, 'green'],
  [/marine|sea|salt|aqua|ocean/i, 'marine'],
  [/cherry|berry|plum|fruit/i, 'fruit'],
  [/leather|suede/i, 'leather'],
];

/** Maps a note name to an illustration family used for 3D ingredients and SVG glyphs. */
export const ingredientKind = (note: string): IngredientKind => {
  for (const [re, kind] of RULES) if (re.test(note)) return kind;
  return 'musk';
};
