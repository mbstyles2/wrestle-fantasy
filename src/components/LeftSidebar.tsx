import { Wrestler, UserStable, NavigationTab } from '../types';

interface LeftSidebarProps {
  stable: UserStable;
  wrestlers: Wrestler[];
  onSelectTab: (tab: NavigationTab) => void;
  onToggleWildcard: () => void;
}

export function LeftSidebar({ stable, wrestlers, onSelectTab, onToggleWildcard }: LeftSidebarProps) {
  const activeMembers = stable.wrestlerIds
    .map((id) => wrestlers.find((w) => w.id === id))
    .filter((w): w is Wrestler => w !== undefined);

  const displayedMembers = activeMembers.slice(0, 5);
  const remainingCount = Math.max(0, stable.wrestlerIds.length - 5);

  const tierColors: Record<string, string> = {
    'Main Eventer': 'border-red-600 text-red-500',
    'Upper Mid-Card': 'border-orange-500 text-orange-400',
    'Mid-Card': 'border-blue-600 text-blue-400',
    'Rising Star': 'border-green-600 text-green-400',
    'Tag Specialist': 'border-purple-600 text-purple-400',
    'Lower Card': 'border-white/30 text-white/70',
  };

  return (
    <aside className="w-72 border-r border-white/5 bg-black/20 p-4 flex flex-col gap-4 shrink-0 overflow-y-auto">
      <div className="flex justify-between items-center">
        <h2 className="text-xs font-bold uppercase text-white/40 tracking-widest">
          Active Stable ({stable.wrestlerIds.length}/10)
        </h2>
        <button
          onClick={() => onSelectTab('stable')}
          className="text-[10px] bg-white/10 px-2 py-1 rounded hover:bg-white/20 uppercase font-bold text-white transition-colors cursor-pointer"
        >
          Manage
        </button>
      </div>

      <div className="flex-1 overflow-hidden space-y-2">
        {displayedMembers.length === 0 ? (
          <div className="p-6 text-center border border-dashed border-white/10 rounded-lg text-xs text-white/40">
            No wrestlers signed. Visit the Market to build your stable!
          </div>
        ) : (
          displayedMembers.map((w) => {
            const isCap = stable.captainId === w.id;
            const borderCol = tierColors[w.tier]?.split(' ')[0] || 'border-red-600';
            const textCol = tierColors[w.tier]?.split(' ')[1] || 'text-red-500';

            return (
              <div
                key={w.id}
                onClick={() => onSelectTab('stable')}
                className={`bg-white/5 border-l-4 ${borderCol} p-3 flex items-center justify-between group hover:bg-white/10 transition-colors cursor-pointer rounded-r`}
              >
                <div className="overflow-hidden pr-2">
                  <div className="text-sm font-bold truncate flex items-center gap-1.5">
                    {w.name}
                    {isCap && (
                      <span className="text-[9px] bg-yellow-500 text-black font-black px-1 rounded uppercase tracking-tighter shadow">
                        C
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-white/40 truncate">
                    {w.tier} • Rated {w.rating}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className={`text-sm font-bold ${textCol}`}>{w.seasonPoints} pts</div>
                </div>
              </div>
            );
          })
        )}

        {remainingCount > 0 && (
          <div
            onClick={() => onSelectTab('stable')}
            className="bg-white/5 border-l-4 border-white/20 p-3 flex items-center justify-between opacity-60 hover:opacity-100 cursor-pointer transition-opacity rounded-r"
          >
            <div className="text-xs font-medium uppercase italic">+ {remainingCount} more stable members</div>
            <span className="text-[10px] text-white/40 font-mono">View All</span>
          </div>
        )}
      </div>

      {/* Wildcard Status Card */}
      <div className="mt-auto bg-gradient-to-r from-purple-900/40 via-purple-900/20 to-transparent p-4 rounded-lg border border-purple-500/30 relative overflow-hidden">
        <div className="flex justify-between items-start mb-1">
          <div className="text-xs font-bold uppercase text-purple-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
            Wildcard {stable.wildcardActive ? 'Active' : 'Ready'}
          </div>
          <button
            onClick={onToggleWildcard}
            className={`text-[9px] font-black uppercase px-2 py-0.5 rounded cursor-pointer transition-colors ${
              stable.wildcardActive
                ? 'bg-purple-500 text-white shadow-[0_0_10px_rgba(168,85,247,0.8)]'
                : 'bg-white/10 hover:bg-white/20 text-purple-300'
            }`}
          >
            {stable.wildcardActive ? 'ON' : 'OFF'}
          </button>
        </div>
        <p className="text-[10px] text-white/60 leading-relaxed">
          {stable.wildcardActive
            ? 'Unlimited free roster swaps enabled for this week without penalty points!'
            : 'Activate Wildcard to rebuild or swap multiple wrestlers without transfer budget deduction.'}
        </p>
      </div>
    </aside>
  );
}
