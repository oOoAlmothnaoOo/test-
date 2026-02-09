
export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  prepTime: string;
  cookTime: string;
  servings: number;
  difficulty: 'Easy' | 'Intermediate' | 'Advanced';
  calories: number;
  image?: string;
}

export interface MealPlan {
  [key: string]: {
    breakfast?: Recipe;
    lunch?: Recipe;
    dinner?: Recipe;
  };
}

export enum AppTab {
  DISCOVER = 'discover',
  SCAN = 'scan',
  PLANNER = 'planner',
  COOK = 'cook'
}
