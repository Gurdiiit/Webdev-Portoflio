// The restaurant's whole menu of 80 dishes, under the headings it uses.
const CARD = {
  'Breakfast': ['Idli', 'Pongal', 'Upma', 'Vada'],
  'Dosa': ['Plain dosa', 'Masala dosa', 'Paper plain dosa', 'Ghee roast dosa', 'Ghee podi dosa', 'Mysore dosa', 'Murugan dosa', 'Chettinad dosa', 'Karam dosa', 'Palli podi dosa', 'Rawa dosa', 'Onion rawa dosa', 'Coconut rawa dosa', 'Rawa Mysore dosa', 'Onion rawa Mysore dosa', 'Murugan rawa dosa', 'Murugan onion rawa dosa', 'Set dosa'],
  'Starters & accompaniments': ['Rasam papad', 'Rasam laddoo vada', 'Ghee podi thatte idli', 'Ghee palli podi thatte idli', 'Mini ghee idli', 'Chettinad mini idli', 'Murugan mini idli', 'Idli chaat', 'Gunpowder fry mini idli', 'Dahi vada', 'Onion vada', 'Dal masala vada'],
  'Rice & thali': ['Curd rice', 'Lemon rice', 'Tomato rice', 'Ghee podi rice', 'Karam rice', 'Chettinad rice', 'Bisi bille bhat', 'Tanjore thali'],
  'Uttapam': ['Plain uttapam', 'Coconut uttapam', 'Podi uttapam', 'Tomato onion uttapam', 'Onion podi uttapam', 'Karam uttapam', 'Murugan uttapam', 'Murugan onion uttapam', 'Palli podi uttapam', 'Chettinad uttapam'],
  'Sweet bites': ['Kesri bhat', 'Payasam', 'Fruit custard jelly'],
  'Coffee': ['Filter coffee', 'Kurupatti coffee (black with jaggery)', 'Bulletproof coffee (black with ghee and jaggery)', 'Iced filter coffee', 'Strong cold coffee', 'Coconut cold coffee', 'Café mocha'],
  'Juices & smoothies': ['Orange / mausambi / malta (seasonal)', 'Watermelon mint', 'Pineapple', 'Coconut water', 'Orange, carrot & turmeric booster', 'Beetroot, apple, ginger & amla booster', 'Papaya smoothie', 'Papaya & pineapple smoothie'],
  'Specials & beverages': ['Garden lemonade', 'Black magic', 'Masala jeera', 'Gud ka sharbat', 'Spiced buttermilk', 'Rose milk soda', 'Kacha aam', 'Aam panna', 'Aerated drinks', 'Fresh lime water / soda'],
};
export const HEADINGS = Object.keys(CARD);
export const MENU = Object.entries(CARD).flatMap(([kind, all]) => all.map((d) => [d, kind]));
// words that run through the menu from heading to heading
export const FAMILIES = ['Murugan', 'Mysore', 'Chettinad', 'Palli podi'];
