/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Loader2, Check, AlertCircle, FileText, Globe } from 'lucide-react';
import { extractRecipeFromText } from '../services/geminiService';
import { Recipe, Difficulty, MealType } from '../types';

interface RecipeImporterProps {
  onImport: (recipe: Recipe) => void;
  onCancel: () => void;
  t: any;
}

export default function RecipeImporter({ onImport, onCancel, t }: RecipeImporterProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [parsedRecipe, setParsedRecipe] = useState<Partial<Recipe> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleExtract = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    setError(null);
    try {
      const data = await extractRecipeFromText(input);
      setParsedRecipe(data);
    } catch (err) {
      console.error('Extraction Error:', err);
      setError('Neural extraction failure. Please check input telemetry.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (parsedRecipe) {
      const finalRecipe: Recipe = {
        ...parsedRecipe as Recipe,
        id: 'imported-' + Date.now(),
        difficulty: (parsedRecipe.difficulty as Difficulty) || Difficulty.MEDIUM,
        mealType: (parsedRecipe.mealType as MealType) || MealType.LUNCH,
        tags: parsedRecipe.tags || ['Imported'],
        ingredients: parsedRecipe.ingredients || [],
        steps: parsedRecipe.steps || []
      };
      onImport(finalRecipe);
    }
  };

  return (
    <div className="space-y-8">
      {/* Importer Console */}
      <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
        <div className="bg-cyber-cyan/5 border-b border-white/10 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Download className="w-5 h-5 text-cyber-cyan" />
            <h3 className="text-sm font-mono font-bold text-white uppercase tracking-[0.4em]">{t.import_protocol}</h3>
          </div>
          <button 
            onClick={onCancel}
            className="text-[10px] font-mono text-slate-500 hover:text-white transition-colors uppercase tracking-widest"
          >
            [TERMINATE_SESSION]
          </button>
        </div>

        {!parsedRecipe ? (
          <form onSubmit={handleExtract} className="p-8 space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase text-slate-500 font-bold tracking-[0.3em]">
                  {t.raw_source}
                </label>
                <div className="flex gap-4">
                  <span className="flex items-center gap-1.5 text-[10px] font-mono text-slate-600">
                    <Globe className="w-3 h-3" /> URL_SCAN
                  </span>
                  <span className="flex items-center gap-1.5 text-[10px] font-mono text-slate-600">
                    <FileText className="w-3 h-3" /> TEXT_PARSE
                  </span>
                </div>
              </div>
              
              <textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste recipe content, ingredients list, or a cooking blog URL..."
                className="w-full bg-black/40 border border-white/10 rounded-xl p-5 font-mono text-sm min-h-[200px] outline-none focus:border-cyber-cyan/40 transition-all text-white placeholder:text-slate-600 resize-none"
              />
            </div>

            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-3 text-rose-400 text-xs font-mono">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            <button 
              type="submit"
              disabled={loading || !input.trim()}
              className={`w-full py-4 rounded-xl font-mono text-xs uppercase tracking-[0.4em] font-bold transition-all flex items-center justify-center gap-3 ${
                loading || !input.trim() 
                ? 'bg-white/5 text-slate-600 cursor-not-allowed' 
                : 'bg-cyber-cyan text-black hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]'
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t.neural_parse}
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  {t.start_extraction}
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center gap-4 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
               <Check className="w-5 h-5 text-emerald-400" />
               <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest">{t.extraction_complete}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="space-y-6">
                  <div className="aspect-video rounded-xl border border-white/10 overflow-hidden relative">
                    <img src={parsedRecipe.image} className="w-full h-full object-cover opacity-60" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute bottom-4 left-4">
                       <h4 className="text-xl font-bold text-white tracking-tight">{parsedRecipe.title}</h4>
                    </div>
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed italic border-l-2 border-cyber-cyan/30 pl-4">
                    {parsedRecipe.description}
                  </p>
               </div>

               <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                     <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                        <span className="text-[10px] text-slate-500 font-mono block mb-1">COMPLEXITY</span>
                        <span className="text-xs font-mono text-cyber-cyan uppercase font-bold">{parsedRecipe.difficulty}</span>
                     </div>
                     <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                        <span className="text-[10px] text-slate-500 font-mono block mb-1">PHASE</span>
                        <span className="text-xs font-mono text-cyber-cyan uppercase font-bold">{parsedRecipe.mealType}</span>
                     </div>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                     <span className="text-[10px] text-slate-500 font-mono block mb-2">INGREDIENT_COUNT</span>
                     <span className="text-xs font-mono text-white">{parsedRecipe.ingredients?.length || 0} ITEMS DETECTED</span>
                  </div>
               </div>
            </div>

            <div className="flex gap-4 pt-4">
               <button 
                onClick={() => setParsedRecipe(null)}
                className="flex-1 py-4 border border-white/10 bg-white/5 rounded-xl font-mono text-[10px] uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/10 transition-all"
               >
                 {t.rescan}
               </button>
               <button 
                onClick={handleConfirm}
                className="flex-[2] py-4 bg-cyber-cyan text-black rounded-xl font-mono text-xs uppercase tracking-[0.4em] font-bold hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] transition-all"
               >
                 {t.integrate}
               </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
