import { REVIEWS } from '../data';
import { Star, MessageSquareQuote } from 'lucide-react';
import { motion } from 'motion/react';

export default function Reviews() {
  return (
    <div className="space-y-8 py-4">
      {/* Mini Title group */}
      <div className="text-center space-y-1.5">
        <span className="text-xs font-mono uppercase tracking-[0.25em] text-orange-500">Curated Patron Testimonials</span>
        <h3 className="text-2xl md:text-3xl font-sans font-light tracking-tight text-neutral-100">
          Gourmet <span className="text-amber-500 font-medium">Reflections</span>
        </h3>
        <p className="text-xs text-neutral-400 font-sans max-w-md mx-auto">
          Honest reviews and stories published directly by visiting aristocrats and luxury connoisseurs.
        </p>
      </div>

      {/* Grid of review cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {REVIEWS.map((rev) => (
          <motion.div
            key={rev.id}
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="bg-neutral-950/40 border border-amber-955/20 hover:border-amber-500/30 p-6 rounded-2xl relative overflow-hidden transition-all duration-300 shadow-lg flex flex-col justify-between min-h-[180px]"
          >
            {/* Visual Quote Icon */}
            <div className="absolute top-4 right-4 text-amber-500/15 pointer-events-none">
              <MessageSquareQuote className="w-10 h-10 transform scale-x-[-1]" />
            </div>

            {/* Stars */}
            <div className="flex gap-1 mb-4 select-none">
              {[...Array(fiveStarsLimit(rev.rating))].map((_, i) => (
                <Star key={i} className="w-4.5 h-4.5 fill-amber-500 text-amber-500" />
              ))}
            </div>

            {/* Quote content */}
            <blockquote className="text-xs font-sans text-neutral-300 italic leading-relaxed text-left">
              "{rev.comment}"
            </blockquote>

            {/* Author info */}
            <div className="flex items-center gap-3 mt-6 border-t border-neutral-900/60 pt-4">
              <img
                src={rev.avatar}
                alt={rev.name}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-amber-500/40"
              />
              <div className="text-left">
                <cite className="block text-xs font-sans font-semibold text-neutral-200 not-italic uppercase tracking-wide">
                  {rev.name}
                </cite>
                <time className="text-[10px] font-mono text-neutral-500">{rev.date}</time>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// Safely limit star count helper
function fiveStarsLimit(rating: number) {
  return Math.min(Math.max(rating, 1), 5);
}
