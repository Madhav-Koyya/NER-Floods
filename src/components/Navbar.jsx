import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  IconChevronDown,
  IconLock,
  IconMenu,
  IconRefreshCw,
  IconUser,
  IconWaves,
  IconWifi,
  IconWifiOff,
  IconX,
  IconXCircle,
} from './icons';

export default function Navbar({
  activePage,
  setActivePage,
  currentUser,
  setCurrentUser,
  offlineCount = 0,
  onSyncNow = null,
  onOpenProfile = null,
}) {
  const { user, logout, switchDemoRole } = useAuth();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    setActivePage('login');
  };

  // Online / offline listeners
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleManualSync = async () => {
    if (onSyncNow) {
      setIsSyncing(true);
      await onSyncNow();
      setTimeout(() => setIsSyncing(false), 600);
    }
  };

  const navItems = [
    { id: 'home', label: 'Home Dashboard' },
    { id: 'map', label: 'Live Flood Map', badge: 'Live' },
    { id: 'report', label: 'Report Incident', count: offlineCount },
    { id: 'safe-zones', label: 'Safe Zones' },
    { id: 'helplines', label: 'Emergency Helplines' },
    { id: 'rescue', label: 'Rescue Hub', roleRequired: 'responder' },
    { id: 'admin', label: 'Admin Portal', roleRequired: 'admin' },
  ];

  const switchRole = (role) => {
    const updated = switchDemoRole(role);
    setCurrentUser(updated);
    setUserDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-md border-b border-slate-800">
      {/* Top Urgent Emergency Alert Ticker */}
      <div className="bg-gradient-to-r from-red-950 via-slate-900 to-amber-950 border-b border-red-900/40 text-[11px] sm:text-xs py-1 px-4 text-slate-300 flex items-center justify-between">
        <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
          <span className="font-bold text-red-400 uppercase tracking-wider text-[10px] bg-red-950/90 px-1.5 py-0.5 rounded border border-red-800/60">
            RED BULLETIN
          </span>
          <span className="truncate">
            Brahmaputra above Danger Mark at Pandu (+0.58m) &bull; NH-27 Jorabat-Shillong route blocked by landslide &bull; 24x7 CWC & ASDMA monitoring active
          </span>
        </div>

        {/* Connectivity & Offline Sync Indicator */}
        <div className="flex items-center gap-2 shrink-0 ml-3">
          {offlineCount > 0 && (
            <button
              onClick={handleManualSync}
              disabled={isSyncing}
              className="text-[10px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full flex items-center gap-1 transition"
              title="Click to sync offline reports"
            >
              <IconRefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{offlineCount} Pending Sync</span>
            </button>
          )}

          <div
            className={`flex items-center gap-1.5 text-[10px] px-2 py-0.5 rounded-full border ${
              isOnline
                ? 'bg-emerald-950/70 border-emerald-800/60 text-emerald-300'
                : 'bg-amber-950/80 border-amber-800/60 text-amber-300'
            }`}
          >
            {isOnline ? (
              <>
                <IconWifi className="w-3 h-3 text-emerald-400" />
                <span className="hidden sm:inline">Online System</span>
              </>
            ) : (
              <>
                <IconWifiOff className="w-3 h-3 text-amber-400" />
                <span>Offline Mode (Local Storage)</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Name */}
          <button
            onClick={() => {
              setActivePage('home');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 via-blue-700 to-indigo-900 p-0.5 shadow-lg shadow-sky-500/20 group-hover:scale-105 transition-transform flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <IconWaves className="w-6 h-6 text-sky-400 group-hover:text-sky-300 transition-colors" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black tracking-tight text-white group-hover:text-sky-400 transition-colors">
                  NER FLOODS
                </span>
                <span className="text-[10px] bg-sky-950 text-sky-400 font-bold px-1.5 py-0.5 rounded border border-sky-800">
                  NER-EWRS
                </span>
              </div>
              <p className="text-[10px] text-slate-400 tracking-wide uppercase font-medium">
                North Eastern Region Flood & Landslide Network
              </p>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              const isSpecialRole = item.roleRequired && currentUser.role !== item.roleRequired;

              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all relative ${
                    isActive
                      ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  } ${isSpecialRole ? 'opacity-70' : ''}`}
                >
                  <span className="flex items-center gap-1.5">
                    {item.label}
                    {item.badge && (
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                    )}
                    {item.count > 0 && (
                      <span className="bg-amber-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                        {item.count}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Action: SOS Button & User Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Urgent SOS Button */}
            <button
              onClick={() => setActivePage('sos')}
              className={`px-3 sm:px-3.5 py-2 rounded-xl font-extrabold text-[11px] sm:text-xs tracking-wider uppercase transition-all shadow-lg flex items-center gap-2 active:scale-95 ${
                activePage === 'sos'
                  ? 'bg-red-600 text-white ring-4 ring-red-500/40 animate-pulse'
                  : 'bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white shadow-red-600/30'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping"></span>
              <span>SOS EMERGENCY</span>
            </button>

            {/* If user is logged in vs Guest */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 transition"
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] ${
                      currentUser.role === 'admin'
                        ? 'bg-purple-600 text-white'
                        : currentUser.role === 'responder'
                        ? 'bg-amber-600 text-white'
                        : 'bg-sky-600 text-white'
                    }`}
                  >
                    {currentUser.name ? currentUser.name[0].toUpperCase() : 'U'}
                  </div>
                  <div className="text-left hidden md:block">
                    <div className="font-semibold text-slate-200 text-xs truncate max-w-[100px]">
                      {currentUser.name}
                    </div>
                    <div className="text-[10px] text-slate-400 capitalize">
                      {currentUser.role}
                    </div>
                  </div>
                  <IconChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Dropdown Menu for Authenticated User */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50 text-xs">
                    <div className="px-3 py-2 border-b border-slate-800 mb-1">
                      <p className="font-bold text-slate-200">{currentUser.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{user?.email || currentUser.phone}</p>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span className="uppercase text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800">
                          Role: {currentUser.role}
                        </span>
                        {currentUser.role === 'responder' && (
                          <span
                            className={`uppercase text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                              currentUser.approval_status === 'approved'
                                ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                                : 'bg-amber-950 text-amber-400 border-amber-800'
                            }`}
                          >
                            Status: {currentUser.approval_status || 'approved'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* View Profile Action */}
                    {onOpenProfile && (
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenProfile();
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:text-white hover:bg-slate-800 flex items-center gap-2 transition"
                      >
                        <IconUser className="w-3.5 h-3.5 text-sky-400" />
                        <span>Manage Profile & Identity</span>
                      </button>
                    )}

                    <div className="px-2 py-1 text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                      Demo Role Switcher
                    </div>

                    <button
                      onClick={() => switchRole('citizen')}
                      className={`w-full text-left px-3 py-1.5 rounded-lg flex items-center justify-between transition ${
                        currentUser.role === 'citizen'
                          ? 'bg-sky-950/60 text-sky-300 font-bold'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span>Citizen Access</span>
                      <span className="text-[10px] text-slate-500">Public</span>
                    </button>

                    <button
                      onClick={() => switchRole('responder')}
                      className={`w-full text-left px-3 py-1.5 rounded-lg flex items-center justify-between transition ${
                        currentUser.role === 'responder'
                          ? 'bg-amber-950/60 text-amber-300 font-bold'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span>SDRF / NDRF Responder</span>
                      <span className="text-[10px] text-amber-500">Rescue</span>
                    </button>

                    <button
                      onClick={() => switchRole('admin')}
                      className={`w-full text-left px-3 py-1.5 rounded-lg flex items-center justify-between transition ${
                        currentUser.role === 'admin'
                          ? 'bg-purple-950/60 text-purple-300 font-bold'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span>ASDMA Admin EOC</span>
                      <span className="text-[10px] text-purple-400">Control</span>
                    </button>

                    <div className="border-t border-slate-800 my-1"></div>

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 flex items-center gap-2 transition"
                    >
                      <IconXCircle className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActivePage('login')}
                  className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition shadow-md shadow-sky-600/30 flex items-center gap-1.5"
                >
                  <IconLock className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>

                <div className="hidden xl:flex items-center gap-1 text-[10px] text-slate-400 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span>Guest Access</span>
                </div>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <IconX className="w-5 h-5" /> : <IconMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-950 border-b border-slate-800 px-4 pt-3 pb-6 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActivePage(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between ${
                activePage === item.id
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span className="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
              {item.count > 0 && (
                <span className="text-[10px] bg-amber-500 text-slate-950 font-bold px-2 py-0.5 rounded-full">
                  {item.count} Offline
                </span>
              )}
            </button>
          ))}

          {user ? (
            <div className="border-t border-slate-800 pt-3 mt-2 space-y-2">
              <div className="text-xs text-slate-400 px-2">
                Signed in as: <span className="text-white font-bold">{currentUser.name}</span> ({currentUser.role})
              </div>
              {onOpenProfile && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenProfile();
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-900 flex items-center gap-2"
                >
                  <IconUser className="w-4 h-4 text-sky-400" />
                  <span>My Disaster Profile</span>
                </button>
              )}
              <button
                onClick={handleLogout}
                className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-950/40 flex items-center gap-2"
              >
                <IconXCircle className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="border-t border-slate-800 pt-3 mt-2">
              <button
                onClick={() => {
                  setActivePage('login');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-center py-2.5 rounded-xl text-sm font-bold bg-sky-600 text-white hover:bg-sky-500 flex items-center justify-center gap-2 shadow-lg"
              >
                <IconLock className="w-4 h-4" />
                <span>Sign In / Create Account</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
