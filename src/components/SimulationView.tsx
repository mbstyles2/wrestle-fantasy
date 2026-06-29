import { useState } from 'react';
import { SimulatedMatch, UserStable, MatchType } from '../types';

interface SimulationViewProps {
  lastMatch: SimulatedMatch | null;
  onSimulate: () => SimulatedMatch;
  stable: UserStable;
  matchTypes: MatchType[];
  currentWeek: number;
}

export function SimulationView({ lastMatch, onSimulate, stable, matchTypes, currentWeek }: SimulationViewProps) {
  const [simulating, setSimulating] = useState(false);

  const handleSimulateClick = () => {
    setSimulating(true);
    setTimeout(() => {
      onSimulate();
      setSimulating(false);
    }, 600);
  };

  const currentMatch = lastMatch;
  const p1 = currentMatch?.userWrestler || {
    id: 'cody_rhodes',
    name: 'Cody Rhodes',
    rating: 94,
    avatarInitials: 'CR',
    tier: 'Main Eventer' as const
  };
  const p2 = currentMatch?.opponentWrestler || {
    id: 'seth_rollins',
    name: 'Seth Rollins',
    rating: 92,
    avatarInitials: 'SR',
    tier: 'Main Eventer' as const
  };
  const matchType = currentMatch?.matchType || matchTypes[0];

  const teamStrength = 842.5 + (stable.totalPoints % 100);

  return (
    <section className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto min-w-0">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight italic">Match Simulation Arena</h2>
          <p className="text-xs text-white/60">
            Dice rolls (1-20) + OVR ratings + Stable bonuses determine weekly fantasy outcome.
          </p>
        </div>
        <button
          onClick={handleSimulateClick}
          disabled={simulating}
          className="px-6 py-3 bg-gradient-to-r from-red-600 to-orange-500 text-white font-black text-sm uppercase tracking-wider rounded-xl shadow-[0_0_20px_rgba(239,68,68,0.5)] hover:brightness-110 active:scale-95 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
        >
          {simulating ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Simulating Week {currentWeek + 1}...
            </>
          ) : (
            <>Simulate Week {currentWeek + 1} &rarr;</>
          )}
        </button>
      </div>

      {/* Main Hero Simulation Card */}
      <div className="bg-gradient-to-b from-white/10 via-black/40 to-black/80 border border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl shrink-0">
        <div className="absolute top-4 left-4 text-[10px] font-bold uppercase tracking-[0.2em] bg-red-600 px-2.5 py-1 rounded shadow">
          {simulating ? 'Dice Rolling...' : `Week ${currentMatch ? currentMatch.week : currentWeek} Result`}
        </div>

        <div className="absolute top-4 right-4 text-[10px] font-mono text-white/40 uppercase">
          Modifier: +{matchType.modifierStat.toUpperCase()}
        </div>

        <div className="flex items-center justify-center gap-6 md:gap-16 mt-6 w-full max-w-3xl">
          {/* P1 (User) */}
          <div className={`text-center flex-1 transition-transform duration-500 ${simulating ? 'scale-95 opacity-80' : ''}`}>
            <div className="w-28 h-28 md:w-36 md:h-36 mx-auto rounded-full border-4 border-red-500 p-1 mb-4 shadow-[0_0_25px_rgba(239,68,68,0.3)] relative">
              <div className="w-full h-full bg-gradient-to-br from-red-900/60 to-black rounded-full flex items-center justify-center font-black text-4xl text-white">
                {p1.avatarInitials}
              </div>
              {currentMatch?.isCaptain && (
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-yellow-400 text-black text-[10px] font-black px-2 py-0.5 rounded-full shadow uppercase tracking-tighter">
                  2x CAPTAIN
                </span>
              )}
            </div>
            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight truncate">{p1.name}</h3>
            <div className="text-xs text-red-500 font-bold uppercase">Rated {p1.rating}</div>
            {currentMatch && (
              <div className="mt-2 text-sm font-mono bg-white/5 py-1 rounded border border-white/5">
                Roll: <span className="text-green-400 font-bold">{currentMatch.userRoll}</span> • Tot: <span className="text-white font-black">{currentMatch.userTotalScore}</span>
              </div>
            )}
          </div>

          {/* VS & Match Badge */}
          <div className="flex flex-col items-center shrink-0">
            <div className={`text-4xl md:text-6xl font-black italic mb-3 transition-colors ${
              currentMatch?.winnerId === p1.id ? 'text-red-500 drop-shadow-[0_0_15px_#ef4444]' : 
              currentMatch?.winnerId === p2.id ? 'text-blue-500 drop-shadow-[0_0_15px_#3b82f6]' : 'text-white/20'
            }`}>
              VS
            </div>
            <div className="px-4 py-1 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg text-center">
              {matchType.name}
            </div>
            <div className="text-[10px] text-orange-400 mt-1 font-bold">
              {matchType.excitementMultiplier}x Excitement
            </div>
          </div>

          {/* P2 (Opponent) */}
          <div className={`text-center flex-1 transition-transform duration-500 ${simulating ? 'scale-95 opacity-80' : ''}`}>
            <div className="w-28 h-28 md:w-36 md:h-36 mx-auto rounded-full border-4 border-blue-500 p-1 mb-4 shadow-[0_0_25px_rgba(59,130,246,0.3)]">
              <div className="w-full h-full bg-gradient-to-br from-blue-900/60 to-black rounded-full flex items-center justify-center font-black text-4xl text-white">
                {p2.avatarInitials}
              </div>
            </div>
            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight truncate">{p2.name}</h3>
            <div className="text-xs text-blue-400 font-bold uppercase">Rated {p2.rating}</div>
            {currentMatch && (
              <div className="mt-2 text-sm font-mono bg-white/5 py-1 rounded border border-white/5">
                Roll: <span className="text-blue-400 font-bold">{currentMatch.opponentRoll}</span> • Tot: <span className="text-white font-black">{currentMatch.opponentTotalScore}</span>
              </div>
            )}
          </div>
        </div>

        {/* Dice Log / Match Sequence */}
        <div className="mt-8 w-full max-w-xl bg-black/60 rounded-xl border border-white/10 p-4 shadow-inner">
          <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/5">
            <span className="text-[10px] font-bold uppercase text-white/40 tracking-widest">Match Sequence Log</span>
            <span className="text-[10px] font-mono text-green-400">
              {currentMatch ? `+${currentMatch.pointsEarned} FANTASY PTS EARNED` : 'SIMULATION STANDBY'}
            </span>
          </div>

          <div className="space-y-2 font-mono text-xs">
            {currentMatch ? (
              currentMatch.log.map((logItem) => (
                <div key={logItem.id} className="flex items-start gap-3 bg-white/5 p-2 rounded">
                  <span className="text-white/30 text-[10px] shrink-0 pt-0.5">{logItem.timestamp}</span>
                  <span className={`flex-1 ${logItem.colorClass}`}>{logItem.text}</span>
                </div>
              ))
            ) : (
              <>
                <div className="text-[11px] flex justify-between text-white/50">
                  <span>[00:00] Initializing simulation engine...</span>
                  <span className="text-green-400">READY</span>
                </div>
                <div className="text-[11px] flex justify-between text-white/50">
                  <span>[00:02] Awaiting Manager decision to commence Week {currentWeek + 1}...</span>
                  <span className="text-yellow-400">STANDBY</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/5 p-5 rounded-xl border border-white/5 hover:border-white/10 transition-colors relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 text-6xl font-black text-white/5 pointer-events-none">PWR</div>
          <div className="text-[10px] uppercase text-white/40 font-bold tracking-widest mb-1">Total Team Strength</div>
          <div className="text-3xl font-black">{teamStrength.toFixed(1)}</div>
          <div className="text-[11px] text-green-400 mt-1 font-mono">+12% vs. AI League Bot Avg</div>
        </div>

        <div className="bg-white/5 p-5 rounded-xl border border-white/5 hover:border-white/10 transition-colors relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 text-6xl font-black text-white/5 pointer-events-none">RNK</div>
          <div className="text-[10px] uppercase text-white/40 font-bold tracking-widest mb-1">Global League Rank</div>
          <div className="text-3xl font-black text-yellow-400">#142</div>
          <div className="text-[11px] text-white/60 mt-1">Top 2% Globally • {stable.totalPoints.toLocaleString()} Total Pts</div>
        </div>

        <div className="bg-white/5 p-5 rounded-xl border border-white/5 hover:border-white/10 transition-colors relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 text-6xl font-black text-white/5 pointer-events-none">CAP</div>
          <div className="text-[10px] uppercase text-white/40 font-bold tracking-widest mb-1">Upcoming PPV Event</div>
          <div className="text-3xl font-black text-orange-500">Royal Rumble</div>
          <div className="text-[11px] text-white/60 mt-1 uppercase font-bold tracking-wider">Wildcard Open</div>
        </div>
      </div>

      {/* Match Types Reference Card */}
      <div className="bg-white/5 p-5 rounded-xl border border-white/10">
        <h3 className="text-xs font-bold uppercase text-white/60 tracking-widest mb-3">
          Match Types &amp; Stat Modifiers Reference
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {matchTypes.map((mt) => (
            <div key={mt.id} className="bg-black/30 p-3 rounded-lg border border-white/5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-white">{mt.name}</span>
                <span className="text-[10px] font-mono text-orange-400">{mt.excitementMultiplier}x</span>
              </div>
              <p className="text-[10px] text-white/50 mb-2 leading-relaxed">{mt.description}</p>
              <div className="text-[9px] font-mono uppercase bg-white/10 text-white px-2 py-0.5 rounded inline-block">
                Favors: {mt.modifierStat}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
