
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import RecipeCard from './components/RecipeCard';
import RecipeDetail from './components/RecipeDetail';
import { AppTab, Recipe } from './types';
import { generateRecipeFromPrompt, scanIngredientsFromImage, setupLiveChefSession } from './services/geminiService';

// Mock initial data
const INITIAL_RECIPES: Recipe[] = [
  {
    id: '1',
    title: 'Truffle Mushroom Risotto',
    description: 'A creamy, luxurious Italian classic infused with earthy truffle oil and porcini mushrooms.',
    ingredients: ['2 cups Arborio rice', '1l Vegetable stock', '500g Mushrooms', 'Truffle oil', 'Parmesan'],
    instructions: ['Sauté mushrooms', 'Toast rice', 'Add stock slowly', 'Finish with truffle and cheese'],
    prepTime: '15 min',
    cookTime: '25 min',
    servings: 4,
    difficulty: 'Intermediate',
    calories: 450
  },
  {
    id: '2',
    title: 'Spicy Thai Basil Chicken',
    description: 'Quick, aromatic, and packed with heat. A street-food favorite from the heart of Bangkok.',
    ingredients: ['Ground chicken', 'Thai basil', 'Birdseye chilies', 'Garlic', 'Soy sauce', 'Fish sauce'],
    instructions: ['Heat wok until smoking', 'Sauté garlic and chilies', 'Add chicken', 'Stir in sauces and basil'],
    prepTime: '10 min',
    cookTime: '10 min',
    servings: 2,
    difficulty: 'Easy',
    calories: 380
  }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DISCOVER);
  const [searchQuery, setSearchQuery] = useState('');
  const [recipes, setRecipes] = useState<Recipe[]>(INITIAL_RECIPES);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(false);
  const [scannedIngredients, setScannedIngredients] = useState<string[]>([]);

  // AI Generation
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    try {
      const newRecipe = await generateRecipeFromPrompt(searchQuery);
      setRecipes([newRecipe, ...recipes]);
      setSelectedRecipe(newRecipe);
    } catch (err) {
      console.error(err);
      alert("Failed to generate recipe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = (reader.result as string).split(',')[1];
      try {
        const ingredients = await scanIngredientsFromImage(base64);
        setScannedIngredients(ingredients);
        setActiveTab(AppTab.SCAN);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen pb-20">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        {activeTab === AppTab.DISCOVER && (
          <section className="animate-in fade-in duration-500">
            <div className="text-center mb-12">
              <h1 className="font-serif text-4xl sm:text-6xl text-gray-900 mb-6 leading-tight">
                What are we <span className="text-orange-500 italic">cooking</span> today?
              </h1>
              <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative group">
                <input
                  type="text"
                  placeholder="Ask for anything: 'A healthy vegan pasta' or 'Dessert with apples'..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-6 pr-32 py-5 bg-white border-2 border-orange-100 rounded-full text-lg shadow-lg focus:outline-none focus:border-orange-300 transition-all placeholder:text-gray-400"
                />
                <button 
                  type="submit"
                  disabled={loading}
                  className="absolute right-3 top-2.5 bottom-2.5 bg-orange-500 text-white px-8 rounded-full font-bold hover:bg-orange-600 transition-all disabled:opacity-50"
                >
                  {loading ? 'Thinking...' : 'Inspire Me'}
                </button>
              </form>
            </div>

            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Trending Recipes</h2>
              <div className="flex gap-2">
                {['Popular', 'Vegan', 'Quick', 'Keto'].map(f => (
                  <button key={f} className="px-4 py-1.5 rounded-full border border-gray-200 text-sm font-medium hover:bg-orange-50 hover:border-orange-200 text-gray-600 transition-all">
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {recipes.map(recipe => (
                <RecipeCard 
                  key={recipe.id || recipe.title} 
                  recipe={recipe} 
                  onClick={setSelectedRecipe} 
                />
              ))}
            </div>
          </section>
        )}

        {activeTab === AppTab.SCAN && (
          <section className="max-w-3xl mx-auto text-center animate-in slide-in-from-bottom duration-500">
            <div className="bg-orange-50 rounded-[2rem] p-12 border-2 border-dashed border-orange-200">
              <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
                📸
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Visual Ingredient Scanner</h2>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Snap a photo of your fridge or pantry, and FlavorAI will identify ingredients and suggest recipes instantly.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <label className="bg-orange-500 text-white px-10 py-4 rounded-full font-bold shadow-xl shadow-orange-100 cursor-pointer hover:bg-orange-600 transition-all active:scale-95">
                  Take Photo / Upload
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>

              {scannedIngredients.length > 0 && (
                <div className="mt-12 text-left">
                  <h3 className="font-bold text-lg mb-4">Identified Ingredients:</h3>
                  <div className="flex flex-wrap gap-2">
                    {scannedIngredients.map((item, i) => (
                      <span key={i} className="bg-white px-4 py-2 rounded-xl text-orange-600 font-medium border border-orange-100 shadow-sm">
                        {item}
                      </span>
                    ))}
                  </div>
                  <button 
                    onClick={() => {
                      setSearchQuery(`Make a recipe using ${scannedIngredients.join(', ')}`);
                      setActiveTab(AppTab.DISCOVER);
                    }}
                    className="mt-8 w-full bg-orange-950 text-white py-4 rounded-2xl font-bold hover:bg-orange-900 transition-all"
                  >
                    Generate Recipe with these Items
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === AppTab.PLANNER && (
          <section className="animate-in fade-in duration-500">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Weekly Meal Planner</h2>
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <div key={day} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm min-h-[150px]">
                  <h3 className="font-bold text-gray-400 uppercase text-xs tracking-widest mb-4">{day}</h3>
                  <div className="space-y-2">
                    <div className="p-2 bg-gray-50 rounded-lg text-xs text-gray-400 border border-dashed border-gray-200">
                      + Add Meal
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-12 p-8 bg-blue-900 rounded-3xl text-white relative overflow-hidden">
               <div className="relative z-10">
                 <h3 className="text-2xl font-bold mb-2">Smart Grocery List</h3>
                 <p className="opacity-80 mb-6">Generated automatically from your planned meals.</p>
                 <button className="bg-white text-blue-900 px-6 py-2 rounded-full font-bold text-sm">View List</button>
               </div>
               <div className="absolute top-0 right-0 p-10 opacity-20 text-6xl">🛒</div>
            </div>
          </section>
        )}

        {activeTab === AppTab.COOK && (
          <section className="max-w-4xl mx-auto text-center py-20 animate-in zoom-in duration-500">
             <div className="w-32 h-32 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-orange-200 relative">
                <div className="absolute inset-0 bg-orange-500 rounded-full animate-ping opacity-25"></div>
                <span className="text-5xl">👨‍🍳</span>
             </div>
             <h2 className="font-serif text-4xl text-gray-900 mb-4">Voice-Activated AI Chef</h2>
             <p className="text-gray-500 text-xl max-w-xl mx-auto mb-10 leading-relaxed">
               "Hey Flavor Chef, what's the first step?"<br/>
               Keep your hands free and focus on the flavors.
             </p>
             <button className="bg-gray-900 text-white px-12 py-5 rounded-full text-lg font-bold shadow-xl hover:bg-black transition-all active:scale-95 flex items-center mx-auto space-x-3">
                <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                <span>Start Session</span>
             </button>
          </section>
        )}
      </main>

      {selectedRecipe && (
        <RecipeDetail 
          recipe={selectedRecipe} 
          onClose={() => setSelectedRecipe(null)} 
        />
      )}

      {loading && (
        <div className="fixed inset-0 z-[100] bg-white/60 backdrop-blur-md flex flex-col items-center justify-center">
          <div className="relative w-24 h-24 mb-6">
            <div className="absolute inset-0 border-4 border-orange-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-orange-950 font-medium text-lg animate-pulse">Plating up your experience...</p>
        </div>
      )}
    </div>
  );
};

export default App;
