/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { X, Clock, Users, BarChart3, ChevronRight, Heart, Zap, PieChart as PieChartIcon } from 'lucide-react';
import { Recipe, NutritionData } from '../types';
import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface RecipeDetailProps {
  recipe: Recipe;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onAddToManifest: (scale: number) => void;
  onUpdateNutrition: (id: string, nutrition: NutritionData) => void;
  t: any;
}

export function RecipeDetail({ recipe, isFavorite, onClose, onToggleFavorite, onAddToManifest, onUpdateNutrition, t }: RecipeDetailProps) {
  const [servings, setServings] = useState(recipe.servings);
  const [activeTab, setActiveTab] = useState<'manifest' | 'nutrition'>('manifest');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const scale = servings / recipe.servings;

  const macroData = recipe.nutrition ? [
    { name: t.protein, value: recipe.nutrition.protein, color: '#10b981' },
    { name: t.carbs, value: recipe.nutrition.carbs, color: '#f59e0b' },
    { name: t.fats, value: recipe.nutrition.fats, color: '#ef4444' },
  ] : [];

  const handleAnalyze = () => {
    // Nutrition analysis protocol offline.
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-kitchen-bg overflow-y-auto custom-scrollbar"
    >
      {/* Header Actions */}
      <div className="fixed top-0 left-0 right-0 z-50 p-4 sm:p-6 flex justify-between items-center pointer-events-none safe-top">
        <motion.button
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          onClick={onClose}
          className="p-3 sm:p-4 bg-white/5 backdrop-blur-xl border border-white/5 rounded-2xl text-white pointer-events-auto hover:bg-white/10 hover:border-kitchen-accent transition-all group"
        >
          <X className="w-5 h-5 group-hover:rotate-90 transition-transform" />
        </motion.button>
        <div className="flex gap-4 pointer-events-auto">
          <motion.button
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            onClick={() => onToggleFavorite(recipe.id)}
            className="p-3 sm:p-4 bg-white/5 backdrop-blur-xl border border-white/5 rounded-2xl text-kitchen-accent transition-all hover:bg-white/10"
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-kitchen-secondary text-kitchen-secondary' : ''}`} />
          </motion.button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row min-h-screen">
        {/* Left Side: Visual Inspection */}
        <div className="w-full lg:w-1/2 h-[40vh] sm:h-[50vh] lg:h-screen lg:sticky lg:top-0 p-4 sm:p-6">
          <div className="relative w-full h-full rounded-[3rem] overflow-hidden border border-white/5 group">
            <motion.img
              initial={{ scale: 1.1, filter: 'grayscale(100%) brightness(0.5)' }}
              animate={{ scale: 1, filter: 'grayscale(10%) brightness(0.9)' }}
              transition={{ duration: 0.8 }}
              src={recipe.image}
              alt={recipe.title}
              className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-105 group-hover:filter-none"
            />
            {/* Scanned Indicators */}
            <div className="absolute inset-0 border border-kitchen-accent/10 pointer-events-none" />
            <div className="absolute top-0 left-0 p-6 flex flex-col gap-2 font-mono text-[9px] tracking-[0.3em] text-kitchen-accent bg-black/40 backdrop-blur-md rounded-br-[2rem] border-b border-r border-white/5">
              <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-kitchen-accent rounded-full" /> ARCH_RECIPE_VISUAL</span>
              <span className="text-white/20 italic tracking-widest">CAPTURE: STABLE</span>
            </div>
          </div>
        </div>

        {/* Right Side: Data Feed */}
        <div className="w-full lg:w-1/2 p-6 sm:p-12 lg:p-20 bg-kitchen-bg min-h-screen border-l border-white/5">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex gap-3 mb-10">
              <span className="px-3 py-1 bg-kitchen-accent/10 border border-kitchen-accent/20 rounded-lg text-[9px] font-mono font-bold tracking-[0.2em] text-kitchen-accent uppercase">
                {recipe.id.toUpperCase()}
              </span>
              {recipe.tags.map((tag) => (
                <span key={tag} className="px-3 py-1 bg-white/5 border border-white/5 rounded-lg text-[9px] font-mono tracking-widest text-slate-600 uppercase">
                  {tag}
                </span>
              ))}
            </div>

            <h2 className="text-4xl lg:text-6xl font-bold text-white mb-8 tracking-tight leading-tight uppercase font-sans">
              {recipe.title}
            </h2>

            <p className="text-md text-slate-500 font-sans leading-relaxed mb-8 border-l border-kitchen-accent/20 pl-8 py-3 bg-white/[0.01] uppercase tracking-wide">
              {recipe.description}
            </p>

            {recipe.allergens && recipe.allergens.length > 0 && (
              <div className="mb-12 flex flex-wrap gap-4 items-center">
                <span className="text-[9px] font-mono font-bold text-rose-500/60 uppercase tracking-[0.3em]">{t.allergens}:</span>
                {recipe.allergens.map(allergen => (
                  <span key={allergen} className="px-2 py-1 bg-rose-500/5 border border-rose-500/20 rounded-md text-[9px] font-mono text-rose-400 uppercase tracking-widest font-bold">
                    {allergen}
                  </span>
                ))}
              </div>
            )}

            {/* Matrix Stats */}
            <div className="grid grid-cols-3 gap-1 bg-white/5 border border-white/5 rounded-[2rem] mb-16 overflow-hidden p-1">
              <div className="bg-black/40 p-8 flex flex-col items-center text-center gap-3 rounded-l-[1.8rem]">
                <span className="text-[9px] uppercase tracking-[0.2em] text-slate-600 font-mono font-bold">{t.duration}</span>
                <div className="flex items-center gap-2 text-kitchen-accent">
                  <Clock className="w-3.5 h-3.5 opacity-50" />
                  <span className="text-xl font-mono">{recipe.prepTime + recipe.cookTime}M</span>
                </div>
              </div>
              <div className="bg-black/40 p-8 flex flex-col items-center text-center gap-3">
                <span className="text-[9px] uppercase tracking-[0.2em] text-slate-600 font-mono font-bold">{t.complexity}</span>
                <div className="flex items-center gap-2 text-kitchen-accent">
                  <BarChart3 className="w-3.5 h-3.5 opacity-50" />
                  <span className="text-sm font-mono uppercase font-bold tracking-widest">{recipe.difficulty}</span>
                </div>
              </div>
              <div className="bg-black/40 p-8 flex flex-col items-center text-center gap-3 rounded-r-[1.8rem]">
                <span className="text-[9px] uppercase tracking-[0.2em] text-slate-600 font-mono font-bold">{t.yield}</span>
                <div className="flex items-center gap-4 text-kitchen-accent">
                   <button 
                    onClick={() => setServings(Math.max(1, servings - 1))}
                    className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center font-mono hover:bg-kitchen-accent hover:text-black transition-colors"
                   >-</button>
                   <span className="text-xl font-mono w-6">{servings}</span>
                   <button 
                    onClick={() => setServings(servings + 1)}
                    className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center font-mono hover:bg-kitchen-accent hover:text-black transition-colors"
                   >+</button>
                </div>
              </div>
            </div>

            {/* Section Tabs */}
            <div className="flex gap-1 p-1 bg-white/5 border border-white/5 rounded-2xl mb-12 w-fit">
              <button
                onClick={() => setActiveTab('manifest')}
                className={`flex items-center gap-2 px-8 py-2.5 rounded-xl text-[9px] font-mono font-bold tracking-widest transition-all ${
                  activeTab === 'manifest' ? 'bg-kitchen-accent text-black' : 'text-slate-600 hover:text-slate-400'
                }`}
              >
                <ChevronRight className="w-3 h-3" />
                {t.components_manifest}
              </button>
              <button
                onClick={() => setActiveTab('nutrition')}
                className={`flex items-center gap-2 px-8 py-2.5 rounded-xl text-[9px] font-mono font-bold tracking-widest transition-all ${
                  activeTab === 'nutrition' ? 'bg-kitchen-accent text-black' : 'text-slate-600 hover:text-slate-400'
                }`}
              >
                <PieChartIcon className="w-3 h-3" />
                {t.nutrition_tab}
              </button>
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'manifest' ? (
                <motion.div
                  key="manifest"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="mb-20"
                >
                  <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-6">
                    <div className="flex items-center gap-4">
                      <h3 className="text-[10px] font-mono font-bold text-white uppercase tracking-[0.5em]">{t.components_manifest}</h3>
                    </div>
                    <button 
                      onClick={() => onAddToManifest(scale)}
                      className="px-6 py-2.5 bg-kitchen-accent/10 border border-kitchen-accent/20 rounded-xl text-[9px] font-mono font-bold tracking-[0.2em] text-kitchen-accent uppercase hover:bg-kitchen-accent hover:text-black transition-all"
                    >
                      {t.add_to_manifest}
                    </button>
                  </div>
                  <ul className="space-y-2">
                    {recipe.ingredients.map((ing, idx) => (
                      <li key={idx} className="flex justify-between items-center p-5 bg-white/[0.01] border border-white/5 rounded-2xl group hover:border-kitchen-accent/20 transition-all">
                        <span className="font-mono text-xs text-slate-400 uppercase tracking-wide">{ing.item}</span>
                        <div className="flex items-center gap-4">
                          <span className="h-px w-8 bg-white/5" />
                          <span className="font-mono text-[10px] text-kitchen-accent font-bold bg-kitchen-accent/5 px-4 py-1.5 rounded-lg border border-kitchen-accent/20">
                            {(parseFloat(ing.amount) * scale).toFixed(ing.amount.includes('.') ? 1 : 0)} {ing.unit}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ) : (
                <motion.div
                  key="nutrition"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="mb-20"
                >
                  {!recipe.nutrition ? (
                    <div className="bg-white/[0.01] border border-dashed border-white/10 rounded-[3rem] p-16 text-center space-y-8">
                      <div className="w-16 h-16 bg-kitchen-accent/5 rounded-full flex items-center justify-center mx-auto border border-kitchen-accent/10">
                        <PieChartIcon className={`w-8 h-8 ${isAnalyzing ? 'animate-pulse text-kitchen-accent' : 'text-slate-700'}`} />
                      </div>
                      <div className="space-y-3">
                        <h4 className="text-sm font-mono font-bold text-white uppercase tracking-[0.4em]">
                          {isAnalyzing ? t.analyzing : t.nutrition_tab}
                        </h4>
                        <p className="text-[10px] font-mono text-slate-700 uppercase tracking-[0.2em] leading-relaxed max-w-sm mx-auto">
                          ESTIMATING ORGANIC MASS & CALORIC DENSITY VIA CULINARY_LAB ANALYTICS.
                        </p>
                      </div>
                      <button
                        onClick={handleAnalyze}
                        disabled={isAnalyzing}
                        className="px-10 py-5 bg-kitchen-accent/10 border border-kitchen-accent/20 rounded-[2rem] text-kitchen-accent font-mono text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-kitchen-accent hover:text-black hover:shadow-[0_0_30px_rgba(163,177,138,0.2)] transition-all disabled:opacity-30"
                      >
                        {t.analyze_btn}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                      <div className="bg-white/[0.01] border border-white/5 rounded-[3rem] p-12 flex flex-col justify-center items-center text-center">
                        <div className="w-56 h-56 relative">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={macroData}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={95}
                                paddingAngle={8}
                                dataKey="value"
                              >
                                {macroData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip 
                                contentStyle={{ backgroundColor: '#0c0d0e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', fontSize: '9px', fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                                itemStyle={{ color: '#fff' }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-[9px] font-mono text-slate-600 uppercase tracking-[0.3em] mb-1">{t.calories}</span>
                            <span className="text-3xl font-mono font-bold text-white">{recipe.nutrition.calories}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {[
                          { label: t.protein, val: recipe.nutrition.protein, color: 'bg-emerald-500/80', unit: 'G' },
                          { label: t.carbs, val: recipe.nutrition.carbs, color: 'bg-amber-500/80', unit: 'G' },
                          { label: t.fats, val: recipe.nutrition.fats, color: 'bg-rose-500/80', unit: 'G' }
                        ].map((stat) => (
                          <div key={stat.label} className="p-8 bg-white/[0.01] border border-white/5 rounded-[2rem]">
                            <div className="flex justify-between items-end mb-4">
                              <span className="text-[10px] font-mono font-bold text-slate-600 uppercase tracking-[0.4em]">{stat.label}</span>
                              <span className="text-xl font-mono font-bold text-white">{stat.val}{stat.unit}</span>
                            </div>
                            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${(stat.val / (recipe.nutrition!.protein + recipe.nutrition!.carbs + recipe.nutrition!.fats)) * 100}%` }}
                                className={`h-full ${stat.color}`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Preparation Log */}
            <div className="mb-20">
              <div className="flex items-center gap-6 mb-12">
                <h3 className="text-[10px] font-mono font-bold text-white uppercase tracking-[0.5em]">{t.execution_steps}</h3>
                <div className="h-px flex-1 bg-white/5" />
              </div>
              <div className="space-y-8">
                {recipe.steps.map((step, idx) => (
                  <div key={idx} className="flex gap-8 group p-8 bg-white/[0.01] border border-white/5 rounded-[2rem] hover:bg-white/[0.02] transition-all">
                    <div className="flex flex-col items-center gap-3">
                      <span className="font-mono text-[9px] text-kitchen-accent/40 group-hover:text-kitchen-accent transition-colors">
                        {(idx + 1).toString().padStart(2, '0')}
                      </span>
                      <div className="w-px flex-1 bg-white/5" />
                    </div>
                    <p className="text-md text-slate-400 leading-relaxed font-sans uppercase tracking-[0.02em] text-[13px]">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Protocol */}
            <button 
              onClick={onClose}
              className="w-full py-8 bg-black border border-white/5 text-slate-500 rounded-[2.5rem] font-mono text-[10px] uppercase tracking-[0.6em] font-bold hover:bg-kitchen-accent hover:text-black transition-all hover:border-kitchen-accent flex items-center justify-center gap-6 group"
            >
              {t.terminate_inspection}
              <div className="w-1.5 h-1.5 bg-kitchen-accent rounded-full group-hover:animate-ping" />
            </button>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
