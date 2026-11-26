import React from 'react';
import {
  IconActivity,
  IconArrowRight,
  IconBell,
  IconLifeBuoy,
  IconMapPin,
  IconPhone,
  IconShield,
  IconWaves,
} from '../components/icons';
import { ACTIVE_ALERTS, REGIONAL_METRICS, RIVER_GAUGES } from '../data/mockData';

export default function HomeDashboard({ setActivePage, alerts = ACTIVE_ALERTS }) {
  return (
    <div className="space-y-10 py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero / Project Introduction */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-900 via-sky-950 to-slate-950 border border-sky-900/40 p-6 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-900/60 border border-sky-700/60 text-sky-300 text-xs font-semibold mb-4">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span>
            <span>National Early Warning & Emergency Response System &bull; NER India</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Unified Flood & Landslide Defense for the <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-300">North Eastern Region</span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8">
            Empowering citizens, SDRF, and NDRF with real-time Brahmaputra & Barak river monitoring, 
            instant 2 km proximity danger alerts, offline-capable incident reporting, and zero-delay SOS dispatch across Assam, Meghalaya, Arunachal Pradesh, and neighboring hill states.
          </p>

          {/* Quick Action CTA Grid */}
          <div className="flex flex-wrap gap-3 sm:gap-4">
            <button
              onClick={() => setActivePage('sos')}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-extrabold text-sm flex items-center gap-2.5 shadow-xl shadow-red-700/30 transition-all active:scale-95 animate-beacon-fast"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-white"></span>
              <span>TRIGGER SOS DISTRESS</span>
            </button>

            <button
              onClick={() => setActivePage('map')}
              className="px-5 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-sky-600/25 transition-all"
            >
              <IconMapPin className="w-4 h-4" />
              <span>Live Flood Map & 2km Radar</span>
            </button>

            <button
              onClick={() => setActivePage('report')}
              className="px-5 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-sm flex items-center gap-2 transition-all"
            >
              <IconActivity className="w-4 h-4 text-amber-400" />
              <span>Report Incident</span>
            </button>
          </div>
        </div>
      </div>

      {/* Current Regional Disaster Metrics */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <IconActivity className="w-5 h-5 text-sky-400" />
              <span>Current Regional Disaster Status</span>
            </h2>
            <p className="text-xs text-slate-400">Integrated feed from CWC, ASDMA, and District EOCs</p>
          </div>
          <span className="text-[11px] text-slate-400 font-mono bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
            {REGIONAL_METRICS.lastUpdated}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition">
            <div className="text-xs text-slate-400 font-medium">Affected Population</div>
            <div className="text-2xl sm:text-3xl font-black text-rose-400 mt-1">
              {REGIONAL_METRICS.affectedPopulation}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Across {REGIONAL_METRICS.affectedDistricts} NER Districts</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition">
            <div className="text-xs text-slate-400 font-medium">Active Inundations</div>
            <div className="text-2xl sm:text-3xl font-black text-sky-400 mt-1">
              {REGIONAL_METRICS.activeFloodPoints}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Monitored river breaches</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition">
            <div className="text-xs text-slate-400 font-medium">Landslides / Rockfalls</div>
            <div className="text-2xl sm:text-3xl font-black text-amber-400 mt-1">
              {REGIONAL_METRICS.activeLandslides}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">NH-27 & hill bypasses</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition">
            <div className="text-xs text-slate-400 font-medium">Safe Relief Shelters</div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">
              {REGIONAL_METRICS.activeReliefCamps}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">{REGIONAL_METRICS.inmatesInCamps} accommodated</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition col-span-2 lg:col-span-1">
            <div className="text-xs text-slate-400 font-medium">Persons Rescued</div>
            <div className="text-2xl sm:text-3xl font-black text-teal-300 mt-1">
              {REGIONAL_METRICS.totalRescued}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">By NDRF, SDRF & Army</div>
          </div>
        </div>
      </div>

      {/* Active Alerts & Emergency Bulletins */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <IconBell className="w-5 h-5 text-red-500 animate-pulse" />
                <span>Active Disaster Warnings & Bulletins</span>
              </h2>
              <p className="text-xs text-slate-400">High-priority advisories for public safety</p>
            </div>
            <span className="text-xs font-bold text-red-400 bg-red-950/70 border border-red-800/80 px-2.5 py-1 rounded-full">
              {alerts.length} Active Bulletins
            </span>
          </div>

          <div className="space-y-3">
            {alerts.map((alert) => {
              const isRed = alert.level === 'RED';
              return (
                <div
                  key={alert.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    isRed
                      ? 'bg-rose-950/30 border-rose-800/60 hover:border-rose-600/80'
                      : 'bg-amber-950/20 border-amber-800/60 hover:border-amber-600/80'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded tracking-wider uppercase ${
                          isRed
                            ? 'bg-red-600 text-white'
                            : 'bg-amber-500 text-slate-950'
                        }`}
                      >
                        {alert.level} ALERT &bull; {alert.badge}
                      </span>
                      <span className="text-xs text-slate-400">{alert.district} ({alert.state})</span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono">{alert.time}</span>
                  </div>

                  <h3 className="text-base font-bold text-white mb-2 leading-snug">
                    {alert.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">
                    {alert.details}
                  </p>

                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
                    <strong className="text-sky-300">Official Advisory:</strong>{' '}
                    <span className="text-slate-200">{alert.instructions}</span>
                  </div>

                  <div className="mt-2.5 text-[10px] text-slate-500 flex items-center justify-between">
                    <span>Source: {alert.source}</span>
                    <button
                      onClick={() => setActivePage('map')}
                      className="text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
                    >
                      <span>View on Live Map</span>
                      <IconArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Emergency Services Access Cards */}
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <IconLifeBuoy className="w-5 h-5 text-sky-400" />
              <span>Emergency Services</span>
            </h2>
            <p className="text-xs text-slate-400">Direct instant access tools</p>
          </div>

          <div className="space-y-3">
            {/* SOS Card */}
            <div
              onClick={() => setActivePage('sos')}
              className="p-4 rounded-2xl bg-gradient-to-r from-red-950/60 to-slate-900 border border-red-800/60 hover:border-red-500 transition cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center font-black shadow-lg">
                    SOS
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm group-hover:text-red-400 transition">
                      Instant SOS Dispatch
                    </h4>
                    <p className="text-xs text-slate-400">Broadcast location & distress to NDRF/SDRF</p>
                  </div>
                </div>
                <IconArrowRight className="w-4 h-4 text-red-400 group-hover:translate-x-1 transition" />
              </div>
            </div>

            {/* Live Map Card */}
            <div
              onClick={() => setActivePage('map')}
              className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-sky-500 transition cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-600/20 text-sky-400 flex items-center justify-center border border-sky-500/30">
                    <IconMapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm group-hover:text-sky-400 transition">
                      2 km Hazard Proximity Radar
                    </h4>
                    <p className="text-xs text-slate-400">Scan submerged roads & breaches near you</p>
                  </div>
                </div>
                <IconArrowRight className="w-4 h-4 text-sky-400 group-hover:translate-x-1 transition" />
              </div>
            </div>

            {/* Report Incident Card */}
            <div
              onClick={() => setActivePage('report')}
              className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500 transition cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
                    <IconActivity className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm group-hover:text-amber-400 transition">
                      Report Incident (Offline-Ready)
                    </h4>
                    <p className="text-xs text-slate-400">Upload photos & GPS even without internet</p>
                  </div>
                </div>
                <IconArrowRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition" />
              </div>
            </div>

            {/* Safe Zones Card */}
            <div
              onClick={() => setActivePage('safe-zones')}
              className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500 transition cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                    <IconShield className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm group-hover:text-emerald-400 transition">
                      Find Safe Evacuation Hubs
                    </h4>
                    <p className="text-xs text-slate-400">Elevated shelters with food, water & power</p>
                  </div>
                </div>
                <IconArrowRight className="w-4 h-4 text-emerald-400 group-hover:translate-x-1 transition" />
              </div>
            </div>

            {/* Helplines Card */}
            <div
              onClick={() => setActivePage('helplines')}
              className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-indigo-500 transition cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                    <IconPhone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm group-hover:text-indigo-400 transition">
                      Emergency Hotlines & Boat Rescue
                    </h4>
                    <p className="text-xs text-slate-400">Direct numbers for NDRF, ASDMA & 112</p>
                  </div>
                </div>
                <IconArrowRight className="w-4 h-4 text-indigo-400 group-hover:translate-x-1 transition" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time River Water Level Monitoring Gauge Bar */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <IconWaves className="w-5 h-5 text-sky-400" />
              <span>Central Water Commission (CWC) River Gauges</span>
            </h3>
            <p className="text-xs text-slate-400">Real-time water levels against Danger Marks across NER River Basins</p>
          </div>
          <span className="text-xs text-slate-400">
            Updated Hourly &bull; Automated telemetry
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">River & Station</th>
                <th className="py-2.5 px-3">Region / State</th>
                <th className="py-2.5 px-3">Current Level</th>
                <th className="py-2.5 px-3">Danger Mark</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {RIVER_GAUGES.map((gauge) => (
                <tr key={gauge.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-sans font-bold text-white">
                    {gauge.river} &bull; <span className="text-slate-300 font-normal">{gauge.station}</span>
                  </td>
                  <td className="py-3 px-3 font-sans text-slate-400">{gauge.state}</td>
                  <td className="py-3 px-3 font-bold text-white">
                    {gauge.currentLevel.toFixed(2)} {gauge.unit}
                  </td>
                  <td className="py-3 px-3 text-slate-400">
                    {gauge.dangerLevel.toFixed(2)} {gauge.unit}
                  </td>
                  <td className="py-3 px-3 font-sans">
                    <span
                      className={`inline-block px-2 py-0.5 rounded font-bold text-[10px] ${
                        gauge.severity === 'red'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}
                    >
                      {gauge.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-sans">
                    <span
                      className={`font-semibold text-xs flex items-center gap-1 ${
                        gauge.trend.includes('Rising')
                          ? 'text-rose-400'
                          : gauge.trend === 'Falling'
                          ? 'text-emerald-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {gauge.trend.includes('Rising') ? '▲' : gauge.trend === 'Falling' ? '▼' : '▬'} {gauge.trend}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
