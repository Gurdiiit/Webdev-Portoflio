// Dishes from the restaurant's menu page, under the headings it uses.
const LIST = { Breakfast: ['Idli', 'Pongal', 'Upma', 'Vada'], Dosa: ['Plain dosa', 'Masala dosa', 'Paper plain dosa', 'Ghee roast dosa', 'Ghee podi dosa'] };
export const HEADINGS = ['Breakfast', 'Dosa', 'Starters & accompaniments', 'Rice & thali', 'Uttapam', 'Sweet bites', 'Coffee', 'Juices & smoothies', 'Specials & beverages'];
export const MENU = Object.entries(LIST).flatMap(([kind, all]) => all.map((d) => [d, kind]));
