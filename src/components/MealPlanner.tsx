/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Send, Loader2, ChefHat, ExternalLink } from 'lucide-react';
import { getMealPlanRecommendation } from '../services/geminiService';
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    setLoading(true);
    try {
      const data = await getMealPlanRecommendation(query, availableRecipes);
      setResult(data);
    } catch (error) {
      console.error('Gemini Error:', error);
    } finally {
      setLoading(false);
    }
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
      <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        <div className="bg-cyber-cyan/5 border-b border-white/10 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-cyber-cyan animate-pulse" />
            <h3 className="text-sm font-mono font-bold text-white uppercase tracking-[0.4em]">{t.neural_planner}</h3>
          </div>
          <div className="flex gap-1">
             {[1,2,3].map(i => <div key={i} className="w-1 h-1 bg-cyber-cyan/30 rounded-full" />)}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-3">
            <label className="text-[10px] uppercase text-slate-500 font-bold tracking-[0.3em] block">
              {t.raw_source}
            </label>
            <div className="relative group">
              <textarea 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. 'I want something vegetarian for a cozy autumn evening, I have beets and carrots...'"
                className="w-full bg-black/40 border border-white/10 rounded-xl p-5 font-mono text-sm min-h-[120px] outline-none focus:border-cyber-cyan/40 transition-all text-white placeholder:text-slate-600 resize-none"
              />
              <div className="absolute bottom-4 right-4 flex items-center gap-4">
                <span className="text-[10px] font-mono text-slate-600 hidden sm:block">STATUS: {loading ? 'PROCESSING...' : 'READY'}</span>
                <button 
                  type="submit"
                  disabled={loading || !query.trim()}
                  className={`p-3 rounded-lg flex items-center gap-2 transition-all ${
                    loading || !query.trim() 
                    ? 'bg-white/5 text-slate-600 cursor-not-allowed' 
                    : 'bg-cyber-cyan text-black hover:shadow-[0_0_15px_rgba(34,211,238,0.4)]'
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
            className="space-y-8"
          >
            <div className="flex items-center gap-4">
               <div className="h-px flex-1 bg-white/5" />
               <span className="text-[10px] font-mono text-cyber-cyan uppercase tracking-[0.5em] font-bold px-4">Output_Analysis</span>
               <div className="h-px flex-1 bg-white/5" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 space-y-6">
                <div className="p-6 bg-cyber-cyan/5 border border-cyber-cyan/20 rounded-2xl space-y-4">
                  <h4 className="text-[10px] font-mono font-bold text-cyber-cyan uppercase tracking-widest flex items-center gap-2">
                    <ChefHat className="w-3.5 h-3.5" />
                    Rationale_Log
                  </h4>
                  <p className="text-sm font-sans italic text-slate-300 leading-relaxed">
                    "{result.reasoning}"
                  </p>
                  <div className="pt-4 border-t border-white/5">
                    <span className="text-[10px] font-mono text-slate-500 block mb-1 uppercase">Selection_Type</span>
                    <span className="text-xs font-mono text-white font-bold tracking-widest uppercase">
                      {result.type}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2">
                {recommendedRecipe ? (
                  <div className="group relative">
                    <div className="absolute -inset-1 bg-cyber-cyan/20 rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition-all" />
                    <div className="relative">
                       <RecipeCard 
                          recipe={recommendedRecipe}
                          isFavorite={favorites.includes(recommendedRecipe.id)}
                          onToggleFavorite={onToggleFavorite}
                          onClick={onSelectRecipe}
                       />
                       <div className="absolute top-4 left-4 pointer-events-none">
                         <span className="px-3 py-1 bg-cyber-cyan text-black text-[10px] font-mono font-black rounded uppercase tracking-tighter shadow-xl">
                           AI_RECOMMENDED
                         </span>
                       </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center p-12 border border-dashed border-white/10 rounded-3xl">
                     <p className="text-slate-500 font-mono text-xs uppercase tracking-widest text-center">
                       [ERROR] Analysis inconclusive. Please refine parameters.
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
