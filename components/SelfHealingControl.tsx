import React from 'react';
import { Play, Loader2, CheckCircle2 } from 'lucide-react';
import { GridStatus } from '../types';

interface SelfHealingControlProps {
  onHeal: () => void;
  isHealing: boolean;
  status: GridStatus;
}

export const SelfHealingControl: React.FC<SelfHealingControlProps> = ({ onHeal, isHealing, status }) => {
  return (
    <div className="border border-neon-red/30 bg-neon-red/5 rounded-lg p-6 flex flex-col items-center text-center animate-in slide-in-from-bottom-4 duration-700">
      <h3 className="text-neon-red font-bold font-mono text-lg mb-2 flex items-center gap-2">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-red opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-neon-red"></span>
        </span>
        AUTOMATED RESPONSE REQUIRED
      </h3>
      <p className="text-gray-400 mb-6 max-w-lg">
        AI has identified an isolation path via <strong>Feeder B-12</strong>. 
        Executing this protocol will prevent cascading failure and save an estimated <strong>₹ 45,00,000</strong> in asset damage.
      </p>
      
      <button
        onClick={onHeal}
        disabled={isHealing}
        className={`group relative overflow-hidden rounded px-8 py-3 font-mono font-bold tracking-wider transition-all
          ${isHealing 
            ? 'bg-gray-800 text-gray-400 cursor-not-allowed' 
            : 'bg-neon-red text-black hover:bg-red-500 hover:shadow-[0_0_20px_rgba(239,68,68,0.5)]'
          }
        `}
      >
        <div className="relative z-10 flex items-center gap-2">
          {isHealing ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              REROUTING POWER...
            </>
          ) : (
            <>
              <Play size={20} fill="currentColor" />
              EXECUTE SELF-HEALING PROTOCOL
            </>
          )}
        </div>
        
        {/* Progress Bar Background */}
        {isHealing && (
           <div className="absolute inset-0 bg-gray-700">
               <div className="h-full bg-gray-600 w-full animate-[shimmer_2s_infinite]" />
           </div>
        )}
      </button>

      {isHealing && (
        <div className="mt-4 font-mono text-xs text-neon-red animate-pulse">
          > INITIATING HANDSHAKE WITH SUBSTATION 4... <br/>
          > ISOLATING FAULT SECTOR... <br/>
          > SYNCHRONIZING PHASE ANGLES...
        </div>
      )}
    </div>
  );
};
