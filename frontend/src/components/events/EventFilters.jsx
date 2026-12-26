import { motion } from 'framer-motion';
import { CloudSun, Search, Sparkles, X } from 'lucide-react';
import { EVENT_CATEGORIES } from '../../utils/constants';

export function EventFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  outdoorOnly,
  onOutdoorToggle,
  freeOnly,
  onFreeToggle,
  onReset,
  hasActiveFilters,
}) {
  return (
    <div className="space-y-4 rounded-[var(--radius-card)] border border-border-warm bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-navy-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search events, clubs, campuses, or tags..."
            className="h-11 w-full rounded-xl border border-border-warm bg-cream-light/50 pr-4 pl-10 text-sm text-navy placeholder:text-navy-muted/75 transition focus:border-pink focus:bg-surface focus:ring-3 focus:ring-pink/20 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOutdoorToggle}
            className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 font-display text-xs font-bold transition ${
              outdoorOnly
                ? 'border-pink bg-pink text-white shadow-[var(--shadow-pink)]'
                : 'border-border-warm bg-surface text-navy hover:bg-cream-light'
            }`}
          >
            <CloudSun className="h-4 w-4" />
            Outdoor
          </button>

          <button
            type="button"
            onClick={onFreeToggle}
            className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 font-display text-xs font-bold transition ${
              freeOnly
                ? 'border-navy bg-navy text-cream-light'
                : 'border-border-warm bg-surface text-navy hover:bg-cream-light'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Free entry
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-11 cursor-pointer items-center gap-1 rounded-xl px-3 font-display text-xs font-bold text-danger transition hover:bg-danger-bg"
            >
              <X className="h-4 w-4" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Animated Category Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {EVENT_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className="relative shrink-0 cursor-pointer rounded-full px-4 py-1.5 font-display text-xs font-bold transition-colors"
            >
              {active && (
                <motion.span
                  layoutId="events-category-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-navy"
                />
              )}
              <span
                className={`relative z-10 ${
                  active ? 'text-cream-light' : 'text-navy-soft hover:text-navy'
                }`}
              >
                {cat}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
