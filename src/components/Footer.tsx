import { Award, Compass, Heart, MessageSquareText } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-neutral-950 border-t border-amber-955/20 px-6 py-12 text-center relative overflow-hidden">
      {/* Decorative ambient flare */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-amber-600/5 blur-[100px] pointer-events-none" />

      {/* Brand logo */}
      <div className="flex flex-col items-center justify-center space-y-4 relative z-10">
        <div className="w-12 h-12 rounded-full border border-amber-500/30 flex items-center justify-center bg-neutral-900/50 shadow-md">
          <Award className="w-6 h-6 text-amber-500" />
        </div>
        <div>
          <h2 className="text-lg font-sans tracking-[0.2em] uppercase text-neutral-100 font-extralight">
            HOTEL <span className="text-amber-500 font-semibold font-sans">VRINDAVAN</span>
          </h2>
          <p className="text-[10px] tracking-[0.2em] text-neutral-500 font-mono mt-1">THE RESIDENCE OF MODERN FLAVORS & COZY LOUNGE</p>
        </div>
      </div>

      {/* Dynamic details columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 max-w-3xl mx-auto gap-8 my-10 font-sans text-xs text-neutral-400 border-t border-b border-neutral-900 py-8 relative z-10">
        <div className="space-y-2">
          <h4 className="font-mono text-amber-500 tracking-wider text-[11px] uppercase">Seating Lounge Hours</h4>
          <p>Monday — Friday: 12:00 PM — 11:00 PM</p>
          <p>Saturday — Sunday: 11:30 AM — Midnight</p>
        </div>
        <div className="space-y-2">
          <h4 className="font-mono text-amber-500 tracking-wider text-[11px] uppercase">Gourmet Address</h4>
          <p>Elite Street Broadways, NY 10001</p>
          <p>Ground Lobby, Golden Saffron Complex</p>
        </div>
        <div className="space-y-2">
          <h4 className="font-mono text-amber-500 tracking-wider text-[11px] uppercase">Concierge Helpline</h4>
          <p>Reservations: +1 (800) VRINDAVAN</p>
          <p>Direct Desk: desk@hotelvrindavan.com</p>
        </div>
      </div>

      <div className="text-[10px] text-neutral-500 font-mono relative z-10 flex flex-col md:flex-row items-center justify-center gap-4">
        <span>© 2026 HOTEL VRINDAVAN. Protected in local MongoDB <strong className="text-amber-500/70">database_of_hotel</strong> file-registry.</span>
        <span className="hidden md:block text-neutral-850">|</span>
        <span className="flex items-center gap-1">Crafted with <Heart className="w-3 h-3 text-red-500 fill-red-500" /> for elite epicureans.</span>
      </div>
    </footer>
  );
}
