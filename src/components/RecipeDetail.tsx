/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { X, Clock, Users, BarChart3, ChevronRight, Heart } from 'lucide-react';
import { Recipe } from '../types';
import { useState } from 'react';

interface RecipeDetailProps {
  recipe: Recipe;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onAddToManifest: (scale: number) => void;
  t: any;
}

export function RecipeDetail({ recipe, isFavorite, onClose, onToggleFavorite, onAddToManifest, t }: RecipeDetailProps) {
  const [servings, setServings] = useState(recipe.servings);
  const scale = servings / recipe.servings;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-cyber-bg overflow-y-auto custom-scrollbar"
    >
      {/* Header Actions */}
      <div className="fixed top-0 left-0 right-0 z-50 p-4 sm:p-6 flex justify-between items-center pointer-events-none safe-top">
        <motion.button
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          onClick={onClose}
          className="p-3 sm:p-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl text-white pointer-events-auto hover:bg-white/10 hover:border-cyber-cyan transition-all group"
        >
          <X className="w-5 h-5 group-hover:rotate-90 transition-transform" />
        </motion.button>
        <div className="flex gap-4 pointer-events-auto">
          <motion.button
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            onClick={() => onToggleFavorite(recipe.id)}
            className="p-3 sm:p-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl text-cyber-cyan transition-all hover:bg-white/10"
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-cyber-cyan' : ''}`} />
          </motion.button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row min-h-screen">
        {/* Left Side: Visual Inspection */}
        <div className="w-full lg:w-1/2 h-[40vh] sm:h-[50vh] lg:h-screen lg:sticky lg:top-0 p-4 sm:p-6">
          <div className="relative w-full h-full rounded-3xl overflow-hidden border border-white/10 group">
            <motion.img
              initial={{ scale: 1.1, filter: 'grayscale(100%) brightness(0.5)' }}
              animate={{ scale: 1, filter: 'grayscale(30%) brightness(0.8)' }}
              transition={{ duration: 0.8 }}
              src={recipe.image}
              alt={recipe.title}
              className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-105 group-hover:filter-none"
            />
            {/* Scanned Indicators */}
            <div className="absolute inset-0 border border-cyber-cyan/20 pointer-events-none" />
            <div className="absolute top-0 left-0 p-6 flex flex-col gap-2 font-mono text-[10px] tracking-widest text-cyber-cyan bg-black/40 backdrop-blur-md rounded-br-2xl border-b border-r border-white/10">
              <span className="flex items-center gap-2"><span className="w-2 h-2 bg-cyber-cyan rounded-full animate-pulse" /> IMAGE_FEED_STABLE</span>
              <span className="text-white/40 italic">SENSORS: ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Right Side: Data Feed */}
        <div className="w-full lg:w-1/2 p-6 sm:p-12 lg:p-20 bg-cyber-bg min-h-screen border-l border-white/5">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex gap-3 mb-8">
              <span className="px-3 py-1 bg-cyber-cyan/10 border border-cyber-cyan/30 rounded text-[10px] font-mono font-bold tracking-widest text-cyber-cyan uppercase">
                {recipe.id.toUpperCase()}
              </span>
              {recipe.tags.map((tag) => (
                <span key={tag} className="px-3 py-1 bg-white/5 border border-white/10 rounded text-[10px] font-mono tracking-widest text-slate-500 uppercase">
                  {tag}
                </span>
              ))}
            </div>

            <h2 className="text-4xl lg:text-6xl font-bold text-white mb-6 tracking-tight leading-none uppercase">
              {recipe.title}
            </h2>

            <p className="text-lg text-slate-400 font-sans leading-relaxed mb-12 border-l-2 border-cyber-cyan/30 pl-8 py-2 bg-white/[0.02]">
              {recipe.description}
            </p>

            {/* Matrix Stats */}
            <div className="grid grid-cols-3 gap-1 py-1 bg-white/10 border border-white/10 rounded-2xl mb-16 overflow-hidden">
              <div className="bg-black/40 p-6 flex flex-col gap-2">
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-mono font-bold">{t.duration}</span>
                <div className="flex items-center gap-2 text-cyber-cyan">
                  <Clock className="w-4 h-4" />
                  <span className="text-xl font-mono">{recipe.prepTime + recipe.cookTime}m</span>
                </div>
              </div>
              <div className="bg-black/40 p-6 flex flex-col gap-2">
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-mono font-bold">{t.complexity}</span>
                <div className="flex items-center gap-2 text-cyber-cyan">
                  <BarChart3 className="w-4 h-4" />
                  <span className="text-xl font-mono uppercase text-sm">{recipe.difficulty}</span>
                </div>
              </div>
              <div className="bg-black/40 p-6 flex flex-col gap-2">
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-mono font-bold">{t.yield}</span>
                <div className="flex items-center gap-3 text-cyber-cyan">
                   <button 
                    onClick={() => setServings(Math.max(1, servings - 1))}
                    className="w-8 h-8 rounded bg-white/5 border border-white/10 flex items-center justify-center font-mono hover:bg-cyber-cyan hover:text-black transition-colors"
                   >-</button>
                   <span className="text-xl font-mono w-6 text-center">{servings}</span>
                   <button 
                    onClick={() => setServings(servings + 1)}
                    className="w-8 h-8 rounded bg-white/5 border border-white/10 flex items-center justify-center font-mono hover:bg-cyber-cyan hover:text-black transition-colors"
                   >+</button>
                </div>
              </div>
            </div>

            {/* Ingredients Terminal */}
            <div className="mb-20">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <h3 className="text-sm font-mono font-bold text-white uppercase tracking-[0.4em]">{t.components_manifest}</h3>
                  <div className="h-px w-24 bg-white/5" />
                </div>
                <button 
                  onClick={() => onAddToManifest(scale)}
                  className="px-4 py-2 bg-cyber-cyan/10 border border-cyber-cyan/30 rounded text-[10px] font-mono font-bold tracking-widest text-cyber-cyan uppercase hover:bg-cyber-cyan hover:text-black transition-all"
                >
                  {t.add_to_manifest}
                </button>
              </div>
              <ul className="space-y-2">
                {recipe.ingredients.map((ing, idx) => (
                  <li key={idx} className="flex justify-between items-center p-4 bg-white/[0.02] border border-white/5 rounded-xl group hover:border-cyber-cyan/30 transition-all">
                    <span className="font-mono text-sm text-slate-300 uppercase tracking-tighter">{ing.item}</span>
                    <span className="font-mono text-xs text-cyber-cyan font-bold bg-cyber-cyan/10 px-3 py-1 rounded border border-cyber-cyan/30">
                      {(parseFloat(ing.amount) * scale).toFixed(ing.amount.includes('.') ? 1 : 0)} {ing.unit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Preparation Log */}
            <div className="mb-20">
              <div className="flex items-center gap-4 mb-8">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-[0.4em]">{t.execution_steps}</h3>
                <div className="h-px flex-1 bg-white/5" />
              </div>
              <div className="space-y-6">
                {recipe.steps.map((step, idx) => (
                  <div key={idx} className="flex gap-6 group p-6 bg-white/[0.01] border border-white/5 rounded-2xl hover:bg-white/[0.03] transition-all">
                    <span className="font-mono text-xs text-cyber-cyan/40 group-hover:text-cyber-cyan transition-colors pt-1">
                      {(idx + 1).toString().padStart(2, '0')}.LOG
                    </span>
                    <p className="text-md text-slate-300 leading-relaxed font-sans">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Protocol */}
            <button 
              onClick={onClose}
              className="w-full py-6 bg-black border border-cyber-cyan/50 text-cyber-cyan rounded-2xl font-mono text-xs uppercase tracking-[0.4em] font-bold hover:bg-cyber-cyan hover:text-black transition-all shadow-[0_0_20px_rgba(6,182,212,0.1)] flex items-center justify-center gap-4 group"
            >
              {t.terminate_inspection}
              <div className="w-2 h-2 bg-cyber-cyan rounded-full animate-ping" />
            </button>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
