import React, { useEffect, useMemo, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import UpdatePasswordModal from './components/UpdatePasswordModal';
import UserProfileModal from './components/UserProfileModal';
import {
  IconActivity,
  IconCheckCircle,
  IconLifeBuoy,
  IconMapPin,
  IconShield,
  IconWaves,
  IconX,
} from './components/icons';
import {
  ACTIVE_ALERTS,
  INITIAL_CITIZEN_REPORTS,
  INITIAL_SOS_REQUESTS,
} from './data/mockData';
import AdminDashboard from './pages/AdminDashboard';
import HelplinesPage from './pages/HelplinesPage';
import HomeDashboard from './pages/HomeDashboard';
import LiveFloodMapPage from './pages/LiveFloodMapPage';
import LoginPage from './pages/LoginPage';
import ReportIncidentPage from './pages/ReportIncidentPage';
import RescueDashboard from './pages/RescueDashboard';
import SOSEmergencyPage from './pages/SOSEmergencyPage';
import SafeZonesPage from './pages/SafeZonesPage';
import {
  getAllStoredReports,
  getCurrentUser,
  getStoredSOS,
  lsGet,
  lsSet,
  setCurrentUser as persistCurrentUser,
  syncPendingReports,
} from './utils/storage';

function MainApp() {
  const {
    profile,
    role,
    approvalStatus,
    user,
    logout,
    isPasswordRecovery,
    setIsPasswordRecovery,
  } = useAuth();

  const [activePage, setActivePage] = useState('home');
  const [reports, setReports] = useState(INITIAL_CITIZEN_REPORTS);
  const [sosQueue, setSosQueue] = useState(INITIAL_SOS_REQUESTS);
  const [alerts, setAlerts] = useState(() => lsGet('alerts', ACTIVE_ALERTS));
  const [toast, setToast] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Directly derive currentUser from AuthContext or fallback storage
  const currentUser = useMemo(() => {
    if (user && profile) {
      return {
        id: profile.id || user.id,
        name: profile.full_name || profile.name || user.email?.split('@')[0] || 'Citizen User',
        email: user.email || profile.email,
        role: role || profile.role || 'citizen',
        approval_status: approvalStatus || profile.approval_status || 'approved',
        phone: profile.phone_number || profile.phone || '',
        department: profile.organization || profile.department || '',
        badgeId: profile.badge_number || profile.badgeId || '',
        district: profile.district || 'Kamrup Metropolitan (Guwahati)',
        state: profile.state || 'Assam',
        isGuest: false,
      };
    }
    const local = getCurrentUser();
    return {
      ...local,
      isGuest: !user,
    };
  }, [profile, role, approvalStatus, user]);

  // Load initial reports and SOS from local database/localStorage
  useEffect(() => {
    async function loadData() {
      const storedReps = await getAllStoredReports(INITIAL_CITIZEN_REPORTS);
      setReports(storedReps);

      const storedSos = getStoredSOS(INITIAL_SOS_REQUESTS);
      setSosQueue(storedSos);
    }
    loadData();
  }, []);

  // Update current user and persist
  const handleSetCurrentUser = (updatedUser) => {
    persistCurrentUser(updatedUser);
    showToast(`Active profile switched to ${updatedUser.name} (${updatedUser.role.toUpperCase()})`);
  };

  // Toast notification helper
  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Auto-sync listener when internet connection is restored
  useEffect(() => {
    const handleOnline = async () => {
      const res = await syncPendingReports();
      if (res.syncedCount > 0) {
        showToast(`Connection restored: ${res.syncedCount} offline report(s) synced to Rescue Network!`, 'success');
        const updated = await getAllStoredReports(INITIAL_CITIZEN_REPORTS);
        setReports(updated);
      } else {
        showToast('Online: Connected to NER Emergency Operations Center.', 'info');
      }
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  // Manual Sync
  const handleManualSync = async () => {
    const res = await syncPendingReports();
    const updated = await getAllStoredReports(INITIAL_CITIZEN_REPORTS);
    setReports(updated);

    if (res.syncedCount > 0) {
      showToast(`Successfully synced ${res.syncedCount} pending reports to SDRF / ASDMA network.`, 'success');
    } else {
      showToast('All reports are up to date and synced.', 'info');
    }
  };

  // New report submitted
  const handleReportSubmitted = (newRep) => {
    setReports((prev) => [newRep, ...prev.filter((r) => r.id !== newRep.id)]);
    showToast(`Report ${newRep.id} recorded (${newRep.synced ? 'Synced' : 'Saved Offline'})`, 'success');
  };

  // SOS Dispatched
  const handleSOSDispatched = (newSos) => {
    setSosQueue((prev) => [newSos, ...prev.filter((s) => s.id !== newSos.id)]);
    showToast(`Emergency Distress ${newSos.id} broadcasted to SDRF / NDRF units!`, 'emergency');
  };

  // Update report status (Admin action)
  const handleUpdateReportStatus = (id, newStatus) => {
    const updated = reports.map((r) => (r.id === id ? { ...r, status: newStatus } : r));
    setReports(updated);
    lsSet('reports', updated);
    showToast(`Report ${id} status updated to: ${newStatus}`);
  };

  // Update SOS status (Rescue dashboard action)
  const handleUpdateSOSStatus = (id, newStatus, assignedTeam = null) => {
    const updated = sosQueue.map((s) => {
      if (s.id === id) {
        return {
          ...s,
          status: newStatus,
          assignedTeam: assignedTeam || s.assignedTeam,
        };
      }
      return s;
    });
    setSosQueue(updated);
    lsSet('sos_queue', updated);
    showToast(`Rescue mission ${id} updated: ${newStatus}`);
  };

  // Add new alert broadcast (Admin action)
  const handleAddNewAlert = (alertObj) => {
    const updated = [alertObj, ...alerts];
    setAlerts(updated);
    lsSet('alerts', updated);
    showToast(`Public alert bulletin broadcasted: ${alertObj.title}`, 'emergency');
  };

  // Compute offline pending count
  const offlineCount = reports.filter((r) => !r.synced).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-white pb-16 lg:pb-0">
      {/* Navbar */}
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        currentUser={currentUser}
        setCurrentUser={handleSetCurrentUser}
        offlineCount={offlineCount}
        onSyncNow={handleManualSync}
        onOpenProfile={() => setShowProfileModal(true)}
      />

      {/* Main Page Routing */}
      <main className="flex-1 w-full">
        {activePage === 'home' && (
          <HomeDashboard setActivePage={setActivePage} alerts={alerts} />
        )}

        {activePage === 'map' && (
          <LiveFloodMapPage setActivePage={setActivePage} />
        )}

        {activePage === 'report' && (
          <ReportIncidentPage
            currentUser={currentUser}
            reports={reports}
            onReportSubmitted={handleReportSubmitted}
            onSyncNow={handleManualSync}
          />
        )}

        {activePage === 'sos' && (
          <SOSEmergencyPage
            currentUser={currentUser}
            onSOSDispatched={handleSOSDispatched}
          />
        )}

        {activePage === 'safe-zones' && (
          <SafeZonesPage setActivePage={setActivePage} />
        )}

        {activePage === 'helplines' && (
          <HelplinesPage />
        )}

        {activePage === 'admin' && (
          <AdminDashboard
            setActivePage={setActivePage}
            reports={reports}
            onUpdateReportStatus={handleUpdateReportStatus}
            alerts={alerts}
            onAddNewAlert={handleAddNewAlert}
          />
        )}

        {activePage === 'rescue' && (
          <RescueDashboard
            setActivePage={setActivePage}
            sosQueue={sosQueue}
            onUpdateSOSStatus={handleUpdateSOSStatus}
            reports={reports}
          />
        )}

        {activePage === 'login' && (
          <LoginPage
            setActivePage={setActivePage}
          />
        )}
      </main>

      {/* Footer */}
      <Footer setActivePage={setActivePage} />

      {/* Password Reset Recovery Modal */}
      <UpdatePasswordModal
        isOpen={isPasswordRecovery}
        onClose={() => setIsPasswordRecovery(false)}
      />

      {/* User Profile Management Modal */}
      <UserProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        onLogout={async () => {
          await logout();
          setShowProfileModal(false);
          setActivePage('login');
        }}
      />

      {/* Floating Global Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 animate-bounce">
          <div
            className={`p-3.5 px-4 rounded-2xl shadow-2xl border text-xs flex items-center gap-3 backdrop-blur-md ${
              toast.type === 'emergency'
                ? 'bg-red-950/95 border-red-500 text-red-200 shadow-red-900/40'
                : toast.type === 'success'
                ? 'bg-emerald-950/95 border-emerald-500 text-emerald-200 shadow-emerald-900/40'
                : 'bg-slate-900/95 border-sky-500 text-slate-200 shadow-sky-900/40'
            }`}
          >
            {toast.type === 'success' && <IconCheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
            {toast.type === 'emergency' && <IconLifeBuoy className="w-4 h-4 text-red-400 shrink-0 animate-spin" />}
            {toast.type === 'info' && <IconActivity className="w-4 h-4 text-sky-400 shrink-0" />}

            <span className="font-semibold">{toast.message}</span>

            <button
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-white ml-1"
            >
              <IconX className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Navigation Bar (Thumb Friendly) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 border-t border-slate-800 backdrop-blur-lg px-2 py-1.5 flex items-center justify-around text-[10px]">
        <button
          onClick={() => setActivePage('home')}
          className={`flex flex-col items-center py-1 px-2 rounded-lg transition ${
            activePage === 'home' ? 'text-sky-400 font-bold' : 'text-slate-400'
          }`}
        >
          <IconWaves className="w-5 h-5 mb-0.5" />
          <span>Home</span>
        </button>

        <button
          onClick={() => setActivePage('map')}
          className={`flex flex-col items-center py-1 px-2 rounded-lg transition ${
            activePage === 'map' ? 'text-sky-400 font-bold' : 'text-slate-400'
          }`}
        >
          <IconMapPin className="w-5 h-5 mb-0.5" />
          <span>Live Map</span>
        </button>

        {/* Center Prominent SOS Button */}
        <button
          onClick={() => setActivePage('sos')}
          className="relative -top-3 flex flex-col items-center justify-center w-13 h-13 rounded-full bg-red-600 text-white shadow-xl shadow-red-600/50 ring-4 ring-slate-950 active:scale-95 transition"
        >
          <span className="text-[11px] font-black tracking-wider">SOS</span>
        </button>

        <button
          onClick={() => setActivePage('report')}
          className={`flex flex-col items-center py-1 px-2 rounded-lg transition relative ${
            activePage === 'report' ? 'text-sky-400 font-bold' : 'text-slate-400'
          }`}
        >
          <IconActivity className="w-5 h-5 mb-0.5" />
          <span>Report</span>
          {offlineCount > 0 && (
            <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-amber-400"></span>
          )}
        </button>

        <button
          onClick={() => setActivePage('safe-zones')}
          className={`flex flex-col items-center py-1 px-2 rounded-lg transition ${
            activePage === 'safe-zones' ? 'text-sky-400 font-bold' : 'text-slate-400'
          }`}
        >
          <IconShield className="w-5 h-5 mb-0.5" />
          <span>Safe Zones</span>
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
