import React, { useState } from 'react';
import { Wifi, Battery, Signal, Maximize2, Minimize2, Smartphone } from 'lucide-react';

interface AndroidFrameProps {
  children: React.ReactNode;
  activeTab: 'home' | 'files' | 'notes' | 'assistant';
  setActiveTab: (tab: 'home' | 'files' | 'notes' | 'assistant') => void;
  onOpenAdaptiveIcon: () => void;
}

export const AndroidFrame: React.FC<AndroidFrameProps> = ({
  children,
  activeTab,
  setActiveTab,
  onOpenAdaptiveIcon
}) => {
  const [isFullScreen, setIsFullScreen] = useState(false);
  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-indigo-950 text-slate-100 flex flex-col items-center justify-center p-0 sm:p-4 select-none">
      {/* Top Controller Bar for Web Preview */}
      <div className="hidden sm:flex items-center justify-between w-full max-w-md mb-3 px-2 text-xs text-purple-300">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-purple-400" />
          <span className="font-semibold text-white">The Memories (Android M3 Glass UI)</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenAdaptiveIcon}
            className="hover:text-white bg-white/10 backdrop-blur-md px-3 py-1 rounded-lg border border-white/20 text-purple-200 text-xs transition shadow-sm"
          >
            Adaptive Icon
          </button>
          <button
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg transition text-purple-200 border border-white/20"
            title={isFullScreen ? "Normal view" : "Fullscreen"}
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Android Phone Device Frame with Glassmorphism */}
      <div
        className={`relative bg-slate-900/40 backdrop-blur-2xl text-slate-100 overflow-hidden shadow-2xl flex flex-col transition-all duration-300 border border-white/20 ${
          isFullScreen
            ? 'w-full h-screen rounded-none border-0'
            : 'w-full sm:max-w-[412px] sm:h-[860px] sm:rounded-[48px] sm:border-[10px] sm:border-slate-900/80 shadow-purple-950/50'
        }`}
      >
        {/* Android Status Bar (Glass) */}
        <div className="bg-slate-900/60 backdrop-blur-md px-6 pt-3 pb-1.5 flex justify-between items-center text-xs font-semibold text-slate-300 shrink-0 select-none z-30 border-b border-white/10">
          <span>{currentTime}</span>
          {/* Camera notch / punch hole pill */}
          <div className="w-20 h-4 bg-black rounded-full mx-auto absolute left-1/2 -translate-x-1/2 top-2.5 hidden sm:block"></div>
          <div className="flex items-center gap-2">
            <Signal className="w-3.5 h-3.5" />
            <Wifi className="w-3.5 h-3.5" />
            <Battery className="w-4 h-4" />
          </div>
        </div>

        {/* App Content Area */}
        <div className="flex-1 overflow-y-auto flex flex-col relative bg-gradient-to-b from-slate-900/80 via-purple-950/60 to-slate-950/90 text-slate-100 scrollbar-thin">
          {children}
        </div>

        {/* Android Bottom Navigation Bar (Glassmorphic M3) */}
        <nav aria-label="Bottom Navigation" className="bg-slate-900/80 backdrop-blur-xl border-t border-white/15 px-3 py-2.5 flex justify-around items-center shrink-0 z-30 shadow-lg">
          <NavButton
            active={activeTab === 'home'}
            onClick={() => setActiveTab('home')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            }
            label="Home"
          />
          <NavButton
            active={activeTab === 'files'}
            onClick={() => setActiveTab('files')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
              </svg>
            }
            label="Files"
          />
          <NavButton
            active={activeTab === 'notes'}
            onClick={() => setActiveTab('notes')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            }
            label="Notes"
          />
          <NavButton
            active={activeTab === 'assistant'}
            onClick={() => setActiveTab('assistant')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
              </svg>
            }
            label="Assistant"
          />
        </nav>

        {/* Android Gesture Bar */}
        <div className="bg-slate-950 pb-2 pt-1 flex justify-center shrink-0">
          <div className="w-32 h-1 bg-white/30 rounded-full"></div>
        </div>
      </div>
    </div>
  );
};

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all ${
        active ? 'bg-white/20 text-white shadow-md border border-white/20 backdrop-blur-md' : 'text-purple-300 hover:text-white hover:bg-white/10'
      }`}
    >
      <div className={`p-1 rounded-xl transition ${active ? 'text-amber-300' : ''}`}>
        {icon}
      </div>
      <span className={`text-[10px] mt-0.5 font-semibold tracking-wide ${active ? 'text-white font-bold' : 'text-purple-200'}`}>
        {label}
      </span>
    </button>
  );
};
