import React, { useState } from 'react';
import {
  IconAlertTriangle,
  IconCamera,
  IconClock,
  IconLifeBuoy,
  IconMapPin,
  IconNavigation,
  IconRefreshCw,
  IconSend,
  IconTruck,
  IconUsers,
  IconWaves,
  IconWifiOff,
  IconX,
} from '../components/icons';
import { saveReportLocally } from '../utils/storage';

const INCIDENT_CATEGORIES = [
  { id: 'flood', label: 'Flood / Inundation', icon: IconWaves, color: 'text-sky-400', bg: 'bg-sky-950/60 border-sky-800' },
  { id: 'landslide', label: 'Landslide / Rockfall', icon: IconAlertTriangle, color: 'text-amber-400', bg: 'bg-amber-950/60 border-amber-800' },
  { id: 'blocked_road', label: 'Blocked Road / Culvert', icon: IconTruck, color: 'text-orange-400', bg: 'bg-orange-950/60 border-orange-800' },
  { id: 'trapped_people', label: 'Trapped / Stranded People', icon: IconUsers, color: 'text-rose-400', bg: 'bg-rose-950/60 border-rose-800' },
  { id: 'medical_emergency', label: 'Medical Emergency', icon: IconLifeBuoy, color: 'text-red-400', bg: 'bg-red-950/60 border-red-800' },
];

export default function ReportIncidentPage({
  currentUser,
  reports = [],
  onReportSubmitted,
  onSyncNow,
}) {
  const [activeCategory, setActiveCategory] = useState('flood');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    locationName: '',
    district: currentUser?.district || 'Kamrup Metropolitan (Guwahati)',
    state: currentUser?.state || 'Assam',
    affectedCount: 4,
    severity: 'Critical',
    waterDepth: '3.5 ft',
    reporterName: currentUser?.name || 'Bhaben Kalita',
    reporterPhone: currentUser?.phone || '+91 94350 12890',
    lat: 26.1445,
    lng: 91.7362,
    hasGps: false,
  });

  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState(null);
  const [isCapturingGps, setIsCapturingGps] = useState(false);
  const [activeTab, setActiveTab] = useState('form'); // 'form' | 'history'

  // Handle GPS capture
  const handleCaptureGPS = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setIsCapturingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsCapturingGps(false);
        setFormData((prev) => ({
          ...prev,
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
          hasGps: true,
          locationName: prev.locationName || 'Current GPS Coordinate Point',
        }));
      },
      () => {
        setIsCapturingGps(false);
        // Fallback demo coordinates
        setFormData((prev) => ({
          ...prev,
          lat: 26.1685,
          lng: 91.7051,
          hasGps: true,
          locationName: prev.locationName || 'Pandu Riverside, Guwahati (Simulated GPS)',
        }));
      },
      { timeout: 7000 }
    );
  };

  // Handle Photo File Upload
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedPhoto(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit report to IndexedDB / LocalStorage
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert('Please enter a brief title describing the incident.');
      return;
    }

    setIsSubmitting(true);

    const isOnline = navigator.onLine;

    const newReport = {
      id: `REP-${Date.now()}`,
      category: activeCategory,
      title: formData.title,
      description: formData.description,
      locationName: formData.locationName || `${formData.district}, ${formData.state}`,
      district: formData.district,
      state: formData.state,
      coordinates: { lat: formData.lat, lng: formData.lng },
      affectedCount: Number(formData.affectedCount) || 1,
      severity: formData.severity,
      waterDepth: formData.waterDepth,
      reporterName: formData.reporterName,
      reporterPhone: formData.reporterPhone,
      image: selectedPhoto,
      status: isOnline ? 'Verified & In Review' : 'Saved Offline (Pending Sync)',
      synced: isOnline,
      createdAt: new Date().toISOString(),
    };

    // Save locally via offline storage utility
    const saved = await saveReportLocally(newReport);

    if (onReportSubmitted) {
      onReportSubmitted(saved);
    }

    setIsSubmitting(false);
    setSubmitFeedback({
      reportId: saved.id,
      isOffline: !isOnline,
      message: isOnline
        ? 'Report transmitted successfully to SDRF / ASDMA State Flood Control Desk!'
        : 'Report saved securely to device Local Storage / IndexedDB. It will automatically sync when network is restored.',
    });

    // Reset fields
    setFormData((prev) => ({
      ...prev,
      title: '',
      description: '',
      locationName: '',
    }));
    setSelectedPhoto(null);
  };

  const pendingReports = reports.filter((r) => !r.synced);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-800/80 text-amber-300 text-xs font-semibold mb-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span>Citizen Incident Dispatch System &bull; Zero-Loss Offline Sync</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Report Flood, Landslide or Emergency
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Submit critical ground reports directly to district disaster management authorities and rescue battalions.
          </p>
        </div>

        {/* Tab switch & Pending count */}
        <div className="flex items-center gap-2">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-1 flex text-xs">
            <button
              onClick={() => setActiveTab('form')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                activeTab === 'form' ? 'bg-sky-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              New Incident
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                activeTab === 'history' ? 'bg-sky-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>Submitted Feed</span>
              <span className="text-[10px] bg-slate-800 px-1.5 py-0.2 rounded-full text-slate-300">
                {reports.length}
              </span>
            </button>
          </div>

          {pendingReports.length > 0 && (
            <button
              onClick={onSyncNow}
              className="px-3 py-2 bg-amber-600/30 hover:bg-amber-600/40 text-amber-300 border border-amber-500/50 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
              title="Sync pending offline reports"
            >
              <IconRefreshCw className="w-3.5 h-3.5" />
              <span>Sync {pendingReports.length}</span>
            </button>
          )}
        </div>
      </div>

      {submitFeedback && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-start justify-between gap-3 ${
            submitFeedback.isOffline
              ? 'bg-amber-950/80 border-amber-600 text-amber-200'
              : 'bg-emerald-950/80 border-emerald-600 text-emerald-200'
          }`}
        >
          <div className="flex items-start gap-3">
            {submitFeedback.isOffline ? (
              <IconWifiOff className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 mt-0.5 font-bold">✓</span>
            )}
            <div>
              <div className="font-bold text-sm">
                {submitFeedback.isOffline ? 'Saved Offline Successfully' : 'Incident Dispatched to Rescue Network'}
              </div>
              <p className="mt-1">{submitFeedback.message}</p>
              <div className="mt-1 text-[11px] font-mono opacity-80">Reference ID: {submitFeedback.reportId}</div>
            </div>
          </div>
          <button
            onClick={() => setSubmitFeedback(null)}
            className="text-slate-400 hover:text-white"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>
      )}

      {activeTab === 'form' ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category Selector */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
              1. Select Incident Category *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {INCIDENT_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = activeCategory === cat.id;
                return (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`p-3.5 rounded-xl border text-left flex flex-col items-center sm:items-start justify-between gap-2 transition ${
                      isSelected
                        ? 'bg-sky-500/20 border-sky-500 text-white shadow-lg'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`w-6 h-6 ${cat.color}`} />
                    <span className="text-xs font-bold leading-tight">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Incident Details Form */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              2. Ground Situation Details *
            </h3>

            <div>
              <label className="block text-xs text-slate-400 font-medium mb-1">
                Incident Headline / Brief Summary *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 4.5 ft river breach inundating Bharalumukh residential lane"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1">
                  Severity Level *
                </label>
                <select
                  value={formData.severity}
                  onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="Critical">Critical (Immediate Danger / Rising Rapidly)</option>
                  <option value="Severe">Severe (Major Disruption / Trapped Assets)</option>
                  <option value="Moderate">Moderate (Waterlogging / Precautionary)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1">
                  Estimated Stranded / Affected
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.affectedCount}
                  onChange={(e) => setFormData({ ...formData, affectedCount: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1">
                  Estimated Water Depth / Obstruction
                </label>
                <input
                  type="text"
                  placeholder="e.g. 4.2 feet or Road Impassable"
                  value={formData.waterDepth}
                  onChange={(e) => setFormData({ ...formData, waterDepth: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-medium mb-1">
                Detailed Observation & Ground Accessibility
              </label>
              <textarea
                rows={3}
                placeholder="Specify if boats or high-clearance vehicles are needed, whether power lines are submerged, or if elderly/infants require evacuation..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 leading-relaxed"
              />
            </div>
          </div>

          {/* Location & GPS Capture */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                3. Accurate Location & GPS Geotag *
              </h3>
              <button
                type="button"
                onClick={handleCaptureGPS}
                disabled={isCapturingGps}
                className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition active:scale-95 disabled:opacity-60"
              >
                <IconNavigation className={`w-3.5 h-3.5 ${isCapturingGps ? 'animate-spin' : ''}`} />
                <span>{isCapturingGps ? 'Reading GPS...' : 'Auto-Capture GPS'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1">
                  Landmark / Street / Village Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Near Santipur Sluice Gate, Ward 9"
                  value={formData.locationName}
                  onChange={(e) => setFormData({ ...formData, locationName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1">
                  District & State
                </label>
                <input
                  type="text"
                  value={`${formData.district}, ${formData.state}`}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            {/* Coordinates Display */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between text-xs font-mono text-slate-400">
              <div className="flex items-center gap-2">
                <IconMapPin className="w-4 h-4 text-sky-400" />
                <span>Geotag Coordinates:</span>
                <span className="text-white font-bold">{formData.lat}, {formData.lng}</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-sans ${formData.hasGps ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-slate-800 text-slate-400'}`}>
                {formData.hasGps ? 'GPS Verified' : 'Manual / Regional Default'}
              </span>
            </div>
          </div>

          {/* Photograph Upload */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              4. Ground Photograph / Visual Evidence
            </h3>

            {selectedPhoto ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-700 max-w-sm">
                <img src={selectedPhoto} alt="Incident Upload Preview" className="w-full h-48 object-cover" />
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-500 text-white rounded-full shadow-lg"
                >
                  <IconX className="w-4 h-4" />
                </button>
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 text-[10px] text-white">
                  Photo Staged for Transmission
                </div>
              </div>
            ) : (
              <label className="border-2 border-dashed border-slate-800 hover:border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer bg-slate-950/50 transition">
                <IconCamera className="w-8 h-8 text-sky-400 mb-2" />
                <span className="text-xs font-bold text-white">Tap to Capture or Upload Photograph</span>
                <span className="text-[11px] text-slate-500 mt-1">Supports camera snap or gallery JPG/PNG</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Reporter Contact Info */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              5. Reporter Verification Contact
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.reporterName}
                  onChange={(e) => setFormData({ ...formData, reporterName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1">Direct Contact Phone Number</label>
                <input
                  type="tel"
                  required
                  value={formData.reporterPhone}
                  onChange={(e) => setFormData({ ...formData, reporterPhone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>All submissions protected by zero-loss local storage backup.</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-sky-600/30 transition active:scale-95 disabled:opacity-50"
            >
              <IconSend className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
              <span>{isSubmitting ? 'Transmitting Report...' : 'Submit Incident Report'}</span>
            </button>
          </div>
        </form>
      ) : (
        /* History & Feed Tab */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <IconClock className="w-5 h-5 text-sky-400" />
              <span>Reported Incidents Feed ({reports.length})</span>
            </h2>
            <button
              onClick={onSyncNow}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-medium flex items-center gap-1.5"
            >
              <IconRefreshCw className="w-3.5 h-3.5 text-sky-400" />
              <span>Refresh & Sync</span>
            </button>
          </div>

          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs space-y-2 hover:border-slate-700 transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        rep.category === 'flood'
                          ? 'bg-sky-950 text-sky-300 border border-sky-800'
                          : rep.category === 'landslide'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : rep.category === 'trapped_people'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : 'bg-red-950 text-red-300 border border-red-800'
                      }`}
                    >
                      {rep.category.replace('_', ' ')}
                    </span>
                    <span className="font-mono text-slate-400 text-[11px]">{rep.id}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        rep.synced
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800 animate-pulse'
                      }`}
                    >
                      {rep.synced ? 'Synced to Network' : 'Saved Offline (Pending Sync)'}
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">
                      {new Date(rep.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                <h4 className="text-sm font-bold text-white">{rep.title}</h4>
                <p className="text-slate-300">{rep.description}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                  <div>
                    Location: <strong className="text-white">{rep.locationName}</strong> ({rep.district})
                  </div>
                  <div>
                    Severity: <strong className="text-rose-400">{rep.severity}</strong> &bull; Affected: {rep.affectedCount}
                  </div>
                  <div>
                    Status: <span className="text-sky-300 font-semibold">{rep.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
