import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Utensils, Star, Calendar, ChefHat, Compass, Lock } from 'lucide-react';
import { FoodItem, SelectedFoodItem } from './types';

// Component Imports
import Header from './components/Header';
import Footer from './components/Footer';
import WelcomeScreen from './components/WelcomeScreen';
import TableGrid from './components/TableGrid';
import MenuSection from './components/MenuSection';
import ConfirmationScreen from './components/ConfirmationScreen';
import AdminDashboard from './components/AdminDashboard';

// Default static images for the aesthetic showcase gallery
const GALLERY_PHOTOS = [
  {
    url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=600',
    caption: 'The Aurora Imperial Glassmorphic Main Lounge'
  },
  {
    url: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&q=80&w=600',
    caption: 'Cozy Stone-Fired Copper Woks Section'
  },
  {
    url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=600',
    caption: 'Michelin Culinary Artistry with Tempering Ghee'
  }
];

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminAuth, setShowAdminAuth] = useState(false);
  const [authName, setAuthName] = useState('');
  const [authId, setAuthId] = useState('');
  const [authError, setAuthError] = useState('');
  const [step, setStep] = useState<'welcome' | 'tables' | 'menu' | 'confirm'>('welcome');
  
  // Storage states
  const [customer, setCustomer] = useState<{ name: string; phone: string; email: string } | null>(null);
  const [bookingDetails, setBookingDetails] = useState<{
    tableNumber: number;
    seatsCount: number;
    date: string;
    time: string;
  } | null>(null);
  const [cart, setCart] = useState<SelectedFoodItem[]>([]);

  // Cart operations
  const handleUpdateQuantity = (item: FoodItem, quantity: number) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.id === item.id);
      if (quantity <= 0) {
        return prev.filter((i) => i.id !== item.id);
      }
      if (exists) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity } : i));
      } else {
        return [
          ...prev,
          {
            id: item.id,
            name: item.name,
            price: item.price,
            category: item.category,
            quantity: quantity,
          },
        ];
      }
    });
  };

  const handleWelcomeComplete = (cust: { name: string; phone: string; email: string }) => {
    setCustomer(cust);
    setStep('tables');
  };

  const handleTableComplete = (details: {
    tableNumber: number;
    seatsCount: number;
    date: string;
    time: string;
  }) => {
    setBookingDetails(details);
    setStep('menu');
  };

  const handleMenuComplete = () => {
    window.scrollTo(0, 0);
    setStep('confirm');
  };

  const handleResetFlow = () => {
    setBookingDetails(null);
    setCart([]);
    setStep('tables');
  };

  const handleTriggerAdmin = () => {
    if (isAdmin) {
      setIsAdmin(false);
    } else {
      setAuthName('');
      setAuthId('');
      setAuthError('');
      setShowAdminAuth(true);
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authName.trim() || !authId.trim()) {
      setAuthError('Both Name and System ID are required.');
      return;
    }
    setIsAdmin(true);
    setShowAdminAuth(false);
  };

  return (
    <div className="min-h-screen bg-[#070504] text-neutral-150 flex flex-col justify-between selection:bg-amber-500 selection:text-neutral-950 antialiased font-sans">
      {/* Dynamic ambient global backdrop lights */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-amber-600/[0.03] rounded-full blur-[150px] pointer-events-none z-0" />
      <div className="fixed bottom-10 right-1/4 w-[500px] h-[500px] bg-orange-600/[0.03] rounded-full blur-[150px] pointer-events-none z-0" />

      {/* Modern floating header */}
      <Header 
        isAdmin={isAdmin} 
        onToggleAdmin={handleTriggerAdmin} 
        customerName={customer?.name} 
      />

      {/* Main Body */}
      <main className="flex-grow container mx-auto px-4 md:px-8 py-8 md:py-12 relative z-10">
        <AnimatePresence mode="wait">
          {isAdmin ? (
            <motion.div
              key="admin-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <AdminDashboard onBackToBooking={() => setIsAdmin(false)} />
            </motion.div>
          ) : (
            <div className="space-y-16">
              {/* --- HERO BANNER LAYOUT (ONLY VISIBLE ON STEP 1 REGISTER) --- */}
              {step === 'welcome' && (
                <motion.section 
                  initial={{ opacity: 0, y: -15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
                >
                  <div className="text-left space-y-6">
                    <div className="inline-flex items-center gap-2 px-35 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs font-mono font-medium uppercase tracking-widest">
                      <Sparkles className="w-3.5 h-3.5" /> THE PEOPLE'S CHOICE
                    </div>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-sans font-light tracking-tight text-neutral-100 leading-tight">
                      WHERE GUESTS BECOME <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 font-medium whitespace-nowrap">FAMILY</span>
                    </h2>
                  </div>

                  {/* Register flow */}
                  <WelcomeScreen onComplete={handleWelcomeComplete} />
                </motion.section>
              )}

              {/* --- BOOKING WORKFLOW GRID (ONLY VISIBLE POST REGISTER) --- */}
              {step !== 'welcome' && (
                <motion.div
                  key="booking-wizard-step"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  {step === 'tables' && (
                    <TableGrid 
                      onSelect={handleTableComplete} 
                      selectedTableNumber={bookingDetails?.tableNumber} 
                    />
                  )}

                  {step === 'menu' && bookingDetails && (
                    <MenuSection
                      cart={cart}
                      onUpdateQuantity={handleUpdateQuantity}
                      onProceedToCheckout={handleMenuComplete}
                      bookingDetails={bookingDetails}
                    />
                  )}

                  {step === 'confirm' && bookingDetails && customer && (
                    <ConfirmationScreen
                      customer={customer}
                      bookingDetails={bookingDetails}
                      cart={cart}
                      onReset={handleResetFlow}
                      onGoToAdmin={() => setIsAdmin(true)}
                    />
                  )}
                </motion.div>
              )}

              {/* --- RESTAURANT GALLERY GRID SHOWCASE (ONLY ON OUTSIDE FLOWS) --- */}
              {step !== 'confirm' && (
                <motion.section 
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  className="space-y-8 border-t border-neutral-900 pt-16"
                >
                  <div className="text-center space-y-2">
                    <span className="text-xs font-mono uppercase tracking-[0.25em] text-orange-500">Curated Architecture</span>
                    <h3 className="text-2xl md:text-3xl font-sans font-light tracking-tight text-neutral-100">
                      Imperial <span className="text-amber-500 font-medium">Sights & Lounges</span>
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {GALLERY_PHOTOS.map((pt, idx) => (
                      <div key={idx} className="group relative overflow-hidden rounded-2xl border border-neutral-900 bg-neutral-950/40 hover:border-amber-900/30 transition duration-500 min-h-[220px]">
                        <img 
                          src={pt.url} 
                          alt={pt.caption} 
                          referrerPolicy="no-referrer"
                          className="w-full h-56 object-cover object-center group-hover:scale-105 duration-700 transition" 
                        />
                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-neutral-950/90 via-neutral-950/50 to-transparent text-left">
                          <p className="text-xs text-neutral-300 font-sans tracking-wide">
                            {pt.caption}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.section>
              )}
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Admin Credentials Auth Modal */}
      <AnimatePresence>
        {showAdminAuth && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-[100] p-4 text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#14100c] border border-amber-500/30 rounded-2xl p-6 w-full max-w-sm relative overflow-hidden shadow-[0_0_50px_rgba(223,168,87,0.15)] space-y-6"
            >
              {/* Glow indicators */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-[40px] rounded-full pointer-events-none" />
              
              <div className="text-center space-y-2 relative">
                <div className="w-12 h-12 rounded-full border border-amber-500/30 flex items-center justify-center bg-amber-500/10 text-amber-500 mx-auto">
                  <Lock className="w-5 h-5 animate-pulse" />
                </div>
                <h3 className="text-lg font-sans tracking-widest text-neutral-100 uppercase font-light">
                  Admin <span className="text-amber-500 font-medium">Terminal</span>
                </h3>
                <p className="text-[9px] text-neutral-500 uppercase tracking-widest font-mono">
                  Identity Gateway
                </p>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4 relative">
                {authError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[11px] font-mono text-red-400 text-center animate-shake">
                    {authError}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">
                    Admin Name
                  </label>
                  <input
                    type="text"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Enter any Name"
                    className="w-full bg-[#0d0a07] border border-amber-500/20 hover:border-amber-500/40 focus:border-amber-500/60 transition duration-300 py-2.5 px-4 rounded-xl text-xs font-sans text-neutral-100 placeholder:text-neutral-600 focus:outline-none"
                    autoFocus
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">
                    Terminal ID
                  </label>
                  <input
                    type="text"
                    value={authId}
                    onChange={(e) => setAuthId(e.target.value)}
                    placeholder="Enter any ID"
                    className="w-full bg-[#0d0a07] border border-amber-500/20 hover:border-amber-500/40 focus:border-amber-500/60 transition duration-300 py-2.5 px-4 rounded-xl text-xs font-sans text-neutral-100 placeholder:text-neutral-600 focus:outline-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAdminAuth(false)}
                    className="flex-1 py-2.5 border border-neutral-800 hover:bg-neutral-900 rounded-xl text-xs font-mono text-neutral-400 uppercase tracking-wider transition duration-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-[#0d0a07] font-semibold rounded-xl text-xs font-mono uppercase tracking-wider hover:opacity-90 shadow-[0_4px_20px_rgba(245,158,11,0.2)] transition duration-300 cursor-pointer"
                  >
                    Authorize
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer layout */}
      <Footer />
    </div>
  );
}
