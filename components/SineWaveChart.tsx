import React, { useState, useEffect } from 'react';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { GridStatus } from '../types';

interface SineWaveChartProps {
  status: GridStatus;
  voltage: number; // New prop for interconnectivity
}

export const SineWaveChart: React.FC<SineWaveChartProps> = ({ status, voltage }) => {
  const [data, setData] = useState<any[]>([]);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const generateData = () => {
      const points = [];
      const steps = 60;
      
      // Determine noise level based on status
      let noiseLevel = 0;
      if (status === 'WARNING') noiseLevel = 0.5;
      if (status === 'CRITICAL') noiseLevel = 2.0;
      if (status === 'SECURITY BREACH') noiseLevel = 5.0;

      // Calculate base amplitude based on voltage slider
      // Normal is 240V -> Amplitude 10
      // 290V -> Amplitude ~12
      // 180V -> Amplitude ~7.5
      // This visually connects the Slider to the Chart
      const baseAmplitude = (voltage / 240) * 10; 

      for (let i = 0; i < steps; i++) {
        const x = i + offset;
        const rad = (x * Math.PI) / 10;
        
        // Base sine waves for 3 phases (120 degree phase shift)
        let phaseA = Math.sin(rad) * baseAmplitude;
        let phaseB = Math.sin(rad + (2 * Math.PI) / 3) * baseAmplitude;
        let phaseC = Math.sin(rad + (4 * Math.PI) / 3) * baseAmplitude;

        // Inject noise/jitter for unstable states
        if (noiseLevel > 0) {
            phaseA += (Math.random() - 0.5) * noiseLevel;
            phaseB += (Math.random() - 0.5) * noiseLevel;
            phaseC += (Math.random() - 0.5) * noiseLevel;
        }

        points.push({
          time: i,
          phaseA,
          phaseB,
          phaseC
        });
      }
      return points;
    };

    const interval = setInterval(() => {
        setOffset(prev => prev + 1);
        setData(generateData());
    }, 50); // 20FPS update

    return () => clearInterval(interval);
  }, [offset, status, voltage]);

  return (
    <div className="absolute inset-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={10} minHeight={10}>
        <LineChart data={data}>
          <CartesianGrid stroke="#333" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="time" hide />
          {/* Domain scales automatically or fixed to show clipping? 
              Let's keep fixed so the wave visually grows/shrinks */}
          <YAxis domain={[-20, 20]} hide />
          <Tooltip 
            contentStyle={{ backgroundColor: '#111', borderColor: '#333', color: '#fff' }}
            itemStyle={{ fontSize: '12px' }}
            formatter={(val: number) => val.toFixed(2) + ' kV'}
          />
          <Line 
            type="monotone" 
            dataKey="phaseA" 
            stroke="#EF4444" // Red
            strokeWidth={2} 
            dot={false} 
            isAnimationActive={false}
          />
          <Line 
            type="monotone" 
            dataKey="phaseB" 
            stroke="#EAB308" // Yellow
            strokeWidth={2} 
            dot={false} 
            isAnimationActive={false}
          />
          <Line 
            type="monotone" 
            dataKey="phaseC" 
            stroke="#3B82F6" // Blue
            strokeWidth={2} 
            dot={false} 
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};