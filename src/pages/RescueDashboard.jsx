import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  IconLock,
  IconMapPin,
  IconPhone,
  IconRadio,
  IconShield,
} from '../components/icons';

const RESCUE_TEAMS = [
  'SDRF Boat Unit #3 (Pandu Riverbase)',
  '1st Bn NDRF Column Alpha (Guwahati)',
  '12th Bn NDRF Mountain Rescue (Itanagar)',
  'Indian Army Flood Relief Taskforce B',
  'Civil Defence Motorized Inflatable Raft #6',
  '108 Rapid Boat Ambulance Unit',
];

export default function RescueDashboard({
  setActivePage,
  sosQueue = [],
  onUpdateSOSStatus,
}) {
  const { role, approvalStatus, profile } = useAuth();
  const [assignTeamModal, setAssignTeamModal] = useState(null); // sos id

  const handleStatusChange = (id, newStatus) => {
    if (onUpdateSOSStatus) {
      onUpdateSOSStatus(id, newStatus);
    }
  };

  const handleAssignTeam = (id, teamName) => {
    if (onUpdateSOSStatus) {
      onUpdateSOSStatus(id, 'En Route', teamName);
    }
    setAssignTeamModal(null);
  };

  const activeRescues = sosQueue.filter((s) => s.status !== 'Rescued / Safe');
  const resolvedRescues = sosQueue.filter((s) => s.status === 'Rescued / Safe');

  // Enforce Access Gate: Responders with pending/rejected approval are locked out
  if (role === 'responder' && approvalStatus !== 'approved') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 space-y-6 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-amber-950/80 border border-amber-600/50 p-3 mx-auto flex items-center justify-center text-amber-400 shadow-xl shadow-amber-900/30">
          <IconShield className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-950 border border-amber-800 text-amber-300">
            Responder Account Pending Verification
          </span>
          <h1 className="text-2xl font-black text-white">Tactical Rescue Hub Locked</h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg mx-auto">
            Your official SDRF / NDRF responder application is currently under review by the ASDMA Emergency Operations Center. Tactical emergency dispatch data and victim distress coordinates are restricted until administrative clearance is granted.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-left max-w-md mx-auto space-y-2 text-slate-300">
          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-500">Applicant:</span>
            <span className="font-semibold text-white">{profile?.full_name || profile?.name || 'Official Responder'}</span>
          </div>
          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-500">Organization:</span>
            <span className="font-semibold text-white">{profile?.organization || profile?.department || 'State Disaster Response'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Badge / Service ID:</span>
            <span className="font-mono text-amber-400">{profile?.badge_number || profile?.badgeId || 'Under Review'}</span>
          </div>
        </div>

        <p className="text-[11px] text-slate-500">
          For expedited emergency clearance, contact the ASDMA Control Room at 1070 or state-eoc@assam.gov.in
        </p>
      </div>
    );
  }

  // Enforce Access Gate: Non-staff users
  if (role !== 'responder' && role !== 'admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 space-y-6 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 p-3 mx-auto flex items-center justify-center text-slate-400 shadow-xl">
          <IconLock className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-white">Rescue Responder Access Required</h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-lg mx-auto">
            The Tactical Rescue Dispatch Center is restricted to authorized emergency rescue teams (SDRF, NDRF, Army Flood Relief Taskforce).
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          {setActivePage && (
            <button
              onClick={() => setActivePage('login')}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition shadow-lg shadow-amber-600/30"
            >
              Sign In as Responder
            </button>
          )}
          {setActivePage && (
            <button
              onClick={() => setActivePage('home')}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
            >
              Back to Public Dashboard
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-800/80 text-amber-300 text-xs font-semibold mb-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span>SDRF & NDRF Tactical Rescue Dispatch Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Rescue Operations & Emergency Distress Queue
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time tactical command: assign motorized inflatable boats, track rescue progress, and log extracted victims.
          </p>
        </div>

        {/* Operational Stats Badge */}
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-red-950/60 border border-red-800/80 text-center px-4">
            <div className="text-[10px] text-red-300 font-bold uppercase tracking-wider">Active Missions</div>
            <div className="text-2xl font-black text-white">{activeRescues.length}</div>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-950/60 border border-emerald-800/80 text-center px-4">
            <div className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">Safe Evacuations</div>
            <div className="text-2xl font-black text-white">{resolvedRescues.length}</div>
          </div>
        </div>
      </div>

      {/* Main SOS Queue Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <IconRadio className="w-5 h-5 text-red-500 animate-pulse" />
            <span>Prioritized SOS Distress Queue ({sosQueue.length})</span>
          </h2>
          <span className="text-xs text-slate-400">P1 Critical dispatched first</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sosQueue.map((item) => {
            const isResolved = item.status === 'Rescued / Safe';
            const isOnScene = item.status === 'On Scene';
            const isEnRoute = item.status === 'En Route';

            return (
              <div
                key={item.id}
                className={`p-5 rounded-3xl border transition-all flex flex-col justify-between shadow-xl ${
                  isResolved
                    ? 'bg-slate-900/60 border-slate-800 opacity-80'
                    : 'bg-slate-900/90 border-red-900/50 hover:border-red-600/80'
                }`}
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase ${
                          item.priority === 'CRITICAL_P1'
                            ? 'bg-red-600 text-white'
                            : 'bg-amber-500 text-slate-950'
                        }`}
                      >
                        {item.priority}
                      </span>
                      <span className="text-xs font-mono text-slate-400">{item.id}</span>
                    </div>

                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                        isResolved
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                          : isOnScene
                          ? 'bg-sky-950 text-sky-300 border-sky-800 animate-pulse'
                          : isEnRoute
                          ? 'bg-amber-950 text-amber-300 border-amber-800'
                          : 'bg-red-950 text-red-300 border-red-800'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  {/* Title & Distress Nature */}
                  <h3 className="text-base font-bold text-white mb-1">{item.emergencyType}</h3>
                  <p className="text-xs text-slate-300 mb-3">{item.notes}</p>

                  {/* Geotag & Location */}
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1 mb-4">
                    <div className="flex items-center gap-2 text-slate-300">
                      <IconMapPin className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <span className="font-semibold text-white">{item.location}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 pl-5">
                      Coordinates: <span className="font-mono text-sky-300">{item.coordinates?.lat}, {item.coordinates?.lng}</span> &bull; {item.district} ({item.state})
                    </div>
                  </div>

                  {/* Vulnerable victims info */}
                  <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                    <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Stranded Count:</span>
                      <strong className="text-white text-sm font-mono">{item.strandedCount} Persons</strong>
                      <div className="text-[10px] text-rose-300 mt-0.5">{item.vulnerableDetails}</div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Contact Person:</span>
                      <strong className="text-white text-sm">{item.callerName}</strong>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{item.callerPhone}</div>
                    </div>
                  </div>

                  {/* Assigned Team */}
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs flex items-center justify-between mb-4">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Assigned Rescue Column:</span>
                      <strong className="text-sky-300">{item.assignedTeam || 'Unassigned'}</strong>
                    </div>
                    <button
                      onClick={() => setAssignTeamModal(item.id)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-medium"
                    >
                      {item.assignedTeam ? 'Reassign' : 'Assign Team'}
                    </button>
                  </div>
                </div>

                {/* Rescue Workflow Actions */}
                <div className="border-t border-slate-800 pt-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={`tel:${item.callerPhone.replace(/[^0-9+]/g, '')}`}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <IconPhone className="w-3.5 h-3.5 text-sky-400" />
                      <span>Call Stranded Caller</span>
                    </a>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleStatusChange(item.id, 'Dispatched')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          item.status === 'Dispatched' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        Dispatched
                      </button>
                      <button
                        onClick={() => handleStatusChange(item.id, 'En Route')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          item.status === 'En Route' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        En Route
                      </button>
                      <button
                        onClick={() => handleStatusChange(item.id, 'On Scene')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          item.status === 'On Scene' ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        On Scene
                      </button>
                      <button
                        onClick={() => handleStatusChange(item.id, 'Rescued / Safe')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                          item.status === 'Rescued / Safe' ? 'bg-emerald-600 text-white' : 'bg-emerald-950 text-emerald-300 border border-emerald-800 hover:bg-emerald-900'
                        }`}
                      >
                        Rescued Safe
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Assign Team Modal */}
      {assignTeamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="font-bold text-white text-sm">Assign Rescue Column to SOS</h3>
              <button onClick={() => setAssignTeamModal(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <p className="text-xs text-slate-400">
              Select available motorized boat or mountain extrication team:
            </p>

            <div className="space-y-2 text-xs">
              {RESCUE_TEAMS.map((team, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAssignTeam(assignTeamModal, team)}
                  className="w-full text-left p-3 rounded-xl bg-slate-950 hover:bg-sky-950 border border-slate-800 hover:border-sky-500 text-slate-200 hover:text-white transition font-medium"
                >
                  {team}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
