import React from 'react';
import { Scenario } from '../types';
import { Settings, Sliders, Server, CloudLightning, ShieldAlert, Cpu } from 'lucide-react';

interface SidebarProps {
  scenario: Scenario;
  setScenario: (s: Scenario) => void;
  voltage: number;
  setVoltage: (v: number) => void;
  temperature: number;
  setTemperature: (t: number) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  scenario, 
  setScenario, 
  voltage, 
  setVoltage, 
  temperature, 
  setTemperature 
}) => {
  
  // Helper to determine text color based on metric thresholds
  const getVoltageColor = (v: number) => {
    if (v >= 260 || v <= 180) return 'text-neon-red font-bold animate-pulse';
    if (v >= 245 || v <= 200) return 'text-neon-orange font-bold';
    return 'text-neon-green';
  };

  const getTempColor = (t: number) => {
    if (t >= 85) return 'text-neon-red font-bold animate-pulse';
    if (t >= 65) return 'text-neon-orange font-bold';
    return 'text-neon-green';
  };

  return (
    <aside className="w-80 bg-grid-panel border-r border-grid-border flex flex-col z-30 shadow-2xl">
      <div className="p-6 border-b border-grid-border">
        <h2 className="text-white font-mono font-bold flex items-center gap-2 mb-1">
          <Settings className="text-neon-green" size={18} />
          SIMULATION CONTROL
        </h2>
        <p className="text-xs text-gray-500">Inject fault scenarios into digital twin.</p>
      </div>

      <div className="p-6 space-y-8 flex-1 overflow-y-auto">
        
        {/* Scenario Selector */}
        <div className="space-y-3">
          <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block">
            Select Scenario
          </label>
          <div className="space-y-2">
            {[
              { id: Scenario.NORMAL, icon: Server, color: 'text-neon-green', label: 'Normal Operation' },
              { id: Scenario.HIGH_LOAD, icon: Cpu, color: 'text-neon-orange', label: 'High Load (Peak)' },
              { id: Scenario.STORM, icon: CloudLightning, color: 'text-neon-red', label: 'Storm Mode' },
              { id: Scenario.CYBER_ATTACK, icon: ShieldAlert, color: 'text-neon-purple', label: 'Cyber Attack' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setScenario(item.id)}
                className={`w-full flex items-center gap-3 p-3 rounded border transition-all duration-200 text-left ${
                  scenario === item.id 
                    ? 'bg-gray-800 border-gray-600 ring-1 ring-white/20' 
                    : 'bg-transparent border-gray-800 hover:bg-gray-900 hover:border-gray-700'
                }`}
              >
                <item.icon className={item.color} size={18} />
                <span className={`text-sm font-medium ${scenario === item.id ? 'text-white' : 'text-gray-400'}`}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Manual Overrides */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <Sliders className="text-gray-500" size={16} />
            <h3 className="text-xs font-mono text-gray-400 uppercase tracking-wider">Manual Overrides</h3>
          </div>

          {/* Voltage Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Grid Voltage</span>
              <span className={`font-mono transition-colors duration-300 ${getVoltageColor(voltage)}`}>
                {voltage} kV
              </span>
            </div>
            <input
              type="range"
              min="170"
              max="290"
              step="1"
              value={voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-neon-green"
            />
            <div className="flex justify-between text-[10px] text-gray-600 font-mono">
                <span>170kV</span>
                <span>290kV</span>
            </div>
          </div>

          {/* Temperature Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Transformer Temp</span>
              <span className={`font-mono transition-colors duration-300 ${getTempColor(temperature)}`}>
                {temperature} °C
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              step="1"
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-neon-orange"
            />
            <div className="flex justify-between text-[10px] text-gray-600 font-mono">
                <span>20°C</span>
                <span>100°C</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-grid-border bg-black/20">
        <div className="text-[10px] text-gray-600 font-mono text-center">
          SYSTEM VERSION 2.4.1-ALPHA <br/>
          AUTHORIZED PERSONNEL ONLY
        </div>
      </div>
    </aside>
  );
};