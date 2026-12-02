import { useEffect, useState } from 'react';
import { Activity, Award, Flame, Medal, Shield, Trophy, Users, Zap } from 'lucide-react';
import { dashboardApi } from '../api/dashboardApi';

export default function VanguardLeaderboardPage() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await dashboardApi.getLeaderboard();
        setLeaders(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-6">
      <div className="border-b border-slate-800/80 pb-6">
        <div className="flex items-center gap-2 text-amber-400 text-xs font-mono uppercase tracking-widest mb-1">
          <Trophy className="w-4 h-4" /> Vanguard Honors & Merit
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Vanguard Superhero Leaderboard</h1>
        <p className="text-slate-400 text-sm mt-1">
          Honoring the most active, resilient, and effective defenders of New York City across all operations.
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center text-slate-400">
          <Activity className="w-8 h-8 animate-spin mx-auto text-amber-400 mb-2" />
          <p className="font-mono text-sm">Loading vanguard performance metrics...</p>
        </div>
      ) : (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-sm shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/80 text-xs uppercase font-mono text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">Rank</th>
                  <th className="px-6 py-4">Superhero</th>
                  <th className="px-6 py-4">Division Specialization</th>
                  <th className="px-6 py-4">Tactical Rating</th>
                  <th className="px-6 py-4">Power Level</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Resolved / Failed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {leaders.map((hero, idx) => (
                  <tr key={hero._id} className="hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4 font-mono font-bold">
                      {idx === 0 ? (
                        <span className="text-amber-400 flex items-center gap-1.5"><Trophy className="w-4 h-4" /> #1</span>
                      ) : idx === 1 ? (
                        <span className="text-slate-300 flex items-center gap-1.5"><Award className="w-4 h-4" /> #2</span>
                      ) : idx === 2 ? (
                        <span className="text-amber-600 flex items-center gap-1.5"><Medal className="w-4 h-4" /> #3</span>
                      ) : (
                        `#${idx + 1}`
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-white">{hero.codename}</div>
                      <div className="text-xs text-slate-500">{hero.realName}</div>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-cyan-300">
                      {hero.divisionRole}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold">
                      <span className={`${(hero.rating ?? 95) >= 80 ? 'text-emerald-400' : (hero.rating ?? 95) >= 60 ? 'text-amber-300' : 'text-rose-400'}`}>
                        {hero.rating ?? 95} / 100
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-slate-200">
                      {hero.powerLevel} / 100
                    </td>
                    <td className="px-6 py-4 capitalize text-xs">
                      <span className={`px-2 py-0.5 rounded-full ${
                        hero.availabilityStatus === 'available' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-cyan-500/20 text-cyan-300'
                      }`}>
                        {hero.availabilityStatus?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-extrabold text-amber-300 text-base">
                      {hero.missionsCompleted || 0}
                      {(hero.missionsFailed || 0) > 0 && (
                        <span className="text-xs text-rose-400 ml-1">/ {hero.missionsFailed}F</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
