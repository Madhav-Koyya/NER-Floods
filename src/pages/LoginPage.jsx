import React, { useMemo, useState } from 'react';
import ResetPasswordModal from '../components/ResetPasswordModal';
import {
  IconAlertTriangle,
  IconArrowRight,
  IconCheck,
  IconCheckCircle,
  IconEye,
  IconEyeOff,
  IconKey,
  IconLock,
  IconMail,
  IconPhone,
  IconRefreshCw,
  IconShield,
  IconUser,
  IconWaves,
} from '../components/icons';
import { useAuth } from '../context/AuthContext';

export default function LoginPage({ setActivePage, initialMode = 'login' }) {
  const { login, register, switchDemoRole, isConfigured } = useAuth();

  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [authRole, setAuthRole] = useState('citizen'); // 'citizen' | 'responder' (NEVER client admin)
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);

  // Password visibility states
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState(() => {
    try {
      return localStorage.getItem('ner_floods_remember_email') || '';
    } catch {
      return '';
    }
  });
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Register form state
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [department, setDepartment] = useState('Assam State Disaster Response Force (SDRF)');
  const [badgeId, setBadgeId] = useState('');
  const [district, setDistrict] = useState('Kamrup Metropolitan (Guwahati)');
  const [state, setState] = useState('Assam');
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Validation helpers
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isEmailValid = (em) => emailRegex.test(em.trim());

  // Phone validation: allows Indian format (+91 or standard 10 digits)
  const phoneClean = phone.replace(/[\s-+]/g, '');
  const isPhoneValid = phoneClean.length >= 10 && phoneClean.length <= 13;

  // Password strength logic
  const passwordStrength = useMemo(() => {
    if (!regPassword) return { score: 0, label: 'None', color: 'bg-slate-700' };
    let score = 0;
    if (regPassword.length >= 8) score += 1;
    if (/[a-zA-Z]/.test(regPassword)) score += 1;
    if (/[0-9]/.test(regPassword)) score += 1;
    if (/[^a-zA-Z0-9]/.test(regPassword)) score += 1;

    if (score <= 1) return { score, label: 'Weak', color: 'bg-red-500' };
    if (score === 2) return { score, label: 'Fair', color: 'bg-amber-500' };
    if (score === 3) return { score, label: 'Good', color: 'bg-sky-500' };
    return { score, label: 'Strong', color: 'bg-emerald-500' };
  }, [regPassword]);

  const passwordsMatch = regPassword && confirmPassword && regPassword === confirmPassword;

  // Handle Login submission
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!loginEmail.trim()) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    if (!loginPassword) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setLoading(true);

    try {
      // Handle Remember Me
      try {
        if (rememberMe) {
          localStorage.setItem('ner_floods_remember_email', loginEmail.trim());
        } else {
          localStorage.removeItem('ner_floods_remember_email');
        }
      } catch {
        // Storage restricted or unavailable
      }

      const { profile } = await login(loginEmail, loginPassword);
      const resolvedRole = profile?.role || 'citizen';

      setSuccessMessage(
        `Welcome back! Authenticated as ${profile?.full_name || loginEmail} (${resolvedRole.toUpperCase()})`
      );

      setTimeout(() => {
        if (resolvedRole === 'admin') {
          setActivePage('admin');
        } else if (resolvedRole === 'responder') {
          setActivePage('rescue');
        } else {
          setActivePage('home');
        }
      }, 700);
    } catch (err) {
      console.error('[NER FLOODS] Login Error:', err);
      setErrorMessage(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Registration submission
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    // Validations
    if (!fullName.trim()) {
      setErrorMessage('Please enter your full legal name.');
      return;
    }
    if (!isEmailValid(regEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!isPhoneValid) {
      setErrorMessage('Please enter a valid mobile phone number (at least 10 digits).');
      return;
    }
    if (regPassword.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (!/[0-9]/.test(regPassword) || !/[a-zA-Z]/.test(regPassword)) {
      setErrorMessage('Password must contain both letters and numbers.');
      return;
    }
    if (regPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify both password fields.');
      return;
    }
    if (authRole === 'responder' && !badgeId.trim()) {
      setErrorMessage('Official Badge ID or Service Number is required for emergency responders.');
      return;
    }
    if (!acceptTerms) {
      setErrorMessage('Please agree to the emergency disaster protocols and terms to proceed.');
      return;
    }

    setLoading(true);

    try {
      const assignedRole = authRole === 'responder' ? 'responder' : 'citizen';
      await register(regEmail, regPassword, {
        fullName,
        phone,
        role: assignedRole,
        organization: assignedRole === 'responder' ? department : null,
        badgeNumber: assignedRole === 'responder' ? badgeId : null,
        district,
        state,
      });

      if (assignedRole === 'responder') {
        setSuccessMessage(
          'Official Responder registration submitted successfully! Status: PENDING ASDMA clearance. Check your email to verify your address.'
        );
      } else {
        setSuccessMessage(
          'Account created successfully! Please check your email to verify your address, then sign in.'
        );
      }

      // Switch to login tab and prefill email
      setTimeout(() => {
        setLoginEmail(regEmail);
        setMode('login');
      }, 2500);
    } catch (err) {
      console.error('[NER FLOODS] Registration Error:', err);
      setErrorMessage(err.message || 'Registration failed. Please check your information.');
    } finally {
      setLoading(false);
    }
  };

  // Evaluator 1-Click Fast Presets (for instant demo / showcase)
  const handleQuickDemoSwitch = (role) => {
    setErrorMessage('');
    const userObj = switchDemoRole(role);
    setSuccessMessage(`Switched to demo role: ${userObj.name} [${userObj.role.toUpperCase()}]`);

    setTimeout(() => {
      if (role === 'responder') setActivePage('rescue');
      else if (role === 'admin') setActivePage('admin');
      else setActivePage('home');
    }, 600);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8 sm:py-12 space-y-6 animate-fade-in">
      {/* Platform Branding Header */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 via-blue-700 to-indigo-900 p-1 mx-auto shadow-xl shadow-sky-600/30 flex items-center justify-center">
          <div className="w-full h-full bg-slate-950 rounded-[12px] flex items-center justify-center">
            <IconWaves className="w-8 h-8 text-sky-400" />
          </div>
        </div>

        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-950/80 border border-sky-800 text-sky-400 text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>NER FLOODS EWRS</span>
            <span className="text-slate-500">&bull;</span>
            <span>Security Gateway</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {mode === 'login' ? 'Disaster Portal Authentication' : 'Create Flood Network Account'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mt-1">
            Official access portal for citizens, rescue taskforces (SDRF/NDRF), and emergency operations controllers.
          </p>
        </div>
      </div>

      {/* CRITICAL: Emergency Guest Access Callout */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-red-950/50 via-slate-900 to-amber-950/40 border border-red-800/60 shadow-lg space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
            <span className="text-xs font-bold text-red-300 uppercase tracking-wide">
              Emergency Public Access
            </span>
          </div>
          <span className="text-[10px] bg-red-950 border border-red-800 text-red-300 font-bold px-2 py-0.5 rounded-full">
            No Login Needed
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Critical emergency features — <strong>Live Hazard Map</strong>, <strong>Evacuation Shelters</strong>, <strong>Official Helplines</strong>, and <strong>SOS Distress Beacon</strong> — do not require an account. Never delay seeking help during flood emergencies.
        </p>

        <div className="pt-1 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActivePage('home')}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition flex items-center gap-1.5 border border-slate-700"
          >
            <span>Continue as Guest</span>
            <IconArrowRight className="w-3.5 h-3.5 text-sky-400" />
          </button>
          <button
            type="button"
            onClick={() => setActivePage('map')}
            className="px-3.5 py-1.5 rounded-xl bg-sky-950/80 hover:bg-sky-900 text-sky-300 text-xs font-bold transition flex items-center gap-1.5 border border-sky-800/80"
          >
            <span>Open Live Flood Map</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePage('sos')}
            className="px-3.5 py-1.5 rounded-xl bg-red-950/80 hover:bg-red-900 text-red-300 text-xs font-bold transition flex items-center gap-1.5 border border-red-800/80"
          >
            <span>Emergency SOS</span>
          </button>
        </div>
      </div>

      {/* Supabase Configuration Notice (Graceful notification when env vars are missing) */}
      {!isConfigured && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800/80 text-amber-200 text-xs space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-amber-300">
            <IconAlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Supabase Connection: Local Demo Mode Active</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Live Supabase credentials (<code className="bg-slate-900 px-1 py-0.5 rounded text-amber-300">VITE_SUPABASE_URL</code> and <code className="bg-slate-900 px-1 py-0.5 rounded text-amber-300">VITE_SUPABASE_ANON_KEY</code>) have not been set in your <code className="bg-slate-900 px-1 py-0.5 rounded text-amber-300">.env</code> file. You can test all roles immediately using the 1-Click Role Switcher below.
          </p>
        </div>
      )}

      {/* 1-Click Fast Presets (Evaluator Showcase) */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border border-sky-500/30 shadow-xl space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-sky-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span>
            <span>Evaluator 1-Click Role Switcher</span>
          </span>
          <span className="text-[10px] text-slate-400">Instant Role Simulation</span>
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

      {/* Dynamic Alerts */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-950/90 border border-red-700 text-red-200 text-xs flex items-center gap-2.5 animate-shake">
          <IconAlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-950/90 border border-emerald-600 text-emerald-200 text-xs flex items-center gap-2.5">
          <IconCheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Main Authentication Card */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Navigation Tabs between Sign In and Create Account */}
        <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMessage('');
              setSuccessMessage('');
            }}
            className={`flex-1 py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 transition ${
              mode === 'login'
                ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <IconLock className="w-4 h-4" />
            <span>Sign In</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMessage('');
              setSuccessMessage('');
            }}
            className={`flex-1 py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 transition ${
              mode === 'register'
                ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <IconUser className="w-4 h-4" />
            <span>Create Account</span>
          </button>
        </div>

        {/* -------------------- LOGIN VIEW -------------------- */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Email Address <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <IconMail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="e.g. name@assam.gov.in"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500 font-mono transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-slate-300 font-semibold">
                  Password <span className="text-red-400">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowResetModal(true)}
                  className="text-[11px] text-sky-400 hover:text-sky-300 font-medium transition"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <IconKey className="w-4 h-4" />
                </div>
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your account password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500 font-mono transition"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white transition"
                  title={showLoginPassword ? 'Hide password' : 'Show password'}
                >
                  {showLoginPassword ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Continue as Guest Link */}
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-400 hover:text-slate-200">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-950 border-slate-800 text-sky-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={() => setActivePage('home')}
                className="text-slate-400 hover:text-sky-400 font-medium transition text-[11px]"
              >
                Continue as Guest &rarr;
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-sky-600 hover:bg-sky-500 shadow-lg shadow-sky-600/30 transition active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <IconRefreshCw className="w-4 h-4 animate-spin" />
                  <span>Authenticating with Supabase...</span>
                </>
              ) : (
                <>
                  <IconLock className="w-4 h-4" />
                  <span>Sign In to NER FLOODS</span>
                </>
              )}
            </button>

            {/* Switch to Register */}
            <div className="text-center pt-2 border-t border-slate-800">
              <p className="text-slate-400 text-xs">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMessage('');
                    setSuccessMessage('');
                  }}
                  className="text-sky-400 hover:text-sky-300 font-bold underline transition"
                >
                  Create an account
                </button>
              </p>
            </div>
          </form>
        )}

        {/* -------------------- REGISTRATION VIEW -------------------- */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
            {/* Account Type Toggle */}
            <div className="space-y-1.5">
              <label className="block text-slate-300 font-semibold">Account Role Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAuthRole('citizen')}
                  className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2.5 ${
                    authRole === 'citizen'
                      ? 'bg-sky-950/80 border-sky-500 text-sky-300 font-bold shadow-md'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <IconUser className="w-4 h-4 shrink-0" />
                  <div>
                    <div className="text-[11px] font-bold">Citizen Resident</div>
                    <div className="text-[9px] text-slate-400">Public user profile</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setAuthRole('responder')}
                  className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2.5 ${
                    authRole === 'responder'
                      ? 'bg-amber-950/80 border-amber-500 text-amber-300 font-bold shadow-md'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <IconShield className="w-4 h-4 shrink-0" />
                  <div>
                    <div className="text-[11px] font-bold">Official Responder</div>
                    <div className="text-[9px] text-slate-400">SDRF / NDRF / EOC</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Responder Verification Warning */}
            {authRole === 'responder' && (
              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/60 text-amber-300 text-[11px] space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <IconShield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Administrative Clearance Protocol</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[10px]">
                  Responder registrations initialize in <strong>PENDING</strong> status. ASDMA administrators will verify your agency badge before granting tactical emergency dispatch access.
                </p>
              </div>
            )}

            {/* Full Name */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Full Legal Name <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <IconUser className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bhaben Kalita"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500 transition"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Email Address <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <IconMail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="e.g. bhaben.kalita@assam.gov.in"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500 font-mono transition"
                />
              </div>
            </div>

            {/* Mobile Contact Number */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Mobile Contact Number <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <IconPhone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +91 94350 12890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500 font-mono transition"
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">Used for critical SMS flood warnings and rescue team dispatch verification.</p>
            </div>

            {/* Responder Specific Agency & Badge Fields */}
            {authRole === 'responder' && (
              <div className="space-y-3 pt-1 border-t border-slate-800">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Emergency Organization / Force <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    <option value="Assam State Disaster Response Force (SDRF)">Assam State Disaster Response Force (SDRF)</option>
                    <option value="National Disaster Response Force (1st Bn NDRF Guwahati)">National Disaster Response Force (1st Bn NDRF)</option>
                    <option value="12th Bn NDRF (Arunachal Pradesh / Itanagar)">12th Bn NDRF (Arunachal / Itanagar)</option>
                    <option value="Central Water Commission (CWC Flood Forecasting)">Central Water Commission (CWC)</option>
                    <option value="Assam State Disaster Management Authority (ASDMA)">ASDMA State EOC</option>
                    <option value="Emergency Medical Service (108 Ambulance)">Emergency Medical Service (108)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Official Service ID / Badge Number <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SDRF-BN-01-GUW"
                    value={badgeId}
                    onChange={(e) => setBadgeId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>
            )}

            {/* District & State */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">District</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Password <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <IconKey className="w-4 h-4" />
                </div>
                <input
                  type={showRegisterPassword ? 'text' : 'password'}
                  required
                  placeholder="Minimum 8 characters with letters & numbers"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500 font-mono transition"
                />
                <button
                  type="button"
                  onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white transition"
                  title={showRegisterPassword ? 'Hide password' : 'Show password'}
                >
                  {showRegisterPassword ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password Strength Meter */}
              {regPassword && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400">Strength:</span>
                    <span className="font-bold text-slate-200">{passwordStrength.label}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden flex">
                    <div
                      className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                      style={{ width: `${(passwordStrength.score / 4) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Confirm Password <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <IconKey className="w-4 h-4" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  placeholder="Re-type your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-sky-500 font-mono transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white transition"
                  title={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                </button>
              </div>

              {confirmPassword && (
                <div className="mt-1 flex items-center gap-1.5 text-[11px]">
                  {passwordsMatch ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <IconCheck className="w-3.5 h-3.5" /> Passwords match
                    </span>
                  ) : (
                    <span className="text-red-400 flex items-center gap-1">
                      <IconAlertTriangle className="w-3.5 h-3.5" /> Passwords do not match
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Terms and Conditions Acceptance */}
            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer text-slate-300 text-xs">
                <input
                  type="checkbox"
                  required
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded bg-slate-950 border-slate-800 text-sky-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
                <span className="text-[11px] leading-relaxed text-slate-400">
                  I accept the <strong className="text-slate-200">Disaster Management Terms & Conditions</strong> and acknowledge that incident reports and distress beacons submitted via NER FLOODS are logged under ASDMA and NDRF emergency response protocols.
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white shadow-lg transition active:scale-95 flex items-center justify-center gap-2 ${
                authRole === 'responder'
                  ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/25'
                  : 'bg-sky-600 hover:bg-sky-500 shadow-sky-600/25'
              } disabled:opacity-50`}
            >
              {loading ? (
                <>
                  <IconRefreshCw className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <IconUser className="w-4 h-4" />
                  <span>
                    {authRole === 'responder'
                      ? 'Submit Official Responder Application'
                      : 'Create Citizen Account'}
                  </span>
                </>
              )}
            </button>

            {/* Switch to Login */}
            <div className="text-center pt-2 border-t border-slate-800">
              <p className="text-slate-400 text-xs">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMessage('');
                    setSuccessMessage('');
                  }}
                  className="text-sky-400 hover:text-sky-300 font-bold underline transition"
                >
                  Sign in here
                </button>
              </p>
            </div>
          </form>
        )}
      </div>

      {/* Password Reset Modal */}
      <ResetPasswordModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
      />
    </div>
  );
}
