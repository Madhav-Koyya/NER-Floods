import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  IconBell,
  IconFilter,
  IconLock,
  IconSearch,
} from '../components/icons';

export default function AdminDashboard({
  setActivePage,
  reports = [],
  onUpdateReportStatus,
  alerts = [],
  onAddNewAlert,
}) {
  const { role } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAlertModal, setShowAlertModal] = useState(false);

  // New alert form state
  const [newAlert, setNewAlert] = useState({
    level: 'RED',
    badge: 'IMMEDIATE EVACUATION',
    title: '',
    district: 'Kamrup Metropolitan, Assam',
    state: 'Assam',
    details: '',
    instructions: '',
    source: 'ASDMA Emergency Operations Centre (EOC)',
  });

  // Administrative Access Gate
  if (role !== 'admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 space-y-6 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-purple-950/80 border border-purple-600/50 p-3 mx-auto flex items-center justify-center text-purple-400 shadow-xl shadow-purple-900/30">
          <IconLock className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-purple-950 border border-purple-800 text-purple-300">
            ASDMA State EOC Control
          </span>
          <h1 className="text-2xl font-black text-white">Administrator Credentials Required</h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg mx-auto">
            Access to official alert broadcasting and incident report moderation is restricted to authorized ASDMA emergency disaster controllers.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          {setActivePage && (
            <button
              onClick={() => setActivePage('login')}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition shadow-lg shadow-purple-600/30"
            >
              Sign In to Admin Portal
            </button>
          )}
          {setActivePage && (
            <button
              onClick={() => setActivePage('home')}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
            >
              Back to Dashboard
            </button>
          )}
        </div>
        <p className="text-[11px] text-slate-500">
          To test for evaluation or demo, use the Evaluator Role Switcher in the Access Portal or top navigation user menu.
        </p>
      </div>
    );
  }

  const handleCreateAlert = (e) => {
    e.preventDefault();
    if (!newAlert.title) return;

    const created = {
      ...newAlert,
      id: `alt-${Date.now()}`,
      time: 'Issued: Just Now',
    };

    if (onAddNewAlert) {
      onAddNewAlert(created);
    }

    setShowAlertModal(false);
    setNewAlert({
      level: 'RED',
      badge: 'IMMEDIATE EVACUATION',
      title: '',
      district: 'Kamrup Metropolitan, Assam',
      state: 'Assam',
      details: '',
      instructions: '',
      source: 'ASDMA Emergency Operations Centre (EOC)',
    });
  };

  const filteredReports = reports.filter((r) => {
    const matchesFilter = selectedFilter === 'all' || r.category === selectedFilter;
    const matchesSearch =
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.reporterName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Calculate live statistics
  const totalReports = reports.length;
  const criticalReports = reports.filter((r) => r.severity === 'Critical').length;
  const verifiedCount = reports.filter((r) => r.status.includes('Verified') || r.status.includes('Dispatched')).length;
  const pendingCount = reports.filter((r) => !r.synced || r.status.includes('Review') || r.status.includes('Offline')).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-950/80 border border-purple-800/80 text-purple-300 text-xs font-semibold mb-2">
            <span className="w-2 h-2 rounded-full bg-purple-400"></span>
            <span>ASDMA & Disaster Command EOC Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            State Disaster Management Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Verify citizen incident reports, issue live red/amber emergency broadcasts, and monitor territorial disaster impact.
          </p>
        </div>

        {/* Create Alert Broadcast Action */}
        <button
          onClick={() => setShowAlertModal(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-red-700/25 transition active:scale-95 shrink-0"
        >
          <IconBell className="w-4 h-4 animate-bounce" />
          <span>Broadcast Public Alert</span>
        </button>
      </div>

      {/* Incident Metric Summary Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">Total Ground Reports</div>
          <div className="text-2xl font-black text-white mt-1">{totalReports}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Across all NER state sectors</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">Critical High-Risk Incidents</div>
          <div className="text-2xl font-black text-rose-400 mt-1">{criticalReports}</div>
          <div className="text-[11px] text-rose-500/80 mt-0.5">Urgent SDRF priority</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">Verified & Dispatched</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">{verifiedCount}</div>
          <div className="text-[11px] text-emerald-500/80 mt-0.5">Action teams on scene</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400">Pending Review / Sync</div>
          <div className="text-2xl font-black text-amber-400 mt-1">{pendingCount}</div>
          <div className="text-[11px] text-amber-500/80 mt-0.5">Awaiting triage</div>
        </div>
      </div>

      {/* Active Alerts Management Subsection */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <IconBell className="w-4 h-4 text-red-500" />
            <span>Active Broadcast Bulletins ({alerts.length})</span>
          </h3>
          <span className="text-xs text-slate-400">Published to all citizen screens & tickers</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {alerts.map((al) => (
            <div
              key={al.id}
              className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                al.level === 'RED'
                  ? 'bg-rose-950/20 border-rose-800/60'
                  : 'bg-amber-950/20 border-amber-800/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                    al.level === 'RED' ? 'bg-red-600 text-white' : 'bg-amber-500 text-slate-950'
                  }`}
                >
                  {al.level} ALERT
                </span>
                <span className="text-slate-400 text-[10px]">{al.time}</span>
              </div>
              <div className="font-bold text-white text-sm">{al.title}</div>
              <p className="text-slate-300 text-[11px] line-clamp-2">{al.details}</p>
              <div className="text-[10px] text-slate-500">Region: {al.district} ({al.state})</div>
            </div>
          ))}
        </div>
      </div>

      {/* Submitted Incident Reports Table / Feed */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <IconFilter className="w-4 h-4 text-sky-400" />
              <span>Citizen Submitted Reports Review</span>
            </h3>
            <p className="text-xs text-slate-400">Verify, reject, or assign response squads</p>
          </div>

          {/* Search & Filter */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <IconSearch className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search report or district..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 w-44 sm:w-56"
              />
            </div>

            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="flood">Flood</option>
              <option value="landslide">Landslide</option>
              <option value="blocked_road">Blocked Road</option>
              <option value="trapped_people">Trapped People</option>
              <option value="medical_emergency">Medical Emergency</option>
            </select>
          </div>
        </div>

        {/* Reports Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Report ID & Date</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Title & Location</th>
                <th className="py-2.5 px-3">Severity & Impact</th>
                <th className="py-2.5 px-3">Reporter</th>
                <th className="py-2.5 px-3">Current Status</th>
                <th className="py-2.5 px-3 text-right">Verification Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-sans">
              {filteredReports.map((rep) => (
                <tr key={rep.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3">
                    <div className="font-mono font-bold text-white text-[11px]">{rep.id}</div>
                    <div className="text-[10px] text-slate-500">
                      {new Date(rep.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase bg-slate-950 text-slate-300 border border-slate-800">
                      {rep.category.replace('_', ' ')}
                    </span>
                  </td>

                  <td className="py-3 px-3 max-w-xs">
                    <div className="font-bold text-white text-xs truncate">{rep.title}</div>
                    <div className="text-[11px] text-slate-400 truncate">{rep.locationName}</div>
                  </td>

                  <td className="py-3 px-3">
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${
                        rep.severity === 'Critical'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}
                    >
                      {rep.severity}
                    </span>
                    <div className="text-[10px] text-slate-400 mt-0.5">Affected: {rep.affectedCount}</div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-medium text-slate-200">{rep.reporterName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{rep.reporterPhone}</div>
                  </td>

                  <td className="py-3 px-3">
                    <span className="text-sky-300 font-semibold text-[11px]">{rep.status}</span>
                  </td>

                  <td className="py-3 px-3 text-right space-x-1">
                    <button
                      onClick={() => onUpdateReportStatus(rep.id, 'Verified & Dispatched')}
                      className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-bold transition"
                    >
                      Approve & Dispatch
                    </button>
                    <button
                      onClick={() => onUpdateReportStatus(rep.id, 'Resolved')}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-medium transition"
                    >
                      Resolve
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Broadcast Alert Modal */}
      {showAlertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                <IconBell className="w-5 h-5 text-red-500" />
                <span>Issue Public Emergency Broadcast</span>
              </h3>
              <button
                onClick={() => setShowAlertModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAlert} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Alert Level</label>
                  <select
                    value={newAlert.level}
                    onChange={(e) => setNewAlert({ ...newAlert, level: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  >
                    <option value="RED">RED (Immediate Evacuation / Danger)</option>
                    <option value="AMBER">AMBER (Prepare to Evacuate / Severe)</option>
                    <option value="YELLOW">YELLOW (Watch & Advisory)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-medium mb-1">Badge Tag</label>
                  <input
                    type="text"
                    value={newAlert.badge}
                    onChange={(e) => setNewAlert({ ...newAlert, badge: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Alert Title / Headline *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inundation Surge in Lower Catchments"
                  value={newAlert.title}
                  onChange={(e) => setNewAlert({ ...newAlert, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Districts Impacted</label>
                  <input
                    type="text"
                    value={newAlert.district}
                    onChange={(e) => setNewAlert({ ...newAlert, district: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-medium mb-1">Issuing Source</label>
                  <input
                    type="text"
                    value={newAlert.source}
                    onChange={(e) => setNewAlert({ ...newAlert, source: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Details & Water Level Threat</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Describe breach or landslide extent..."
                  value={newAlert.details}
                  onChange={(e) => setNewAlert({ ...newAlert, details: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Citizen Advisory Instructions</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Move immediately to high-ground shelters..."
                  value={newAlert.instructions}
                  onChange={(e) => setNewAlert({ ...newAlert, instructions: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAlertModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-lg"
                >
                  Publish Public Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
