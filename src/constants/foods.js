// Food database with macros per standard serving
// Fields: name, calories, protein (g), carbs (g), fat (g), serving (description)

export const FOODS = [
  // ─── BREAKFAST & GRAINS ───────────────────────────────────────────
  { name: 'Oatmeal', calories: 307, protein: 11, carbs: 55, fat: 5, serving: '100g dry oats' },
  { name: 'Oats (cooked)', calories: 166, protein: 6, carbs: 28, fat: 4, serving: '1 cup cooked' },
  { name: 'Overnight Oats', calories: 350, protein: 14, carbs: 52, fat: 9, serving: '1 jar (~300g)' },
  { name: 'Oatmeal with Berries', calories: 360, protein: 12, carbs: 62, fat: 6, serving: '1 bowl' },
  { name: 'Oatmeal with Banana', calories: 400, protein: 12, carbs: 72, fat: 6, serving: '1 bowl' },
  { name: 'Granola', calories: 471, protein: 11, carbs: 64, fat: 20, serving: '100g' },
  { name: 'Muesli', calories: 367, protein: 11, carbs: 63, fat: 7, serving: '100g dry' },
  { name: 'Corn Flakes', calories: 357, protein: 7, carbs: 84, fat: 1, serving: '100g dry' },
  { name: 'Whole Wheat Bread', calories: 69, protein: 4, carbs: 12, fat: 1, serving: '1 slice (28g)' },
  { name: 'White Bread', calories: 79, protein: 3, carbs: 15, fat: 1, serving: '1 slice (28g)' },
  { name: 'Sourdough Bread', calories: 93, protein: 4, carbs: 18, fat: 1, serving: '1 slice (35g)' },
  { name: 'Bagel', calories: 270, protein: 11, carbs: 53, fat: 2, serving: '1 plain bagel' },
  { name: 'English Muffin', calories: 132, protein: 5, carbs: 26, fat: 1, serving: '1 muffin' },
  { name: 'Pancakes', calories: 350, protein: 9, carbs: 54, fat: 11, serving: '3 medium pancakes' },
  { name: 'Waffles', calories: 310, protein: 8, carbs: 48, fat: 10, serving: '2 waffles' },

  // ─── EGGS & DAIRY ─────────────────────────────────────────────────
  { name: 'Egg', calories: 72, protein: 6, carbs: 0, fat: 5, serving: '1 large egg' },
  { name: 'Eggs (2 whole)', calories: 144, protein: 12, carbs: 1, fat: 10, serving: '2 large eggs' },
  { name: 'Eggs (3 whole)', calories: 216, protein: 18, carbs: 1, fat: 15, serving: '3 large eggs' },
  { name: 'Scrambled Eggs', calories: 220, protein: 15, carbs: 2, fat: 16, serving: '2 eggs + milk' },
  { name: 'Egg Whites', calories: 52, protein: 11, carbs: 1, fat: 0, serving: '3 egg whites' },
  { name: 'Omelette (3 eggs)', calories: 270, protein: 20, carbs: 2, fat: 20, serving: '3-egg omelette' },
  { name: 'Boiled Eggs', calories: 144, protein: 12, carbs: 1, fat: 10, serving: '2 large eggs' },
  { name: 'Greek Yogurt (0% fat)', calories: 100, protein: 17, carbs: 6, fat: 0, serving: '170g' },
  { name: 'Greek Yogurt (full fat)', calories: 190, protein: 18, carbs: 8, fat: 10, serving: '200g' },
  { name: 'Skyr', calories: 115, protein: 19, carbs: 7, fat: 0, serving: '200g' },
  { name: 'Cottage Cheese', calories: 98, protein: 11, carbs: 3, fat: 4, serving: '100g' },
  { name: 'Low-Fat Cottage Cheese', calories: 72, protein: 12, carbs: 3, fat: 1, serving: '100g' },
  { name: 'Milk (whole)', calories: 149, protein: 8, carbs: 12, fat: 8, serving: '1 cup (240ml)' },
  { name: 'Milk (semi-skimmed)', calories: 107, protein: 8, carbs: 12, fat: 4, serving: '1 cup (240ml)' },
  { name: 'Milk (skimmed)', calories: 83, protein: 8, carbs: 12, fat: 0, serving: '1 cup (240ml)' },
  { name: 'Cheddar Cheese', calories: 113, protein: 7, carbs: 0, fat: 9, serving: '1 slice (28g)' },
  { name: 'Mozzarella', calories: 85, protein: 6, carbs: 1, fat: 6, serving: '1 oz (28g)' },
  { name: 'Butter', calories: 102, protein: 0, carbs: 0, fat: 12, serving: '1 tbsp (14g)' },

  // ─── CHICKEN & POULTRY ────────────────────────────────────────────
  { name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 4, serving: '100g cooked' },
  { name: 'Chicken Breast (large)', calories: 248, protein: 46, carbs: 0, fat: 5, serving: '150g cooked' },
  { name: 'Grilled Chicken Breast', calories: 185, protein: 35, carbs: 0, fat: 4, serving: '150g' },
  { name: 'Chicken Thigh', calories: 209, protein: 26, carbs: 0, fat: 11, serving: '100g cooked' },
  { name: 'Chicken Drumstick', calories: 172, protein: 22, carbs: 0, fat: 9, serving: '100g cooked' },
  { name: 'Chicken Wings', calories: 290, protein: 27, carbs: 0, fat: 19, serving: '100g cooked' },
  { name: 'Ground Turkey', calories: 189, protein: 22, carbs: 0, fat: 11, serving: '100g cooked' },
  { name: 'Turkey Breast', calories: 135, protein: 30, carbs: 0, fat: 1, serving: '100g' },

  // ─── RED MEAT ─────────────────────────────────────────────────────
  { name: 'Ground Beef (90% lean)', calories: 218, protein: 24, carbs: 0, fat: 13, serving: '100g cooked' },
  { name: 'Ground Beef (80% lean)', calories: 254, protein: 22, carbs: 0, fat: 18, serving: '100g cooked' },
  { name: 'Beef Steak', calories: 271, protein: 26, carbs: 0, fat: 18, serving: '100g' },
  { name: 'Sirloin Steak', calories: 207, protein: 29, carbs: 0, fat: 10, serving: '100g' },
  { name: 'Ribeye Steak', calories: 291, protein: 24, carbs: 0, fat: 21, serving: '100g' },
  { name: 'Pork Tenderloin', calories: 143, protein: 26, carbs: 0, fat: 4, serving: '100g' },
  { name: 'Pork Chop', calories: 231, protein: 25, carbs: 0, fat: 14, serving: '100g' },
  { name: 'Lamb Chop', calories: 294, protein: 25, carbs: 0, fat: 21, serving: '100g' },
  { name: 'Bacon', calories: 541, protein: 37, carbs: 1, fat: 42, serving: '100g' },
  { name: 'Bacon (2 strips)', calories: 86, protein: 6, carbs: 0, fat: 7, serving: '2 slices (16g)' },

  // ─── FISH & SEAFOOD ───────────────────────────────────────────────
  { name: 'Salmon', calories: 208, protein: 20, carbs: 0, fat: 13, serving: '100g' },
  { name: 'Salmon Fillet', calories: 312, protein: 30, carbs: 0, fat: 20, serving: '150g fillet' },
  { name: 'Tuna (canned in water)', calories: 132, protein: 29, carbs: 0, fat: 1, serving: '100g drained' },
  { name: 'Tuna Steak', calories: 184, protein: 30, carbs: 0, fat: 6, serving: '100g' },
  { name: 'Tilapia', calories: 128, protein: 26, carbs: 0, fat: 3, serving: '100g' },
  { name: 'Cod', calories: 105, protein: 23, carbs: 0, fat: 1, serving: '100g' },
  { name: 'Mackerel', calories: 262, protein: 19, carbs: 0, fat: 20, serving: '100g' },
  { name: 'Shrimp', calories: 99, protein: 24, carbs: 0, fat: 0, serving: '100g' },
  { name: 'Sardines (canned)', calories: 191, protein: 23, carbs: 0, fat: 11, serving: '100g' },

  // ─── RICE, PASTA & GRAINS ─────────────────────────────────────────
  { name: 'White Rice', calories: 206, protein: 4, carbs: 45, fat: 0, serving: '1 cup cooked (186g)' },
  { name: 'Brown Rice', calories: 215, protein: 5, carbs: 45, fat: 2, serving: '1 cup cooked' },
  { name: 'Pasta (dry)', calories: 356, protein: 13, carbs: 71, fat: 2, serving: '100g dry' },
  { name: 'Pasta (cooked)', calories: 220, protein: 8, carbs: 43, fat: 1, serving: '200g cooked' },
  { name: 'Whole Wheat Pasta', calories: 347, protein: 15, carbs: 67, fat: 3, serving: '100g dry' },
  { name: 'Quinoa', calories: 222, protein: 8, carbs: 39, fat: 4, serving: '1 cup cooked' },
  { name: 'Couscous', calories: 176, protein: 6, carbs: 36, fat: 0, serving: '1 cup cooked' },

  // ─── POTATOES & STARCHY VEG ───────────────────────────────────────
  { name: 'Sweet Potato', calories: 103, protein: 2, carbs: 24, fat: 0, serving: '1 medium (130g)' },
  { name: 'Sweet Potato (large)', calories: 162, protein: 4, carbs: 37, fat: 0, serving: '1 large (200g)' },
  { name: 'White Potato', calories: 161, protein: 4, carbs: 37, fat: 0, serving: '1 medium (173g)' },
  { name: 'Mashed Potato', calories: 214, protein: 4, carbs: 35, fat: 8, serving: '1 cup' },

  // ─── VEGETABLES ───────────────────────────────────────────────────
  { name: 'Broccoli', calories: 55, protein: 4, carbs: 11, fat: 1, serving: '1 cup (91g)' },
  { name: 'Spinach', calories: 23, protein: 3, carbs: 4, fat: 0, serving: '100g raw' },
  { name: 'Mixed Salad', calories: 20, protein: 2, carbs: 3, fat: 0, serving: '100g' },
  { name: 'Asparagus', calories: 27, protein: 3, carbs: 5, fat: 0, serving: '100g' },
  { name: 'Green Beans', calories: 44, protein: 2, carbs: 10, fat: 0, serving: '1 cup' },

  // ─── FRUITS ───────────────────────────────────────────────────────
  { name: 'Banana', calories: 105, protein: 1, carbs: 27, fat: 0, serving: '1 medium (118g)' },
  { name: 'Apple', calories: 95, protein: 0, carbs: 25, fat: 0, serving: '1 medium (182g)' },
  { name: 'Orange', calories: 62, protein: 1, carbs: 15, fat: 0, serving: '1 medium (131g)' },
  { name: 'Blueberries', calories: 84, protein: 1, carbs: 21, fat: 0, serving: '1 cup (148g)' },
  { name: 'Strawberries', calories: 49, protein: 1, carbs: 12, fat: 0, serving: '1 cup (152g)' },
  { name: 'Avocado', calories: 234, protein: 3, carbs: 12, fat: 21, serving: '1 whole (150g)' },
  { name: 'Avocado (half)', calories: 117, protein: 1, carbs: 6, fat: 11, serving: '½ avocado' },

  // ─── LEGUMES ──────────────────────────────────────────────────────
  { name: 'Black Beans', calories: 227, protein: 15, carbs: 41, fat: 1, serving: '1 cup cooked' },
  { name: 'Chickpeas', calories: 269, protein: 15, carbs: 45, fat: 4, serving: '1 cup cooked' },
  { name: 'Lentils', calories: 230, protein: 18, carbs: 40, fat: 1, serving: '1 cup cooked' },

  // ─── FATS & NUTS ──────────────────────────────────────────────────
  { name: 'Peanut Butter', calories: 188, protein: 8, carbs: 6, fat: 16, serving: '2 tbsp (32g)' },
  { name: 'Almond Butter', calories: 196, protein: 7, carbs: 6, fat: 18, serving: '2 tbsp (32g)' },
  { name: 'Almonds', calories: 164, protein: 6, carbs: 6, fat: 14, serving: '28g (~23 nuts)' },
  { name: 'Walnuts', calories: 185, protein: 4, carbs: 4, fat: 18, serving: '28g (~14 halves)' },
  { name: 'Cashews', calories: 157, protein: 5, carbs: 9, fat: 12, serving: '28g (~18 nuts)' },
  { name: 'Mixed Nuts', calories: 173, protein: 5, carbs: 6, fat: 16, serving: '28g' },
  { name: 'Olive Oil', calories: 119, protein: 0, carbs: 0, fat: 14, serving: '1 tbsp (13g)' },

  // ─── PROTEIN SUPPLEMENTS ──────────────────────────────────────────
  { name: 'Protein Shake', calories: 130, protein: 25, carbs: 5, fat: 2, serving: '1 scoop (30g) + water' },
  { name: 'Whey Protein', calories: 120, protein: 24, carbs: 3, fat: 2, serving: '1 scoop (30g)' },
  { name: 'Casein Protein', calories: 120, protein: 24, carbs: 4, fat: 1, serving: '1 scoop (33g)' },
  { name: 'Protein Bar', calories: 200, protein: 20, carbs: 22, fat: 8, serving: '1 bar (~60g)' },
  { name: 'Protein Pancakes', calories: 350, protein: 30, carbs: 38, fat: 8, serving: '2 pancakes' },

  // ─── SNACKS ───────────────────────────────────────────────────────
  { name: 'Rice Cakes', calories: 70, protein: 1, carbs: 15, fat: 1, serving: '2 cakes (18g)' },
  { name: 'Hummus', calories: 166, protein: 8, carbs: 18, fat: 8, serving: '100g' },

  // ─── COMMON MEALS ─────────────────────────────────────────────────
  { name: 'Chicken and Rice', calories: 450, protein: 40, carbs: 48, fat: 6, serving: '1 meal' },
  { name: 'Chicken and Sweet Potato', calories: 400, protein: 38, carbs: 40, fat: 5, serving: '1 meal' },
  { name: 'Salmon and Rice', calories: 520, protein: 34, carbs: 46, fat: 16, serving: '1 meal' },
  { name: 'Steak and Potatoes', calories: 580, protein: 40, carbs: 40, fat: 20, serving: '1 meal' },
  { name: 'Tuna Sandwich', calories: 350, protein: 28, carbs: 34, fat: 10, serving: '1 sandwich' },
  { name: 'Chicken Salad', calories: 280, protein: 32, carbs: 10, fat: 12, serving: '1 bowl' },
  { name: 'Beef Burger', calories: 550, protein: 35, carbs: 44, fat: 24, serving: '1 burger with bun' },
  { name: 'Chicken Burger', calories: 420, protein: 38, carbs: 40, fat: 12, serving: '1 burger' },
  { name: 'Grilled Salmon with Veg', calories: 400, protein: 36, carbs: 20, fat: 18, serving: '1 plate' },
  { name: 'Pasta Bolognese', calories: 600, protein: 35, carbs: 68, fat: 18, serving: '1 serving' },
  { name: 'Chicken Stir-Fry', calories: 480, protein: 38, carbs: 42, fat: 14, serving: '1 serving' },
];

export const searchFoods = (query) => {
  if (!query || query.trim().length === 0) return [];
  const q = query.toLowerCase().trim();
  const matches = FOODS.filter(f => f.name.toLowerCase().includes(q));
  // Prioritize names that start with the query
  matches.sort((a, b) => {
    const aStarts = a.name.toLowerCase().startsWith(q);
    const bStarts = b.name.toLowerCase().startsWith(q);
    if (aStarts && !bStarts) return -1;
    if (!aStarts && bStarts) return 1;
    return a.name.localeCompare(b.name);
  });
  return matches.slice(0, 6);
};
