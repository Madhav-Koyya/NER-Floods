import React, { useEffect, useRef, useState } from 'react';
import {
  IconFilter,
  IconNavigation,
} from './icons';

// Haversine formula for computing distance in kilometers
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function LeafletMap({
  floodPoints = [],
  blockedRoads = [],
  safeZones = [],
  initialCenter = [26.1445, 91.7362], // Guwahati
  initialZoom = 8,
  height = '620px',
  onSelectPoint = null,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layersGroupRef = useRef(null);
  const proximityCircleRef = useRef(null);
  const userMarkerRef = useRef(null);

  const [activeLayers, setActiveLayers] = useState({
    floods: true,
    roads: true,
    safeZones: true,
  });

  const [tileTheme, setTileTheme] = useState('dark'); // 'dark' | 'standard' | 'satellite'

  // Proximity Alert State
  const [userLocation, setUserLocation] = useState(null); // { lat, lng, label }
  const [proximityReport, setProximityReport] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const proximityRadiusKm = 2.0; // 2 km requirement

  // Update Tile Layer
  const updateTileLayer = (theme) => {
    if (!mapInstanceRef.current || !window.L) return;
    const map = mapInstanceRef.current;

    // Remove existing tile layers
    map.eachLayer((layer) => {
      if (layer instanceof window.L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    const osmAttribution =
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>';

    let tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    let attribution = osmAttribution;
    let tileClassName = '';

    if (theme === 'dark') {
      tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      attribution = osmAttribution;
      tileClassName = 'dark-map-tiles';
    } else if (theme === 'satellite') {
      tileUrl =
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution =
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a> &mdash; Esri';
    } else {
      tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      attribution = osmAttribution;
    }

    window.L.tileLayer(tileUrl, {
      attribution,
      maxZoom: 19,
      className: tileClassName,
    }).addTo(map);
  };

  // Perform proximity analysis against all registered points
  const computeProximityAlerts = (lat, lng) => {
    const nearbyFloods = floodPoints
      .map((p) => ({
        ...p,
        distanceKm: getDistanceKm(lat, lng, p.lat, p.lng),
      }))
      .filter((p) => p.distanceKm <= proximityRadiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    const nearbyRoads = blockedRoads
      .map((r) => ({
        ...r,
        distanceKm: getDistanceKm(lat, lng, r.lat, r.lng),
      }))
      .filter((r) => r.distanceKm <= proximityRadiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    // Find nearest safe zone regardless of distance
    const safeZonesWithDistance = safeZones
      .map((s) => ({
        ...s,
        distanceKm: getDistanceKm(lat, lng, s.lat, s.lng),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    const nearestSafeZone = safeZonesWithDistance[0] || null;

    setProximityReport({
      centerLat: lat,
      centerLng: lng,
      nearbyFloods,
      nearbyRoads,
      nearestSafeZone,
      totalHazards: nearbyFloods.length + nearbyRoads.length,
      evaluatedAt: new Date().toLocaleTimeString(),
    });
  };

  // Set proximity location and calculate alerts
  const handleSetProximityCenter = (lat, lng, label = 'Your Location') => {
    setUserLocation({ lat, lng, label });

    if (!mapInstanceRef.current || !window.L) return;
    const map = mapInstanceRef.current;

    // Remove previous proximity circle & marker
    if (proximityCircleRef.current) {
      map.removeLayer(proximityCircleRef.current);
    }
    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current);
    }

    // Add pulsing user position marker
    const userMarker = window.L.marker([lat, lng], {
      icon: window.L.divIcon({
        className: 'user-pin-marker',
        html: `
          <div style="position: relative; width: 24px; height: 24px;">
            <div style="position: absolute; width: 24px; height: 24px; border-radius: 50%; background: #38bdf8; opacity: 0.6; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="position: absolute; top: 4px; left: 4px; width: 16px; height: 16px; border-radius: 50%; background: #0284c7; border: 2px solid #ffffff; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      }),
    }).addTo(map);
    userMarkerRef.current = userMarker;

    // Draw the 2 km radius circle
    const circle = window.L.circle([lat, lng], {
      radius: proximityRadiusKm * 1000, // 2000 meters
      color: '#ef4444',
      weight: 2,
      dashArray: '6, 6',
      fillColor: '#ef4444',
      fillOpacity: 0.12,
    }).addTo(map);
    proximityCircleRef.current = circle;

    // Pan map smoothly to the proximity center
    map.flyTo([lat, lng], Math.max(map.getZoom(), 12), { duration: 1 });

    // Compute proximity analysis
    computeProximityAlerts(lat, lng);
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!window.L || !mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = window.L.map(mapContainerRef.current, {
        center: initialCenter,
        zoom: initialZoom,
        zoomControl: false,
      });

      // Add Zoom control at top-right
      window.L.control.zoom({ position: 'topright' }).addTo(map);

      // Create a layer group for markers
      const layersGroup = window.L.layerGroup().addTo(map);
      layersGroupRef.current = layersGroup;

      // Allow user to click anywhere on map to test proximity
      map.on('click', (e) => {
        handleSetProximityCenter(e.latlng.lat, e.latlng.lng, 'Custom Map Selection');
      });

      mapInstanceRef.current = map;

      // Ensure Leaflet recalculates dimensions after initial layout render
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 100);
    }

    // Set Tile Layer
    updateTileLayer(tileTheme);

    return () => {
      // Cleanup if component unmounts
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch Tile
  const handleTileChange = (theme) => {
    setTileTheme(theme);
    updateTileLayer(theme);
  };

  // Refresh Markers whenever points or active filters change
  useEffect(() => {
    if (!mapInstanceRef.current || !layersGroupRef.current || !window.L) return;
    const group = layersGroupRef.current;
    group.clearLayers();

    // 1. Flood Inundations
    if (activeLayers.floods) {
      floodPoints.forEach((point) => {
        const color = point.severity === 'Critical' ? '#ef4444' : '#f59e0b';
        const marker = window.L.circleMarker([point.lat, point.lng], {
          radius: 10,
          fillColor: color,
          color: '#ffffff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.85,
        });

        const popupContent = `
          <div style="font-family: inherit; font-size: 13px;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
              <span style="background-color: ${color}; color: white; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 10px;">
                ${point.severity.toUpperCase()} FLOOD
              </span>
              <span style="font-size: 11px; color: #94a3b8;">${point.waterDepth} depth</span>
            </div>
            <strong style="font-size: 14px; color: #f8fafc; display: block; margin-bottom: 4px;">${point.name}</strong>
            <p style="margin: 0 0 6px 0; color: #cbd5e1; font-size: 12px;">${point.details || ''}</p>
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: #38bdf8; border-top: 1px solid #334155; padding-top: 4px;">
              <span>Affected: ${point.affectedCount}</span>
              <span>${point.district}</span>
            </div>
          </div>
        `;
        marker.bindPopup(popupContent);
        marker.on('click', () => {
          if (onSelectPoint) onSelectPoint(point, 'flood');
        });
        group.addLayer(marker);
      });
    }

    // 2. Blocked Roads
    if (activeLayers.roads) {
      blockedRoads.forEach((road) => {
        const marker = window.L.circleMarker([road.lat, road.lng], {
          radius: 9,
          fillColor: '#ea580c',
          color: '#fff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.9,
        });

        const popupContent = `
          <div style="font-family: inherit; font-size: 13px;">
            <span style="background-color: #ea580c; color: white; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 10px;">
              BLOCKED CORRIDOR
            </span>
            <strong style="font-size: 14px; color: #f8fafc; display: block; margin: 4px 0;">${road.name}</strong>
            <p style="margin: 0 0 4px 0; color: #fca5a5; font-size: 12px;"><strong>Cause:</strong> ${road.cause}</p>
            <p style="margin: 0 0 6px 0; color: #cbd5e1; font-size: 11px;"><strong>Detour:</strong> ${road.detour}</p>
            <div style="font-size: 11px; color: #fde047; border-top: 1px solid #334155; padding-top: 4px;">
              Est. Clearing: ${road.clearingETA}
            </div>
          </div>
        `;
        marker.bindPopup(popupContent);
        marker.on('click', () => {
          if (onSelectPoint) onSelectPoint(road, 'road');
        });
        group.addLayer(marker);
      });
    }

    // 3. Safe Zones
    if (activeLayers.safeZones) {
      safeZones.forEach((zone) => {
        const marker = window.L.circleMarker([zone.lat, zone.lng], {
          radius: 11,
          fillColor: '#10b981',
          color: '#ffffff',
          weight: 2.5,
          opacity: 1,
          fillOpacity: 0.9,
        });

        const occupancyPct = Math.round((zone.currentOccupancy / zone.capacity) * 100);

        const popupContent = `
          <div style="font-family: inherit; font-size: 13px;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
              <span style="background-color: #10b981; color: white; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 10px;">
                SAFE HAVEN
              </span>
              <span style="font-size: 11px; color: #a7f3d0;">${occupancyPct}% full</span>
            </div>
            <strong style="font-size: 14px; color: #f8fafc; display: block; margin-bottom: 4px;">${zone.name}</strong>
            <p style="margin: 0 0 4px 0; color: #94a3b8; font-size: 11px;">${zone.elevation} &bull; ${zone.district}</p>
            <p style="margin: 0 0 6px 0; color: #cbd5e1; font-size: 12px;">
              Capacity: <strong>${zone.currentOccupancy} / ${zone.capacity}</strong> persons
            </p>
            <div style="font-size: 11px; color: #38bdf8; border-top: 1px solid #334155; padding-top: 4px;">
              Contact: ${zone.contactOfficer} (${zone.phone})
            </div>
          </div>
        `;
        marker.bindPopup(popupContent);
        marker.on('click', () => {
          if (onSelectPoint) onSelectPoint(zone, 'safeZone');
        });
        group.addLayer(marker);
      });
    }
  }, [floodPoints, blockedRoads, safeZones, activeLayers, onSelectPoint]);

  // Use Browser GPS Geolocation
  const handleUseCurrentGPS = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser. You can click on the map to set your location.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        handleSetProximityCenter(
          pos.coords.latitude,
          pos.coords.longitude,
          'Current GPS Location'
        );
      },
      () => {
        setIsLocating(false);
        // Fallback to Guwahati center with notification
        handleSetProximityCenter(26.1685, 91.7051, 'Guwahati Jalukbari (Demo GPS)');
      },
      { timeout: 8000 }
    );
  };

  // Preset location quick test buttons
  const quickLocations = [
    { name: 'Guwahati (Pandu)', lat: 26.1685, lng: 91.7051 },
    { name: 'Silchar (Tarapur)', lat: 24.8333, lng: 92.7789 },
    { name: 'Jorabat NH-27', lat: 26.0125, lng: 91.8620 },
    { name: 'Kaziranga (Bagori)', lat: 26.6528, lng: 93.3533 },
  ];

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl flex flex-col">
      {/* Top Map Control Bar */}
      <div className="p-3 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 z-20">
        {/* Layer Toggles */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="text-slate-400 font-semibold flex items-center gap-1.5 mr-1">
            <IconFilter className="w-3.5 h-3.5 text-sky-400" /> Layers:
          </span>

          <button
            onClick={() => setActiveLayers((p) => ({ ...p, floods: !p.floods }))}
            className={`px-2.5 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all ${
              activeLayers.floods
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                : 'bg-slate-800/80 text-slate-500 border border-slate-700/50'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
            Floods ({floodPoints.length})
          </button>

          <button
            onClick={() => setActiveLayers((p) => ({ ...p, roads: !p.roads }))}
            className={`px-2.5 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all ${
              activeLayers.roads
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                : 'bg-slate-800/80 text-slate-500 border border-slate-700/50'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            Roadblocks ({blockedRoads.length})
          </button>

          <button
            onClick={() => setActiveLayers((p) => ({ ...p, safeZones: !p.safeZones }))}
            className={`px-2.5 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all ${
              activeLayers.safeZones
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                : 'bg-slate-800/80 text-slate-500 border border-slate-700/50'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            Safe Zones ({safeZones.length})
          </button>
        </div>

        {/* Map Tile switcher & GPS button */}
        <div className="flex items-center gap-2">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-0.5 flex text-xs">
            <button
              onClick={() => handleTileChange('dark')}
              className={`px-2 py-1 rounded font-medium ${
                tileTheme === 'dark' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Dark
            </button>
            <button
              onClick={() => handleTileChange('standard')}
              className={`px-2 py-1 rounded font-medium ${
                tileTheme === 'standard' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Street
            </button>
            <button
              onClick={() => handleTileChange('satellite')}
              className={`px-2 py-1 rounded font-medium ${
                tileTheme === 'satellite' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Satellite
            </button>
          </div>

          <button
            onClick={handleUseCurrentGPS}
            disabled={isLocating}
            className="px-3 py-1.5 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-md transition-all active:scale-95 disabled:opacity-60"
          >
            <IconNavigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
            {isLocating ? 'Locating...' : 'Use My GPS'}
          </button>
        </div>
      </div>

      {/* Map Canvas and Overlays */}
      <div className="relative w-full" style={{ height }}>
        {/* Leaflet Map Div */}
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* 2 km Proximity Alert Banner Overlay */}
        <div className="absolute top-4 left-4 z-[400] max-w-sm w-[90%] md:w-84">
          <div className="glass-panel-elevated p-3.5 rounded-xl border border-slate-700/80 text-xs shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-700/60">
              <div className="flex items-center gap-1.5 font-bold text-slate-200">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-beacon-fast"></span>
                <span>2 km Proximity Alert System</span>
              </div>
              <span className="text-[10px] text-sky-400 bg-sky-950 px-2 py-0.5 rounded border border-sky-800">
                Radius: 2.0 km
              </span>
            </div>

            {!proximityReport ? (
              <div>
                <p className="text-slate-300 text-xs leading-relaxed mb-2.5">
                  Click anywhere on the map or tap below to detect active flood inundations and blocked roads within 2 km of your location.
                </p>
                <div className="flex flex-wrap gap-1 mb-2">
                  <span className="text-[11px] text-slate-400 font-medium mr-1">Simulate:</span>
                  {quickLocations.map((loc) => (
                    <button
                      key={loc.name}
                      onClick={() => handleSetProximityCenter(loc.lat, loc.lng, loc.name)}
                      className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[11px] border border-slate-700"
                    >
                      {loc.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Location: <strong className="text-slate-200">{userLocation?.label}</strong></span>
                  <span>{proximityReport.evaluatedAt}</span>
                </div>

                {proximityReport.totalHazards > 0 ? (
                  <div className="p-2.5 rounded-lg bg-rose-950/80 border border-rose-600/70 text-rose-200">
                    <div className="flex items-center gap-1.5 font-bold text-xs text-rose-300 mb-1">
                      <span className="text-rose-400 font-bold">⚠️</span>
                      <span>DANGER: {proximityReport.totalHazards} Hazard(s) within 2 km</span>
                    </div>

                    <ul className="space-y-1 text-[11px] mt-1.5">
                      {proximityReport.nearbyFloods.map((f) => (
                        <li key={f.id} className="flex justify-between items-center text-rose-200">
                          <span className="truncate max-w-[170px]">&bull; {f.name} ({f.waterDepth})</span>
                          <span className="font-mono text-rose-300 font-bold">{f.distanceKm.toFixed(1)} km away</span>
                        </li>
                      ))}
                      {proximityReport.nearbyRoads.map((r) => (
                        <li key={r.id} className="flex justify-between items-center text-amber-200">
                          <span className="truncate max-w-[170px]">&bull; {r.name}</span>
                          <span className="font-mono text-amber-300 font-bold">{r.distanceKm.toFixed(1)} km</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-emerald-950/70 border border-emerald-600/60 text-emerald-200">
                    <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-300">
                      <span>✓</span>
                      <span>PERIMETER CLEAR: No immediate hazards in 2 km</span>
                    </div>
                  </div>
                )}

                {/* Nearest Safe Zone calculation */}
                {proximityReport.nearestSafeZone && (
                  <div className="p-2 rounded-lg bg-sky-950/60 border border-sky-800/60 text-[11px]">
                    <div className="text-slate-400">Nearest Safe Evacuation Zone:</div>
                    <div className="font-bold text-sky-200 mt-0.5 truncate">
                      {proximityReport.nearestSafeZone.name}
                    </div>
                    <div className="flex justify-between items-center mt-1 text-slate-300">
                      <span>Distance: <strong className="text-emerald-400 font-mono">{proximityReport.nearestSafeZone.distanceKm.toFixed(1)} km</strong></span>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${proximityReport.nearestSafeZone.lat},${proximityReport.nearestSafeZone.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sky-400 hover:text-sky-300 font-semibold underline"
                      >
                        Navigate &rarr;
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => {
                      setUserLocation(null);
                      setProximityReport(null);
                      if (proximityCircleRef.current) mapInstanceRef.current?.removeLayer(proximityCircleRef.current);
                      if (userMarkerRef.current) mapInstanceRef.current?.removeLayer(userMarkerRef.current);
                    }}
                    className="text-[11px] text-slate-400 hover:text-slate-200 underline"
                  >
                    Clear Perimeter
                  </button>
                  <span className="text-[10px] text-slate-500">Tap anywhere to re-center</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Map Legend (Bottom Right) */}
        <div className="absolute bottom-4 right-4 z-[400] hidden sm:block">
          <div className="glass-panel p-2.5 rounded-xl border border-slate-700/70 text-[11px] space-y-1.5 shadow-xl">
            <div className="font-bold text-slate-300 text-xs mb-1">NER Hazard Legend</div>
            <div className="flex items-center gap-2 text-slate-300">
              <span className="w-3 h-3 rounded-full bg-rose-500 border border-white"></span>
              <span>Critical Flood Inundation</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <span className="w-3 h-3 rounded-full bg-amber-500 border border-white"></span>
              <span>Submerged Road / Landslide</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <span className="w-3 h-3 rounded-full bg-emerald-500 border border-white"></span>
              <span>Designated Safe Evacuation Hub</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400 pt-1 border-t border-slate-800 text-[10px]">
              <span className="w-3 h-3 rounded-full border-2 border-dashed border-rose-500"></span>
              <span>2 km Proximity Boundary</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
