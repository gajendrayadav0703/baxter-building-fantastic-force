import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Bell, Compass, Radio, RefreshCw, ShieldAlert, Terminal } from 'lucide-react';
import { dashboardApi } from '../api/dashboardApi';

export default function SignalHubPage() {
  const navigate = useNavigate();
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadSignals() {
    try {
      setLoading(true);
      const res = await dashboardApi.getSignals();
      setSignals(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSignals();
  }, []);

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-1">
            <Radio className="w-4 h-4 animate-pulse" /> Sub-Space Communications
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Signal Hub & Tactical Dispatch Wire</h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time emergency signals, hero field telemetry, and incident notifications across all Manhattan sectors.
          </p>
        </div>

        <button
          onClick={loadSignals}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-cyan-300 rounded-lg text-sm font-semibold border border-slate-700 transition"
        >
          <RefreshCw className="w-4 h-4" /> Scan Frequencies
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-slate-400">
          <Activity className="w-8 h-8 animate-spin mx-auto text-cyan-400 mb-2" />
          <p className="font-mono text-sm">Decoding incoming satellite signals...</p>
        </div>
      ) : signals.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/30 rounded-2xl border border-slate-800/60">
          <Bell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-300">All Sectors Quiet</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
            No active emergency signals on the wire. Operations telemetry will stream here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {signals.map((sig, idx) => (
            <div
              key={idx}
              onClick={() => navigate(`/missions/${sig.missionId}`)}
              className="bg-slate-900/70 border border-slate-800 hover:border-cyan-500/50 p-4 rounded-xl flex items-start justify-between gap-4 transition cursor-pointer group"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-950 rounded-lg border border-slate-800 text-cyan-400 mt-0.5">
                  <Terminal className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">
                      {sig.missionCodename}
                    </span>
                    <span className="text-xs text-white font-semibold">{sig.missionTitle}</span>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">
                      {sig.threatLevel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{sig.message}</p>
                </div>
              </div>

              <div className="text-right text-[11px] font-mono text-slate-500 whitespace-nowrap">
                <div>By: <span className="text-slate-400">{sig.author}</span></div>
                <div>{new Date(sig.timestamp).toLocaleTimeString()}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
