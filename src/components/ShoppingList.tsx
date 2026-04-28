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
      <div className="bg-white/[0.01] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="bg-kitchen-accent/5 border-b border-white/5 p-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-5 h-5 text-kitchen-accent" />
            <h3 className="text-[10px] font-mono font-bold text-white uppercase tracking-[0.5em]">{t.shipping_manifest}</h3>
          </div>
          {items.length > 0 && (
            <button 
              onClick={onClear}
              className="text-[9px] font-mono text-rose-500/60 hover:text-rose-500 transition-colors uppercase tracking-[0.3em] font-bold"
            >
              {t.clear_manifest}
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="p-24 text-center space-y-6">
            <Package className="w-12 h-12 text-white/5 mx-auto mb-4" />
            <p className="text-slate-700 font-mono text-[10px] uppercase tracking-[0.4em] leading-relaxed italic">
              {t.empty_manifest}
            </p>
          </div>
        ) : (
          <div className="p-10 space-y-16">
            {categories.map(category => (
              <div key={category} className="space-y-6">
                <div className="flex items-center gap-6">
                  <h4 className="text-[10px] font-mono text-slate-600 uppercase tracking-[0.4em] font-bold">{category}</h4>
                  <div className="h-px flex-1 bg-white/5" />
                </div>
                
                <div className="grid grid-cols-1 gap-3">
                  <AnimatePresence mode="popLayout">
                    {items.filter(item => (item.recipeTitle || 'UNCATEGORIZED') === category).map((item) => (
                      <motion.div
                        layout
                        key={item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className={`flex items-center gap-6 p-5 rounded-2xl border transition-all group ${
                          item.checked 
                          ? 'bg-kitchen-accent/5 border-kitchen-accent/10 opacity-30' 
                          : 'bg-white/[0.02] border-white/5 hover:border-kitchen-accent/20'
                        }`}
                      >
                        <button 
                          onClick={() => onToggleItem(item.id)}
                          className="flex-shrink-0"
                        >
                          {item.checked ? (
                            <CheckCircle2 className="w-5 h-5 text-kitchen-accent" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-700 group-hover:text-kitchen-accent transition-colors" />
                          )}
                        </button>
                        
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-mono truncate uppercase tracking-widest ${item.checked ? 'text-slate-600 line-through' : 'text-slate-300 font-bold'}`}>
                            {item.amount} {item.unit} {item.item}
                          </p>
                        </div>

                        <button 
                          onClick={() => onRemoveItem(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-2 text-slate-700 hover:text-rose-500 transition-all"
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

      <div className="p-8 bg-black border border-white/5 rounded-[2rem]">
         <div className="flex items-center gap-4 mb-6">
            <Package className="w-4 h-4 text-kitchen-secondary/40" />
            <h4 className="text-[10px] font-mono text-kitchen-secondary/60 uppercase tracking-[0.4em] font-bold">{t.pantry_inventory} // ANALOG_STORAGE</h4>
         </div>
         <p className="text-[10px] font-mono text-slate-700 leading-relaxed uppercase tracking-[0.2em] italic">
           Digital-Physical inventory synchronization is currently in analog mode. Please perform manual verification of pantry components prior to procurement.
         </p>
      </div>
    </div>
  );
}
