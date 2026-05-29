import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FOOD_MENU } from '../data';
import { FoodItem, SelectedFoodItem } from '../types';
import { Search, ShoppingBag, Plus, Minus, Check, ArrowRight, Star, Heart, Flame } from 'lucide-react';

interface MenuSectionProps {
  cart: SelectedFoodItem[];
  onUpdateQuantity: (item: FoodItem, quantity: number) => void;
  onProceedToCheckout: () => void;
  bookingDetails: {
    tableNumber: number;
    seatsCount: number;
    date: string;
    time: string;
  };
}

export default function MenuSection({ cart, onUpdateQuantity, onProceedToCheckout, bookingDetails }: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const CATEGORIES = ['All', 'Starters', 'South Indian', 'North Indian', 'Desserts', 'Drinks'];

  // Filter menu items by search + category
  const filteredMenu = FOOD_MENU.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate cart metrics
  const totalItems = cart.reduce((acc, curr) => acc + curr.quantity, 0);
  const subTotal = cart.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);

  // Helper to discover item quantity in cart
  const getItemQuantity = (itemId: string) => {
    return cart.find((i) => i.id === itemId)?.quantity || 0;
  };

  return (
    <div className="space-y-8">
      {/* Title block */}
      <div className="border-b border-amber-900/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-orange-500">Step 4 — Curated Feast Pairing</span>
          <h2 className="text-2xl md:text-3xl font-sans font-style text-neutral-100 mt-1">
            Indulge in <span className="text-amber-500 font-medium">Gastronomy</span>
          </h2>
          <p className="text-sm font-sans text-neutral-400 mt-1">
            Pair your table reservation with our exquisite award-winning dishes
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-4 h-4" />
          <input
            type="text"
            placeholder="Search delicacy or ingredient..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neutral-900/40 border border-neutral-800 text-xs rounded-xl pl-11 pr-4 py-3 placeholder-neutral-600 focus:outline-none focus:border-amber-500/80 transition-all duration-300"
          />
        </div>
      </div>

      {/* Menu Categories Carousel */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2.5 rounded-full text-xs font-mono tracking-wider transition-all duration-300 cursor-pointer ${
                isActive
                  ? 'bg-amber-500 text-neutral-950 border border-amber-400 shadow-[0_4px_12px_rgba(223,168,87,0.3)]'
                  : 'bg-neutral-900/30 text-neutral-400 border border-neutral-800/40 hover:border-amber-900/30 hover:text-neutral-200'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Core split layout - Menu on left, Sticky Cart on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Delicacies Matrix grid */}
        <div className="lg:col-span-2 space-y-6">
          {filteredMenu.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-neutral-800 rounded-3xl">
              <p className="text-sm font-mono text-neutral-500">No divine culinary masterpieces matched your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredMenu.map((item) => {
                const q = getItemQuantity(item.id);
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative bg-neutral-900/30 border border-amber-950/20 rounded-2xl overflow-hidden flex flex-col justify-between group hover:border-amber-500/30 transition-all duration-500"
                  >
                    {/* Food Photo Container */}
                    <div className="h-44 w-full overflow-hidden relative">
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      
                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent opacity-80" />

                      {/* Floating Category badge */}
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[9px] font-mono uppercase bg-neutral-950/80 text-amber-500 border border-amber-900/40">
                        {item.category}
                      </span>

                      {/* Star rating */}
                      <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-md bg-neutral-950/70 backdrop-blur-md text-[10px] text-amber-400 border border-neutral-800">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span>4.9</span>
                      </div>

                      {/* Price Badge */}
                      <span className="absolute bottom-3 right-4 text-lg font-mono font-semibold text-amber-400">
                        ₹{item.price.toFixed(2)}
                      </span>
                    </div>

                    {/* Specifications */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1">
                        <h4 className="text-base text-neutral-100 font-sans tracking-tight font-medium group-hover:text-amber-400 transition-colors uppercase">
                          {item.name}
                        </h4>
                        <p className="text-xs text-neutral-400 font-sans leading-relaxed line-clamp-2">
                          {item.description}
                        </p>
                      </div>

                      {/* Add Button & quantity counters */}
                      <div className="flex items-center justify-between pt-2 border-t border-neutral-900/60">
                        <div className="text-[10px] font-mono text-neutral-500">
                          PREMIUM SERVICE
                        </div>

                        {q > 0 ? (
                          <div className="flex items-center bg-neutral-950 border border-amber-600/30 rounded-lg p-1">
                            <button
                              onClick={() => onUpdateQuantity(item, q - 1)}
                              className="w-7 h-7 flex items-center justify-center text-neutral-400 hover:text-amber-500 hover:bg-neutral-900 rounded-md transition-colors cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-mono font-medium text-amber-500">
                              {q}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item, q + 1)}
                              className="w-7 h-7 flex items-center justify-center text-neutral-400 hover:text-amber-500 hover:bg-neutral-900 rounded-md transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => onUpdateQuantity(item, 1)}
                            className="bg-neutral-950 hover:bg-amber-500/10 border border-amber-500/40 text-amber-500 text-xs font-mono font-semibold py-1.5 px-4 rounded-lg flex items-center gap-1.5 transition-all duration-300 transform group-hover:-translate-y-0.5 shadow-[0_0_10px_rgba(223,168,87,0.05)] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Animated Cart Section */}
        <div className="space-y-6 lg:sticky lg:top-28">
          <div className="bg-neutral-950/80 border border-amber-900/30 rounded-3xl p-6 relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-40 h-40 bg-orange-600/5 blur-[50px] pointer-events-none" />
            
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-4">
              <h3 className="text-base text-neutral-200 font-sans tracking-tight flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-amber-500" />
                Royal Cart Menu
              </h3>
              <span className="font-mono text-xs bg-amber-500/10 border border-amber-500/30 text-amber-500 px-2.5 py-0.5 rounded-full">
                {totalItems} Items
              </span>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
              <AnimatePresence initial={false}>
                {cart.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-8 text-neutral-500 font-mono text-xs"
                  >
                    Cart empty. Select dishes on layout grid to draft initial flavors list.
                  </motion.div>
                ) : (
                  cart.map((it) => (
                    <motion.div
                      key={it.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex items-center justify-between bg-neutral-900/40 border border-neutral-900 p-3 rounded-xl gap-2 hover:border-amber-950/30 duration-300"
                    >
                      <div className="flex-1 min-w-0">
                        <strong className="block text-xs text-neutral-200 truncate uppercase">{it.name}</strong>
                        <span className="text-[10px] font-mono text-amber-500">₹{it.price.toFixed(2)} each</span>
                      </div>

                      <div className="flex items-center gap-1.5 border border-neutral-850 p-1 rounded-lg">
                        <button
                          onClick={() => onUpdateQuantity(it as any, it.quantity - 1)}
                          className="w-5 h-5 flex items-center justify-center text-neutral-500 hover:text-amber-500 hover:bg-neutral-900 rounded cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-mono font-medium text-neutral-300 w-5 text-center">
                          {it.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(it as any, it.quantity + 1)}
                          className="w-5 h-5 flex items-center justify-center text-neutral-500 hover:text-amber-500 hover:bg-neutral-900 rounded cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-right text-xs font-mono font-medium text-amber-500 min-w-[50px]">
                        ₹{(it.price * it.quantity).toFixed(2)}
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Bill summary section */}
            <div className="border-t border-neutral-900 mt-6 pt-4 space-y-2.5 font-mono text-xs text-neutral-400">
              <div className="flex justify-between">
                <span>Table Reservation:</span>
                <span className="text-neutral-200">Table #{bookingDetails.tableNumber} (Included)</span>
              </div>
              <div className="flex justify-between">
                <span>Dish Platter Subtotal:</span>
                <span className="text-neutral-250">₹{subTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax & Concierge Fee (5%):</span>
                <span>₹{(subTotal * 0.05).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold pt-3 border-t border-neutral-950 text-neutral-200">
                <span className="text-amber-500 uppercase tracking-widest text-xs">Aesthetic Valuation:</span>
                <span className="text-amber-400 font-mono">₹{(subTotal * 1.05).toFixed(2)}</span>
              </div>
            </div>

            {/* Checkout proceed button */}
            <button
              onClick={onProceedToCheckout}
              className="w-full py-4 rounded-xl text-neutral-950 text-xs font-bold tracking-wider uppercase bg-gradient-to-r from-amber-400 to-orange-500 hover:from-orange-500 hover:to-amber-500 transition-all duration-300 shadow-[0_4px_15px_rgba(223,168,87,0.25)] hover:shadow-[0_4px_25px_rgba(226,88,34,0.4)] flex items-center justify-center gap-2 mt-6 cursor-pointer"
            >
              Generate Imperial Confirmation Summary <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
