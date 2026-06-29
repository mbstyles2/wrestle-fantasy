import { Wrestler, CareerSimState, NavigationTab } from '../types';

interface RightSidebarProps {
  wrestlers: Wrestler[];
  careerSim: CareerSimState;
  onSelectTab: (tab: NavigationTab) => void;
}

export function RightSidebar({ wrestlers, careerSim, onSelectTab }: RightSidebarProps) {
  // Find top price surges or hot wrestlers
  const marketTrends = [...wrestlers]
    .sort((a, b) => Math.abs(b.priceChange) - Math.abs(a.priceChange))
    .slice(0, 4);

  const careerPercent = Math.round((careerSim.currentWeek / 52) * 100);
  const activeWrestler = wrestlers.find((w) => w.id === careerSim.wrestlerId) || wrestlers[0];

  return (
    <aside className="w-72 border-l border-white/5 bg-black/20 p-4 flex flex-col gap-6 shrink-0 overflow-y-auto">
      {/* Market Trends */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase text-white/40 tracking-widest">Market Trends</h2>
          <button
            onClick={() => onSelectTab('market')}
            className="text-[10px] text-white/40 hover:text-white uppercase font-mono cursor-pointer"
          >
            Market &rarr;
          </button>
        </div>

        <div className="space-y-3">
          {marketTrends.map((w) => {
            const isPos = w.priceChange >= 0;
            return (
              <div
                key={w.id}
                onClick={() => onSelectTab('market')}
                className="flex items-center gap-3 p-2 rounded bg-white/5 hover:bg-white/10 transition-colors cursor-pointer border border-white/5"
              >
                <div className="w-10 h-10 bg-white/10 rounded flex items-center justify-center font-bold text-xs shrink-0 text-white/80">
                  {w.avatarInitials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold uppercase truncate">{w.name}</div>
                  <div className={`text-[10px] font-mono ${isPos ? 'text-green-400' : 'text-red-400'}`}>
                    {isPos ? '+' : ''}${w.priceChange.toLocaleString()} {w.status === 'Hot' ? '(Hot)' : w.status === 'Injured' ? '(Injured)' : ''}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Standings Snapshot */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase text-white/40 tracking-widest">League Leaders</h2>
        <div className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-2 text-xs">
          <div className="flex justify-between items-center text-white/80 pb-1 border-b border-white/5 font-bold">
            <span>#1 Bloodline Dynasty</span>
            <span className="text-red-400 font-mono">14,850 pts</span>
          </div>
          <div className="flex justify-between items-center text-white/80 pb-1 border-b border-white/5 font-bold">
            <span>#2 Kings of the Ring</span>
            <span className="text-orange-400 font-mono">14,620 pts</span>
          </div>
          <div className="flex justify-between items-center text-green-400 font-black pt-0.5">
            <span>#142 Apex Predators (You)</span>
            <span className="font-mono">11,250 pts</span>
          </div>
        </div>
      </div>

      {/* Career Simulation Progress */}
      <div className="mt-auto bg-white/5 p-4 rounded-xl border border-white/10 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />
        <h2 className="text-xs font-bold uppercase text-white/60 mb-1 flex items-center justify-between">
          <span>Career Sim</span>
          <span className="text-[9px] font-mono bg-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded uppercase">
            {careerSim.completed ? 'Finished' : 'Season 2026'}
          </span>
        </h2>
        <div className="text-xs font-black uppercase text-white mb-3 truncate">
          {activeWrestler?.name || 'Wrestler Mode'}
        </div>

        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] text-white/40">Week {careerSim.currentWeek}/52</span>
          <span className="text-[10px] font-bold text-orange-400">{careerPercent}% Complete</span>
        </div>
        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-red-600 to-orange-500 transition-all duration-300"
            style={{ width: `${careerPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 mt-3 text-center text-[10px] font-mono">
          <div className="bg-black/30 py-1 rounded border border-white/5 text-green-400">
            {careerSim.wins} Wins
          </div>
          <div className="bg-black/30 py-1 rounded border border-white/5 text-red-400">
            {careerSim.titlesHeld.length} Titles
          </div>
        </div>

        <button
          onClick={() => onSelectTab('career')}
          className="w-full mt-4 py-2 bg-white text-black text-[11px] font-black uppercase tracking-tighter rounded hover:bg-gradient-to-r hover:from-red-600 hover:to-orange-500 hover:text-white transition-all shadow cursor-pointer"
        >
          {careerSim.completed ? 'Review Career' : 'Open Simulation'}
        </button>
      </div>
    </aside>
  );
}
