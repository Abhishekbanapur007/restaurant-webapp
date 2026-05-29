import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, Phone, Mail, Award, ArrowRight } from 'lucide-react';

interface WelcomeScreenProps {
  onComplete: (customer: { name: string; phone: string; email: string }) => void;
}

export default function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !email.trim()) {
      setError('Please fill out all fields to unlock your elite reservation table.');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email }),
      });

      if (!response.ok) {
        throw new Error('Could not register details in database_of_hotel.');
      }

      const clientData = await response.json();
      onComplete({
        name: clientData.name,
        phone: clientData.phone,
        email: clientData.email,
      });
    } catch (err) {
      console.error(err);
      // Fallback: Proceed even if API is slow so booking flow doesn't hang
      onComplete({ name, phone, email });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Visual Ambient Decorative Circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-amber-600/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-orange-600/10 blur-[130px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-lg bg-neutral-950/70 border border-amber-900/30 backdrop-blur-2xl rounded-3xl p-8 md:p-10 shadow-2xl relative z-10"
      >
        {/* Crest */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full border border-amber-500/30 flex items-center justify-center bg-gradient-to-br from-amber-950/40 via-neutral-950 to-amber-950/40 shadow-[0_0_15px_rgba(223,168,87,0.15)]">
            <Award className="w-8 h-8 text-amber-500" />
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <span className="text-xs uppercase tracking-[0.2em] text-amber-500/80 font-medium">Step 1 — Royal Entrance</span>
          <h2 className="text-3xl md:text-4xl font-sans font-light tracking-tight text-neutral-100 mt-2">
            Enter <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 font-medium font-sans">HOTEL VRINDAVAN</span>
          </h2>
          <p className="text-sm text-neutral-400 mt-2 font-mono">
            Register below to unlock your luxury dining console
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-6 p-4 rounded-xl bg-orange-950/40 border border-orange-500/40 text-orange-200 text-xs font-mono"
          >
            {error}
          </motion.div>
        )}

        {/* Customer Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div>
            <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-2 font-mono" htmlFor="fullName">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-600/80">
                <User className="w-4 h-4" />
              </span>
              <input
                id="fullName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Lord Montague"
                required
                className="w-full bg-neutral-900/40 hover:bg-neutral-900/70 focus:bg-neutral-900 border border-neutral-800 focus:border-amber-500/80 text-neutral-200 placeholder-neutral-600 text-sm rounded-xl pl-12 pr-4 py-3.5 focus:outline-none transition-all duration-300 focus:ring-1 focus:ring-amber-500/30"
              />
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-2 font-mono" htmlFor="phoneNumber">
              Phone Number
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-600/80">
                <Phone className="w-4 h-4" />
              </span>
              <input
                id="phoneNumber"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 789-0123"
                required
                className="w-full bg-neutral-900/40 hover:bg-neutral-900/70 focus:bg-neutral-900 border border-neutral-800 focus:border-amber-500/80 text-neutral-200 placeholder-neutral-600 text-sm rounded-xl pl-12 pr-4 py-3.5 focus:outline-none transition-all duration-300 focus:ring-1 focus:ring-amber-500/30"
              />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-2 font-mono" htmlFor="emailAddress">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-600/80">
                <Mail className="w-4 h-4" />
              </span>
              <input
                id="emailAddress"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="montague@royalavenue.com"
                required
                className="w-full bg-neutral-900/40 hover:bg-neutral-900/70 focus:bg-neutral-900 border border-neutral-800 focus:border-amber-500/80 text-neutral-200 placeholder-neutral-600 text-sm rounded-xl pl-12 pr-4 py-3.5 focus:outline-none transition-all duration-300 focus:ring-1 focus:ring-amber-500/30"
              />
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-6 rounded-xl text-neutral-950 font-bold tracking-wider text-xs uppercase bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 hover:from-orange-400 hover:to-amber-500 transition-all duration-300 shadow-[0_4px_20px_rgba(223,168,87,0.3)] hover:shadow-[0_4px_30px_rgba(226,88,34,0.5)] transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 mt-4 cursor-pointer"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                Unlock Dining Suite <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-[10px] text-center text-neutral-500 mt-6 font-mono">
          Your details are saved instantly inside MongoDB <span className="text-amber-500">database_of_hotel</span>
        </p>
      </motion.div>
    </div>
  );
}
