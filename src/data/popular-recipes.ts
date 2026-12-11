export interface CuratedRecipeIngredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface CuratedRecipe {
  slug: string;
  name: string;
  localName?: string;
  category: "Sri Lankan Classics" | "Everyday Meals" | "Baking & Desserts";
  servings: number;
  prepTime: string;
  cookTime: string;
  description: string;
  ingredients: CuratedRecipeIngredient[];
}

export const POPULAR_RECIPES: CuratedRecipe[] = [
  {
    slug: "sri-lankan-chicken-curry",
    name: "Sri Lankan Chicken Curry",
    localName: "Kukul Mas Curry",
    category: "Sri Lankan Classics",
    servings: 4,
    prepTime: "15 mins",
    cookTime: "35 mins",
    description:
      "Traditional Sri Lankan roasted spice chicken curry simmered in coconut milk with curry leaves, onion, garlic, and ginger.",
    ingredients: [
      { name: "chicken", quantity: 500, unit: "g" },
      { name: "coconut milk", quantity: 250, unit: "ml" },
      { name: "onion", quantity: 150, unit: "g" },
      { name: "garlic", quantity: 20, unit: "g" },
      { name: "ginger", quantity: 15, unit: "g" },
      { name: "tomato", quantity: 100, unit: "g" },
      { name: "green chili", quantity: 20, unit: "g" },
      { name: "chili powder", quantity: 15, unit: "g" },
      { name: "ground turmeric", quantity: 5, unit: "g" },
      { name: "coconut oil", quantity: 30, unit: "ml" },
    ],
  },
  {
    slug: "sri-lankan-dhal-curry",
    name: "Sri Lankan Dhal Curry",
    localName: "Parippu",
    category: "Sri Lankan Classics",
    servings: 4,
    prepTime: "10 mins",
    cookTime: "20 mins",
    description:
      "Creamy red lentil curry cooked with coconut milk, turmeric, red onions, green chili, and tempered spices.",
    ingredients: [
      { name: "red lentil", quantity: 250, unit: "g" },
      { name: "coconut milk", quantity: 200, unit: "ml" },
      { name: "red onion", quantity: 60, unit: "g" },
      { name: "garlic", quantity: 15, unit: "g" },
      { name: "green chili", quantity: 15, unit: "g" },
      { name: "ground turmeric", quantity: 5, unit: "g" },
      { name: "chili powder", quantity: 5, unit: "g" },
      { name: "coconut oil", quantity: 20, unit: "ml" },
    ],
  },
  {
    slug: "pol-sambol",
    name: "Sri Lankan Pol Sambol",
    localName: "Coconut Sambol",
    category: "Sri Lankan Classics",
    servings: 4,
    prepTime: "10 mins",
    cookTime: "0 mins",
    description:
      "Zesty fresh grated coconut relish tossed with red onions, chili powder, fresh lime juice, and salt.",
    ingredients: [
      { name: "coconut", quantity: 1, unit: "unit" },
      { name: "red onion", quantity: 80, unit: "g" },
      { name: "lime", quantity: 50, unit: "g" },
      { name: "chili powder", quantity: 15, unit: "g" },
      { name: "salt", quantity: 5, unit: "g" },
    ],
  },
  {
    slug: "chicken-kottu-roti",
    name: "Sri Lankan Chicken Kottu Roti",
    localName: "Kukul Mas Kottu",
    category: "Sri Lankan Classics",
    servings: 4,
    prepTime: "20 mins",
    cookTime: "20 mins",
    description:
      "Colombo street-food classic: chopped flatbread stir-fried with spiced chicken, eggs, carrots, cabbage, onion, and green chili.",
    ingredients: [
      { name: "wheat flour", quantity: 400, unit: "g" },
      { name: "chicken", quantity: 350, unit: "g" },
      { name: "egg", quantity: 3, unit: "unit" },
      { name: "carrot", quantity: 150, unit: "g" },
      { name: "cabbage", quantity: 200, unit: "g" },
      { name: "onion", quantity: 150, unit: "g" },
      { name: "green chili", quantity: 25, unit: "g" },
      { name: "garlic", quantity: 15, unit: "g" },
      { name: "coconut oil", quantity: 45, unit: "ml" },
    ],
  },
  {
    slug: "kiribath-milk-rice",
    name: "Sri Lankan Kiribath (Milk Rice)",
    localName: "Kiribath",
    category: "Sri Lankan Classics",
    servings: 6,
    prepTime: "10 mins",
    cookTime: "30 mins",
    description:
      "Traditional festive Sri Lankan rice slowly simmered in thick coconut milk and cut into diamond slices.",
    ingredients: [
      { name: "rice", quantity: 500, unit: "g" },
      { name: "coconut milk", quantity: 400, unit: "ml" },
      { name: "salt", quantity: 8, unit: "g" },
    ],
  },
  {
    slug: "sri-lankan-fish-curry",
    name: "Sri Lankan Fish Curry",
    localName: "Malu Mirisata",
    category: "Sri Lankan Classics",
    servings: 4,
    prepTime: "15 mins",
    cookTime: "25 mins",
    description:
      "Tangy, spicy Sri Lankan fish curry simmered with onion, garlic, ginger, tomato, chili powder, and coconut milk.",
    ingredients: [
      { name: "fish", quantity: 500, unit: "g" },
      { name: "coconut milk", quantity: 200, unit: "ml" },
      { name: "onion", quantity: 120, unit: "g" },
      { name: "tomato", quantity: 100, unit: "g" },
      { name: "garlic", quantity: 20, unit: "g" },
      { name: "ginger", quantity: 15, unit: "g" },
      { name: "chili powder", quantity: 15, unit: "g" },
      { name: "ground turmeric", quantity: 5, unit: "g" },
      { name: "lime", quantity: 40, unit: "g" },
    ],
  },
  {
    slug: "ala-thel-dala-devilled-potatoes",
    name: "Sri Lankan Tempered Potato",
    localName: "Ala Thel Dala",
    category: "Sri Lankan Classics",
    servings: 4,
    prepTime: "15 mins",
    cookTime: "20 mins",
    description:
      "Boiled potato cubes pan-fried with caramelized onions, chili, turmeric, and lime juice.",
    ingredients: [
      { name: "potato", quantity: 500, unit: "g" },
      { name: "onion", quantity: 150, unit: "g" },
      { name: "green chili", quantity: 20, unit: "g" },
      { name: "chili powder", quantity: 10, unit: "g" },
      { name: "ground turmeric", quantity: 5, unit: "g" },
      { name: "lime", quantity: 30, unit: "g" },
      { name: "coconut oil", quantity: 30, unit: "ml" },
    ],
  },
  {
    slug: "brinjal-moju",
    name: "Sri Lankan Brinjal Moju",
    localName: "Wambatu Moju",
    category: "Sri Lankan Classics",
    servings: 6,
    prepTime: "20 mins",
    cookTime: "25 mins",
    description:
      "Sweet, tangy caramelized eggplant pickle with red onions, green chilies, sugar, and vinegar.",
    ingredients: [
      { name: "eggplant", quantity: 500, unit: "g" },
      { name: "red onion", quantity: 150, unit: "g" },
      { name: "green chili", quantity: 40, unit: "g" },
      { name: "coconut vinegar", quantity: 60, unit: "ml" },
      { name: "sugar", quantity: 50, unit: "g" },
      { name: "mustard seed", quantity: 10, unit: "g" },
      { name: "chili powder", quantity: 10, unit: "g" },
      { name: "garlic", quantity: 15, unit: "g" },
      { name: "ginger", quantity: 15, unit: "g" },
      { name: "coconut oil", quantity: 150, unit: "ml" },
      { name: "salt", quantity: 5, unit: "g" },
    ],
  },
  {
    slug: "devilled-chicken",
    name: "Sri Lankan Devilled Chicken",
    localName: "Kukul Mas Devil",
    category: "Sri Lankan Classics",
    servings: 4,
    prepTime: "15 mins",
    cookTime: "25 mins",
    description:
      "Wok-tossed crispy chicken glazed in sweet-and-spicy tomato sauce with big onions, capsicum, and green chili.",
    ingredients: [
      { name: "chicken", quantity: 500, unit: "g" },
      { name: "onion", quantity: 150, unit: "g" },
      { name: "tomato", quantity: 150, unit: "g" },
      { name: "green chili", quantity: 30, unit: "g" },
      { name: "garlic", quantity: 20, unit: "g" },
      { name: "ginger", quantity: 15, unit: "g" },
      { name: "sugar", quantity: 20, unit: "g" },
      { name: "coconut oil", quantity: 60, unit: "ml" },
    ],
  },
  {
    slug: "watalappan",
    name: "Sri Lankan Watalappan",
    localName: "Coconut Jaggery Custard",
    category: "Sri Lankan Classics",
    servings: 8,
    prepTime: "15 mins",
    cookTime: "45 mins",
    description:
      "Rich steamed Sri Lankan coconut custard sweetened with jaggery and spiced with cardamom.",
    ingredients: [
      { name: "coconut milk", quantity: 400, unit: "ml" },
      { name: "egg", quantity: 6, unit: "unit" },
      { name: "jaggery", quantity: 250, unit: "g" },
      { name: "cardamom", quantity: 5, unit: "g" },
    ],
  },
  {
    slug: "egg-fried-rice",
    name: "Sri Lankan Egg Fried Rice",
    category: "Everyday Meals",
    servings: 4,
    prepTime: "15 mins",
    cookTime: "15 mins",
    description:
      "Quick wok-fried rice with scrambled eggs, diced carrots, cabbage, garlic, and onion.",
    ingredients: [
      { name: "rice", quantity: 400, unit: "g" },
      { name: "egg", quantity: 4, unit: "unit" },
      { name: "carrot", quantity: 150, unit: "g" },
      { name: "cabbage", quantity: 150, unit: "g" },
      { name: "onion", quantity: 100, unit: "g" },
      { name: "garlic", quantity: 15, unit: "g" },
      { name: "coconut oil", quantity: 30, unit: "ml" },
    ],
  },
  {
    slug: "sri-lankan-yellow-rice",
    name: "Sri Lankan Yellow Rice",
    localName: "Kaha Bath",
    category: "Everyday Meals",
    servings: 6,
    prepTime: "10 mins",
    cookTime: "25 mins",
    description:
      "Fragrant turmeric coconut rice infused with cardamom, cinnamon, onion, and butter.",
    ingredients: [
      { name: "rice", quantity: 500, unit: "g" },
      { name: "coconut milk", quantity: 250, unit: "ml" },
      { name: "butter", quantity: 30, unit: "g" },
      { name: "onion", quantity: 80, unit: "g" },
      { name: "ground turmeric", quantity: 5, unit: "g" },
      { name: "cinnamon", quantity: 5, unit: "g" },
      { name: "cardamom", quantity: 5, unit: "g" },
    ],
  },
  {
    slug: "chicken-biryani",
    name: "Colombo Chicken Biryani",
    category: "Everyday Meals",
    servings: 6,
    prepTime: "30 mins",
    cookTime: "45 mins",
    description:
      "Spiced basmati-style chicken biryani layered with caramelized onions, yogurt, garlic, ginger, and boiled eggs.",
    ingredients: [
      { name: "rice", quantity: 500, unit: "g" },
      { name: "chicken", quantity: 600, unit: "g" },
      { name: "onion", quantity: 200, unit: "g" },
      { name: "tomato", quantity: 150, unit: "g" },
      { name: "yogurt", quantity: 150, unit: "g" },
      { name: "egg", quantity: 4, unit: "unit" },
      { name: "butter", quantity: 50, unit: "g" },
      { name: "garlic", quantity: 25, unit: "g" },
      { name: "ginger", quantity: 20, unit: "g" },
    ],
  },
  {
    slug: "pumpkin-curry",
    name: "Sri Lankan Pumpkin Curry",
    localName: "Wattakka Curry",
    category: "Everyday Meals",
    servings: 4,
    prepTime: "10 mins",
    cookTime: "20 mins",
    description:
      "Velvety yellow pumpkin simmered in coconut milk with turmeric, green chili, and red onions.",
    ingredients: [
      { name: "pumpkin", quantity: 500, unit: "g" },
      { name: "coconut milk", quantity: 250, unit: "ml" },
      { name: "red onion", quantity: 60, unit: "g" },
      { name: "green chili", quantity: 15, unit: "g" },
      { name: "garlic", quantity: 10, unit: "g" },
      { name: "ground turmeric", quantity: 5, unit: "g" },
    ],
  },
  {
    slug: "breakfast-omelette-and-toast",
    name: "Sri Lankan Onion Omelette & Toast",
    category: "Everyday Meals",
    servings: 2,
    prepTime: "5 mins",
    cookTime: "10 mins",
    description:
      "Fluffy 4-egg omelette with diced red onion, green chili, tomato, and buttered toast.",
    ingredients: [
      { name: "egg", quantity: 4, unit: "unit" },
      { name: "red onion", quantity: 50, unit: "g" },
      { name: "green chili", quantity: 10, unit: "g" },
      { name: "tomato", quantity: 60, unit: "g" },
      { name: "butter", quantity: 25, unit: "g" },
      { name: "bread", quantity: 150, unit: "g" },
    ],
  },
  {
    slug: "key-lime-pie",
    name: "Classic Key Lime Pie",
    category: "Baking & Desserts",
    servings: 8,
    prepTime: "20 mins",
    cookTime: "20 mins",
    description:
      "Tangy lime custard pie made with sweetened condensed milk, fresh Sri Lankan limes, egg yolks, butter, and whipped cream.",
    ingredients: [
      { name: "lime", quantity: 250, unit: "g" },
      { name: "condensed milk", quantity: 400, unit: "g" },
      { name: "butter", quantity: 100, unit: "g" },
      { name: "egg", quantity: 4, unit: "unit" },
      { name: "sugar", quantity: 50, unit: "g" },
      { name: "heavy cream", quantity: 250, unit: "ml" },
    ],
  },
  {
    slug: "classic-chocolate-cake",
    name: "Classic Chocolate Cake",
    category: "Baking & Desserts",
    servings: 10,
    prepTime: "20 mins",
    cookTime: "35 mins",
    description:
      "Moist home-baked chocolate layer cake priced with real Sri Lankan supermarket butter, flour, eggs, cocoa, milk, and sugar.",
    ingredients: [
      { name: "wheat flour", quantity: 250, unit: "g" },
      { name: "sugar", quantity: 300, unit: "g" },
      { name: "cocoa powder", quantity: 75, unit: "g" },
      { name: "butter", quantity: 150, unit: "g" },
      { name: "egg", quantity: 3, unit: "unit" },
      { name: "milk", quantity: 240, unit: "ml" },
    ],
  },
  {
    slug: "sri-lankan-butter-cake",
    name: "Sri Lankan Butter Cake",
    category: "Baking & Desserts",
    servings: 10,
    prepTime: "15 mins",
    cookTime: "45 mins",
    description:
      "Classic Colombo teatime butter cake made with equal weights of butter, sugar, flour, and fresh eggs.",
    ingredients: [
      { name: "butter", quantity: 250, unit: "g" },
      { name: "sugar", quantity: 250, unit: "g" },
      { name: "wheat flour", quantity: 250, unit: "g" },
      { name: "egg", quantity: 4, unit: "unit" },
      { name: "milk", quantity: 60, unit: "ml" },
    ],
  },
  {
    slug: "banana-bread",
    name: "Homemade Banana Bread",
    category: "Baking & Desserts",
    servings: 8,
    prepTime: "15 mins",
    cookTime: "55 mins",
    description:
      "Soft, spiced banana loaf using ripe Sri Lankan bananas, butter, eggs, sugar, and wheat flour.",
    ingredients: [
      { name: "banana", quantity: 350, unit: "g" },
      { name: "wheat flour", quantity: 250, unit: "g" },
      { name: "butter", quantity: 115, unit: "g" },
      { name: "sugar", quantity: 150, unit: "g" },
      { name: "egg", quantity: 2, unit: "unit" },
    ],
  },
  {
    slug: "fluffy-breakfast-pancakes",
    name: "Fluffy Breakfast Pancakes",
    category: "Baking & Desserts",
    servings: 4,
    prepTime: "10 mins",
    cookTime: "15 mins",
    description:
      "Weekend pancake stack made with wheat flour, milk, eggs, melted butter, and sugar.",
    ingredients: [
      { name: "wheat flour", quantity: 200, unit: "g" },
      { name: "milk", quantity: 250, unit: "ml" },
      { name: "egg", quantity: 2, unit: "unit" },
      { name: "butter", quantity: 50, unit: "g" },
      { name: "sugar", quantity: 30, unit: "g" },
    ],
  },
];

export function getPopularRecipeBySlug(
  slug: string,
): CuratedRecipe | undefined {
  return POPULAR_RECIPES.find((r) => r.slug === slug);
}
