/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Send, Loader2, ChefHat } from 'lucide-react';
import { Recipe } from '../types';
import { RecipeCard } from './RecipeCard';

interface MealPlannerProps {
  availableRecipes: Recipe[];
  onSelectRecipe: (recipe: Recipe) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  t: any;
}

export default function MealPlanner({ 
  availableRecipes, 
  onSelectRecipe, 
  favorites, 
  onToggleFavorite,
  t
}: MealPlannerProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    setLoading(true);
    // Simulate a local "Neural Search" delay
    setTimeout(() => {
      const q = query.toLowerCase();
      const match = availableRecipes.find(r => 
        r.title.toLowerCase().includes(q) || 
        r.tags.some(t => t.toLowerCase().includes(q)) ||
        r.description.toLowerCase().includes(q)
      );

      if (match) {
        setResult({
          type: 'RECOMMENDATION',
          recipeId: match.id,
          message: 'Local Heritage Database scan complete. Found match based on your culinary context.'
        });
      } else {
        setResult({
          type: 'GENERAL_RESPONSE',
          message: 'No exact matches found in local heritage archive. Try refining search parameters.'
        });
      }
      setLoading(false);
    }, 800);
  };

  const getRecommendedRecipe = () => {
    if (result?.type === 'RECOMMENDATION') {
      return availableRecipes.find(r => r.id === result.recipeId);
    }
    if (result?.type === 'NEW_RECIPE') {
      return {
        ...result.newRecipe,
        id: 'generated-' + Date.now(),
      } as Recipe;
    }
    return null;
  };

  const recommendedRecipe = getRecommendedRecipe();

  return (
    <div className="space-y-12">
      {/* Search Console */}
      <div className="bg-white/[0.01] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="bg-kitchen-accent/5 border-b border-white/5 p-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-kitchen-accent" />
            <h3 className="text-[10px] font-mono font-bold text-white uppercase tracking-[0.5em]">{t.neural_planner}</h3>
          </div>
          <div className="flex gap-1.5">
             {[1,2,3].map(i => <div key={i} className="w-1.5 h-1.5 bg-kitchen-accent/20 rounded-full" />)}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-8">
          <div className="space-y-4">
            <label className="text-[10px] uppercase text-slate-600 font-bold tracking-[0.4em] block">
              {t.raw_source}
            </label>
            <div className="relative group">
              <textarea 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. 'I want something vegetarian for a cozy autumn evening, I have beets and carrots...'"
                className="w-full bg-black/40 border border-white/5 rounded-2xl p-6 font-mono text-xs min-h-[140px] outline-none focus:border-kitchen-accent/30 transition-all text-white placeholder:text-slate-700 resize-none uppercase tracking-wide leading-relaxed"
              />
              <div className="absolute bottom-6 right-6 flex items-center gap-6">
                <span className="text-[9px] font-mono text-slate-600 hidden sm:block tracking-widest font-bold">MODE: {loading ? 'SEARCHING...' : 'IDLE'}</span>
                <button 
                  type="submit"
                  disabled={loading || !query.trim()}
                  className={`p-4 rounded-xl flex items-center gap-2 transition-all ${
                    loading || !query.trim() 
                    ? 'bg-white/5 text-slate-700 cursor-not-allowed' 
                    : 'bg-kitchen-accent text-black hover:shadow-[0_0_20px_rgba(163,177,138,0.3)]'
                  }`}
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Results Feed */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-12"
          >
            <div className="flex items-center gap-6">
               <div className="h-px flex-1 bg-white/5" />
               <span className="text-[10px] font-mono text-kitchen-accent uppercase tracking-[0.6em] font-bold px-4">Recommendation</span>
               <div className="h-px flex-1 bg-white/5" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-1 space-y-8">
                <div className="p-8 bg-kitchen-accent/5 border border-kitchen-accent/10 rounded-[2rem] space-y-6">
                  <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
                    <ChefHat className="w-3.5 h-3.5 text-kitchen-accent" />
                    Kitchen_Note
                  </h4>
                  <p className="text-sm font-sans italic text-slate-400 leading-relaxed uppercase tracking-wide">
                    {result.message}
                  </p>
                  <div className="pt-6 border-t border-white/5">
                    <span className="text-[9px] font-mono text-slate-600 block mb-2 uppercase tracking-widest">Protocol Type</span>
                    <span className="text-[10px] font-mono text-kitchen-secondary font-bold tracking-[0.2em] uppercase">
                      {result.type}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2">
                {recommendedRecipe ? (
                  <div className="group relative">
                    <div className="absolute -inset-1 bg-kitchen-accent/10 rounded-[3rem] blur opacity-25 group-hover:opacity-40 transition-all" />
                    <div className="relative">
                       <RecipeCard 
                          recipe={recommendedRecipe}
                          isFavorite={favorites.includes(recommendedRecipe.id)}
                          onToggleFavorite={onToggleFavorite}
                          onClick={onSelectRecipe}
                       />
                       <div className="absolute top-6 left-6 pointer-events-none">
                         <span className="px-4 py-1.5 bg-kitchen-accent text-black text-[9px] font-mono font-black rounded-lg uppercase tracking-widest shadow-2xl">
                           CURATED
                         </span>
                       </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center p-16 border border-dashed border-white/5 rounded-[3rem]">
                     <p className="text-slate-700 font-mono text-[9px] uppercase tracking-[0.4em] text-center italic">
                       Search parameters yield no heritage matches.
                     </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
