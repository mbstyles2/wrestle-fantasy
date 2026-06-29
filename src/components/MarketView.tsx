import { useState } from 'react';
import { Wrestler, UserStable, WrestlerTier } from '../types';

interface MarketViewProps {
  wrestlers: Wrestler[];
  stable: UserStable;
  onBuyWrestler: (wrestlerId: string) => boolean;
  onSellWrestler: (wrestlerId: string) => void;
}

export function MarketView({ wrestlers, stable, onBuyWrestler, onSellWrestler }: MarketViewProps) {
  const [search, setSearch] = useState('');
  const [selectedTier, setSelectedTier] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'rating' | 'cost_desc' | 'cost_asc' | 'points'>('rating');

  const tiers = ['All', 'Main Eventer', 'Upper Mid-Card', 'Mid-Card', 'Rising Star', 'Tag Specialist', 'Lower Card'];

  const filtered = wrestlers
    .filter((w) => {
      const matchSearch = w.name.toLowerCase().includes(search.toLowerCase()) || w.nickname.toLowerCase().includes(search.toLowerCase());
      const matchTier = selectedTier === 'All' || w.tier === selectedTier;
      return matchSearch && matchTier;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'cost_desc') return b.cost - a.cost;
      if (sortBy === 'cost_asc') return a.cost - b.cost;
      if (sortBy === 'points') return b.seasonPoints - a.seasonPoints;
      return 0;
    });

  const isFull = stable.wrestlerIds.length >= 10;

  return (
    <section className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto min-w-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight italic">Superstar Transfer Market</h2>
          <p className="text-xs text-white/60">
            Sign high-impact talent or sell underperformers. Dynamic pricing updates after weekly match results.
          </p>
        </div>
        <div className="bg-black/60 px-4 py-2 rounded-xl border border-white/10 flex items-center gap-4 shrink-0">
          <div className="text-right">
            <div className="text-[9px] uppercase text-white/40 font-bold">Transfer Budget</div>
            <div className="text-sm font-mono font-bold text-green-400">${stable.budget.toLocaleString()}</div>
          </div>
          <div className="h-6 w-[1px] bg-white/10" />
          <div className="text-right">
            <div className="text-[9px] uppercase text-white/40 font-bold">Stable Size</div>
            <div className={`text-sm font-mono font-bold ${isFull ? 'text-red-400' : 'text-white'}`}>
              {stable.wrestlerIds.length}/10
            </div>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="flex items-center gap-2 flex-1 max-w-md bg-black/40 px-3 py-2 rounded-lg border border-white/10">
          <span className="text-white/40 text-sm">&#128269;</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search wrestler name or nickname..."
            className="bg-transparent text-xs text-white placeholder-white/30 focus:outline-none w-full"
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-white/40 hover:text-white text-xs">
              &times;
            </button>
          )}
        </div>

        {/* Tier Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {tiers.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTier(t)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase whitespace-nowrap transition-all cursor-pointer ${
                selectedTier === t
                  ? 'bg-red-600 text-white shadow-[0_0_10px_rgba(220,38,38,0.5)]'
                  : 'bg-white/5 hover:bg-white/10 text-white/60 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] uppercase text-white/40 font-bold">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-black text-xs text-white px-3 py-1.5 rounded-lg border border-white/10 focus:outline-none cursor-pointer"
          >
            <option value="rating">Overall Rating</option>
            <option value="points">Season Points</option>
            <option value="cost_desc">Price (High to Low)</option>
            <option value="cost_asc">Price (Low to High)</option>
          </select>
        </div>
      </div>

      {/* Wrestlers Table/Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((w) => {
          const inStable = stable.wrestlerIds.includes(w.id);
          const canAfford = stable.budget >= w.cost;
          const pricePos = w.priceChange >= 0;

          return (
            <div
              key={w.id}
              className={`bg-white/5 border rounded-xl p-4 flex items-center justify-between gap-4 transition-all group ${
                inStable ? 'border-red-500/50 bg-red-950/10' : 'border-white/5 hover:border-white/20 hover:bg-white/[0.07]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-12 h-12 rounded-lg bg-black/50 border border-white/10 flex items-center justify-center font-black text-base text-white shrink-0 relative">
                  {w.avatarInitials}
                  {w.status === 'Hot' && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-orange-500 rounded-full shadow-[0_0_8px_#f97316]" title="Surging Form" />
                  )}
                  {w.status === 'Injured' && (
                    <span className="absolute -top-1 -right-1 text-[8px] bg-red-600 text-white px-1 rounded font-bold" title="Injured">
                      INJ
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm uppercase truncate text-white">{w.name}</h4>
                    <span className="text-[10px] font-mono font-black text-red-500 shrink-0">[{w.rating}]</span>
                  </div>
                  <div className="text-[10px] text-white/50 truncate">
                    {w.tier} • {w.seasonPoints} Pts
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-mono font-bold text-green-400">${w.cost.toLocaleString()}</span>
                    <span className={`text-[9px] font-mono ${pricePos ? 'text-green-400' : 'text-red-400'}`}>
                      ({pricePos ? '+' : ''}${w.priceChange.toLocaleString()})
                    </span>
                  </div>
                </div>
              </div>

              <div className="shrink-0">
                {inStable ? (
                  <button
                    onClick={() => onSellWrestler(w.id)}
                    className="px-4 py-2 bg-red-500/20 hover:bg-red-600 border border-red-500/40 text-red-300 hover:text-white font-black text-[10px] uppercase rounded-lg transition-all cursor-pointer"
                  >
                    Release
                  </button>
                ) : (
                  <button
                    onClick={() => onBuyWrestler(w.id)}
                    disabled={isFull || !canAfford}
                    className={`px-4 py-2 font-black text-[10px] uppercase rounded-lg transition-all flex items-center gap-1 ${
                      isFull
                        ? 'bg-white/5 text-white/30 cursor-not-allowed'
                        : !canAfford
                        ? 'bg-red-950/40 text-red-400/50 border border-red-500/20 cursor-not-allowed'
                        : 'bg-white text-black hover:bg-gradient-to-r hover:from-red-600 hover:to-orange-500 hover:text-white shadow cursor-pointer'
                    }`}
                  >
                    {isFull ? 'Full (10)' : !canAfford ? 'Too Exp' : 'Sign'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
