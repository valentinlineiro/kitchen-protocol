/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Clock, BarChart3, Heart } from 'lucide-react';
import { Recipe } from '../types';

interface RecipeCardProps {
  recipe: Recipe;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  onClick?: (recipe: Recipe) => void;
}

export function RecipeCard({ recipe, isFavorite, onToggleFavorite, onClick }: RecipeCardProps) {
  const totalTime = recipe.prepTime + recipe.cookTime;

  return (
    <motion.div
      layout
      whileHover={{ y: -4, backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
      className="group cursor-pointer flex flex-col h-full bg-white/[0.02] rounded-[2rem] overflow-hidden border border-white/5 transition-all duration-300"
      onClick={() => onClick?.(recipe)}
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-white/5">
        <img
          src={recipe.image}
          alt={recipe.title}
          className="w-full h-full object-cover opacity-60 transition-all duration-700 group-hover:opacity-100 group-hover:scale-105"
        />
        <div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite?.(recipe.id);
            }}
            className="p-3 sm:p-2 bg-black/40 backdrop-blur-md rounded-xl text-white hover:text-kitchen-accent border border-white/10 transition-all active:scale-95"
          >
            <Heart className={`w-5 h-5 sm:w-4 sm:h-4 ${isFavorite ? 'fill-kitchen-secondary text-kitchen-secondary' : ''}`} />
          </button>
        </div>
        <div className="absolute bottom-4 left-4 flex gap-2">
          {recipe.tags.slice(0, 1).map((tag) => (
            <span key={tag} className="px-2 py-0.5 bg-kitchen-accent/10 border border-kitchen-accent/30 rounded text-[9px] font-mono font-bold tracking-widest text-kitchen-accent uppercase">
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="p-6 flex flex-col flex-1 gap-4">
        <h3 className="text-xl font-bold text-white group-hover:text-kitchen-accent transition-colors tracking-tight">
          {recipe.title}
        </h3>
        
        <p className="text-slate-600 text-[11px] line-clamp-2 font-sans leading-relaxed uppercase tracking-wide">
          {recipe.description}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-white/5">
          <div className="flex items-center gap-2 font-mono text-[9px] tracking-widest text-slate-500">
            <Clock className="w-3 h-3 text-kitchen-accent/40" />
            <span>{totalTime}M</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[9px] tracking-widest text-slate-500">
            <span className="text-white/10">//</span>
            <span className="text-kitchen-secondary/80 font-bold">{recipe.difficulty.toUpperCase()}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
