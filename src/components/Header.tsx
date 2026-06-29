import { NavigationTab } from '../types';
import { INITIAL_BUDGET } from '../data/initialData';

interface HeaderProps {
  currentTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  budget: number;
  managerName: string;
  onResetData: () => void;
  onLogout: () => void;
}

export function Header({ currentTab, onSelectTab, budget, managerName, onResetData, onLogout }: HeaderProps) {
  const navItems: { id: NavigationTab; label: string }[] = [
    { id: 'stable', label: 'Stable' },
    { id: 'market', label: 'Market' },
    { id: 'simulation', label: 'Simulation' },
    { id: 'standings', label: 'Standings' },
    { id: 'career', label: 'Career Sim' },
  ];

  const budgetSpent = INITIAL_BUDGET - budget;
  const percentSpent = Math.round((budgetSpent / INITIAL_BUDGET) * 100);

  return (
    <header className="h-16 border-b border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-between px-8 z-20 shrink-0 w-full">
      <div className="flex items-center gap-4">
        <div className="w-8 h-8 bg-gradient-to-br from-red-600 to-orange-500 rounded-sm rotate-45 flex items-center justify-center shadow-[0_0_15px_rgba(239,68,68,0.4)]">
          <span className="-rotate-45 font-black text-xs text-white tracking-tighter">WFL</span>
        </div>
        <div>
          <h1 className="text-xl font-black tracking-tighter italic uppercase bg-gradient-to-r from-white via-white/90 to-white/60 bg-clip-text text-transparent">
            Apex Fantasy League
          </h1>
          <div className="text-[9px] uppercase tracking-widest text-red-500 font-bold -mt-1">
            Season 2026 • Official Manager
          </div>
        </div>
      </div>

      <nav className="flex gap-8 text-xs font-bold uppercase tracking-widest">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`transition-all py-1 relative cursor-pointer ${
                isActive
                  ? 'text-red-500 font-black tracking-widest drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {item.label}
              {isActive && (
                <span className="absolute bottom-[-17px] left-0 right-0 h-[2px] bg-red-500 shadow-[0_0_10px_#ef4444]" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-6">
        <div className="text-right">
          <div className="flex items-center justify-end gap-2">
            <span className="text-[10px] uppercase text-white/40 leading-none">Budget Remaining</span>
            <span className="text-[9px] text-white/30">({100 - percentSpent}% cap)</span>
          </div>
          <div className="text-lg font-mono font-bold text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.3)]">
            ${budget.toLocaleString()}
          </div>
        </div>

        <div className="h-8 w-[1px] bg-white/10" />

        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-xs uppercase font-black text-orange-400 tracking-tight">{managerName || 'User'}</span>
            <span className="text-[8px] text-white/40 tracking-wider uppercase">Active Manager</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                if (confirm('Reset your custom stable roster, points, and career simulation back to default?')) {
                  onResetData();
                }
              }}
              title="Reset Save Data"
              className="text-[9px] bg-white/5 border border-white/10 text-white/60 px-2.5 py-1.5 rounded uppercase font-bold hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
            >
              Reset
            </button>
            <button
              onClick={onLogout}
              title="Logout Account"
              className="text-[9px] bg-red-600/20 border border-red-500/30 text-red-400 px-2.5 py-1.5 rounded uppercase font-black hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
