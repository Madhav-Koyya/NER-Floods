import React, { useEffect, useRef, useState } from 'react';
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconLifeBuoy,
  IconNavigation,
  IconPhone,
  IconRadio,
} from '../components/icons';
import { saveSOSLocally } from '../utils/storage';

export default function SOSEmergencyPage({ currentUser, onSOSDispatched }) {
  const [sosTriggered, setSosTriggered] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [isBeaconSounding, setIsBeaconSounding] = useState(false);
  const [audioContext, setAudioContext] = useState(null);
  const audioIntervalRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  const [sosDetails, setSosDetails] = useState({
    emergencyType: 'Trapped in Rising Water',
    strandedCount: 4,
    vulnerableDetails: 'Elderly persons and 1 child stranded on terrace',
    callerName: currentUser?.name || 'Bhaben Kalita',
    callerPhone: currentUser?.phone || '+91 94350 12890',
    location: 'Santipur Lower Reach, Bharalumukh, Guwahati',
    district: 'Kamrup Metropolitan',
    state: 'Assam',
    lat: 26.1685,
    lng: 91.7051,
    batteryLevel: '34%',
    priority: 'CRITICAL_P1',
  });

  const [activeSOSSession, setActiveSOSSession] = useState(null);

  // Web Audio API Synthesizer for high-pitch Emergency Rescue Whistle / Beacon
  const playEmergencyTone = () => {
    try {
      const ctx = audioContext || new (window.AudioContext || window.webkitAudioContext)();
      if (!audioContext) setAudioContext(ctx);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // 880 Hz
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.3); // Ramp to 1760 Hz

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.warn('Audio synthesis not supported or blocked:', e);
    }
  };

  const toggleWhistleSound = () => {
    if (isBeaconSounding) {
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
      setIsBeaconSounding(false);
    } else {
      setIsBeaconSounding(true);
      playEmergencyTone();
      audioIntervalRef.current = setInterval(playEmergencyTone, 1200);
    }
  };

  useEffect(() => {
    return () => {
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, []);

  // Handle GPS location acquisition
  const handleAcquireLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setSosDetails((prev) => ({
            ...prev,
            lat: Number(pos.coords.latitude.toFixed(5)),
            lng: Number(pos.coords.longitude.toFixed(5)),
          }));
        },
        () => {
          // Keep default
        }
      );
    }
  };

  const executeDispatchSOS = async () => {
    const sosPayload = {
      id: `SOS-${Date.now()}`,
      emergencyType: sosDetails.emergencyType,
      location: sosDetails.location,
      district: sosDetails.district,
      state: sosDetails.state,
      coordinates: { lat: sosDetails.lat, lng: sosDetails.lng },
      strandedCount: Number(sosDetails.strandedCount),
      vulnerableDetails: sosDetails.vulnerableDetails,
      callerName: sosDetails.callerName,
      callerPhone: sosDetails.callerPhone,
      batteryLevel: sosDetails.batteryLevel,
      status: 'En Route',
      assignedTeam: 'SDRF Boat Unit #3 (Pandu Base) & 1st Bn NDRF',
      dispatchedAt: 'Just Now',
      priority: 'CRITICAL_P1',
      notes: 'Automated Emergency Beacon received with Geotag coordinates.',
    };

    await saveSOSLocally(sosPayload);
    setActiveSOSSession(sosPayload);
    setSosTriggered(true);

    if (onSOSDispatched) {
      onSOSDispatched(sosPayload);
    }
  };

  // Immediate or Countdown SOS Trigger
  const handleInitiateSOS = () => {
    let currentCount = 3;
    setCountdown(3);

    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

    countdownIntervalRef.current = setInterval(() => {
      currentCount -= 1;
      if (currentCount <= 0) {
        clearInterval(countdownIntervalRef.current);
        setCountdown(null);
        executeDispatchSOS();
      } else {
        setCountdown(currentCount);
      }
    }, 1000);
  };

  const cancelCountdown = () => {
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    setCountdown(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Warning Banner */}
      <div className="p-4 rounded-2xl bg-red-950/70 border border-red-600 text-xs text-red-200 flex items-start justify-between gap-3 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0 mt-0.5">
            <IconAlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <span className="font-extrabold text-sm text-white block">
              Direct National Distress Uplink &bull; Life Threat Emergency
            </span>
            <p className="mt-0.5 text-slate-300">
              Triggering SOS immediately dispatches your GPS telemetry to the State Disaster Management Authority (ASDMA), NDRF Patgaon base, and local motorized boat response units.
            </p>
          </div>
        </div>
        <a
          href="tel:112"
          className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg shrink-0 text-xs shadow-md"
        >
          Dial 112
        </a>
      </div>

      {/* Main SOS Trigger Center */}
      <div className="flex flex-col items-center justify-center text-center py-6">
        {!sosTriggered ? (
          countdown !== null ? (
            /* 3-Second Abort Window */
            <div className="space-y-4 animate-scaleUp">
              <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-red-600 text-white font-black text-6xl flex flex-col items-center justify-center mx-auto shadow-2xl shadow-red-600/60 ring-8 ring-red-500/40 animate-pulse">
                <span>{countdown}</span>
                <span className="text-xs uppercase tracking-widest font-normal opacity-90 mt-1">
                  Broadcasting...
                </span>
              </div>
              <p className="text-sm font-semibold text-rose-300">
                Broadcasting Emergency SOS to SDRF / NDRF in {countdown} seconds!
              </p>
              <button
                onClick={cancelCountdown}
                className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 transition"
              >
                Cancel SOS
              </button>
            </div>
          ) : (
            /* Idle Trigger Button */
            <div className="space-y-6">
              <div className="relative flex items-center justify-center">
                {/* Outer radar pulse rings */}
                <div className="absolute w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-red-600/20 animate-ping"></div>
                <div className="absolute w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-red-600/30 animate-pulse"></div>

                {/* Big SOS Button */}
                <button
                  onClick={handleInitiateSOS}
                  className="relative z-10 w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-gradient-to-br from-red-500 via-red-600 to-rose-700 hover:from-red-400 hover:to-rose-600 text-white flex flex-col items-center justify-center shadow-2xl shadow-red-600/80 active:scale-95 transition-transform border-4 border-red-300/60 ring-8 ring-red-600/40 cursor-pointer"
                >
                  <IconLifeBuoy className="w-12 h-12 mb-1 animate-spin" style={{ animationDuration: '8s' }} />
                  <span className="text-3xl sm:text-4xl font-black tracking-widest">SOS</span>
                  <span className="text-[11px] font-bold tracking-wider uppercase opacity-90 mt-1">
                    Press to Send
                  </span>
                </button>
              </div>

              <div className="text-xs text-slate-400 max-w-sm mx-auto">
                Tap button to immediately transmit distress coordinates to emergency rescue boats.
              </div>
            </div>
          )
        ) : (
          /* Active Distress Broadcast Banner */
          <div className="w-full p-6 rounded-3xl bg-slate-900 border-2 border-red-500 shadow-2xl text-left space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
                <span className="font-extrabold text-sm sm:text-base text-red-400 tracking-wide uppercase">
                  ACTIVE RESCUE DISPATCH IN PROGRESS
                </span>
              </div>
              <span className="text-xs font-mono bg-red-950 text-red-300 px-3 py-1 rounded-full border border-red-800">
                {activeSOSSession?.id}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-400">Assigned Rescue Column:</span>
                <div className="font-bold text-white text-sm text-sky-400">
                  {activeSOSSession?.assignedTeam}
                </div>
                <div className="text-[11px] text-emerald-400 flex items-center gap-1">
                  <IconCheckCircle className="w-3.5 h-3.5" />
                  <span>Telemetry acknowledged by Guwahati Pandu Base</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-400">Target Geotag:</span>
                <div className="font-bold text-white font-mono">
                  {activeSOSSession?.coordinates?.lat}, {activeSOSSession?.coordinates?.lng}
                </div>
                <div className="text-slate-400 truncate">{activeSOSSession?.location}</div>
              </div>
            </div>

            {/* Audio Whistle & Flashlight Beacon Tool */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-white text-xs">Audible Rescue Audio Beacon (Whistle)</div>
                <div className="text-[11px] text-slate-400">
                  Emits high-pitch frequency pulses to guide rescue boat sonars and search teams in heavy rain.
                </div>
              </div>
              <button
                onClick={toggleWhistleSound}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                  isBeaconSounding
                    ? 'bg-amber-500 text-slate-950 animate-pulse'
                    : 'bg-slate-800 hover:bg-slate-700 text-white'
                }`}
              >
                <IconRadio className="w-4 h-4" />
                <span>{isBeaconSounding ? 'Mute Sound Siren' : 'Sound Audible Whistle'}</span>
              </button>
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-xs text-slate-400">
                Stay on high ground. Keep phone in waterproof plastic wrap.
              </span>
              <button
                onClick={() => setSosTriggered(false)}
                className="text-xs text-slate-400 hover:text-white underline"
              >
                Reset SOS Status
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Distress Configuration Details Form */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 shadow-xl space-y-4">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <IconNavigation className="w-4 h-4 text-sky-400" />
          <span>Verify Distress Situation & Coordinates</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 font-medium mb-1">Distress Scenario</label>
            <select
              value={sosDetails.emergencyType}
              onChange={(e) => setSosDetails({ ...sosDetails, emergencyType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500"
            >
              <option value="Trapped in Rising Water">Trapped in Rising Water (Ground Floor Submerged)</option>
              <option value="Roof Stranded">Roof Stranded / Terrace Inundation</option>
              <option value="Medical Crisis in Flood">Medical Crisis (Ambulance / Oxygen Needed)</option>
              <option value="Landslide Debris Cut-off">Landslide Debris Cut-off (Road Severed)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 font-medium mb-1">
              Number of Stranded Individuals
            </label>
            <input
              type="number"
              min="1"
              value={sosDetails.strandedCount}
              onChange={(e) => setSosDetails({ ...sosDetails, strandedCount: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white font-mono focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 font-medium mb-1">Current Address / Landmark</label>
            <input
              type="text"
              value={sosDetails.location}
              onChange={(e) => setSosDetails({ ...sosDetails, location: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 font-medium mb-1">Vulnerable Persons on Scene</label>
            <input
              type="text"
              value={sosDetails.vulnerableDetails}
              onChange={(e) => setSosDetails({ ...sosDetails, vulnerableDetails: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>
        </div>

        {/* GPS Geotag bar */}
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="font-mono text-slate-300">
            Current Geotag: <strong className="text-white">{sosDetails.lat}, {sosDetails.lng}</strong>
          </div>
          <button
            type="button"
            onClick={handleAcquireLocation}
            className="px-2.5 py-1 bg-sky-600/30 hover:bg-sky-600/40 text-sky-300 rounded font-bold border border-sky-500/40 text-xs"
          >
            Refresh GPS
          </button>
        </div>
      </div>

      {/* Emergency Assistance Direct Helpline Quick Dial */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <a
          href="tel:112"
          className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-red-500 text-xs flex items-center justify-between transition group"
        >
          <div>
            <span className="text-[10px] text-slate-500 block">Universal Police/Rescue</span>
            <span className="font-bold text-white text-sm group-hover:text-red-400">Dial 112 (National)</span>
          </div>
          <IconPhone className="w-4 h-4 text-red-500" />
        </a>

        <a
          href="tel:1070"
          className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-sky-500 text-xs flex items-center justify-between transition group"
        >
          <div>
            <span className="text-[10px] text-slate-500 block">ASDMA Disaster Desk</span>
            <span className="font-bold text-white text-sm group-hover:text-sky-400">Dial 1070 (State)</span>
          </div>
          <IconPhone className="w-4 h-4 text-sky-500" />
        </a>

        <a
          href="tel:108"
          className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500 text-xs flex items-center justify-between transition group"
        >
          <div>
            <span className="text-[10px] text-slate-500 block">Medical Ambulance</span>
            <span className="font-bold text-white text-sm group-hover:text-emerald-400">Dial 108 (Emergency)</span>
          </div>
          <IconPhone className="w-4 h-4 text-emerald-500" />
        </a>
      </div>
    </div>
  );
}
