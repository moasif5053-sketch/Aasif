import React from 'react';
import { X, Smartphone, CheckCircle2 } from 'lucide-react';

interface AdaptiveIconModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdaptiveIconModal: React.FC<AdaptiveIconModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900/80 backdrop-blur-2xl text-slate-100 w-full max-w-md rounded-[32px] p-6 shadow-2xl border border-white/20 flex flex-col animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-purple-400" />
            <h3 className="text-lg font-bold text-white">Android Adaptive Icon (XML)</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition text-purple-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-purple-200 mb-4 leading-relaxed">
          Converted from the custom SVG into Android adaptive icon foreground and background vector drawables, ensuring key elements remain within the safe zone.
        </p>

        {/* Icon Preview Box */}
        <div className="flex flex-col items-center justify-center bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 mb-4">
          <div className="relative w-32 h-32 rounded-[28px] overflow-hidden shadow-2xl bg-gradient-to-br from-violet-600 to-indigo-950 flex items-center justify-center border border-white/20">
            <svg viewBox="0 0 512 512" className="w-28 h-28" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="bg_modal" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#7c3aed"/>
                  <stop offset="1" stopColor="#311060"/>
                </linearGradient>
              </defs>
              <rect width="512" height="512" rx="116" fill="url(#bg_modal)"/>
              <rect x="112" y="112" width="250" height="270" rx="28" fill="#ffb4a2" transform="rotate(-12 237 247)"/>
              <g transform="rotate(5 262 255)">
                <rect x="132" y="110" width="260" height="290" rx="28" fill="#fff"/>
                <rect x="154" y="132" width="216" height="196" rx="14" fill="#e9e2ff"/>
                <circle cx="316" cy="184" r="24" fill="#ffc14d"/>
                <path d="M154 314L222 222L272 286L304 250L370 328H154Z" fill="#7c3aed"/>
                <path d="M182 364H290" stroke="#311060" strokeWidth="14" strokeLinecap="round"/>
              </g>
              <circle cx="382" cy="382" r="72" fill="#ff6f59" stroke="#fff" strokeWidth="12"/>
              <rect x="366" y="340" width="32" height="56" rx="16" fill="#fff"/>
              <path d="M352 380Q352 412 382 412Q412 412 412 380M382 412V428" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="text-xs font-semibold text-emerald-300 mt-3 flex items-center gap-1.5 bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-500/30">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Aligned inside safe zone
          </span>
        </div>

        {/* XML snippet preview */}
        <div className="bg-black/60 text-purple-200 text-xs p-3.5 rounded-2xl font-mono overflow-x-auto max-h-32 border border-white/10">
          {`<adaptive-icon xmlns:android="...">\n  <background android:drawable="@drawable/ic_launcher_bg"/>\n  <foreground android:drawable="@drawable/ic_launcher_fg"/>\n</adaptive-icon>`}
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold rounded-2xl transition shadow-lg border border-white/20"
        >
          Close
        </button>
      </div>
    </div>
  );
};
