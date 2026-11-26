import React, { useState } from 'react';
import {
  IconCheckCircle,
  IconPhone,
  IconSearch,
} from '../components/icons';
import { HELPLINE_DIRECTORIES } from '../data/mockData';

export default function HelplinesPage() {
  const [copiedNumber, setCopiedNumber] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleCopy = (num) => {
    navigator.clipboard.writeText(num);
    setCopiedNumber(num);
    setTimeout(() => setCopiedNumber(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-950/80 border border-sky-800/80 text-sky-300 text-xs font-semibold mb-2">
            <span className="w-2 h-2 rounded-full bg-sky-400"></span>
            <span>24x7 Official Emergency Contacts & Hotlines</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            NER Emergency Helplines & Rescue Contacts
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Verified direct numbers for NDRF battalions, state disaster cells, motorized boat rescue units, and emergency medical services.
          </p>
        </div>

        {/* Quick Search */}
        <div className="relative w-full sm:w-72">
          <IconSearch className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search helpline or state..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>
      </div>

      {/* Helplines Sections */}
      <div className="space-y-8">
        {HELPLINE_DIRECTORIES.map((section, sIdx) => {
          const filteredNumbers = section.numbers.filter(
            (n) =>
              n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
              n.badge.toLowerCase().includes(searchTerm.toLowerCase()) ||
              n.number.includes(searchTerm)
          );

          if (filteredNumbers.length === 0) return null;

          return (
            <div key={sIdx} className="space-y-4">
              <h2 className="text-base font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
                <span className="w-2 h-2 rounded-full bg-sky-500"></span>
                <span>{section.category}</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredNumbers.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between shadow-lg group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800 uppercase">
                          {item.badge}
                        </span>
                        <span className="text-[11px] text-emerald-400 font-medium">
                          {item.available}
                        </span>
                      </div>

                      <h3 className="font-bold text-white text-sm mb-1 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-400 mb-4">{item.alternate}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <div className="font-mono font-black text-lg text-white group-hover:text-sky-300 transition">
                        {item.number}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(item.number)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                          title="Copy Number"
                        >
                          {copiedNumber === item.number ? (
                            <span className="text-emerald-400 flex items-center gap-1 text-[11px]">
                              <IconCheckCircle className="w-3.5 h-3.5" />
                              <span>Copied</span>
                            </span>
                          ) : (
                            <span>Copy</span>
                          )}
                        </button>

                        <a
                          href={item.phoneUrl}
                          className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-md shadow-sky-600/20"
                        >
                          <IconPhone className="w-3.5 h-3.5" />
                          <span>Call Now</span>
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
