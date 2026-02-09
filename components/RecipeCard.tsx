
import React from 'react';
import { Recipe } from '../types';

interface RecipeCardProps {
  recipe: Recipe;
  onClick: (recipe: Recipe) => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onClick }) => {
  const imageUrl = `https://picsum.photos/seed/${recipe.title.replace(/\s/g, '')}/600/400`;

  return (
    <div 
      onClick={() => onClick(recipe)}
      className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-orange-50 cursor-pointer"
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={imageUrl} 
          alt={recipe.title} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold text-orange-600">
          {recipe.difficulty}
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center text-gray-400 text-xs mb-2 space-x-3">
          <span className="flex items-center">⏱️ {recipe.prepTime}</span>
          <span className="flex items-center">🔥 {recipe.calories} kcal</span>
        </div>
        <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-1">{recipe.title}</h3>
        <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed">
          {recipe.description}
        </p>
      </div>
    </div>
  );
};

export default RecipeCard;
