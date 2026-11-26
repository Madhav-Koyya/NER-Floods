import React from 'react';
import { IconWaves } from './icons';

export default function Footer({ setActivePage }) {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 mt-16 text-xs text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Col 1: Platform Overview */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white">
                <IconWaves className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-base text-white tracking-tight">NER FLOODS</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Early Warning & Emergency Response Platform for the 8 North Eastern States of India. Dedicated to the flood-prone Brahmaputra, Barak, and hill landslide corridors.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] text-sky-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Offline-Enabled Local Database Active</span>
            </div>
          </div>

          {/* Col 2: Core Platform Services */}
          <div>
            <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider mb-3">Emergency Systems</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setActivePage('map')} className="hover:text-sky-400 transition">
                  Live Interactive Flood Map
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('sos')} className="text-red-400 hover:text-red-300 font-bold transition">
                  One-Touch SOS Emergency Beacon
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('report')} className="hover:text-sky-400 transition">
                  Report Incident (Offline-Ready)
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('safe-zones')} className="hover:text-sky-400 transition">
                  Designated Safe Havens & Camps
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('rescue')} className="hover:text-amber-400 transition">
                  Responder & Rescue Dispatch Hub
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Institutional Collaborators */}
          <div>
            <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider mb-3">Institutional Links</h4>
            <ul className="space-y-2 text-slate-400">
              <li>National Disaster Management Authority (NDMA)</li>
              <li>Assam State Disaster Management Authority (ASDMA)</li>
              <li>Meghalaya SDMA & Arunachal SDMA</li>
              <li>Central Water Commission (CWC Brahmaputra Basin)</li>
              <li>National Disaster Response Force (1st & 12th Bns)</li>
            </ul>
          </div>

          {/* Col 4: Rapid Contact */}
          <div>
            <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider mb-3">24x7 Emergency Hotlines</h4>
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[10px] text-slate-400">National Emergency Support:</div>
                <div className="font-bold text-white text-sm flex items-center justify-between">
                  <span>Dial 112 (Universal)</span>
                  <a href="tel:112" className="text-sky-400 hover:text-sky-300 font-semibold text-xs">Call Now &rarr;</a>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[10px] text-slate-400">ASDMA State Flood Control:</div>
                <div className="font-bold text-white text-sm flex items-center justify-between">
                  <span>Dial 1070 / 1077</span>
                  <a href="tel:1070" className="text-sky-400 hover:text-sky-300 font-semibold text-xs">Call &rarr;</a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <div>
            NER-FLOODS Early Warning & Emergency Response Platform &copy; 2026. Built for disaster resilience across North East India.
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-400">Designed for National Hackathon</span>
            <span className="text-slate-400">&bull;</span>
            <span className="text-emerald-400">Zero-Loss Offline Protocol</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
