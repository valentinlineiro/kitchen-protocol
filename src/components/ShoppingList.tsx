/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, Trash2, CheckCircle2, Circle, Package } from 'lucide-react';
import { ShoppingItem } from '../types';

interface ShoppingListProps {
  items: ShoppingItem[];
  onToggleItem: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onClear: () => void;
  t: any;
}

export default function ShoppingList({ items, onToggleItem, onRemoveItem, onClear, t }: ShoppingListProps) {
  const categories = Array.from(new Set(items.map(item => item.recipeTitle || 'UNCATEGORIZED')));

  return (
    <div className="space-y-8">
      <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
        <div className="bg-cyber-cyan/5 border-b border-white/10 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-5 h-5 text-cyber-cyan" />
            <h3 className="text-sm font-mono font-bold text-white uppercase tracking-[0.4em]">{t.shipping_manifest}</h3>
          </div>
          {items.length > 0 && (
            <button 
              onClick={onClear}
              className="text-[10px] font-mono text-rose-500 hover:text-rose-400 transition-colors uppercase tracking-widest font-bold"
            >
              {t.clear_manifest}
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="p-20 text-center space-y-4">
            <Package className="w-12 h-12 text-white/5 mx-auto mb-4" />
            <p className="text-slate-500 font-mono text-xs uppercase tracking-widest leading-relaxed">
              {t.empty_manifest}
            </p>
          </div>
        ) : (
          <div className="p-8 space-y-12">
            {categories.map(category => (
              <div key={category} className="space-y-4">
                <div className="flex items-center gap-4">
                  <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">{category}</h4>
                  <div className="h-px flex-1 bg-white/5" />
                </div>
                
                <div className="grid grid-cols-1 gap-2">
                  <AnimatePresence mode="popLayout">
                    {items.filter(item => (item.recipeTitle || 'UNCATEGORIZED') === category).map((item) => (
                      <motion.div
                        layout
                        key={item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className={`flex items-center gap-4 p-4 rounded-xl border transition-all group ${
                          item.checked 
                          ? 'bg-emerald-500/5 border-emerald-500/20 opacity-50' 
                          : 'bg-white/5 border-white/5 hover:border-white/10'
                        }`}
                      >
                        <button 
                          onClick={() => onToggleItem(item.id)}
                          className="flex-shrink-0"
                        >
                          {item.checked ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-600 group-hover:text-cyber-cyan" />
                          )}
                        </button>
                        
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-mono truncate ${item.checked ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                            {item.amount} {item.unit} {item.item}
                          </p>
                        </div>

                        <button 
                          onClick={() => onRemoveItem(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-2 text-slate-600 hover:text-rose-400 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-6 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
         <div className="flex items-center gap-3 mb-4">
            <Package className="w-4 h-4 text-amber-500/50" />
            <h4 className="text-[10px] font-mono text-amber-500/50 uppercase tracking-widest font-bold">{t.pantry_inventory} // OFFLINE_STORAGE</h4>
         </div>
         <p className="text-[10px] font-mono text-amber-500/30 leading-relaxed uppercase tracking-wider">
           Neural sync with physical inventory requires upgrade to bio-mechanical sensors. Currently relying on localized manual verification.
         </p>
      </div>
    </div>
  );
}
