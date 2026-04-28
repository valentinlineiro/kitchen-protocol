/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent, KeyboardEvent } from 'react';
import { motion } from 'motion/react';
import { Save, X, Plus, Trash2, Clock, Users, BarChart3, Tag } from 'lucide-react';
import { Recipe, Difficulty, MealType, Ingredient } from '../types';

interface RecipeFormProps {
  onSave: (recipe: Recipe) => void;
  onCancel: () => void;
  t: any;
}

export default function RecipeForm({ onSave, onCancel, t }: RecipeFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [prepTime, setPrepTime] = useState(15);
  const [cookTime, setCookTime] = useState(30);
  const [servings, setServings] = useState(4);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [mealType, setMealType] = useState<MealType>(MealType.LUNCH);
  const [ingredients, setIngredients] = useState<Ingredient[]>([{ item: '', amount: '', unit: '' }]);
  const [steps, setSteps] = useState<string[]>(['']);
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [allergens, setAllergens] = useState<string[]>([]);
  const [newAllergen, setNewAllergen] = useState('');
  const [image, setImage] = useState('https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&q=80&w=1000');

  const handleAddIngredient = () => {
    setIngredients([...ingredients, { item: '', amount: '', unit: '' }]);
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleIngredientChange = (index: number, field: keyof Ingredient, value: string) => {
    const newIngredients = [...ingredients];
    newIngredients[index] = { ...newIngredients[index], [field]: value };
    setIngredients(newIngredients);
  };

  const handleAddStep = () => {
    setSteps([...steps, '']);
  };

  const handleRemoveStep = (index: number) => {
    setSteps(steps.filter((_, i) => i !== index));
  };

  const handleStepChange = (index: number, value: string) => {
    const newSteps = [...steps];
    newSteps[index] = value;
    setSteps(newSteps);
  };

  const handleAddTag = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && newTag.trim()) {
      e.preventDefault();
      if (!tags.includes(newTag.trim())) {
        setTags([...tags, newTag.trim()]);
      }
      setNewTag('');
    }
  };

  const handleAddAllergen = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && newAllergen.trim()) {
      e.preventDefault();
      if (!allergens.includes(newAllergen.trim())) {
        setAllergens([...allergens, newAllergen.trim()]);
      }
      setNewAllergen('');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const recipe: Recipe = {
      id: 'custom-' + Date.now(),
      title,
      description,
      prepTime,
      cookTime,
      servings,
      difficulty,
      mealType,
      ingredients: ingredients.filter(ing => ing.item.trim()),
      steps: steps.filter(step => step.trim()),
      tags,
      allergens,
      image
    };

    onSave(recipe);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/[0.01] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl mb-12"
    >
      <div className="bg-kitchen-accent/5 border-b border-white/5 p-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Plus className="w-5 h-5 text-kitchen-accent" />
          <h3 className="text-[10px] font-mono font-bold text-white uppercase tracking-[0.5em]">{t.add_recipe || 'PUBLISH_NEW_HERITAGE'}</h3>
        </div>
        <button 
          onClick={onCancel}
          className="text-[9px] font-mono text-slate-600 hover:text-white transition-colors uppercase tracking-[0.3em] font-bold"
        >
          [ABORT_PROTOCOL]
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-10 space-y-12">
        {/* Basic Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase text-slate-600 font-bold tracking-[0.3em]">{t.recipe_title || 'IDENTITY_TAG'}</label>
              <input 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Heirloom Sourdough..."
                className="w-full bg-black border border-white/5 rounded-xl p-4 font-mono text-xs outline-none focus:border-kitchen-accent/30 transition-all text-white"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase text-slate-600 font-bold tracking-[0.3em]">{t.recipe_desc || 'MANIFEST_DESCRIPTION'}</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the heritage and flavor profile..."
                className="w-full bg-black border border-white/5 rounded-xl p-4 font-mono text-xs outline-none focus:border-kitchen-accent/30 transition-all text-white min-h-[100px] resize-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase text-slate-600 font-bold tracking-[0.3em]">{t.image_url || 'VISUAL_ASSET_URL'}</label>
              <input 
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full bg-black border border-white/5 rounded-xl p-4 font-mono text-xs outline-none focus:border-kitchen-accent/30 transition-all text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase text-slate-600 font-bold tracking-[0.3em] flex items-center gap-2">
                <Clock className="w-3 h-3" /> {t.prep_time || 'PREP_CYCLES'}
              </label>
              <input 
                type="number"
                value={prepTime}
                onChange={(e) => setPrepTime(Number(e.target.value))}
                className="w-full bg-black border border-white/5 rounded-xl p-4 font-mono text-xs outline-none focus:border-kitchen-accent/30 transition-all text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase text-slate-600 font-bold tracking-[0.3em] flex items-center gap-2">
                <Clock className="w-3 h-3" /> {t.cook_time || 'COOK_CYCLES'}
              </label>
              <input 
                type="number"
                value={cookTime}
                onChange={(e) => setCookTime(Number(e.target.value))}
                className="w-full bg-black border border-white/5 rounded-xl p-4 font-mono text-xs outline-none focus:border-kitchen-accent/30 transition-all text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase text-slate-600 font-bold tracking-[0.3em] flex items-center gap-2">
                <Users className="w-3 h-3" /> {t.yield || 'YIELD_COUNT'}
              </label>
              <input 
                type="number"
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                className="w-full bg-black border border-white/5 rounded-xl p-4 font-mono text-xs outline-none focus:border-kitchen-accent/30 transition-all text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase text-slate-600 font-bold tracking-[0.3em] flex items-center gap-2">
                <BarChart3 className="w-3 h-3" /> {t.complexity || 'COMPLEXITY'}
              </label>
              <select 
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full bg-black border border-white/5 rounded-xl p-4 font-mono text-xs outline-none focus:border-kitchen-accent/30 transition-all text-white appearance-none"
              >
                {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Ingredients */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <label className="text-[10px] uppercase text-kitchen-accent/60 font-bold tracking-[0.5em]">{t.components_manifest || 'COMPONENT_STRUCTURE'}</label>
            <button 
              type="button"
              onClick={handleAddIngredient}
              className="flex items-center gap-2 text-[9px] font-mono text-kitchen-accent hover:bg-kitchen-accent/10 px-3 py-1.5 rounded-lg transition-all"
            >
              <Plus className="w-3 h-3" /> ADD_COMPONENT
            </button>
          </div>
          <div className="space-y-3">
            {ingredients.map((ing, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-3">
                <input 
                  placeholder="Item"
                  value={ing.item}
                  onChange={(e) => handleIngredientChange(idx, 'item', e.target.value)}
                  className="col-span-6 bg-black/40 border border-white/5 rounded-lg px-4 py-2 text-xs font-mono text-white outline-none focus:border-kitchen-accent/20"
                />
                <input 
                  placeholder="Qty"
                  value={ing.amount}
                  onChange={(e) => handleIngredientChange(idx, 'amount', e.target.value)}
                  className="col-span-2 bg-black/40 border border-white/5 rounded-lg px-4 py-2 text-xs font-mono text-white outline-none target:border-kitchen-accent/20"
                />
                <input 
                  placeholder="Unit"
                  value={ing.unit || ''}
                  onChange={(e) => handleIngredientChange(idx, 'unit', e.target.value)}
                  className="col-span-3 bg-black/40 border border-white/5 rounded-lg px-4 py-2 text-xs font-mono text-white outline-none target:border-kitchen-accent/20"
                />
                <button 
                  type="button"
                  onClick={() => handleRemoveIngredient(idx)}
                  className="col-span-1 flex items-center justify-center text-rose-500/40 hover:text-rose-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <label className="text-[10px] uppercase text-kitchen-accent/60 font-bold tracking-[0.5em]">{t.execution_steps || 'EXECUTION_SERIES'}</label>
            <button 
              type="button"
              onClick={handleAddStep}
              className="flex items-center gap-2 text-[9px] font-mono text-kitchen-accent hover:bg-kitchen-accent/10 px-3 py-1.5 rounded-lg transition-all"
            >
              <Plus className="w-3 h-3" /> ADD_STEP
            </button>
          </div>
          <div className="space-y-4">
            {steps.map((step, idx) => (
              <div key={idx} className="flex gap-4 group">
                <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[10px] font-mono text-slate-500 font-bold shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <textarea 
                  value={step}
                  onChange={(e) => handleStepChange(idx, e.target.value)}
                  placeholder="Step description..."
                  className="flex-1 bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-xs font-mono text-white outline-none focus:border-kitchen-accent/20 min-h-[80px] resize-none"
                />
                <button 
                  type="button"
                  onClick={() => handleRemoveStep(idx)}
                  className="opacity-0 group-hover:opacity-100 flex items-center justify-center text-rose-500/40 hover:text-rose-500 transition-all px-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tags & Allergens */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
             <label className="text-[10px] uppercase text-slate-600 font-bold tracking-[0.3em] flex items-center gap-2">
               <Tag className="w-3 h-3" /> {t.tags_label || 'HERITAGE_TAGS'}
             </label>
             <div className="flex flex-wrap gap-2 mb-3">
               {tags.map(tag => (
                 <span key={tag} className="px-2 py-1 bg-kitchen-accent/10 text-kitchen-accent text-[9px] font-bold rounded flex items-center gap-2 border border-kitchen-accent/20">
                   {tag}
                   <button type="button" onClick={() => setTags(tags.filter(t => t !== tag))}><X className="w-3 h-3" /></button>
                 </span>
               ))}
             </div>
             <input 
               value={newTag}
               onChange={(e) => setNewTag(e.target.value)}
               onKeyDown={handleAddTag}
               placeholder="Press Enter to add tag..."
               className="w-full bg-black border border-white/5 rounded-xl p-4 font-mono text-[10px] outline-none focus:border-kitchen-accent/30 transition-all text-white"
             />
          </div>
          <div className="space-y-4">
             <label className="text-[10px] uppercase text-slate-600 font-bold tracking-[0.3em] flex items-center gap-2">
               <BarChart3 className="w-3 h-3" /> {t.allergens || 'ALLERGEN_PROFILE'}
             </label>
             <div className="flex flex-wrap gap-2 mb-3">
               {allergens.map(a => (
                 <span key={a} className="px-2 py-1 bg-rose-500/10 text-rose-500 text-[9px] font-bold rounded flex items-center gap-2 border border-rose-500/20">
                   {a}
                   <button type="button" onClick={() => setAllergens(allergens.filter(aller => aller !== a))}><X className="w-3 h-3" /></button>
                 </span>
               ))}
             </div>
             <input 
               value={newAllergen}
               onChange={(e) => setNewAllergen(e.target.value)}
               onKeyDown={handleAddAllergen}
               placeholder="Press Enter to add allergen..."
               className="w-full bg-black border border-white/5 rounded-xl p-4 font-mono text-[10px] outline-none focus:border-kitchen-accent/30 transition-all text-white"
             />
          </div>
        </div>

        <button 
          type="submit"
          className="w-full py-6 bg-kitchen-accent text-black rounded-[2rem] font-mono text-[10px] uppercase tracking-[0.5em] font-bold hover:shadow-[0_0_40px_rgba(163,177,138,0.3)] transition-all flex items-center justify-center gap-4"
        >
          <Save className="w-4 h-4" />
          {t.save_recipe || 'PUBLISH_TO_HERITAGE'}
        </button>
      </form>
    </motion.div>
  );
}
