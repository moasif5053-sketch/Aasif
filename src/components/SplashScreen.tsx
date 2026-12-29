import React, { useEffect } from 'react';

interface SplashScreenProps {
  onFinished: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinished }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinished();
    }, 2200);
    return () => clearTimeout(timer);
  }, [onFinished]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-950 text-white">
      {/* Glassmorphic card container */}
      <div className="relative w-36 h-36 rounded-[32px] bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl flex items-center justify-center p-3 animate-bounce">
        <svg viewBox="0 0 512 512" className="w-full h-full drop-shadow-lg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#7c3aed"/>
              <stop offset="1" stopColor="#311060"/>
            </linearGradient>
          </defs>
          <rect width="512" height="512" rx="116" fill="url(#bg)"/>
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

      <h1 className="text-3xl font-extrabold tracking-wide mt-6 bg-gradient-to-r from-white via-purple-200 to-indigo-200 bg-clip-text text-transparent">
        The Memories
      </h1>
      <p className="text-purple-200 text-sm mt-1 font-medium">Just say it, find it.</p>
      <p className="text-purple-300 text-xs mt-3 bg-white/10 px-4 py-1.5 rounded-full backdrop-blur-md border border-white/10">
        AI-Powered Personal File & Notes Manager
      </p>

      <div className="absolute bottom-10 w-32 h-1.5 bg-white/20 rounded-full overflow-hidden backdrop-blur-md">
        <div className="h-full bg-gradient-to-r from-amber-400 to-purple-400 animate-pulse w-full rounded-full"></div>
      </div>
    </div>
  );
};
