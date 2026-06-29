import { useState } from 'react';
import { CareerSimState, Wrestler } from '../types';

interface CareerSimViewProps {
  careerSim: CareerSimState;
  wrestlers: Wrestler[];
  onStartCareer: (wrestlerId: string) => void;
  onAdvanceWeek: () => void;
  onToggleAuto: () => void;
}

export function CareerSimView({ careerSim, wrestlers, onStartCareer, onAdvanceWeek, onToggleAuto }: CareerSimViewProps) {
  const [selectedWrestlerId, setSelectedWrestlerId] = useState<string>('cody_rhodes');

  const activeW = wrestlers.find((w) => w.id === careerSim.wrestlerId) || wrestlers[0];
  const percent = Math.round((careerSim.currentWeek / 52) * 100);

  return (
    <section className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto min-w-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight italic">52-Week Career Sim Engine</h2>
          <p className="text-xs text-white/60">
            Simulate a superstar&rsquo;s entire calendar year in ~2 minutes. Watch weekly promos, rivalries, injuries, and championship matches unfold.
          </p>
        </div>

        {careerSim.inProgress && (
          <div className="flex items-center gap-3 bg-black/60 p-2 rounded-xl border border-white/10">
            <button
              onClick={onToggleAuto}
              className={`px-4 py-2 font-black text-xs uppercase rounded-lg transition-all cursor-pointer ${
                careerSim.autoPlay
                  ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.6)] animate-pulse'
                  : 'bg-white text-black hover:bg-orange-500 hover:text-white'
              }`}
            >
              {careerSim.autoPlay ? '⏸ Pause Auto-Sim' : '▶ Auto-Play Sim (2-3m)'}
            </button>
            <button
              onClick={onAdvanceWeek}
              disabled={careerSim.autoPlay}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white font-bold text-xs uppercase rounded-lg transition-colors cursor-pointer"
            >
              + Step 1 Week
            </button>
          </div>
        )}
      </div>

      {/* Mode Launcher if not in progress */}
      {!careerSim.inProgress && !careerSim.completed && (
        <div className="bg-gradient-to-br from-orange-950/40 via-black/60 to-black p-8 rounded-2xl border border-orange-500/30 text-center flex flex-col items-center justify-center max-w-2xl mx-auto my-8">
          <div className="w-20 h-20 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-4xl mb-4">
            🏆
          </div>
          <h3 className="text-xl font-black uppercase tracking-wide text-white mb-2">Commence New Career Sim</h3>
          <p className="text-xs text-white/60 mb-6 max-w-md leading-relaxed">
            Choose any wrestler to simulate their journey through Raw, SmackDown, and 12 Premium Live Events over 52 intense weeks.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-md mb-6">
            <select
              value={selectedWrestlerId}
              onChange={(e) => setSelectedWrestlerId(e.target.value)}
              className="bg-black text-xs font-bold text-white p-3 rounded-xl border border-white/20 flex-1 focus:outline-none focus:border-orange-500 uppercase cursor-pointer"
            >
              {wrestlers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} [{w.tier} • OVR {w.rating}]
                </option>
              ))}
            </select>
            <button
              onClick={() => onStartCareer(selectedWrestlerId)}
              className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-red-600 to-orange-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-[0_0_20px_rgba(249,115,22,0.5)] hover:brightness-110 cursor-pointer shrink-0"
            >
              Start 52-Week Journey &rarr;
            </button>
          </div>
        </div>
      )}

      {/* Active Sim Dashboard */}
      {(careerSim.inProgress || careerSim.completed) && (
        <div className="flex flex-col gap-6">
          {/* Hero Header Card */}
          <div className="bg-gradient-to-r from-black/80 via-black/40 to-black/80 p-6 rounded-2xl border border-white/10 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 p-1 shadow-lg shrink-0 flex items-center justify-center font-black text-3xl text-white">
                {activeW?.avatarInitials || 'W'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-black uppercase text-white tracking-tight">{activeW?.name}</h3>
                  <span className="text-xs font-mono font-black text-orange-400">OVR {activeW?.rating}</span>
                </div>
                <div className="text-xs text-white/50">&ldquo;{activeW?.nickname}&rdquo; • 52-Week Career Arc</div>
                <div className="flex items-center gap-4 mt-2 text-xs font-mono">
                  <span className="text-green-400 font-bold">{careerSim.wins} Wins</span>
                  <span className="text-red-400 font-bold">{careerSim.losses} Losses</span>
                  <span className="text-white/60">Win Rate: {Math.round((careerSim.wins / Math.max(1, careerSim.wins + careerSim.losses)) * 100)}%</span>
                </div>
              </div>
            </div>

            <div className="w-full md:w-80 bg-black/60 p-4 rounded-xl border border-white/10 shrink-0">
              <div className="flex justify-between items-center text-xs font-bold mb-2">
                <span className="text-white/60 uppercase">Season Progress</span>
                <span className="text-orange-400 font-mono">Week {careerSim.currentWeek}/52 ({percent}%)</span>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden mb-3">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-orange-500 transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
              {careerSim.completed ? (
                <button
                  onClick={() => onStartCareer(activeW.id)}
                  className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white font-black text-xs uppercase tracking-wider rounded transition-colors cursor-pointer"
                >
                  Simulate Another Year &rarr;
                </button>
              ) : (
                <div className="text-[10px] text-center text-white/40 font-mono truncate">
                  {careerSim.autoPlay ? '⚡ Fast Sim Active (~150ms/wk)' : 'Manual Step Mode'}
                </div>
              )}
            </div>
          </div>

          {/* Status & Rivalry Badges Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center text-xl shrink-0">
                🔥
              </div>
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-bold text-white/40">Active Rivalry</div>
                <div className="text-sm font-black text-white truncate">{careerSim.rivalName || 'None'}</div>
              </div>
            </div>

            <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center text-xl shrink-0">
                👑
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] uppercase font-bold text-white/40">Championships Won</div>
                <div className="text-xs font-black text-yellow-400 truncate">
                  {careerSim.titlesHeld.length > 0 ? careerSim.titlesHeld.join(', ') : 'Chasing Gold'}
                </div>
              </div>
            </div>

            <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl shrink-0 ${careerSim.injuryWeeks > 0 ? 'bg-red-600/30' : 'bg-green-500/20'}`}>
                {careerSim.injuryWeeks > 0 ? '🩹' : '💪'}
              </div>
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-bold text-white/40">Physical Condition</div>
                <div className={`text-sm font-black truncate ${careerSim.injuryWeeks > 0 ? 'text-red-400' : 'text-green-400'}`}>
                  {careerSim.injuryWeeks > 0 ? `Injured (${careerSim.injuryWeeks}w left)` : '100% Healthy'}
                </div>
              </div>
            </div>
          </div>

          {/* Event Stream Log */}
          <div className="bg-black/40 rounded-2xl border border-white/10 p-5">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/80 mb-4 pb-2 border-b border-white/10 flex justify-between items-center">
              <span>Weekly Chronicles Stream Log</span>
              <span className="text-[10px] font-mono text-orange-400">Latest First</span>
            </h3>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {careerSim.logs.map((log, index) => {
                const iconMap: Record<string, string> = {
                  win: '✅',
                  loss: '❌',
                  title: '🏆',
                  injury: '💥',
                  rivalry: '⚔️',
                  promo: '🎙️',
                  training: '🏋️‍♂️',
                };
                const colMap: Record<string, string> = {
                  win: 'border-green-600/60 bg-green-950/10',
                  loss: 'border-red-600/60 bg-red-950/10',
                  title: 'border-yellow-500 bg-yellow-950/20 text-yellow-300',
                  injury: 'border-orange-600/80 bg-orange-950/20',
                  rivalry: 'border-purple-600/60 bg-purple-950/10',
                  promo: 'border-blue-600/60 bg-blue-950/10',
                  training: 'border-white/20 bg-white/5',
                };

                return (
                  <div
                    key={`${log.week}_${index}`}
                    className={`p-3.5 rounded-xl border-l-4 flex items-start gap-3 transition-all animate-fadeIn ${colMap[log.outcomeType] || 'border-white/20'}`}
                  >
                    <span className="text-lg shrink-0 pt-0.5">{iconMap[log.outcomeType] || '📌'}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-black text-xs uppercase tracking-wider text-white">
                          Week {log.week}: {log.title}
                        </span>
                        {log.ratingChange && (
                          <span className="text-[10px] font-mono font-bold bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded">
                            +{log.ratingChange} OVR
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-white/70 leading-relaxed">{log.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
