import React, { useState } from 'react';
import {
  IconMapPin,
  IconNavigation,
  IconPhone,
  IconSearch,
} from '../components/icons';
import { MAP_LOCATIONS } from '../data/mockData';

export default function SafeZonesPage({ setActivePage }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('all');

  const safeZones = MAP_LOCATIONS.safeZones;

  const districts = ['all', ...new Set(safeZones.map((s) => s.district))];

  const filteredZones = safeZones.filter((zone) => {
    const matchesSearch =
      zone.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      zone.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
      zone.state.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDistrict = selectedDistrict === 'all' || zone.district === selectedDistrict;

    return matchesSearch && matchesDistrict;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800/80 text-emerald-300 text-xs font-semibold mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Designated Safe Evacuation Hubs & Relief Shelters</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Safe Zones & Evacuation Centers
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Pre-identified high-ground campuses, indoor stadiums, and multi-purpose relief halls equipped with power generators, medical triage, and clean drinking water.
          </p>
        </div>

        <button
          onClick={() => setActivePage('map')}
          className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transition active:scale-95 shrink-0"
        >
          <IconMapPin className="w-4 h-4" />
          <span>View Shelters on Live Map</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
        <div className="relative w-full sm:w-80">
          <IconSearch className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by center name, city or amenity..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 text-xs">
          <span className="text-slate-400 text-xs font-semibold shrink-0">District:</span>
          {districts.map((dist) => (
            <button
              key={dist}
              onClick={() => setSelectedDistrict(dist)}
              className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition ${
                selectedDistrict === dist
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {dist === 'all' ? 'All Districts' : dist}
            </button>
          ))}
        </div>
      </div>

      {/* Safe Zones Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredZones.map((zone) => {
          const occupancyRate = Math.round((zone.currentOccupancy / zone.capacity) * 100);
          const isNearFull = occupancyRate >= 80;

          return (
            <div
              key={zone.id}
              className="rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 p-6 shadow-xl flex flex-col justify-between transition group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 uppercase">
                    HIGH-GROUND HAVEN
                  </span>
                  <span className="text-xs text-slate-400 font-mono">{zone.elevation}</span>
                </div>

                <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition mb-1">
                  {zone.name}
                </h3>
                <p className="text-xs text-slate-400 mb-4">{zone.district}, {zone.state}</p>

                {/* Capacity Progress Bar */}
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 mb-4 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Occupancy Capacity:</span>
                    <span className="font-mono font-bold text-white">
                      {zone.currentOccupancy} / {zone.capacity} <span className="text-slate-400 text-[10px]">({occupancyRate}%)</span>
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isNearFull ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${occupancyRate}%` }}
                    ></div>
                  </div>

                  <div className="text-[10px] text-slate-500 flex justify-between">
                    <span>Space remaining: {zone.capacity - zone.currentOccupancy} beds</span>
                    <span className={isNearFull ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                      {isNearFull ? 'Filling Fast' : 'Space Available'}
                    </span>
                  </div>
                </div>

                {/* Amenities Badges */}
                <div className="space-y-1.5 mb-5">
                  <span className="text-[11px] text-slate-400 font-semibold block">Available Facilities:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {zone.amenities.map((amenity, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-medium bg-slate-950 text-slate-300 border border-slate-800 px-2 py-0.5 rounded-md"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Contact Officer & Actions */}
              <div className="border-t border-slate-800/80 pt-4 space-y-3">
                <div className="text-xs">
                  <span className="text-slate-400">Camp Commandant:</span>{' '}
                  <strong className="text-white">{zone.contactOfficer}</strong>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${zone.phone.replace(/[^0-9+]/g, '')}`}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <IconPhone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Call Camp</span>
                  </a>

                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${zone.lat},${zone.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-md shadow-emerald-700/20"
                  >
                    <IconNavigation className="w-3.5 h-3.5" />
                    <span>Get Directions</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
