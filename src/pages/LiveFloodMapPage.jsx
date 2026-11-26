import React, { useState } from 'react';
import LeafletMap from '../components/LeafletMap';
import {
  IconFilter,
  IconNavigation,
  IconSearch,
} from '../components/icons';
import { MAP_LOCATIONS } from '../data/mockData';

export default function LiveFloodMapPage() {
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all'); // 'all' | 'flood' | 'road' | 'safe'

  const handleSelectPoint = (point, type) => {
    setSelectedPoint(point);
    setSelectedType(type);
  };

  const filteredFloods = MAP_LOCATIONS.floodPoints.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.district.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredRoads = MAP_LOCATIONS.blockedRoads.filter(
    (r) =>
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.cause.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSafeZones = MAP_LOCATIONS.safeZones.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.district.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header & Context */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-950/80 border border-red-800/80 text-red-300 text-xs font-semibold mb-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
            <span>Live Geospatial Intelligence Feed</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            NER Live Flood & Landslide Interactive Map
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time visual surveillance of inundations, breached embankments, blocked corridors, and active safe zones.
          </p>
        </div>

        {/* Quick Proximity Helper Note */}
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
            <IconNavigation className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-white text-xs">2 km Proximity Alert Activated</div>
            <div className="text-[11px] text-slate-400">Tap anywhere on the map or click "Use My GPS"</div>
          </div>
        </div>
      </div>

      {/* Main Interactive Map Component */}
      <div className="w-full">
        <LeafletMap
          floodPoints={MAP_LOCATIONS.floodPoints}
          blockedRoads={MAP_LOCATIONS.blockedRoads}
          safeZones={MAP_LOCATIONS.safeZones}
          initialCenter={MAP_LOCATIONS.center}
          initialZoom={8}
          height="580px"
          onSelectPoint={handleSelectPoint}
        />
      </div>

      {/* Selected Item Details Drawer or Card if selected */}
      {selectedPoint && (
        <div className="p-4 rounded-2xl bg-slate-900 border border-sky-500/40 shadow-xl transition-all animate-fadeIn">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                  selectedType === 'flood'
                    ? 'bg-red-950 text-red-300 border border-red-800'
                    : selectedType === 'road'
                    ? 'bg-amber-950 text-amber-300 border border-amber-800'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                }`}
              >
                {selectedType.toUpperCase()} DETAILS
              </span>
              <h3 className="text-base font-bold text-white">{selectedPoint.name}</h3>
            </div>
            <button
              onClick={() => setSelectedPoint(null)}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 bg-slate-800 rounded"
            >
              Dismiss
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {selectedType === 'flood' && (
              <>
                <div>
                  <span className="text-slate-400">Water Depth:</span>{' '}
                  <strong className="text-rose-400">{selectedPoint.waterDepth}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Severity:</span>{' '}
                  <strong className="text-rose-400">{selectedPoint.severity}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Estimated Affected:</span>{' '}
                  <strong className="text-white">{selectedPoint.affectedCount}</strong>
                </div>
              </>
            )}

            {selectedType === 'road' && (
              <>
                <div>
                  <span className="text-slate-400">Obstruction:</span>{' '}
                  <strong className="text-amber-400">{selectedPoint.cause}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Status:</span>{' '}
                  <strong className="text-rose-400">{selectedPoint.status}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Clearing ETA:</span>{' '}
                  <strong className="text-white">{selectedPoint.clearingETA}</strong>
                </div>
              </>
            )}

            {selectedType === 'safeZone' && (
              <>
                <div>
                  <span className="text-slate-400">Capacity Status:</span>{' '}
                  <strong className="text-emerald-400">
                    {selectedPoint.currentOccupancy} / {selectedPoint.capacity} persons
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">Commanding Officer:</span>{' '}
                  <strong className="text-white">{selectedPoint.contactOfficer}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Helpline:</span>{' '}
                  <strong className="text-sky-400">{selectedPoint.phone}</strong>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Hazard Directory & Quick Search under Map */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <IconFilter className="w-4 h-4 text-sky-400" />
              <span>Registered Geospatial Incidents & Evacuation Points</span>
            </h2>
            <p className="text-xs text-slate-400">Browse verified markers visible on the live Leaflet map</p>
          </div>

          {/* Search bar & Category filter */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <IconSearch className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search area, road or district..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 w-48 sm:w-64"
              />
            </div>

            <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs">
              <button
                onClick={() => setFilterCategory('all')}
                className={`px-2 py-1 rounded ${
                  filterCategory === 'all' ? 'bg-sky-600 text-white font-bold' : 'text-slate-400'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterCategory('flood')}
                className={`px-2 py-1 rounded ${
                  filterCategory === 'flood' ? 'bg-red-600 text-white font-bold' : 'text-slate-400'
                }`}
              >
                Floods
              </button>
              <button
                onClick={() => setFilterCategory('road')}
                className={`px-2 py-1 rounded ${
                  filterCategory === 'road' ? 'bg-amber-600 text-white font-bold' : 'text-slate-400'
                }`}
              >
                Roadblocks
              </button>
              <button
                onClick={() => setFilterCategory('safe')}
                className={`px-2 py-1 rounded ${
                  filterCategory === 'safe' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400'
                }`}
              >
                Safe Zones
              </button>
            </div>
          </div>
        </div>

        {/* Incidents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Floods */}
          {(filterCategory === 'all' || filterCategory === 'flood') &&
            filteredFloods.map((point) => (
              <div
                key={point.id}
                onClick={() => handleSelectPoint(point, 'flood')}
                className="p-3.5 rounded-xl bg-slate-950/70 border border-red-950/60 hover:border-red-600/60 cursor-pointer transition text-xs space-y-1.5 group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
                    FLOOD &bull; {point.waterDepth}
                  </span>
                  <span className="text-[10px] text-slate-400">{point.district}</span>
                </div>
                <div className="font-bold text-white group-hover:text-red-300 transition truncate">
                  {point.name}
                </div>
                <p className="text-slate-400 text-[11px] line-clamp-2">{point.details}</p>
                <div className="text-[10px] text-sky-400 pt-1 flex justify-between">
                  <span>{point.affectedCount}</span>
                  <span className="text-slate-400">{point.timestamp}</span>
                </div>
              </div>
            ))}

          {/* Blocked Roads */}
          {(filterCategory === 'all' || filterCategory === 'road') &&
            filteredRoads.map((road) => (
              <div
                key={road.id}
                onClick={() => handleSelectPoint(road, 'road')}
                className="p-3.5 rounded-xl bg-slate-950/70 border border-amber-950/60 hover:border-amber-600/60 cursor-pointer transition text-xs space-y-1.5 group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                    ROADBLOCK
                  </span>
                  <span className="text-[10px] text-rose-400">{road.status}</span>
                </div>
                <div className="font-bold text-white group-hover:text-amber-300 transition truncate">
                  {road.name}
                </div>
                <p className="text-slate-400 text-[11px] line-clamp-2">{road.cause}</p>
                <div className="text-[10px] text-amber-300 pt-1 flex justify-between">
                  <span>ETA: {road.clearingETA}</span>
                  <span className="text-sky-400 underline">View Detour</span>
                </div>
              </div>
            ))}

          {/* Safe Zones */}
          {(filterCategory === 'all' || filterCategory === 'safe') &&
            filteredSafeZones.map((zone) => (
              <div
                key={zone.id}
                onClick={() => handleSelectPoint(zone, 'safeZone')}
                className="p-3.5 rounded-xl bg-slate-950/70 border border-emerald-950/60 hover:border-emerald-600/60 cursor-pointer transition text-xs space-y-1.5 group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                    SAFE HAVEN
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono">
                    {zone.currentOccupancy}/{zone.capacity}
                  </span>
                </div>
                <div className="font-bold text-white group-hover:text-emerald-300 transition truncate">
                  {zone.name}
                </div>
                <p className="text-slate-400 text-[11px] truncate">{zone.district} ({zone.elevation})</p>
                <div className="text-[10px] text-emerald-300 pt-1 flex justify-between">
                  <span>Contact: {zone.phone}</span>
                  <span className="text-sky-400 font-semibold underline">Directions &rarr;</span>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
