import { useEffect, useState } from 'react';
import { AlertTriangle, Clock, Plus, RefreshCw, Search, Shield, Sparkles, User, Zap } from 'lucide-react';
import { heroApi } from '../api/heroApi';
import { useAuth } from '../context/AuthContext';

export default function HeroNetworkPage() {
  const { user } = useAuth();
  const [heroes, setHeroes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRestModal, setShowRestModal] = useState(false);
  const [selectedHero, setSelectedHero] = useState(null);
  const [restHours, setRestHours] = useState(4);
  const [restReason, setRestReason] = useState('Post-combat recovery');

  // New hero form state
  const [formData, setFormData] = useState({
    codename: '',
    realName: '',
    divisionRole: 'Tactical Operative',
    powerLevel: 80,
    skills: 'Combat Reflexes:8, Energy Projection:7',
    bio: '',
  });
  const [submitting, setSubmitting] = useState(false);

  async function loadHeroes() {
    try {
      setLoading(true);
      setError('');
      const res = await heroApi.getHeroes({ search, status: statusFilter });
      setHeroes(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load heroes');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHeroes();
  }, [search, statusFilter]);

  async function handleSeedRoster() {
    try {
      setLoading(true);
      await heroApi.seedHeroes();
      await loadHeroes();
    } catch (err) {
      setError(err.message || 'Failed to seed heroes');
      setLoading(false);
    }
  }

  async function handleCreateHero(e) {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError('');

      // Parse skills string "Skill1:8, Skill2:9"
      const parsedSkills = formData.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => {
          const [name, lvl] = s.split(':');
          return { name: name.trim(), level: Number(lvl) || 5 };
        });

      await heroApi.createHero({
        codename: formData.codename,
        realName: formData.realName,
        divisionRole: formData.divisionRole,
        powerLevel: Number(formData.powerLevel),
        skills: parsedSkills,
        bio: formData.bio,
      });

      setShowAddModal(false);
      setFormData({
        codename: '',
        realName: '',
        divisionRole: 'Tactical Operative',
        powerLevel: 80,
        skills: 'Combat Reflexes:8, Energy Projection:7',
        bio: '',
      });
      await loadHeroes();
    } catch (err) {
      setError(err.message || 'Failed to register hero');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleApplyRestWindow(e) {
    e.preventDefault();
    if (!selectedHero) return;
    try {
      setSubmitting(true);
      const startTime = new Date();
      const endTime = new Date(Date.now() + restHours * 60 * 60 * 1000);

      await heroApi.addUnavailability(selectedHero._id, {
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        reason: restReason,
      });

      setShowRestModal(false);
      setSelectedHero(null);
      await loadHeroes();
    } catch (err) {
      setError(err.message || 'Failed to update rest window');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleClearForDuty(hero) {
    try {
      setError('');
      await heroApi.updateHero(hero._id, {
        availabilityStatus: 'available',
        unavailabilityWindows: [],
      });
      await loadHeroes();
    } catch (err) {
      setError(err.message || 'Failed to restore hero availability');
    }
  }

  function getStatusBadge(status) {
    switch (status) {
      case 'available':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">● Available</span>;
      case 'on_mission':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">⚡ On Mission</span>;
      case 'resting':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">⏳ Resting</span>;
      default:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">✖ Unavailable</span>;
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-1">
            <Shield className="w-4 h-4" />
            Vanguard Roster Registry
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Hero Network & Availability</h1>
          <p className="text-slate-400 text-sm mt-1">
            Maintain active superhero profiles, power calibrations, availability windows, and deployment capacity.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user?.role === 'commander' && heroes.length === 0 && (
            <button
              onClick={handleSeedRoster}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-sm font-medium border border-cyan-500/30 transition shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              Seed Fantastic Four
            </button>
          )}

          {user?.role === 'commander' ? (
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-semibold rounded-lg text-sm transition shadow-lg shadow-cyan-500/20"
            >
              <Plus className="w-4 h-4" />
              Register Hero
            </button>
          ) : (
            <span className="text-xs font-mono px-3 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Operative View (Commander Only Mod)
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-300 text-sm flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 backdrop-blur-sm">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by codename, real name, skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {['all', 'available', 'on_mission', 'resting'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-950/40 text-slate-400 hover:text-slate-200 border border-slate-800/60'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}

          <button
            onClick={loadHeroes}
            title="Refresh list"
            className="p-2 rounded-lg bg-slate-950/40 text-slate-400 hover:text-cyan-300 border border-slate-800/60 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Hero Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 bg-slate-900/40 rounded-xl border border-slate-800/50 animate-pulse p-6" />
          ))}
        </div>
      ) : heroes.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/30 rounded-2xl border border-slate-800/60">
          <Shield className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-300">No Heroes Found</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
            Click "Seed Fantastic Four" above to populate the roster with Reed, Sue, Johnny, and Ben!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {heroes.map((hero) => (
            <div
              key={hero._id}
              className="bg-gradient-to-b from-slate-900/90 to-slate-950/90 rounded-2xl border border-slate-800/80 p-5 flex flex-col justify-between hover:border-cyan-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-cyan-950/20 group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-28 h-28 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/10 transition" />

              <div>
                {/* Header & Status */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-lg font-bold text-white group-hover:text-cyan-300 transition">
                      {hero.codename}
                    </h2>
                    <p className="text-xs text-slate-400">{hero.realName}</p>
                  </div>
                  {getStatusBadge(hero.availabilityStatus)}
                </div>

                <div className="text-xs font-mono text-cyan-400/90 bg-cyan-950/30 border border-cyan-800/30 px-2 py-0.5 rounded w-fit mb-3">
                  {hero.divisionRole}
                </div>

                {/* Power Level Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span className="flex items-center gap-1 font-mono">
                      <Zap className="w-3.5 h-3.5 text-amber-400" /> Power Level
                    </span>
                    <span className="font-bold text-slate-200">{hero.powerLevel}/100</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${hero.powerLevel}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>Tactical Rating</span>
                    <span className={`font-bold ${(hero.rating ?? 95) >= 80 ? 'text-emerald-400' : (hero.rating ?? 95) >= 60 ? 'text-amber-300' : 'text-rose-400'}`}>
                      {hero.rating ?? 95}/100
                    </span>
                  </div>
                </div>

                {/* Skills tags */}
                <div className="space-y-1.5 mb-4">
                  <div className="text-xs font-medium text-slate-400">Specializations:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {hero.skills?.slice(0, 3).map((sk, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-slate-950/80 border border-slate-800/80 px-2 py-0.5 rounded text-slate-300"
                      >
                        {sk.name} <span className="text-cyan-400 font-mono text-[10px]">L{sk.level}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">
                  Missions: <strong className="text-slate-300">{hero.missionsCompleted || 0}</strong>
                  {(hero.missionsFailed || 0) > 0 && (
                    <span className="ml-1.5 text-rose-400 font-mono">({hero.missionsFailed} failed)</span>
                  )}
                </span>

                {user?.role === 'commander' ? (
                  <div className="flex items-center gap-2">
                    {(hero.availabilityStatus === 'resting' || hero.availabilityStatus === 'unavailable') && (
                      <button
                        onClick={() => handleClearForDuty(hero)}
                        className="px-2 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-semibold transition"
                      >
                        Clear for Duty
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setSelectedHero(hero);
                        setShowRestModal(true);
                      }}
                      className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-medium transition"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      Rest Window
                    </button>
                  </div>
                ) : (
                  <span className="font-mono text-[11px] text-slate-400">
                    {hero.availabilityStatus === 'available'
                      ? 'Ready for Dispatch'
                      : hero.availabilityStatus === 'on_mission'
                      ? 'Active in Field'
                      : 'In Recovery'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Register New Hero */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <h2 className="text-xl font-bold text-white mb-1">Register Superhero</h2>
            <p className="text-xs text-slate-400 mb-4">Add a new hero to the Fantastic Force registry.</p>

            <form onSubmit={handleCreateHero} className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 block mb-1">Codename</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Silver Surfer"
                  value={formData.codename}
                  onChange={(e) => setFormData({ ...formData, codename: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Real Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Norrin Radd"
                  value={formData.realName}
                  onChange={(e) => setFormData({ ...formData, realName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Division Role</label>
                  <input
                    type="text"
                    value={formData.divisionRole}
                    onChange={(e) => setFormData({ ...formData, divisionRole: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Power Level (1-100)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formData.powerLevel}
                    onChange={(e) => setFormData({ ...formData, powerLevel: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Skills (Format: Name:Level, Name:Level)</label>
                <input
                  type="text"
                  placeholder="Cosmic Awareness:10, Faster Than Light:9"
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Brief Bio</label>
                <textarea
                  rows="2"
                  placeholder="Tactical summary or origins..."
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-lg transition"
                >
                  {submitting ? 'Registering...' : 'Save Superhero'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Rest/Recovery Window */}
      {showRestModal && selectedHero && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-1">Schedule Rest Window</h2>
            <p className="text-xs text-slate-400 mb-4">
              Hero: <strong className="text-cyan-300">{selectedHero.codename}</strong>
            </p>

            <form onSubmit={handleApplyRestWindow} className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 block mb-1">Recovery Duration (Hours)</label>
                <select
                  value={restHours}
                  onChange={(e) => setRestHours(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value={2}>2 Hours (Light Recharge)</option>
                  <option value={4}>4 Hours (Standard Post-Mission)</option>
                  <option value={12}>12 Hours (Severe Fatigue)</option>
                  <option value={24}>24 Hours (Medical Blackout)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Reason</label>
                <input
                  type="text"
                  value={restReason}
                  onChange={(e) => setRestReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowRestModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition"
                >
                  {submitting ? 'Updating...' : 'Set Resting'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
