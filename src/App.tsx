/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { ChefHat, Search, Heart, User, Sparkles, Download, Globe, ShoppingCart } from 'lucide-react';
import { recipes as initialRecipes } from './data/recipes';
import { RecipeCard } from './components/RecipeCard';
import { RecipeDetail } from './components/RecipeDetail';
import MealPlanner from './components/MealPlanner';
import RecipeImporter from './components/RecipeImporter';
import ShoppingList from './components/ShoppingList';
import LanguageSelector from './components/LanguageSelector';
import { Recipe, MealType, ShoppingItem } from './types';
import { translations, Language } from './i18n';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'browse' | 'favorites' | 'planner' | 'import' | 'shopping'>('browse');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [customRecipes, setCustomRecipes] = useState<Recipe[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [language, setLanguage] = useState<Language>('en');

  const t = translations[language];

  const allRecipes = [...initialRecipes, ...customRecipes];

  // Persistence of favorites, custom recipes, shopping list and language
  useEffect(() => {
    const savedFavs = localStorage.getItem('favorites');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
    
    const savedCustom = localStorage.getItem('customRecipes');
    if (savedCustom) setCustomRecipes(JSON.parse(savedCustom));

    const savedShopping = localStorage.getItem('shoppingList');
    if (savedShopping) setShoppingList(JSON.parse(savedShopping));

    const savedLang = localStorage.getItem('language');
    if (savedLang) setLanguage(savedLang as Language);
  }, []);

  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('customRecipes', JSON.stringify(customRecipes));
  }, [customRecipes]);

  useEffect(() => {
    localStorage.setItem('shoppingList', JSON.stringify(shoppingList));
  }, [shoppingList]);

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const handleImportRecipe = (recipe: Recipe) => {
    setCustomRecipes(prev => [...prev, recipe]);
    setActiveTab('browse');
  };

  const addToShoppingList = (recipe: Recipe, scale: number = 1) => {
    const newItems: ShoppingItem[] = recipe.ingredients.map(ing => ({
      ...ing,
      id: `shop-${Date.now()}-${Math.random()}`,
      checked: false,
      recipeTitle: recipe.title,
      amount: (parseFloat(ing.amount) * scale).toString()
    }));
    setShoppingList(prev => [...prev, ...newItems]);
    setActiveTab('shopping');
  };

  const toggleShoppingItem = (id: string) => {
    setShoppingList(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const removeShoppingItem = (id: string) => {
    setShoppingList(prev => prev.filter(item => item.id !== id));
  };

  const clearShoppingList = () => {
    if (confirm('TERMINATE ALL MANIFEST ENTRIES?')) {
      setShoppingList([]);
    }
  };

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');
  const [selectedMealType, setSelectedMealType] = useState<MealType | 'All'>('All');
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);

  const allTags = ['All', ...Array.from(new Set(allRecipes.flatMap(r => r.tags)))];
  const allMealTypes = ['All', ...Object.values(MealType)];
  const allIngredients = Array.from(new Set(allRecipes.flatMap(r => r.ingredients.map(i => i.item)))).sort();

  const toggleIngredient = (ingredient: string) => {
    setSelectedIngredients(prev => 
      prev.includes(ingredient) 
        ? prev.filter(i => i !== ingredient) 
        : [...prev, ingredient]
    );
  };

  const displayedRecipes = (activeTab === 'browse' ? allRecipes : allRecipes.filter(r => favorites.includes(r.id)))
    .filter(r => {
      const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           r.ingredients.some(i => i.item.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesTag = selectedTag === 'All' || r.tags.includes(selectedTag);
      const matchesMealType = selectedMealType === 'All' || r.mealType === selectedMealType;
      const matchesIngredients = selectedIngredients.length === 0 || 
                                selectedIngredients.every(selectedIng => 
                                  r.ingredients.some(ri => ri.item === selectedIng)
                                );
      return matchesSearch && matchesTag && matchesMealType && matchesIngredients;
    });

  return (
    <div className="min-h-screen flex flex-col bg-cyber-bg text-slate-300 selection:bg-cyber-cyan/30">
      <AnimatePresence>
        {selectedRecipe && (
          <RecipeDetail 
            recipe={selectedRecipe}
            isFavorite={favorites.includes(selectedRecipe.id)}
            onClose={() => setSelectedRecipe(null)}
            onToggleFavorite={toggleFavorite}
            onAddToManifest={(scale) => addToShoppingList(selectedRecipe, scale)}
            t={t}
          />
        )}
      </AnimatePresence>
      
      {/* Top Protocol Header */}
      <header className="h-14 border-b border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-3 h-3 bg-cyber-cyan rounded-full animate-pulse shadow-[0_0_10px_rgba(6,182,212,0.5)]"></div>
          <span className="font-mono text-sm tracking-widest text-cyber-cyan font-bold">{t.protocol}</span>
          <div className="h-4 w-px bg-white/20 mx-2 hidden sm:block"></div>
          <span className="text-[10px] text-slate-500 font-mono hidden sm:block uppercase">STATUS: <span className="text-emerald-400">{t.status}</span></span>
        </div>
        
        <div className="flex items-center gap-6">
          <LanguageSelector currentLanguage={language} onLanguageChange={setLanguage} />
          <div className="hidden md:flex gap-6 text-[10px] tracking-widest uppercase font-bold text-slate-500 font-mono">
            <span>{t.recipes}: <span className="text-slate-300">{allRecipes.length}</span></span>
            <span>{t.favorites}: <span className="text-cyber-cyan">{favorites.length}</span></span>
          </div>
          <div className="h-8 w-8 bg-white/5 border border-white/10 rounded flex items-center justify-center">
             <User className="w-4 h-4 text-slate-400" />
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Navigation Sidebar */}
        <aside className="w-64 border-r border-white/5 bg-black/20 p-6 hidden xl:flex flex-col gap-8">
           <div>
             <h3 className="text-[10px] uppercase tracking-[0.3em] text-slate-500 font-bold mb-6">{t.directory}</h3>
             <nav className="flex flex-col gap-2 font-mono text-xs">
                {[
                  { id: 'browse', label: t.browse_all, icon: Search },
                  { id: 'favorites', label: t.saved_collection, icon: Heart },
                  { id: 'planner', label: t.neural_planner, icon: Sparkles },
                  { id: 'import', label: t.import_protocol, icon: Download },
                  { id: 'shopping', label: t.shipping_manifest, icon: ShoppingCart }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all border ${
                      activeTab === tab.id 
                      ? 'bg-cyber-cyan/10 border-cyber-cyan/30 text-cyber-cyan font-bold' 
                      : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <tab.icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                ))}
             </nav>
           </div>

           <div className="mt-auto p-4 bg-cyber-cyan/5 border border-cyber-cyan/20 rounded-xl">
              <h4 className="text-[10px] uppercase tracking-widest text-cyber-cyan font-bold mb-2">{t.system_focus_title}</h4>
              <p className="text-xs text-cyber-cyan/70 font-medium leading-relaxed">
                {t.system_focus_desc}
              </p>
           </div>
        </aside>

        <main className="flex-1 overflow-y-auto custom-scrollbar pb-24 lg:pb-0">
          <div className="max-w-6xl mx-auto p-4 sm:p-8 md:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {activeTab === 'planner' ? (
                  <MealPlanner 
                    availableRecipes={allRecipes}
                    onSelectRecipe={setSelectedRecipe}
                    favorites={favorites}
                    onToggleFavorite={toggleFavorite}
                    t={t}
                  />
                ) : activeTab === 'import' ? (
                  <RecipeImporter 
                    onImport={handleImportRecipe}
                    onCancel={() => setActiveTab('browse')}
                    t={t}
                  />
                ) : activeTab === 'shopping' ? (
                  <ShoppingList 
                    items={shoppingList}
                    onToggleItem={toggleShoppingItem}
                    onRemoveItem={removeShoppingItem}
                    onClear={clearShoppingList}
                    t={t}
                  />
                ) : (
                  <>
                    {/* Search & Filters */}
                    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-8 mb-12 relative overflow-hidden">
                       <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                         <ChefHat className="w-32 h-32" />
                       </div>
                       
                        <div className="relative z-10">
                         <div className="flex items-center gap-2 mb-8">
                           <span className="px-2 py-0.5 bg-cyber-cyan/20 text-cyber-cyan text-[10px] font-bold rounded uppercase tracking-wider border border-cyber-cyan/30">Active_View</span>
                           <h2 className="text-2xl font-bold text-white uppercase tracking-tight">
                             {activeTab === 'browse' ? t.browse_all : t.saved_collection}
                           </h2>
                         </div>

                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                       <div className="space-y-8">
                         <div className="space-y-4">
                           <label className="text-[10px] uppercase text-slate-500 font-bold tracking-widest block">{t.parameter_search}</label>
                           <div className="relative group">
                             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-cyber-cyan transition-colors" />
                             <input 
                               type="text"
                               placeholder={t.search_placeholder}
                               value={searchQuery}
                               onChange={(e) => setSearchQuery(e.target.value)}
                               className="w-full pl-12 pr-4 py-4 bg-black border border-white/10 rounded-xl font-mono text-sm outline-none focus:border-cyber-cyan/50 transition-all text-white placeholder:text-slate-600"
                             />
                           </div>
                         </div>

                         <div className="space-y-4">
                           <label className="text-[10px] uppercase text-slate-500 font-bold tracking-widest block">{t.meal_phase}</label>
                           <div className="flex flex-wrap gap-2 font-mono">
                             {allMealTypes.map((type) => (
                               <button
                                 key={type}
                                 onClick={() => setSelectedMealType(type as any)}
                                 className={`px-4 py-2 rounded-md text-[10px] uppercase tracking-widest transition-all border ${
                                   selectedMealType === type 
                                   ? 'bg-cyber-cyan text-black font-bold border-cyber-cyan' 
                                   : 'bg-white/5 text-slate-500 hover:text-slate-300 border-white/10'
                                 }`}
                               >
                                 {type}
                               </button>
                             ))}
                           </div>
                         </div>
                       </div>

                       <div className="space-y-8">
                         <div className="space-y-4">
                            <label className="text-[10px] uppercase text-slate-500 font-bold tracking-widest block lg:text-right">{t.categorical_filter}</label>
                            <div className="flex flex-wrap gap-2 lg:justify-end font-mono">
                              {allTags.map((tag) => (
                                <button
                                  key={tag}
                                  onClick={() => setSelectedTag(tag)}
                                  className={`px-4 py-1.5 rounded-md text-[10px] uppercase tracking-widest transition-all border ${
                                    selectedTag === tag 
                                    ? 'bg-cyber-cyan text-black font-bold border-cyber-cyan' 
                                    : 'bg-white/5 text-slate-500 hover:text-slate-300 border-white/10'
                                  }`}
                                >
                                  {tag}
                                </button>
                              ))}
                            </div>
                         </div>

                         <div className="space-y-4">
                            <label className="text-[10px] uppercase text-slate-500 font-bold tracking-widest block lg:text-right">{t.component_filter}</label>
                            <div className="flex flex-wrap gap-2 lg:justify-end font-mono max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                              {allIngredients.map((ing) => (
                                <button
                                  key={ing}
                                  onClick={() => toggleIngredient(ing)}
                                  className={`px-3 py-1 rounded text-[9px] uppercase tracking-widest transition-all border ${
                                    selectedIngredients.includes(ing)
                                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' 
                                    : 'bg-white/5 text-slate-600 hover:text-slate-400 border-white/10'
                                  }`}
                                >
                                  {selectedIngredients.includes(ing) && '✓ '}
                                  {ing}
                                </button>
                              ))}
                            </div>
                         </div>
                       </div>
                     </div>

                     {(searchQuery || selectedTag !== 'All' || selectedMealType !== 'All' || selectedIngredients.length > 0) && (
                       <div className="mt-8 pt-8 border-t border-white/5 flex justify-center">
                         <button 
                           onClick={() => {
                             setSearchQuery('');
                             setSelectedTag('All');
                             setSelectedMealType('All');
                             setSelectedIngredients([]);
                           }}
                           className="text-[10px] font-mono text-rose-400 hover:text-rose-300 uppercase tracking-widest font-bold flex items-center gap-2"
                         >
                           {t.terminate_filters}
                         </button>
                       </div>
                     )}
                       </div>
                    </div>

                    {displayedRecipes.length > 0 ? (
                      <motion.div 
                        variants={container}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
                      >
                        {displayedRecipes.map((recipe) => (
                          <motion.div key={recipe.id} variants={item}>
                            <RecipeCard 
                              recipe={recipe} 
                              isFavorite={favorites.includes(recipe.id)}
                              onToggleFavorite={toggleFavorite}
                              onClick={setSelectedRecipe}
                            />
                          </motion.div>
                        ))}
                      </motion.div>
                    ) : (
                      <div className="py-32 bg-white/[0.01] border border-dashed border-white/10 rounded-3xl text-center">
                        <Search className="w-12 h-12 text-white/5 mx-auto mb-4" />
                        <p className="text-slate-500 font-mono text-xs uppercase tracking-widest">
                          {t.no_results}
                        </p>
                        {searchQuery && (
                          <button 
                            onClick={() => setSearchQuery('')}
                            className="mt-6 text-cyber-cyan font-mono text-[10px] uppercase tracking-widest font-bold hover:underline"
                          >
                            {'>'} {t.reset_query}
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            <footer className="mt-32 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-mono text-slate-600 uppercase tracking-widest">
                <span>© HEIRLOOM_KITCHEN // ARCH_0.1</span>
                <div className="flex gap-8">
                  <a href="#" className="hover:text-cyber-cyan">Documentation</a>
                  <a href="#" className="hover:text-cyber-cyan">System_Logs</a>
                </div>
            </footer>
          </div>
        </main>
      </div>

      {/* Bottom Navigation for Mobile */}
      <div className="xl:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-md h-16 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl z-50 flex items-center justify-around px-2 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
        {[
          { id: 'browse', label: t.browse_all, icon: Search },
          { id: 'favorites', label: t.saved_collection, icon: Heart },
          { id: 'planner', label: t.neural_planner, icon: Sparkles },
          { id: 'shopping', label: t.shipping_manifest, icon: ShoppingCart },
          { id: 'import', label: t.import_protocol, icon: Download }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex flex-col items-center justify-center gap-1.5 px-3 py-2 transition-all relative ${
              activeTab === tab.id ? 'text-cyber-cyan' : 'text-slate-500'
            }`}
          >
            <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'stroke-[2.5px]' : 'stroke-[1.5px]'}`} />
            <span className={`text-[8px] uppercase tracking-widest font-mono font-bold ${activeTab === tab.id ? 'opacity-100' : 'opacity-40'}`}>
              {tab.id === 'browse' ? 'SCAN' : tab.id.slice(0, 4)}
            </span>
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeTabMobile"
                className="absolute -bottom-2 w-1 h-1 bg-cyber-cyan rounded-full"
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}


