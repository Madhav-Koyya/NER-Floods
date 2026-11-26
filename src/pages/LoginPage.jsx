import React, { useState } from 'react';
import {
  IconCheckCircle,
  IconShield,
  IconUser,
  IconWaves,
} from '../components/icons';

export default function LoginPage({ setCurrentUser, setActivePage }) {
  const [authRole, setAuthRole] = useState('citizen'); // 'citizen' | 'responder'
  const [isRegister, setIsRegister] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Form states
  const [phoneOrEmail, setPhoneOrEmail] = useState('+91 94350 12890');
  const [password, setPassword] = useState('••••••••');
  const [fullName, setFullName] = useState('Bhaben Kalita');
  const [badgeId, setBadgeId] = useState('SDRF-BN-01-GUW');
  const [department, setDepartment] = useState('Assam State Disaster Response Force (SDRF)');
  const [district, setDistrict] = useState('Kamrup Metropolitan (Guwahati)');
  const [state, setState] = useState('Assam');

  const handleLogin = (e) => {
    e.preventDefault();

    let userObj;
    if (authRole === 'responder') {
      userObj = {
        id: `RESP-${Math.floor(Math.random() * 900 + 100)}`,
        name: fullName || 'Officer In-Charge',
        role: 'responder',
        badgeId: badgeId || 'SDRF-BN-01-GUW',
        department,
        phone: phoneOrEmail,
        district,
        state,
      };
    } else {
      userObj = {
        id: `CIT-${Math.floor(Math.random() * 9000 + 1000)}`,
        name: fullName || 'Citizen User',
        role: 'citizen',
        phone: phoneOrEmail,
        district,
        state,
      };
    }

    setCurrentUser(userObj);
    setSuccessMessage(`Authenticated successfully as ${userObj.name} (${userObj.role.toUpperCase()})`);

    setTimeout(() => {
      if (userObj.role === 'responder') {
        setActivePage('rescue');
      } else {
        setActivePage('home');
      }
    }, 800);
  };

  // 1-Click Fast Presets for Hackathon Evaluation
  const handleQuickDemoSwitch = (role) => {
    let userObj;
    if (role === 'citizen') {
      userObj = {
        id: 'CIT-8921',
        name: 'Bhaben Kalita',
        role: 'citizen',
        district: 'Kamrup Metropolitan (Guwahati)',
        state: 'Assam',
        phone: '+91 94350 12890',
      };
    } else if (role === 'responder') {
      userObj = {
        id: 'RESP-04',
        name: 'Insp. Bikash Sonowal',
        role: 'responder',
        badgeId: 'SDRF-BN-01-GUW',
        department: 'Assam SDRF Riverine Battalion',
        phone: '+91 94350 44222',
      };
    } else if (role === 'admin') {
      userObj = {
        id: 'ADM-99',
        name: 'Dr. R. Goswami',
        role: 'admin',
        department: 'ASDMA Emergency Operations Centre (EOC)',
        phone: '+91 361 223 7221',
      };
    }

    setCurrentUser(userObj);
    setSuccessMessage(`Switched to demo role: ${userObj.name} [${userObj.role.toUpperCase()}]`);

    setTimeout(() => {
      if (role === 'responder') setActivePage('rescue');
      else if (role === 'admin') setActivePage('admin');
      else setActivePage('home');
    }, 600);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-10 space-y-8">
      {/* Platform Emblem Header */}
      <div className="text-center space-y-2">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 via-blue-700 to-indigo-900 p-1 mx-auto shadow-xl shadow-sky-600/30 flex items-center justify-center">
          <div className="w-full h-full bg-slate-950 rounded-[12px] flex items-center justify-center">
            <IconWaves className="w-8 h-8 text-sky-400" />
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          NER FLOODS Access Portal
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Secure authentication for citizens, rescue commanders, and administrative disaster controllers.
        </p>
      </div>

      {/* 1-Click Fast Presets (Hackathon Evaluator Showcase) */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border border-sky-500/30 shadow-xl space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-sky-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span>
            <span>Evaluator 1-Click Role Switcher</span>
          </span>
          <span className="text-[10px] text-slate-400">Instant Demo Auth</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <button
            type="button"
            onClick={() => handleQuickDemoSwitch('citizen')}
            className="p-2.5 rounded-xl bg-slate-950 hover:bg-sky-950/60 border border-slate-800 hover:border-sky-500 text-left transition"
          >
            <div className="font-bold text-white text-[11px]">Citizen Public</div>
            <div className="text-[10px] text-slate-400">Bhaben Kalita</div>
          </button>

          <button
            type="button"
            onClick={() => handleQuickDemoSwitch('responder')}
            className="p-2.5 rounded-xl bg-slate-950 hover:bg-amber-950/60 border border-slate-800 hover:border-amber-500 text-left transition"
          >
            <div className="font-bold text-amber-300 text-[11px]">SDRF Responder</div>
            <div className="text-[10px] text-slate-400">Insp. B. Sonowal</div>
          </button>

          <button
            type="button"
            onClick={() => handleQuickDemoSwitch('admin')}
            className="p-2.5 rounded-xl bg-slate-950 hover:bg-purple-950/60 border border-slate-800 hover:border-purple-500 text-left transition"
          >
            <div className="font-bold text-purple-300 text-[11px]">ASDMA Admin</div>
            <div className="text-[10px] text-slate-400">Dr. R. Goswami</div>
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-950 border border-emerald-600 text-emerald-200 text-xs flex items-center gap-2">
          <IconCheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Auth Card */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Role Toggle Tabs */}
        <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs">
          <button
            type="button"
            onClick={() => setAuthRole('citizen')}
            className={`flex-1 py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 transition ${
              authRole === 'citizen'
                ? 'bg-sky-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <IconUser className="w-4 h-4" />
            <span>Citizen Access</span>
          </button>

          <button
            type="button"
            onClick={() => setAuthRole('responder')}
            className={`flex-1 py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 transition ${
              authRole === 'responder'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <IconShield className="w-4 h-4" />
            <span>Official Responder</span>
          </button>
        </div>

        {/* Login or Register Toggle */}
        <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-800">
          <span className="font-bold text-slate-200">
            {isRegister
              ? `Register New ${authRole === 'responder' ? 'Responder Account' : 'Citizen Profile'}`
              : `Sign in as ${authRole === 'responder' ? 'Emergency Responder' : 'Citizen'}`}
          </span>
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-sky-400 hover:text-sky-300 font-semibold underline"
          >
            {isRegister ? 'Already registered? Login' : 'New user? Register'}
          </button>
        </div>

        {/* Main Form */}
        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          {isRegister && (
            <div>
              <label className="block text-slate-400 font-medium mb-1">Full Legal Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500"
              />
            </div>
          )}

          <div>
            <label className="block text-slate-400 font-medium mb-1">
              {authRole === 'responder' ? 'Official Service Mobile or Gov Email *' : 'Mobile Number / Email *'}
            </label>
            <input
              type="text"
              required
              value={phoneOrEmail}
              onChange={(e) => setPhoneOrEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500 font-mono"
            />
          </div>

          {authRole === 'responder' && (
            <>
              <div>
                <label className="block text-slate-400 font-medium mb-1">
                  Department / Agency *
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value="Assam State Disaster Response Force (SDRF)">Assam State Disaster Response Force (SDRF)</option>
                  <option value="National Disaster Response Force (1st Bn NDRF)">National Disaster Response Force (1st Bn NDRF)</option>
                  <option value="12th Bn NDRF (Arunachal / Itanagar)">12th Bn NDRF (Arunachal / Itanagar)</option>
                  <option value="Central Water Commission (CWC)">Central Water Commission (CWC)</option>
                  <option value="Assam State Disaster Management Authority (ASDMA)">ASDMA State EOC</option>
                  <option value="Emergency Medical Ambulance (108)">Emergency Medical Ambulance (108)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">
                  Official Badge ID / Service Number *
                </label>
                <input
                  type="text"
                  required
                  value={badgeId}
                  onChange={(e) => setBadgeId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1">District</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">State</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-medium mb-1">Password / Security PIN</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500 font-mono"
            />
          </div>

          <button
            type="submit"
            className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white shadow-lg transition active:scale-95 ${
              authRole === 'responder'
                ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/25'
                : 'bg-sky-600 hover:bg-sky-500 shadow-sky-600/25'
            }`}
          >
            {isRegister ? 'Complete Registration & Sign In' : 'Sign In to Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
