import React from 'react';
import { Network, Radio, Volume2, VolumeX } from 'lucide-react';

interface HeaderProps {
  isMuted: boolean;
  toggleMute: () => void;
  status: string;
}

export const Header: React.FC<HeaderProps> = ({ isMuted, toggleMute, status }) => {
  const isAlerting = status === 'CRITICAL' || status === 'SECURITY BREACH' || status === 'WARNING';

  return (
    <header className="bg-grid-panel border-b border-grid-border p-4 flex justify-between items-center z-20 shadow-md">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-neon-green/20 rounded flex items-center justify-center border border-neon-green/50">
          <Network className="text-neon-green" size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold font-mono tracking-tight text-white">
            GridGuard<span className="text-neon-green">AI</span>
          </h1>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest">Enterprise Digital Twin</p>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        {/* Sound Control Switch */}
        <button 
          onClick={toggleMute}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-300 ${
            isAlerting && !isMuted 
              ? 'bg-neon-red/20 border-neon-red text-neon-red animate-pulse' 
              : 'bg-black/50 border-gray-800 text-gray-400 hover:text-white'
          }`}
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          <span className="text-xs font-mono font-bold hidden sm:inline">
            {isMuted ? 'ALARM SILENCED' : 'AUDIO ACTIVE'}
          </span>
        </button>

        <div className="hidden lg:flex items-center gap-2 bg-black/50 px-3 py-1.5 rounded-full border border-gray-800">
          <span className="relative flex h-2 w-2">
            <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${isAlerting ? 'animate-ping bg-neon-red' : 'bg-neon-green'}`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isAlerting ? 'bg-neon-red' : 'bg-neon-green'}`}></span>
          </span>
          <span className="text-xs font-mono font-semibold text-gray-300">LIVE FEED: ODISHA-CENTRAL CIRCLE</span>
        </div>
      </div>
    </header>
  );
};