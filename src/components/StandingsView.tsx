import { LeaderboardEntry, UserStable } from '../types';

interface StandingsViewProps {
  leaderboard: LeaderboardEntry[];
  stable: UserStable;
}

export function StandingsView({ leaderboard, stable }: StandingsViewProps) {
  // Check if user is in leaderboard list or append if not
  const userRankEntry = leaderboard.find((l) => l.isUser) || {
    id: 'user_self',
    rank: 142,
    rankChange: 4,
    managerName: stable.managerName,
    stableName: stable.name,
    totalPoints: stable.totalPoints,
    teamStrength: 842.5,
    teamValue: stable.budget + 11100000,
    isUser: true,
  };

  const top10 = leaderboard.slice(0, 10);

  return (
    <section className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto min-w-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight italic">Global League Standings</h2>
          <p className="text-xs text-white/60">
            Rankings of all fantasy managers worldwide based on accumulated match simulation points.
          </p>
        </div>

        <div className="bg-gradient-to-r from-green-950/40 to-black p-3.5 rounded-xl border border-green-500/30 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center font-black text-green-400 text-sm">
            #{userRankEntry.rank}
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-green-400">Your Global Standing</div>
            <div className="text-xs font-bold text-white">
              {stable.name} • <span className="font-mono text-green-300">{stable.totalPoints.toLocaleString()} pts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Podium Top 3 Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {top10.slice(0, 3).map((entry) => {
          const isGold = entry.rank === 1;
          const isSilver = entry.rank === 2;
          const badgeCol = isGold ? 'border-yellow-500 bg-yellow-950/20 text-yellow-400' : isSilver ? 'border-slate-400 bg-slate-900/40 text-slate-300' : 'border-amber-700 bg-amber-950/20 text-amber-500';

          return (
            <div
              key={entry.id}
              className={`p-6 rounded-2xl border-2 flex flex-col items-center text-center relative overflow-hidden ${badgeCol}`}
            >
              <div className="text-4xl font-black mb-2">#{entry.rank}</div>
              <h3 className="font-black text-base uppercase tracking-wider text-white">{entry.stableName}</h3>
              <div className="text-xs text-white/60 mb-4">Mgr: {entry.managerName}</div>
              <div className="text-2xl font-mono font-black text-white">{entry.totalPoints.toLocaleString()}</div>
              <div className="text-[10px] uppercase font-bold mt-1 opacity-75">Fantasy Points</div>
            </div>
          );
        })}
      </div>

      {/* Full Leaderboard Table */}
      <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden shadow-xl">
        <div className="p-4 bg-black/40 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-widest text-white/80">Global Division Top Standings</h3>
          <span className="text-[10px] font-mono text-white/40">Updated Live After Week Sims</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase font-bold text-white/40 bg-black/20">
                <th className="py-3 px-4 w-16 text-center">Rank</th>
                <th className="py-3 px-4">Fantasy Stable Name</th>
                <th className="py-3 px-4">Manager</th>
                <th className="py-3 px-4 text-right">Team Rating</th>
                <th className="py-3 px-4 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs font-medium">
              {top10.map((item) => {
                const isUser = item.isUser;
                const change = item.rankChange;

                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${isUser ? 'bg-red-600/20 border-l-4 border-red-500 font-bold' : 'hover:bg-white/5'}`}
                  >
                    <td className="py-3.5 px-4 text-center font-mono">
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="font-black">#{item.rank}</span>
                        {change > 0 && <span className="text-green-400 text-[10px]" title={`Up ${change} spots`}>&#9650;{change}</span>}
                        {change < 0 && <span className="text-red-400 text-[10px]" title={`Down ${Math.abs(change)} spots`}>&#9660;{Math.abs(change)}</span>}
                        {change === 0 && <span className="text-white/20 text-[10px]">&bull;</span>}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold text-sm uppercase">{item.stableName}</span>
                        {isUser && <span className="text-[9px] bg-red-600 text-white font-black px-1.5 py-0.5 rounded uppercase">YOU</span>}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-white/60">{item.managerName}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-white/80">{item.teamStrength.toFixed(1)}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-orange-400 text-sm">
                      {item.totalPoints.toLocaleString()}
                    </td>
                  </tr>
                );
              })}

              {/* Insert user row separator if user is below top 10 */}
              {!top10.some((t) => t.isUser) && (
                <>
                  <tr className="bg-black/40">
                    <td colSpan={5} className="py-2 text-center text-[10px] font-mono text-white/30 tracking-widest">
                      &bull; &bull; &bull; 131 MANAGERS OMITTED &bull; &bull; &bull;
                    </td>
                  </tr>
                  <tr className="bg-red-600/20 border-l-4 border-red-500 font-bold">
                    <td className="py-3.5 px-4 text-center font-mono">
                      <span className="font-black">#{userRankEntry.rank}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold text-sm uppercase">{userRankEntry.stableName}</span>
                        <span className="text-[9px] bg-red-600 text-white font-black px-1.5 py-0.5 rounded uppercase">YOU</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-white/60">{userRankEntry.managerName}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-white/80">{userRankEntry.teamStrength.toFixed(1)}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-orange-400 text-sm">
                      {userRankEntry.totalPoints.toLocaleString()}
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
