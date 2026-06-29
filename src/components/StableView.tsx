import { Wrestler, UserStable, NavigationTab } from '../types';

interface StableViewProps {
  stable: UserStable;
  wrestlers: Wrestler[];
  onSetCaptain: (wrestlerId: string) => void;
  onSellWrestler: (wrestlerId: string) => void;
  onSelectTab: (tab: NavigationTab) => void;
}

export function StableView({ stable, wrestlers, onSetCaptain, onSellWrestler, onSelectTab }: StableViewProps) {
  const activeWrestlers = stable.wrestlerIds
    .map((id) => wrestlers.find((w) => w.id === id))
    .filter((w): w is Wrestler => w !== undefined);

  const emptySlots = Math.max(0, 10 - activeWrestlers.length);

  const tierBadgeColor: Record<string, string> = {
    'Main Eventer': 'bg-red-600 text-white shadow-[0_0_10px_#dc2626]',
    'Upper Mid-Card': 'bg-orange-500 text-black font-black',
    'Mid-Card': 'bg-blue-600 text-white',
    'Rising Star': 'bg-green-600 text-black font-black',
    'Tag Specialist': 'bg-purple-600 text-white',
    'Lower Card': 'bg-white/20 text-white',
  };

  return (
    <section className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto min-w-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-red-950/40 via-black/30 to-black/30 p-6 rounded-2xl border border-red-500/20">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-black uppercase tracking-tight italic">
              {stable.name} Roster ({activeWrestlers.length}/10)
            </h2>
            <span className="text-xs font-mono bg-white/10 px-2.5 py-1 rounded-full text-white/80">
              Salary Cap: ${stable.budget.toLocaleString()} left
            </span>
          </div>
          <p className="text-xs text-white/60 mt-1">
            Build a balanced stable of 10 superstars across tiers. Your Captain earns 2x fantasy points every week!
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => onSelectTab('market')}
            className="px-5 py-2.5 bg-white text-black font-black text-xs uppercase tracking-wider rounded-xl hover:bg-gradient-to-r hover:from-red-600 hover:to-orange-500 hover:text-white transition-all shadow cursor-pointer"
          >
            + Transfer Market
          </button>
        </div>
      </div>

      {/* Roster Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {activeWrestlers.map((w) => {
          const isCap = stable.captainId === w.id;
          const pricePos = w.priceChange >= 0;

          return (
            <div
              key={w.id}
              className={`bg-gradient-to-b from-white/10 via-black/40 to-black/80 rounded-2xl p-4 border transition-all relative flex flex-col justify-between group ${
                isCap
                  ? 'border-yellow-500/80 shadow-[0_0_20px_rgba(234,179,8,0.25)] ring-1 ring-yellow-500/50'
                  : 'border-white/10 hover:border-white/30'
              }`}
            >
              {/* Captain Ribbon */}
              {isCap && (
                <div className="absolute top-0 right-0 bg-yellow-500 text-black font-black text-[10px] uppercase px-3 py-1 rounded-bl-xl rounded-tr-xl shadow tracking-widest z-10">
                  Captain (2x)
                </div>
              )}

              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-white/10 to-black border border-white/10 flex items-center justify-center font-black text-lg text-white shadow-inner shrink-0">
                    {w.avatarInitials}
                  </div>
                  <div className="min-w-0 pr-12">
                    <h3 className="font-black text-sm uppercase tracking-tight truncate text-white">{w.name}</h3>
                    <div className="text-[10px] text-white/50 italic truncate">&ldquo;{w.nickname}&rdquo;</div>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded tracking-wider ${tierBadgeColor[w.tier]}`}>
                    {w.tier}
                  </span>
                  <span className="text-xs font-black text-red-500 uppercase font-mono">
                    OVR {w.rating}
                  </span>
                </div>

                {/* Mini Stat Bars */}
                <div className="space-y-1.5 mb-4 bg-black/40 p-2.5 rounded-xl border border-white/5 text-[10px] font-mono">
                  <div className="flex justify-between items-center">
                    <span className="text-white/40">PWR: {w.stats.power}</span>
                    <div className="w-16 bg-white/10 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-red-500 h-full" style={{ width: `${w.stats.power}%` }} />
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/40">AGI: {w.stats.agility}</span>
                    <div className="w-16 bg-white/10 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-orange-500 h-full" style={{ width: `${w.stats.agility}%` }} />
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/40">TEC: {w.stats.technique}</span>
                    <div className="w-16 bg-white/10 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-blue-500 h-full" style={{ width: `${w.stats.technique}%` }} />
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/40">CHA: {w.stats.charisma}</span>
                    <div className="w-16 bg-white/10 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-purple-500 h-full" style={{ width: `${w.stats.charisma}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Economy & Actions Footer */}
              <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono font-bold text-green-400">${w.cost.toLocaleString()}</span>
                  <span className={`text-[10px] font-mono ${pricePos ? 'text-green-400' : 'text-red-400'}`}>
                    {pricePos ? '+' : ''}${w.priceChange.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[11px] font-bold text-white/80">
                  <span>Season Pts:</span>
                  <span className="text-orange-400 font-mono">{w.seasonPoints}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    onClick={() => onSetCaptain(w.id)}
                    disabled={isCap}
                    className={`py-1.5 rounded text-[10px] font-black uppercase tracking-tighter transition-all cursor-pointer ${
                      isCap
                        ? 'bg-yellow-500/20 text-yellow-500 cursor-default'
                        : 'bg-white/10 hover:bg-yellow-500 hover:text-black text-white/80'
                    }`}
                  >
                    {isCap ? 'Captain' : 'Make Capt'}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Release ${w.name} and return $${w.cost.toLocaleString()} to your budget?`)) {
                        onSellWrestler(w.id);
                      }
                    }}
                    className="py-1.5 bg-red-500/10 hover:bg-red-600 text-red-400 hover:text-white rounded text-[10px] font-black uppercase tracking-tighter transition-all cursor-pointer"
                  >
                    Release
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Empty Slots Placedholders */}
        {Array.from({ length: emptySlots }).map((_, i) => (
          <div
            key={`empty_${i}`}
            onClick={() => onSelectTab('market')}
            className="border-2 border-dashed border-white/10 hover:border-red-500/50 bg-white/[0.02] hover:bg-white/5 rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-all min-h-[340px] cursor-pointer group"
          >
            <div className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-2xl font-black text-white/30 group-hover:text-red-500 group-hover:scale-110 transition-all mb-3">
              +
            </div>
            <div className="text-xs font-black uppercase tracking-wider text-white/40 group-hover:text-white">
              Empty Roster Slot #{activeWrestlers.length + i + 1}
            </div>
            <div className="text-[10px] text-white/30 mt-1">Click to sign talent</div>
          </div>
        ))}
      </div>
    </section>
  );
}
