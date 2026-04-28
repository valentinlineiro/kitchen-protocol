/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { ChefHat, Search, Heart, User as UserIcon, Sparkles, Download, Globe, ShoppingCart, SlidersHorizontal, X, Plus } from 'lucide-react';
import { recipes as initialRecipes } from './data/recipes';
import { RecipeCard } from './components/RecipeCard';
import { RecipeDetail } from './components/RecipeDetail';
import MealPlanner from './components/MealPlanner';
import RecipeForm from './components/RecipeForm';
import ShoppingList from './components/ShoppingList';
import ProfileView from './components/ProfileView';
import LanguageSelector from './components/LanguageSelector';
import { Recipe, MealType, ShoppingItem } from './types';
import { translations, Language } from './i18n';
import { auth, signIn, logOut } from './lib/firebase';
import { dataService } from './lib/dataService';
import { onAuthStateChanged, User } from 'firebase/auth';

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
  const [activeTab, setActiveTab] = useState<'browse' | 'favorites' | 'planner' | 'import' | 'shopping' | 'profile'>('browse');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [customRecipes, setCustomRecipes] = useState<Recipe[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [user, setUser] = useState<User | null>(null);

  const t = translations[language];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return () => unsubscribe();
  }, []);

  // REAL-TIME SYNC: Bind to Firestore when identity is established
  useEffect(() => {
    if (!user) return;

    const unsubRecipes = dataService.onRecipesUpdate(user.uid, (recipes) => {
      setCustomRecipes(recipes);
    });
    const unsubFavorites = dataService.onFavoritesUpdate(user.uid, (favIds) => {
      setFavorites(favIds);
    });
    const unsubShopping = dataService.onShoppingUpdate(user.uid, (items) => {
      setShoppingList(items);
    });

    return () => {
      unsubRecipes();
      unsubFavorites();
      unsubShopping();
    };
  }, [user]);

  const allRecipes = [...initialRecipes, ...customRecipes];

  // Persistence logic: LOCAL FALLBACK vs CLOUD PRIMARY
  useEffect(() => {
    if (user) return;
    
    const savedFavs = localStorage.getItem('favorites');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
    
    const savedCustom = localStorage.getItem('customRecipes');
    if (savedCustom) setCustomRecipes(JSON.parse(savedCustom));

    const savedShopping = localStorage.getItem('shoppingList');
    if (savedShopping) setShoppingList(JSON.parse(savedShopping));
  }, [user]);

  useEffect(() => {
    const savedLang = localStorage.getItem('language');
    if (savedLang) setLanguage(savedLang as Language);
  }, []);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('favorites', JSON.stringify(favorites));
    }
  }, [favorites, user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('customRecipes', JSON.stringify(customRecipes));
    }
  }, [customRecipes, user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('shoppingList', JSON.stringify(shoppingList));
    }
  }, [shoppingList, user]);

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const handleImportRecipe = (recipe: Recipe) => {
    if (user) {
      dataService.saveRecipe(user.uid, recipe);
    } else {
      setCustomRecipes(prev => [...prev, recipe]);
    }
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

    if (user) {
      dataService.addShoppingItems(user.uid, newItems);
    } else {
      setShoppingList(prev => [...prev, ...newItems]);
    }
    setActiveTab('shopping');
  };

  const toggleShoppingItem = (id: string) => {
    const itemToToggle = shoppingList.find(i => i.id === id);
    if (user && itemToToggle) {
      dataService.toggleShoppingItem(user.uid, id, !itemToToggle.checked);
    } else {
      setShoppingList(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
    }
  };

  const removeShoppingItem = (id: string) => {
    if (user) {
      dataService.removeShoppingItem(user.uid, id);
    } else {
      setShoppingList(prev => prev.filter(item => item.id !== id));
    }
  };

  const clearShoppingList = () => {
    if (confirm('TERMINATE ALL MANIFEST ENTRIES?')) {
      if (user) {
        dataService.clearShoppingList(user.uid, shoppingList);
      } else {
        setShoppingList([]);
      }
    }
  };

  const toggleFavorite = (id: string) => {
    const isFav = favorites.includes(id);
    if (user) {
      dataService.toggleFavorite(user.uid, id, isFav);
    } else {
      setFavorites(prev => 
        prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
      );
    }
  };

  const handleUpdateNutrition = (recipeId: string, nutrition: any) => {
    if (user) {
      dataService.updateRecipeNutrition(user.uid, recipeId, nutrition);
    } else {
      setCustomRecipes(prev => prev.map(r => r.id === recipeId ? { ...r, nutrition } : r));
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');
  const [selectedMealType, setSelectedMealType] = useState<MealType | 'All'>('All');
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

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
      
      const matchesAllergens = selectedAllergens.length === 0 ||
        selectedAllergens.every(sa => {
          if (!r.allergens) return true;
          const lowerAllergens = r.allergens.map(a => a.toLowerCase());
          if (sa === 'GLUTEN_FREE') return !lowerAllergens.includes('gluten');
          if (sa === 'LACTOSE_FREE') return !lowerAllergens.includes('lactose') && !lowerAllergens.includes('dairy');
          if (sa === 'NUT_FREE') return !lowerAllergens.includes('nuts') && !lowerAllergens.includes('peanuts');
          if (sa === 'VEGAN') return r.tags.some(t => t.toLowerCase() === 'vegan');
          return true;
        });

      return matchesSearch && matchesTag && matchesMealType && matchesIngredients && matchesAllergens;
    });

  return (
    <div className="min-h-screen flex flex-col bg-kitchen-bg text-slate-400 selection:bg-kitchen-accent/30">
      <AnimatePresence>
        {selectedRecipe && (
          <RecipeDetail 
            recipe={selectedRecipe}
            isFavorite={favorites.includes(selectedRecipe.id)}
            onClose={() => setSelectedRecipe(null)}
            onToggleFavorite={toggleFavorite}
            onAddToManifest={(scale) => addToShoppingList(selectedRecipe, scale)}
            onUpdateNutrition={handleUpdateNutrition}
            t={t}
          />
        )}
      </AnimatePresence>
      
      {/* Culinary Lab Header */}
      <header className="h-14 border-b border-white/5 bg-black/40 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-2.5 h-2.5 bg-kitchen-accent rounded-full shadow-[0_0_8px_rgba(163,177,138,0.4)]"></div>
          <span className="font-mono text-sm tracking-widest text-kitchen-accent font-bold">{t.protocol}</span>
          <div className="h-3 w-px bg-white/10 mx-2 hidden sm:block"></div>
          <span className="text-[9px] text-slate-600 font-mono hidden sm:block uppercase">SYSTEM: <span className="text-kitchen-secondary/80">{t.status}</span></span>
        </div>
        
        <div className="flex items-center gap-6">
          <LanguageSelector currentLanguage={language} onLanguageChange={setLanguage} />
          <div className="hidden md:flex gap-6 text-[9px] tracking-widest uppercase font-bold text-slate-600 font-mono">
            <span>{t.recipes}: <span className="text-slate-400">{allRecipes.length}</span></span>
            <span>{t.favorites}: <span className="text-kitchen-secondary">{favorites.length}</span></span>
          </div>
          <div className="h-8 w-8 bg-white/5 border border-white/5 rounded-lg flex items-center justify-center">
             <UserIcon className="w-3.5 h-3.5 text-slate-500" />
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
                  { id: 'shopping', label: t.shipping_manifest, icon: ShoppingCart },
                  { id: 'profile', label: t.profile_manifest, icon: UserIcon }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all border ${
                      activeTab === tab.id 
                      ? 'bg-kitchen-accent/10 border-kitchen-accent/20 text-kitchen-accent font-bold' 
                      : 'border-transparent text-slate-600 hover:text-slate-400 hover:bg-white/5'
                    }`}
                  >
                    <tab.icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                ))}
             </nav>
           </div>
 
           <div className="mt-auto p-4 bg-kitchen-accent/5 border border-kitchen-accent/10 rounded-2xl">
              <h4 className="text-[10px] uppercase tracking-widest text-kitchen-accent font-bold mb-2">{t.system_focus_title}</h4>
              <p className="text-[10px] text-slate-600 font-medium leading-relaxed uppercase tracking-wider">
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
                  <RecipeForm 
                    onSave={handleImportRecipe}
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
                ) : activeTab === 'profile' ? (
                  <ProfileView 
                    user={user}
                    onSignIn={signIn}
                    onSignOut={logOut}
                    t={t}
                  />
                ) : (
                  <>
                    {/* Simplified Search & Quick Filters */}
                    <div className="mb-12 space-y-8">
                       <div className="flex flex-col md:flex-row gap-4 items-center">
                          <div className="relative flex-1 w-full group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-kitchen-accent transition-colors" />
                            <input 
                              type="text"
                              placeholder={t.search_placeholder}
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="w-full pl-12 pr-4 py-4 bg-black border border-white/5 rounded-2xl font-mono text-sm outline-none focus:border-kitchen-accent/30 transition-all text-white placeholder:text-slate-700 shadow-xl"
                            />
                          </div>
                          
                          <button 
                            onClick={() => setShowFilters(true)}
                            className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-mono text-[10px] font-bold uppercase tracking-widest transition-all border shadow-lg ${
                              selectedTag !== 'All' || selectedIngredients.length > 0 || selectedAllergens.length > 0
                              ? 'bg-kitchen-accent/10 border-kitchen-accent/30 text-kitchen-accent'
                              : 'bg-white/5 border-white/5 text-slate-500 hover:text-slate-300'
                            }`}
                          >
                            <SlidersHorizontal className="w-4 h-4" />
                            {t.filters}
                            {(selectedTag !== 'All' || selectedIngredients.length > 0 || selectedAllergens.length > 0) && (
                              <span className="w-4 h-4 bg-kitchen-accent text-black rounded-full flex items-center justify-center text-[8px] animate-pulse font-bold">
                                {(selectedTag !== 'All' ? 1 : 0) + selectedIngredients.length + selectedAllergens.length}
                              </span>
                            )}
                          </button>
                       </div>

                       <div className="flex flex-wrap gap-3 items-center">
                          <span className="text-[10px] font-mono font-bold text-slate-700 uppercase tracking-widest mr-2">{t.meal_phase}:</span>
                          {allMealTypes.map((type) => (
                            <button
                              key={type}
                              onClick={() => setSelectedMealType(type as any)}
                              className={`px-5 py-2.5 rounded-2xl text-[9px] uppercase tracking-[0.2em] transition-all border font-mono ${
                                selectedMealType === type 
                                ? 'bg-kitchen-accent text-black font-bold border-kitchen-accent shadow-[0_0_20px_rgba(163,177,138,0.2)]' 
                                : 'bg-white/5 text-slate-600 hover:text-slate-400 border-white/5'
                              }`}
                            >
                              {type}
                            </button>
                          ))}
                       </div>
                    </div>

                    {/* Filter Drawer Overlay */}
                    <AnimatePresence>
                      {showFilters && (
                        <>
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowFilters(false)}
                            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
                          />
                          <motion.div 
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 h-full w-full max-w-md bg-kitchen-bg border-l border-white/5 z-[101] shadow-2xl overflow-y-auto custom-scrollbar p-8"
                          >
                            <div className="block lg:hidden mb-8">
                               <button 
                                onClick={() => setShowFilters(false)}
                                className="flex items-center gap-2 text-[10px] font-mono text-slate-500 uppercase tracking-widest"
                               >
                                 <X className="w-4 h-4" />
                                 {t.terminate_inspection}
                               </button>
                            </div>

                            <div className="flex items-center justify-between mb-12">
                              <div className="flex items-center gap-4">
                                <SlidersHorizontal className="w-5 h-5 text-kitchen-accent" />
                                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-[0.4em]">{t.advanced_filters}</h3>
                              </div>
                              <button 
                                onClick={() => setShowFilters(false)}
                                className="hidden lg:block p-2 text-slate-600 hover:text-white transition-colors"
                              >
                                <X className="w-6 h-6" />
                              </button>
                            </div>

                            <div className="space-y-12 pb-32">
                              <div className="space-y-6">
                                 <label className="text-[10px] uppercase text-kitchen-accent/60 font-bold tracking-[0.3em] block">{t.categorical_filter}</label>
                                 <div className="flex flex-wrap gap-2 font-mono">
                                   {allTags.map((tag) => (
                                     <button
                                       key={tag}
                                       onClick={() => setSelectedTag(tag)}
                                       className={`px-4 py-2 rounded-xl text-[9px] uppercase tracking-widest transition-all border ${
                                         selectedTag === tag 
                                         ? 'bg-kitchen-accent text-black font-bold border-kitchen-accent' 
                                         : 'bg-white/5 text-slate-600 hover:text-slate-400 border-white/10'
                                       }`}
                                     >
                                       {tag}
                                     </button>
                                   ))}
                                 </div>
                              </div>
      
                              <div className="space-y-6">
                                 <label className="text-[10px] uppercase text-kitchen-accent/60 font-bold tracking-[0.3em] block">{t.dietary_focus}</label>
                                 <div className="flex flex-wrap gap-2 font-mono">
                                   {[
                                     { id: 'GLUTEN_FREE', label: t.gluten_free },
                                     { id: 'LACTOSE_FREE', label: t.lactose_free },
                                     { id: 'NUT_FREE', label: t.nut_free },
                                     { id: 'VEGAN', label: t.vegan }
                                   ].map((diet) => (
                                     <button
                                       key={diet.id}
                                       onClick={() => {
                                         setSelectedAllergens(prev => 
                                           prev.includes(diet.id) ? prev.filter(a => a !== diet.id) : [...prev, diet.id]
                                         );
                                       }}
                                       className={`px-4 py-3 rounded-xl text-[9px] uppercase tracking-widest transition-all border flex items-center gap-2 ${
                                         selectedAllergens.includes(diet.id)
                                         ? 'bg-amber-500/20 text-amber-500 border-amber-500/40 font-bold' 
                                         : 'bg-white/5 text-slate-600 hover:text-slate-400 border-white/10'
                                       }`}
                                     >
                                       {selectedAllergens.includes(diet.id) ? '✓' : ''}
                                       {diet.label}
                                     </button>
                                   ))}
                                 </div>
                              </div>

                              <div className="space-y-6">
                                 <label className="text-[10px] uppercase text-kitchen-accent/60 font-bold tracking-[0.3em] block">{t.component_filter}</label>
                                 <div className="flex flex-wrap gap-2 font-mono max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                                   {allIngredients.map((ing) => (
                                     <button
                                       key={ing}
                                       onClick={() => toggleIngredient(ing)}
                                       className={`px-3 py-1.5 rounded-lg text-[8px] uppercase tracking-widest transition-all border ${
                                         selectedIngredients.includes(ing)
                                         ? 'bg-kitchen-secondary/20 text-kitchen-secondary border-kitchen-secondary/40' 
                                         : 'bg-white/5 text-slate-700 hover:text-slate-500 border-white/10'
                                       }`}
                                     >
                                       {selectedIngredients.includes(ing) && '✓ '}
                                       {ing}
                                     </button>
                                   ))}
                                 </div>
                              </div>
                            </div>

                            <div className="fixed bottom-0 right-0 w-full max-w-md p-8 bg-gradient-to-t from-kitchen-bg via-kitchen-bg to-transparent">
                               <button 
                                 onClick={() => {
                                   setSearchQuery('');
                                   setSelectedTag('All');
                                   setSelectedIngredients([]);
                                   setSelectedAllergens([]);
                                   setShowFilters(false);
                                 }}
                                 className="w-full py-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-500 text-[10px] font-mono font-bold uppercase tracking-[0.3em] hover:bg-rose-500 hover:text-black transition-all"
                               >
                                 {t.terminate_filters}
                               </button>
                            </div>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>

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

            <footer className="mt-32 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-[9px] font-mono text-slate-700 uppercase tracking-[0.3em]">
                <span>© HEIRLOOM_KITCHEN // LAB_0.1</span>
                <div className="flex gap-8">
                  <a href="#" className="hover:text-kitchen-accent">Archive</a>
                  <a href="#" className="hover:text-kitchen-accent">Kitchen_Logs</a>
                </div>
            </footer>
          </div>
        </main>
      </div>

      {/* Bottom Navigation for Mobile */}
      <div className="xl:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-md h-16 bg-black/60 backdrop-blur-2xl border border-white/5 rounded-[2rem] z-50 flex items-center justify-around px-2 shadow-[0_25px_50px_rgba(0,0,0,0.6)]">
        {[
          { id: 'browse', label: t.browse_all, icon: Search },
          { id: 'favorites', label: t.saved_collection, icon: Heart },
          { id: 'planner', label: t.neural_planner, icon: Sparkles },
          { id: 'shopping', label: t.shipping_manifest, icon: ShoppingCart },
          { id: 'import', label: t.import_protocol, icon: Download },
          { id: 'profile', label: t.profile_manifest, icon: UserIcon }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex flex-col items-center justify-center gap-1.5 px-3 py-2 transition-all relative ${
              activeTab === tab.id ? 'text-kitchen-accent' : 'text-slate-600'
            }`}
          >
            <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'stroke-[2px]' : 'stroke-[1.5px]'}`} />
            <span className={`text-[8px] uppercase tracking-widest font-mono font-bold ${activeTab === tab.id ? 'opacity-100' : 'opacity-30'}`}>
              {tab.id === 'browse' ? 'SCAN' : tab.id.slice(0, 4)}
            </span>
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeTabMobile"
                className="absolute -bottom-2 w-1.5 h-1.5 bg-kitchen-accent rounded-full"
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}


