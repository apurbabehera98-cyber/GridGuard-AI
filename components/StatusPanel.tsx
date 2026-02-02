import React, { useMemo } from 'react';
import { GridStatus, Scenario } from '../types';
import { CheckCircle2, AlertOctagon, AlertTriangle, ShieldAlert, BrainCircuit } from 'lucide-react';

interface StatusPanelProps {
  status: GridStatus;
  scenario: Scenario;
  healingComplete: boolean;
  voltage: number;
  temp: number;
}

export const StatusPanel: React.FC<StatusPanelProps> = ({ status, scenario, healingComplete, voltage, temp }) => {
  
  // Helper to determine the specific cause of the fault message
  const getStatusMessage = () => {
    // 1. Healing Complete
    if (healingComplete) {
      return 'Fault successfully isolated. Rerouting logic applied. Grid stability restored to 99.9%.';
    }

    // 2. Scenario-specific hardcoded messages (Priority)
    if (scenario === Scenario.STORM && status === 'CRITICAL') {
      return '🚨 AI ALERT: Micro-arcing detected on Line 4 due to storm conditions. Probability of transformer failure > 90%.';
    }
    if (scenario === Scenario.CYBER_ATTACK && status === 'SECURITY BREACH') {
      return 'UNAUTHORIZED ACCESS: SCADA Protocol Anomaly. Denial of Service signature detected on Gateway 7.';
    }

    // 3. Dynamic messages based on Metrics (Manual Overrides)
    if (status === 'CRITICAL') {
        if (voltage >= 260) return 'CRITICAL OVER-VOLTAGE DETECTED. Surge arresters at capacity. Immediate shutdown recommended.';
        if (voltage <= 180) return 'CRITICAL UNDER-VOLTAGE (BROWNOUT). Grid collapse imminent in Sector 4.';
        if (temp >= 85) return 'CRITICAL THERMAL RUNAWAY. Transformer core temperature exceeding design limits.';
        return 'CRITICAL FAULT DETECTED. Multiple parameters out of nominal range.';
    }

    if (status === 'WARNING') {
        if (scenario === Scenario.HIGH_LOAD) return 'AI PREDICTION: Voltage Sag imminent in Sector 4 due to peak demand. Load balancing recommended.';
        if (voltage >= 245) return 'WARNING: Voltage levels approaching upper safety threshold. Monitor harmonic distortion.';
        if (voltage <= 200) return 'WARNING: Voltage sag detected. Reactive power compensation required.';
        if (temp >= 65) return 'WARNING: Transformer temperature rising above efficient operating range.';
        return 'SYSTEM WARNING: Operational parameters deviating from optimal baseline.';
    }

    // 4. Default Optimal
    return 'All grid parameters within nominal operating ranges. AI Predictive Maintenance active.';
  };

  const config = useMemo(() => {
    switch (status) {
      case 'OPTIMAL':
        return {
          bg: 'bg-green-500/10',
          border: 'border-green-500/30',
          text: 'text-green-500',
          barColor: 'bg-green-500',
          icon: <CheckCircle2 size={48} />,
          title: 'SYSTEM OPTIMAL',
        };
      case 'WARNING':
        return {
          bg: 'bg-yellow-500/10',
          border: 'border-yellow-500/30',
          text: 'text-yellow-500',
          barColor: 'bg-yellow-500',
          icon: <AlertTriangle size={48} className="animate-pulse" />,
          title: 'SYSTEM WARNING',
        };
      case 'CRITICAL':
        return {
          bg: 'bg-red-500/10',
          border: 'border-red-500/30',
          text: 'text-red-500',
          barColor: 'bg-red-500',
          icon: <AlertOctagon size={48} className="animate-bounce" />,
          title: 'CRITICAL FAULT DETECTED',
        };
      case 'SECURITY BREACH':
        return {
          bg: 'bg-purple-500/10',
          border: 'border-purple-500/30',
          text: 'text-purple-500',
          barColor: 'bg-purple-500',
          icon: <ShieldAlert size={48} className="animate-pulse" />,
          title: 'SECURITY BREACH',
        };
      default: return { bg: '', border: '', text: '', barColor: '', icon: null, title: '' };
    }
  }, [status]);

  const description = getStatusMessage();

  // Generate realistic confidence scores based on the nature of the event
  const aiConfidence = useMemo(() => {
    if (healingComplete) return '99.98';

    switch (status) {
        case 'OPTIMAL': return (98.5 + Math.random() * 1.4).toFixed(2);
        case 'WARNING': return (84.0 + Math.random() * 11).toFixed(2); 
        case 'CRITICAL': return (96.5 + Math.random() * 3).toFixed(2);
        case 'SECURITY BREACH': return (72.0 + Math.random() * 18).toFixed(2);
        default: return '99.00';
    }
  }, [status, healingComplete, scenario]);

  return (
    <div className={`h-full rounded-lg border ${config.bg} ${config.border} p-6 flex items-start gap-6 transition-all duration-300`}>
      <div className={`p-4 rounded-full bg-black/30 ${config.text} shrink-0 border border-current/20`}>
        {config.icon}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
            <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded bg-black/50 border border-current ${config.text}`}>
                {status}
            </span>
            <span className="text-xs text-gray-500 font-mono flex items-center gap-1">
                <BrainCircuit size={12} />
                AI ENGINE ACTIVE
            </span>
        </div>
        <h2 className={`text-2xl font-bold font-mono mb-2 ${config.text} tracking-tight`}>
          {config.title}
        </h2>
        <p className="text-gray-300 text-lg leading-relaxed max-w-2xl">
          {description}
        </p>
        
        {!healingComplete && status !== 'OPTIMAL' && (
             <div className="mt-6 w-full max-w-md">
                <div className="flex justify-between items-end mb-2">
                    <div className="flex items-center gap-2">
                         <div className={`h-2 w-2 rounded-full ${config.barColor} animate-ping`} />
                         <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">AI Confidence Score</span>
                    </div>
                    <span className={`text-lg font-mono font-bold ${config.text}`}>{aiConfidence}%</span>
                </div>
                <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden border border-white/10">
                    <div 
                        className={`h-full transition-all duration-1000 ease-out rounded-full ${config.barColor} shadow-[0_0_10px_currentColor]`}
                        style={{ width: `${aiConfidence}%` }}
                    />
                </div>
             </div>
        )}
      </div>
    </div>
  );
};