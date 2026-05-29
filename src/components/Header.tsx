import { Award, ShieldAlert } from 'lucide-react';

interface HeaderProps {
  isAdmin: boolean;
  onToggleAdmin: () => void;
  customerName?: string;
}

export default function Header({ isAdmin, onToggleAdmin, customerName }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full bg-neutral-950/60 backdrop-blur-md border-b border-amber-955/20 px-4 md:px-8 py-4 flex items-center justify-between">
      {/* Brand logo */}
      <div className="flex items-center gap-2 select-none">
        <div className="w-9 h-9 rounded-full border border-amber-500/40 flex items-center justify-center bg-gradient-to-br from-amber-950/20 to-neutral-950">
          <Award className="w-5 h-5 text-amber-500" />
        </div>
        <div>
          <h1 className="text-sm font-sans tracking-[0.2em] uppercase text-neutral-100 font-extralight">
            HOTEL <span className="text-amber-500 font-medium font-sans">VRINDAVAN</span>
          </h1>
          <p className="text-[8px] tracking-[0.1em] text-neutral-500 font-mono -mt-0.5">EST. 2026</p>
        </div>
      </div>

      {/* Center banner */}
      <div className="hidden lg:flex items-center gap-8 text-[11px] font-mono tracking-widest text-neutral-400 uppercase">
        <span className="hover:text-amber-500 duration-300 transition-colors pointer-events-none">Imperial Lounge</span>
        <span className="h-4 w-[1px] bg-neutral-900" />
        <span className="hover:text-amber-500 duration-300 transition-colors pointer-events-none">Stone Ground Flavors</span>
        <span className="h-4 w-[1px] bg-neutral-900" />
        <span className="hover:text-amber-500 duration-300 transition-colors pointer-events-none">Saffron Spices</span>
      </div>

      {/* User & Admin controls */}
      <div className="flex items-center gap-4">
        {customerName && !isAdmin && (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-neutral-900/80 border border-neutral-850 rounded-lg text-xs font-mono text-neutral-300 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> {customerName}
          </div>
        )}

        <button
          onClick={onToggleAdmin}
          className={`px-4.5 py-2 rounded-lg text-xs font-mono tracking-wider uppercase border transition duration-300 flex items-center gap-1.5 cursor-pointer ${
            isAdmin
              ? 'border-orange-500/40 text-orange-400 hover:bg-orange-950/10'
              : 'border-amber-500/40 text-amber-500 hover:bg-amber-950/10 shadow-[0_0_15px_rgba(223,168,87,0.05)]'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          {isAdmin ? 'Exit Admin Suite' : 'Admin Terminal'}
        </button>
      </div>
    </header>
  );
}
