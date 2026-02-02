import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { StatusPanel } from './components/StatusPanel';
import { SineWaveChart } from './components/SineWaveChart';
import { LiveMap } from './components/LiveMap';
import { SelfHealingControl } from './components/SelfHealingControl';
import { Header } from './components/Header';
import { Scenario, GridStatus } from './types';
import { Activity, ShieldCheck, Zap, AlertTriangle } from 'lucide-react';

export default function App() {
  const [scenario, setScenario] = useState<Scenario>(Scenario.NORMAL);
  // Manual overrides
  const [voltageOverride, setVoltageOverride] = useState<number>(240);
  const [tempOverride, setTempOverride] = useState<number>(45);
  const [isMuted, setIsMuted] = useState(false);
  
  // Healing state
  const [isHealing, setIsHealing] = useState(false);
  const [healingComplete, setHealingComplete] = useState(false);

  // Audio Refs for Continuous Playback
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  // Determine System Status based on BOTH Scenario AND Metrics (Interconnected Logic)
  const status: GridStatus = useMemo(() => {
    if (healingComplete) return 'OPTIMAL';
    
    // 1. Security Protocol overrides all physical metrics
    if (scenario === Scenario.CYBER_ATTACK) return 'SECURITY BREACH';

    // 2. Physical Sensor Thresholds (Manual Overrides can trigger threats)
    const isVoltageCritical = voltageOverride >= 260 || voltageOverride <= 180;
    const isTempCritical = tempOverride >= 85;
    
    if (isVoltageCritical || isTempCritical) return 'CRITICAL';

    const isVoltageWarning = voltageOverride >= 245 || voltageOverride <= 200;
    const isTempWarning = tempOverride >= 65;

    if (isVoltageWarning || isTempWarning) return 'WARNING';

    // 3. Scenario Fallbacks (simulating external factors like weather/demand)
    if (scenario === Scenario.STORM) return 'CRITICAL';
    if (scenario === Scenario.HIGH_LOAD) return 'WARNING';

    return 'OPTIMAL';
  }, [scenario, healingComplete, voltageOverride, tempOverride]);

  // Reset/Preset values when scenario changes, but allow manual override afterwards
  useEffect(() => {
    setHealingComplete(false);
    setIsHealing(false);
    
    if (scenario === Scenario.NORMAL) {
      setVoltageOverride(240);
      setTempOverride(45);
    } else if (scenario === Scenario.HIGH_LOAD) {
      setVoltageOverride(195); // Low voltage (Sag) triggers Warning
      setTempOverride(68);     // High temp triggers Warning
    } else if (scenario === Scenario.STORM) {
      setVoltageOverride(230); // Normal voltage, but Scenario forces Critical (Physical damage)
      setTempOverride(55);
    } else if (scenario === Scenario.CYBER_ATTACK) {
      setVoltageOverride(285); // Extreme voltage
      setTempOverride(90);     // Extreme temp
    }
  }, [scenario]);

  // Enhanced "Industrial Siren" Sound System
  useEffect(() => {
    // 1. Cleanup previous sounds
    const stopSound = () => {
      if (oscRef.current) { try { oscRef.current.stop(); oscRef.current.disconnect(); } catch(e){} oscRef.current = null; }
      if (lfoRef.current) { try { lfoRef.current.stop(); lfoRef.current.disconnect(); } catch(e){} lfoRef.current = null; }
      if (gainRef.current) { try { gainRef.current.disconnect(); } catch(e){} gainRef.current = null; }
    };

    if (status === 'OPTIMAL' || isMuted) {
      stopSound();
      return;
    }

    // 2. Initialize Audio Context if missing
    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    stopSound(); // Ensure clean slate before starting

    // 3. Create Siren Nodes
    const mainOsc = ctx.createOscillator();
    const mainGain = ctx.createGain();
    
    mainOsc.connect(mainGain);
    mainGain.connect(ctx.destination);

    // Default settings
    mainGain.gain.value = 0.15; // Master volume

    if (status === 'CRITICAL') {
        // == INDUSTRIAL AIR RAID SIREN ==
        mainOsc.type = 'sawtooth';
        mainOsc.frequency.value = 400; // Base frequency

        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.5; // 0.5Hz = 2 second cycle
        
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 300; // Pitch swing
        
        lfo.connect(lfoGain);
        lfoGain.connect(mainOsc.frequency);
        lfo.start();
        lfoRef.current = lfo;

    } else if (status === 'SECURITY BREACH') {
        // == RED ALERT ==
        mainOsc.type = 'square';
        mainOsc.frequency.setValueAtTime(600, ctx.currentTime);
        
        const lfo = ctx.createOscillator();
        lfo.type = 'square';
        lfo.frequency.value = 2; // 2Hz speed
        
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 200; 

        lfo.connect(lfoGain);
        lfoGain.connect(mainOsc.frequency);
        lfo.start();
        lfoRef.current = lfo;

    } else if (status === 'WARNING') {
        // == CONTINUOUS BUZZ ==
        mainOsc.type = 'sawtooth';
        mainOsc.frequency.value = 150;
        
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 10; 
        
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 0.05; 
        
        lfo.connect(lfoGain);
        lfoGain.connect(mainGain.gain);
        lfo.start();
        lfoRef.current = lfo;
    }

    mainOsc.start();
    oscRef.current = mainOsc;
    gainRef.current = mainGain;

    return () => {
      stopSound();
    };

  }, [status, isMuted]);

  const handleHeal = () => {
    setIsHealing(true);
    setTimeout(() => {
      setIsHealing(false);
      setHealingComplete(true);
      // Reset dangerous metrics if they were the cause, to visually sync
      if (voltageOverride > 250) setVoltageOverride(240);
      if (voltageOverride < 200) setVoltageOverride(240);
      if (tempOverride > 70) setTempOverride(50);
    }, 3000);
  };

  return (
    <div className="flex h-screen bg-grid-black text-white overflow-hidden selection:bg-neon-green selection:text-black">
      
      {/* Sidebar Controls */}
      <Sidebar 
        scenario={scenario} 
        setScenario={setScenario}
        voltage={voltageOverride}
        setVoltage={setVoltageOverride}
        temperature={tempOverride}
        setTemperature={setTempOverride}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        <Header 
          isMuted={isMuted} 
          toggleMute={() => setIsMuted(!isMuted)} 
          status={status}
        />

        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          
          {/* Top Status & Metrics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Status Panel (Span 8) */}
            <div className="lg:col-span-8">
              <StatusPanel 
                status={status} 
                scenario={scenario} 
                healingComplete={healingComplete}
                voltage={voltageOverride}
                temp={tempOverride}
              />
            </div>

            {/* Key Metrics Cards (Span 4) */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
               <MetricCard 
                  label="Grid Voltage" 
                  value={`${voltageOverride} kV`} 
                  icon={<Zap size={20} />} 
                  color={
                    voltageOverride >= 260 || voltageOverride <= 180 ? 'text-neon-red animate-pulse' :
                    voltageOverride >= 245 || voltageOverride <= 200 ? 'text-neon-orange' : 'text-neon-green'
                  }
                  subtext="Phase A-B-C Average"
               />
               <MetricCard 
                  label="Transformer Temp" 
                  value={`${tempOverride}°C`} 
                  icon={<Activity size={20} />} 
                  color={
                    tempOverride >= 85 ? 'text-neon-red animate-pulse' :
                    tempOverride >= 65 ? 'text-neon-orange' : 'text-neon-green'
                  }
                  subtext="Oil Temperature"
               />
               <MetricCard 
                  label="Network Security" 
                  value={status === 'SECURITY BREACH' ? 'COMPROMISED' : 'SECURE'} 
                  icon={<ShieldCheck size={20} />} 
                  color={status === 'SECURITY BREACH' ? 'text-neon-purple' : 'text-neon-green'}
                  subtext="Firewall Status"
               />
               <MetricCard 
                  label="Financial Impact" 
                  value={status === 'OPTIMAL' ? '₹ 0.00' : '₹ 45,00,000'} 
                  icon={<AlertTriangle size={20} />} 
                  color={status === 'OPTIMAL' ? 'text-gray-400' : 'text-neon-orange'}
                  subtext={status === 'OPTIMAL' ? 'Stable Operation' : 'Potential Asset Loss'}
               />
            </div>
          </div>

          {/* Visualization Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:h-[400px]">
            
            {/* Live Waveform */}
            <div className="bg-grid-panel border border-grid-border rounded-lg p-4 flex flex-col shadow-lg shadow-black/50 h-[350px] lg:h-auto">
              <div className="flex justify-between items-center mb-4 border-b border-grid-border pb-2">
                <h3 className="font-mono text-neon-green text-sm font-bold tracking-wider">REAL-TIME OSCILLOSCOPE</h3>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 font-mono">FREQ: {status === 'OPTIMAL' ? '50.0' : (50 + (Math.random() - 0.5) * 2).toFixed(1)}Hz</span>
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                </div>
              </div>
              <div className="flex-1 min-h-0 relative">
                {/* CONNECTED: Passing actual voltage to the chart */}
                <SineWaveChart status={status} voltage={voltageOverride} />
              </div>
            </div>

            {/* Geospatial Map */}
            <div className="bg-grid-panel border border-grid-border rounded-lg p-4 flex flex-col relative shadow-lg shadow-black/50 h-[350px] lg:h-auto">
              <div className="flex justify-between items-center mb-4 border-b border-grid-border pb-2 z-10">
                <h3 className="font-mono text-neon-green text-sm font-bold tracking-wider">GEOSPATIAL TWIN: BHUBANESWAR</h3>
                <span className="text-xs text-gray-500">20.296° N, 85.824° E</span>
              </div>
              <div className="flex-1 min-h-0 relative rounded overflow-hidden bg-[#0f1520]">
                {/* CONNECTED: Map now knows about Scenario and Healing */}
                <LiveMap status={status} scenario={scenario} healingComplete={healingComplete} />
              </div>
            </div>
          </div>

          {/* Action Row - Only for Critical/Storm */}
          {(status === 'CRITICAL' || status === 'SECURITY BREACH') && !healingComplete && (
            <div className="w-full">
               <SelfHealingControl 
                  onHeal={handleHeal} 
                  isHealing={isHealing} 
                  status={status}
                />
            </div>
          )}
          
          {healingComplete && (
             <div className="w-full bg-neon-green/10 border border-neon-green/50 p-4 rounded-lg flex items-center justify-center animate-in fade-in zoom-in duration-500">
                <div className="text-center">
                    <h3 className="text-neon-green font-bold text-xl mb-1">SYSTEM RESTORED</h3>
                    <p className="text-gray-300">Self-healing protocol successfully rerouted power via Feeder B-12 (Line 4 Bypass).</p>
                </div>
             </div>
          )}

        </div>
      </main>
    </div>
  );
}

// Simple internal component for metrics
const MetricCard = ({ label, value, icon, color, subtext }: any) => (
  <div className="bg-grid-panel border border-grid-border p-4 rounded-lg flex flex-col justify-between hover:border-gray-600 transition-colors">
    <div className="flex justify-between items-start mb-2">
      <span className="text-gray-400 text-xs font-mono uppercase">{label}</span>
      <div className={`p-1.5 rounded bg-gray-900 ${color}`}>{icon}</div>
    </div>
    <div>
      <div className={`text-xl font-bold font-mono ${color}`}>{value}</div>
      <div className="text-[10px] text-gray-600 mt-1">{subtext}</div>
    </div>
  </div>
);