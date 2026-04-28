/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Recipe, Difficulty, MealType } from '../types';

export const recipes: Recipe[] = [
  {
    id: 'roasted-root-salad',
    title: 'Roasted Root Vegetable Salad',
    description: 'A vibrant medley of seasonal root vegetables roasted to perfection and tossed with a tangy herb vinaigrette and goat cheese.',
    ingredients: [
      { item: 'Beets', amount: '3', unit: 'medium' },
      { item: 'Carrots', amount: '4', unit: 'large' },
      { item: 'Parsnips', amount: '2', unit: 'large' },
      { item: 'Olive Oil', amount: '3', unit: 'tbsp' },
      { item: 'Goat Cheese', amount: '100', unit: 'g' },
      { item: 'Walnuts', amount: '50', unit: 'g' },
      { item: 'Balsamic Vinegar', amount: '2', unit: 'tbsp' }
    ],
    steps: [
      'Preheat oven to 200°C (400°F).',
      'Peel and chop all vegetables into 2cm chunks.',
      'Toss with olive oil, salt, and pepper on a large baking sheet.',
      'Roast for 35-40 minutes until tender and caramelized.',
      'Allow to cool slightly, then toss with vinegar and top with crumbled goat cheese and toasted walnuts.'
    ],
    prepTime: 15,
    cookTime: 40,
    servings: 4,
    difficulty: Difficulty.EASY,
    mealType: MealType.LUNCH,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=1000',
    tags: ['Salad', 'Vegetarian', 'Seasonal'],
    allergens: ['Dairy', 'Nuts']
  },
  {
    id: 'sourdough-bread',
    title: 'Artisanal Sourdough Bread',
    description: 'A classic crusty loaf with a complex, tangy interior and an open crumb. Requires patience and love.',
    ingredients: [
      { item: 'Sourdough Starter', amount: '100', unit: 'g' },
      { item: 'Bread Flour', amount: '500', unit: 'g' },
      { item: 'Water', amount: '350', unit: 'ml' },
      { item: 'Sea Salt', amount: '10', unit: 'g' }
    ],
    steps: [
      'Mix starter and water, then add flour. Rest for 30 mins (autolyse).',
      'Add salt and perform four sets of stretch-and-folds every 30 mins.',
      'Bulk ferment for 4-6 hours until doubled.',
      'Shape into a boule and cold proof in the fridge overnight.',
      'Score and bake in a preheated Dutch oven at 250°C for 20 mins covered, 20 mins uncovered.'
    ],
    prepTime: 45,
    cookTime: 45,
    servings: 8,
    difficulty: Difficulty.HARD,
    mealType: MealType.SNACK,
    image: 'https://images.unsplash.com/photo-1585478259715-876a6a81fc08?auto=format&fit=crop&q=80&w=1000',
    tags: ['Baking', 'Bread', 'Advanced'],
    allergens: ['Gluten']
  },
  {
    id: 'beef-bourguignon',
    title: 'Slow-Cooked Beef Bourguignon',
    description: 'The ultimate French comfort food. Beef braised in red wine with pearl onions, mushrooms, and bacon.',
    ingredients: [
      { item: 'Beef Brisket', amount: '1', unit: 'kg' },
      { item: 'Red Wine (Pinot Noir)', amount: '750', unit: 'ml' },
      { item: 'Bacon Lardons', amount: '150', unit: 'g' },
      { item: 'Pearl Onions', amount: '12', unit: '' },
      { item: 'Carrots', amount: '3', unit: 'large' },
      { item: 'Beef Stock', amount: '500', unit: 'ml' }
    ],
    steps: [
      'Brown beef in batches and set aside.',
      'Sauté bacon and onions until golden.',
      'Deglaze the pan with wine, scraping up the brown bits.',
      'Return beef and veggies to the pot, add stock and herbs.',
      'Simmer low and slow for 3-4 hours until beef is fork-tender.'
    ],
    prepTime: 30,
    cookTime: 240,
    servings: 6,
    difficulty: Difficulty.MEDIUM,
    mealType: MealType.DINNER,
    image: 'https://images.unsplash.com/photo-1534939561126-755ec6177c91?auto=format&fit=crop&q=80&w=1000',
    tags: ['French', 'Dinner', 'Slow Cook'],
    allergens: []
  },
  {
    id: 'mushroom-risotto',
    title: 'Wild Mushroom Risotto',
    description: 'Creamy Arborio rice slowly cooked with a rich mushroom broth and topped with sautéed wild mushrooms and truffle oil.',
    ingredients: [
      { item: 'Arborio Rice', amount: '300', unit: 'g' },
      { item: 'Mixed Wild Mushrooms', amount: '400', unit: 'g' },
      { item: 'Shallots', amount: '2', unit: 'finely chopped' },
      { item: 'White Wine', amount: '150', unit: 'ml' },
      { item: 'Vegetable Stock', amount: '1', unit: 'liter' },
      { item: 'Parmesan', amount: '50', unit: 'g' }
    ],
    steps: [
      'Sauté mushrooms until golden and set half aside for topping.',
      'Softened shallots, then toast rice for 2 minutes.',
      'Add wine and stir until evaporated.',
      'Add broth one ladle at a time, stirring constantly until thick and creamy.',
      'Finish with butter, parmesan, and the reserved mushrooms.'
    ],
    prepTime: 10,
    cookTime: 25,
    servings: 4,
    difficulty: Difficulty.MEDIUM,
    mealType: MealType.DINNER,
    image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&q=80&w=1000',
    tags: ['Italian', 'Vegetarian', 'Mains'],
    allergens: ['Dairy']
  },
  {
    id: 'lavender-pannacotta',
    title: 'Lavender Honey Pannacotta',
    description: 'A delicate and floral dessert that is surprisingly simple to make. Perfect for a summer evening.',
    ingredients: [
      { item: 'Heavy Cream', amount: '500', unit: 'ml' },
      { item: 'Dried Lavender', amount: '1', unit: 'tbsp' },
      { item: 'Honey', amount: '4', unit: 'tbsp' },
      { item: 'Gelatin Leaves', amount: '3', unit: '' }
    ],
    steps: [
      'Bloom gelatin in cold water for 5 minutes.',
      'Heat cream, honey, and lavender until just simmering.',
      'Remove from heat, strain out lavender, and stir in squeezed gelatin.',
      'Pour into molds and refrigerate for at least 4 hours until set.',
      'Serve with a drizzle of honey and fresh berries.'
    ],
    prepTime: 10,
    cookTime: 10,
    servings: 4,
    difficulty: Difficulty.EASY,
    mealType: MealType.DESSERT,
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&q=80&w=1000',
    tags: ['Dessert', 'Sweet', 'Floral'],
    allergens: ['Dairy']
  }
];
