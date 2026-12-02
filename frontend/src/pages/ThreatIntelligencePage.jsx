import { useEffect, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  BarChart3,
  CheckCircle2,
  Clock,
  Compass,
  PieChart,
  RefreshCw,
  Shield,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { dashboardApi } from '../api/dashboardApi';

export default function ThreatIntelligencePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadAnalytics() {
    try {
      setLoading(true);
      setError('');
      const res = await dashboardApi.getAnalytics();
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-400">
        <Activity className="w-8 h-8 animate-spin mx-auto text-cyan-400 mb-2" />
        <p className="font-mono text-sm">Aggregating real-time MongoDB operational telemetry...</p>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const threats = data?.threatDistribution || {};
  const categories = data?.categoryDistribution || {};

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-1">
            <BarChart3 className="w-4 h-4" /> Real-Time Telemetry Hub
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Threat Intelligence & Workload Analytics</h1>
          <p className="text-slate-400 text-sm mt-1">
            Computed live from MongoDB database aggregations — zero hardcoded numbers or simulated metrics.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-cyan-300 rounded-lg text-sm font-semibold border border-slate-700 transition"
        >
          <RefreshCw className="w-4 h-4" /> Refresh Telemetry
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-300 text-sm">
          {error}
        </div>
      )}

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono mb-2">
            <span>ACTIVE OPERATIONS</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{kpis.activeMissions || 0}</div>
          <div className="text-xs text-slate-500 mt-1">
            Out of {kpis.totalMissions || 0} total · <span className="text-rose-400">{kpis.failedMissions || 0} failed</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono mb-2">
            <span>HERO UTILIZATION</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{kpis.heroUtilization || 0}%</div>
          <div className="text-xs text-slate-500 mt-1">{kpis.onMissionHeroes || 0} / {kpis.totalHeroes || 0} heroes deployed</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono mb-2">
            <span>RESOLUTION RATE</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{kpis.resolutionRate || 0}%</div>
          <div className="text-xs text-slate-500 mt-1">{kpis.completedMissions || 0} operations resolved</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono mb-2">
            <span>ROSTER RESERVE</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{kpis.availableHeroes || 0}</div>
          <div className="text-xs text-slate-500 mt-1">{kpis.restingHeroes || 0} currently resting</div>
        </div>
      </div>

      {/* Threat Distribution & Emergency Category Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Threat Level Distribution */}
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-rose-400" /> Threat Level Distribution
          </h2>
          <div className="space-y-3">
            {[
              { label: 'Omega Threat', count: threats.omega || 0, color: 'bg-rose-500', text: 'text-rose-400' },
              { label: 'High Threat', count: threats.high || 0, color: 'bg-orange-500', text: 'text-orange-400' },
              { label: 'Moderate Threat', count: threats.moderate || 0, color: 'bg-amber-500', text: 'text-amber-400' },
              { label: 'Low Threat', count: threats.low || 0, color: 'bg-emerald-500', text: 'text-emerald-400' },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className={`font-semibold ${item.text}`}>{item.label}</span>
                  <span className="font-mono font-bold text-slate-300">{item.count} missions</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`${item.color} h-full rounded-full transition-all duration-500`}
                    style={{ width: `${kpis.totalMissions > 0 ? (item.count / kpis.totalMissions) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Category Distribution */}
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <PieChart className="w-5 h-5 text-cyan-400" /> Emergency Protocols Breakdown
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Fire Containment', count: categories.fire || 0, color: 'border-orange-500/40 text-orange-300' },
              { label: 'City Under Attack', count: categories.attack || 0, color: 'border-rose-500/40 text-rose-300' },
              { label: 'Flood Rescue', count: categories.flood || 0, color: 'border-blue-500/40 text-blue-300' },
              { label: 'Tech Mainframe Crisis', count: categories.tech || 0, color: 'border-cyan-500/40 text-cyan-300' },
              { label: 'Medical Emergency', count: categories.medical || 0, color: 'border-emerald-500/40 text-emerald-300' },
              { label: 'Other Incidents', count: categories.other || 0, color: 'border-slate-700 text-slate-300' },
            ].map((cat) => (
              <div key={cat.label} className={`p-3 bg-slate-950/70 border ${cat.color} rounded-xl`}>
                <div className="text-[11px] text-slate-400 font-mono truncate">{cat.label}</div>
                <div className="text-2xl font-bold mt-1">{cat.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
