import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  IconAlertTriangle,
  IconCheck,
  IconCheckCircle,
  IconClock,
  IconRefreshCw,
  IconUser,
  IconX,
  IconXCircle,
} from './icons';

export default function UserProfileModal({ isOpen, onClose, onLogout }) {
  const { user, profile, role, approvalStatus, updateProfile } = useAuth();

  const [fullName, setFullName] = useState(() => profile?.full_name || profile?.name || '');
  const [phone, setPhone] = useState(() => profile?.phone_number || profile?.phone || '');
  const [district, setDistrict] = useState(() => profile?.district || 'Kamrup Metropolitan (Guwahati)');
  const [state, setState] = useState(() => profile?.state || 'Assam');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!fullName.trim()) {
      setError('Full legal name is required.');
      return;
    }

    setLoading(true);

    try {
      await updateProfile({
        full_name: fullName.trim(),
        phone_number: phone.trim(),
        district: district.trim(),
        state: state.trim(),
      });
      setMessage('Profile updated successfully in Supabase database!');
      setTimeout(() => setMessage(null), 3500);
    } catch (err) {
      setError(err.message || 'Failed to update user profile.');
    } finally {
      setLoading(false);
    }
  };

  const formattedDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Active Session';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-7 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-sky-950 border border-sky-800/60 text-sky-400 flex items-center justify-center font-bold">
              <IconUser className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Disaster Network Profile</h3>
              <p className="text-[11px] text-slate-400">Authenticated Supabase Emergency Identity</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-200 text-xs flex items-center gap-2">
            <IconAlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-200 text-xs flex items-center gap-2">
            <IconCheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* User Identity Badges */}
        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 text-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[11px]">User ID (UUID):</span>
            <span className="font-mono text-[10px] text-sky-400 bg-sky-950/60 px-2 py-0.5 rounded border border-sky-900 truncate max-w-[200px]">
              {profile?.id || user?.id || 'DEMO-LOCAL-ID'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[11px]">Assigned Role:</span>
            <div className="flex items-center gap-1.5">
              <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800">
                {role || 'citizen'}
              </span>
              {role === 'responder' && (
                <span
                  className={`uppercase text-[10px] font-bold px-2 py-0.5 rounded border ${
                    approvalStatus === 'approved'
                      ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                      : 'bg-amber-950 text-amber-400 border-amber-800'
                  }`}
                >
                  {approvalStatus}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[11px]">Registered Email:</span>
            <span className="font-mono text-slate-200 text-[11px] truncate max-w-[220px]">
              {user?.email || profile?.email || 'Public Citizen Account'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[11px]">Member Since:</span>
            <span className="text-slate-300 text-[11px] flex items-center gap-1">
              <IconClock className="w-3 h-3 text-slate-500" />
              {formattedDate}
            </span>
          </div>

          {role === 'responder' && (
            <>
              <div className="flex items-center justify-between border-t border-slate-800 pt-2">
                <span className="text-slate-400 text-[11px]">Organization:</span>
                <span className="text-amber-300 font-semibold text-[11px] text-right truncate max-w-[220px]">
                  {profile?.organization || profile?.department || 'SDRF / NDRF'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-[11px]">Badge / Service ID:</span>
                <span className="font-mono text-amber-400 text-[11px]">
                  {profile?.badge_number || profile?.badgeId || 'Under ASDMA Review'}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Profile Edit Form */}
        <form onSubmit={handleSave} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500 transition"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Mobile Contact Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500 font-mono transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">District</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">State</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="px-3.5 py-2 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 border border-rose-900/40 transition flex items-center gap-1.5 font-bold"
              >
                <IconXCircle className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition font-medium"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold transition flex items-center gap-1.5 shadow-lg shadow-sky-600/30 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <IconRefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <IconCheck className="w-3.5 h-3.5" />
                    <span>Save Profile</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
