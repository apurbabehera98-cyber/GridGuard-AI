import React, { useMemo, useState, useEffect } from 'react';
import { GridStatus, Scenario } from '../types';
import { PowerOff, X, AlertTriangle, ShieldAlert, CheckCircle2, Loader2, Zap, MapPin, Navigation, Edit, Save, Crosshair } from 'lucide-react';
import { AreaChart, Area, YAxis, ResponsiveContainer } from 'recharts';

interface LiveMapProps {
  status: GridStatus;
  scenario: Scenario;
  healingComplete: boolean;
}

// === FIXED TOPOLOGY DEFINITION ===
// Represents a realistic distribution of substations in a city grid
const INITIAL_GRID_NODES = [
  { id: 1, name: 'CENTRAL-GRID-HUB', type: 'source', x: 50, y: 50, zone: 'City Center' },
  { id: 2, name: 'SECTOR-01-IND', type: 'sub', x: 25, y: 25, zone: 'North-West Ind.' },
  { id: 3, name: 'SECTOR-02-RES', type: 'sub', x: 65, y: 20, zone: 'North Res.' },
  { id: 4, name: 'SECTOR-04-DIST', type: 'sub', x: 75, y: 65, zone: 'South-East Dist.' }, // TARGET FOR FAULTS
  { id: 5, name: 'SECTOR-03-COM', type: 'sub', x: 30, y: 70, zone: 'South-West Com.' },
  { id: 6, name: 'HOSPITAL-FEEDER', type: 'priority', x: 80, y: 40, zone: 'East Med.' },
  { id: 7, name: 'IT-PARK-MAIN', type: 'sub', x: 60, y: 85, zone: 'Tech Corridor' },
  { id: 8, name: 'TRANSIT-HUB', type: 'sub', x: 15, y: 50, zone: 'West Transit' },
  { id: 9, name: 'OLD-TOWN-A', type: 'sub', x: 45, y: 15, zone: 'Heritage Zone' },
  { id: 10, name: 'IND-ESTATE-B', type: 'sub', x: 40, y: 85, zone: 'South Ind.' },
];

const GRID_CONNECTIONS = [
  [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 8], // Star topology from center
  [2, 8], [2, 9], // NW Ring
  [3, 9], [3, 6], // NE Ring
  [4, 6], [4, 7], // SE Ring (Sector 4 <-> Hospital <-> IT Park)
  [5, 7], [5, 10], // SW Ring
  [7, 10], // South Link
];

export const LiveMap: React.FC<LiveMapProps> = ({ status, scenario, healingComplete }) => {
  // State for Nodes (allows editing)
  const [nodes, setNodes] = useState(INITIAL_GRID_NODES);
  
  // Selection & Editing State
  const [selectedNodeId, setSelectedNodeId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [movingNodeId, setMovingNodeId] = useState<number | null>(null);

  const [isolatedNodes, setIsolatedNodes] = useState<number[]>([]);
  const [isolatingNode, setIsolatingNode] = useState<number | null>(null);
  
  // Force a re-render timer to animate charts even when static
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // Determine status for a specific node
  const getNodeStatus = (id: number) => {
    // === HEALING OVERRIDE ===
    // If system is healed, force specific nodes to be optimal
    if (healingComplete) {
      if (id === 4 || id === 6 || id === 7) return 'NORMAL';
    }

    if (isolatedNodes.includes(id)) return 'ISOLATED';
    
    // === SCENARIO LOGIC MAPPING ===
    // Map the global scenario text to specific map nodes
    
    // Node 4 is "Sector 4" - The primary target for High Load and Storm
    if (id === 4) {
        if (status === 'WARNING') return 'WARNING'; // "Voltage Sag imminent in Sector 4"
        if (status === 'CRITICAL') return 'CRITICAL'; // "Micro-arcing detected on Line 4"
    }

    // Node 6 (Hospital) and 7 (IT Park) are sensitive neighbors
    if ((id === 6 || id === 7) && status === 'CRITICAL') return 'WARNING'; // Ripple effect

    // Cyber attack targets the Central Hub (1) and Tech Park (7)
    if (status === 'SECURITY BREACH') {
        if (id === 1 || id === 7) return 'COMPROMISED';
        // Random glitching for other nodes during cyber attack
        if (Math.random() > 0.9) return 'WARNING'; 
    }
    
    return 'NORMAL';
  };

  const getDotColor = (nodeStatus: string) => {
    switch (nodeStatus) {
        case 'ISOLATED': return 'bg-gray-600 shadow-none border-gray-500';
        case 'NORMAL': return 'bg-neon-green shadow-[0_0_10px_#10B981] border-white';
        case 'WARNING': return 'bg-neon-orange shadow-[0_0_20px_#F59E0B] border-white animate-pulse';
        case 'CRITICAL': return 'bg-neon-red shadow-[0_0_30px_#EF4444] border-white animate-pulse';
        case 'COMPROMISED': return 'bg-neon-purple shadow-[0_0_20px_#8B5CF6] border-white animate-pulse';
        default: return 'bg-neon-green';
    }
  };

  const handleIsolate = (id: number) => {
    setIsolatingNode(id);
    setTimeout(() => {
        setIsolatedNodes(prev => [...prev, id]);
        setIsolatingNode(null);
    }, 1500);
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isEditing && movingNodeId !== null) {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        
        setNodes(prev => prev.map(n => n.id === movingNodeId ? { ...n, x, y } : n));
        setMovingNodeId(null);
    } else if (!isEditing) {
        setSelectedNodeId(null);
    }
  };

  const handleNodeClick = (id: number, e: React.MouseEvent) => {
      e.stopPropagation();
      if (isEditing) {
          setMovingNodeId(prev => prev === id ? null : id);
          setSelectedNodeId(id); // Select it as well when editing
      } else {
          setSelectedNodeId(id);
      }
  };

  const updateNodeData = (id: number, field: string, value: string | number) => {
      setNodes(prev => prev.map(n => n.id === id ? { ...n, [field]: value } : n));
  };

  // Get selected node data
  const selectedNode = nodes.find(s => s.id === selectedNodeId);
  const selectedNodeStatus = selectedNode ? getNodeStatus(selectedNode.id) : 'NORMAL';

  // Helper for Lat/Long display
  const getGeoLocation = (node: typeof nodes[0]) => {
      // Fake conversion centered on Bhubaneswar (20.296° N, 85.824° E)
      // Map 0-100% to roughly +/- 0.05 degrees
      const lat = (20.296 + (50 - node.y) * 0.001).toFixed(4);
      const lng = (85.824 + (node.x - 50) * 0.001).toFixed(4);
      return `${lat}° N, ${lng}° E`;
  };

  // Generate data for the selected node
  const historyData = useMemo(() => {
    if (!selectedNode) return [];
    
    // Generate a stable but "live-looking" curve based on status
    const baseLoad = 
        selectedNodeStatus === 'NORMAL' ? 75 :
        selectedNodeStatus === 'WARNING' ? 94 :
        selectedNodeStatus === 'CRITICAL' ? 105 : // Overload
        selectedNodeStatus === 'ISOLATED' ? 0 : 50;

    return Array.from({ length: 20 }).map((_, i) => {
        const noise = (Math.random() - 0.5) * (selectedNodeStatus === 'NORMAL' ? 5 : 15);
        return { v: Math.max(0, Math.min(120, baseLoad + noise)) };
    });
  }, [selectedNode, selectedNodeStatus, tick]); 

  const currentLoad = historyData.length > 0 ? historyData[historyData.length - 1].v : 0;
  
  // Dynamic efficiency calculation
  const efficiency = useMemo(() => {
      if (selectedNodeStatus === 'ISOLATED') return 0;
      if (selectedNodeStatus === 'COMPROMISED') return Math.random() * 100;
      // Efficiency drops as load deviates from 80%
      const deviation = Math.abs(currentLoad - 80); 
      return Math.max(0, 99.9 - (deviation * 0.4));
  }, [currentLoad, selectedNodeStatus]);

  return (
    <div 
        className={`w-full h-full relative group bg-[#050505] overflow-hidden ${isEditing ? 'cursor-crosshair ring-2 ring-blue-500/50' : ''}`} 
        onClick={handleMapClick}
    >
       
       {/* === MAP LAYERS === */}

       {/* 1. Base Grid Layer */}
       <div className="absolute inset-0 pointer-events-none" 
            style={{ 
                backgroundImage: 'linear-gradient(#1a1a1a 1px, transparent 1px), linear-gradient(90deg, #1a1a1a 1px, transparent 1px)',
                backgroundSize: '40px 40px',
                opacity: 0.5
            }} 
       />

       {/* 2. District/Sector Zones (SVG Background) */}
       <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
           {/* Decorative polygons to look like city zones */}
           <path d="M 0 0 L 500 0 L 400 300 L 0 200 Z" fill="#10B981" fillOpacity="0.05" />
           <path d="M 500 0 L 1000 0 L 1000 400 L 400 300 Z" fill="#3B82F6" fillOpacity="0.05" />
           <path d="M 0 200 L 400 300 L 500 1000 L 0 1000 Z" fill="#8B5CF6" fillOpacity="0.05" />
           <path d="M 400 300 L 1000 400 L 1000 1000 L 500 1000 Z" fill="#F59E0B" fillOpacity="0.05" />
       </svg>

       {/* 3. Radar Scan Effect */}
       <div className="absolute inset-0 pointer-events-none overflow-hidden">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_300deg,rgba(16,185,129,0.05)_360deg)] animate-[spin_8s_linear_infinite] rounded-full opacity-50" />
       </div>

       {/* 4. Connectivity Lines (Cables) */}
       <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {GRID_CONNECTIONS.map(([startId, endId], idx) => {
              const start = nodes.find(n => n.id === startId);
              const end = nodes.find(n => n.id === endId);
              if (!start || !end) return null;

              const isCriticalLine = (startId === 4 || endId === 4) && status === 'CRITICAL' && !healingComplete;
              const isWarningLine = (startId === 4 || endId === 4) && status === 'WARNING' && !healingComplete;

              return (
                  <line 
                    key={`${startId}-${endId}`}
                    x1={`${start.x}%`} y1={`${start.y}%`}
                    x2={`${end.x}%`} y2={`${end.y}%`}
                    stroke={isCriticalLine ? '#EF4444' : isWarningLine ? '#F59E0B' : '#333'}
                    strokeWidth={isCriticalLine ? 3 : 1.5}
                    strokeDasharray={status === 'OPTIMAL' || healingComplete ? '0' : '4 4'}
                    className={`transition-colors duration-500 ${isCriticalLine ? 'animate-pulse' : ''}`}
                  />
              );
          })}
          
          {/* SPECIAL REROUTE LINE - Visible only when healed */}
          {healingComplete && (
            <line 
                x1={`${nodes[1].x}%`} y1={`${nodes[1].y}%`}
                x2={`${nodes[3].x}%`} y2={`${nodes[3].y}%`} // Connecting Node 2 to 4 directly (bypass)
                stroke="#10B981"
                strokeWidth="2"
                strokeDasharray="4 4"
                className="animate-[pulse_1s_infinite]"
            />
          )}
       </svg>

       {/* 5. Nodes (Substations) */}
       {nodes.map((node) => {
         const nodeStatus = getNodeStatus(node.id);
         const isSelected = selectedNodeId === node.id;
         const isMoving = movingNodeId === node.id;
         const colorClass = getDotColor(nodeStatus);
         const isTarget = node.id === 4 && (status === 'WARNING' || status === 'CRITICAL') && !healingComplete;
         
         return (
         <div
            key={node.id}
            onClick={(e) => handleNodeClick(node.id, e)}
            className="absolute -translate-x-1/2 -translate-y-1/2 group/node"
            style={{ top: `${node.y}%`, left: `${node.x}%` }}
         >
             {/* Label on Hover */}
             {!isEditing && (
                 <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black/90 border border-gray-700 rounded text-[10px] font-mono whitespace-nowrap opacity-0 group-hover/node:opacity-100 transition-opacity z-50 pointer-events-none">
                    {node.name} <span className="text-gray-500">| {node.zone}</span>
                 </div>
             )}

             {/* The Dot */}
             <div className={`
                relative rounded-full transition-all duration-300 border-2
                ${colorClass} 
                ${isSelected ? 'scale-150 z-30 ring-4 ring-white/20' : 'z-20 hover:scale-125'}
                ${isMoving ? 'scale-150 ring-4 ring-blue-500 animate-pulse z-40' : ''}
                ${isTarget ? 'scale-125' : ''}
                ${isEditing ? 'cursor-move' : 'cursor-pointer'}
            `}
            style={{ 
                width: node.type === 'source' ? '20px' : node.type === 'priority' ? '16px' : '12px',
                height: node.type === 'source' ? '20px' : node.type === 'priority' ? '16px' : '12px',
            }}
            >
                 {/* Ping Animation for Alerts */}
                 {(nodeStatus === 'CRITICAL' || nodeStatus === 'WARNING' || nodeStatus === 'COMPROMISED') && !isEditing && (
                    <div className={`absolute -inset-4 rounded-full animate-ping opacity-75 ${
                        nodeStatus === 'CRITICAL' ? 'bg-neon-red' : 
                        nodeStatus === 'WARNING' ? 'bg-neon-orange' : 
                        'bg-neon-purple'
                    }`} />
                 )}
                 {/* Inner Icon for Source */}
                 {node.type === 'source' && (
                     <div className="absolute inset-0 flex items-center justify-center">
                         <div className="w-1.5 h-1.5 bg-black rounded-full" />
                     </div>
                 )}
            </div>
         </div>
       )})}

       {/* Map UI Overlays */}
       <div className="absolute bottom-4 left-4 z-10 space-y-2">
            <div className="bg-black/80 px-3 py-2 rounded border border-white/10 backdrop-blur-sm">
                <div className="text-[10px] font-mono text-gray-500 uppercase flex items-center gap-2 mb-1">
                    <MapPin size={10} /> Live Tracking
                </div>
                <div className="text-xs font-bold text-white font-mono">
                    ODISHA CENTRAL CIRCLE
                </div>
                <div className="text-[10px] text-neon-green font-mono">
                    {nodes.length} ASSETS MONITORING
                </div>
            </div>
       </div>

       {/* EDIT CONTROLS */}
       <div className="absolute top-4 left-4 z-50">
            <button 
                onClick={(e) => { e.stopPropagation(); setIsEditing(!isEditing); setMovingNodeId(null); setSelectedNodeId(null); }}
                className={`
                    flex items-center gap-2 px-3 py-2 rounded font-mono text-xs font-bold transition-all border
                    ${isEditing 
                        ? 'bg-blue-600/20 text-blue-400 border-blue-500 ring-1 ring-blue-500' 
                        : 'bg-black/50 text-gray-400 border-gray-700 hover:text-white hover:bg-black/80'
                    }
                `}
            >
                {isEditing ? <Save size={14} /> : <Edit size={14} />}
                {isEditing ? 'SAVE CONFIG' : 'EDIT LOCATIONS'}
            </button>
            {isEditing && (
                <div className="mt-2 bg-blue-900/20 border border-blue-500/30 p-2 rounded max-w-[200px]">
                    <p className="text-[10px] text-blue-200 leading-tight">
                        <span className="font-bold">MODE ACTIVE:</span> Select a node to edit its coordinates below, or click map to move.
                    </p>
                </div>
            )}
       </div>

       {/* === DETAIL PANEL === */}
       {selectedNode && (
            <div 
                className="absolute top-4 right-4 w-72 bg-black/90 backdrop-blur-md border border-grid-border p-4 rounded-lg shadow-2xl z-40 animate-in slide-in-from-right-4 duration-300"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Panel Header */}
                <div className="flex justify-between items-start border-b border-white/10 pb-3 mb-3">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded bg-white/5 border border-white/10`}>
                            <Zap size={16} className="text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            {isEditing ? (
                                <div className="space-y-2">
                                    <input 
                                        type="text" 
                                        value={selectedNode.zone}
                                        onChange={(e) => updateNodeData(selectedNode.id, 'zone', e.target.value)}
                                        className="w-full bg-black/50 border border-gray-700 rounded px-1 py-0.5 text-[10px] text-gray-300 font-mono focus:border-blue-500 outline-none"
                                        placeholder="ZONE NAME"
                                    />
                                    <input 
                                        type="text" 
                                        value={selectedNode.name}
                                        onChange={(e) => updateNodeData(selectedNode.id, 'name', e.target.value)}
                                        className="w-full bg-black/50 border border-gray-700 rounded px-1 py-0.5 text-sm font-bold text-white font-mono focus:border-blue-500 outline-none"
                                        placeholder="NODE NAME"
                                    />
                                    <div className="grid grid-cols-2 gap-2 mt-1 border-t border-white/10 pt-2">
                                        <div>
                                            <label className="text-[9px] text-gray-500 font-mono block">POS X (%)</label>
                                            <input 
                                                type="number"
                                                value={Math.round(selectedNode.x)}
                                                onChange={(e) => updateNodeData(selectedNode.id, 'x', Number(e.target.value))}
                                                className="w-full bg-black/50 border border-gray-700 rounded px-1 py-0.5 text-xs text-blue-400 font-mono focus:border-blue-500 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[9px] text-gray-500 font-mono block">POS Y (%)</label>
                                            <input 
                                                type="number"
                                                value={Math.round(selectedNode.y)}
                                                onChange={(e) => updateNodeData(selectedNode.id, 'y', Number(e.target.value))}
                                                className="w-full bg-black/50 border border-gray-700 rounded px-1 py-0.5 text-xs text-blue-400 font-mono focus:border-blue-500 outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1">
                                        <Navigation size={10} /> {selectedNode.zone}
                                    </div>
                                    <div className="text-lg font-bold font-mono text-white leading-none truncate">{selectedNode.name}</div>
                                    <div className="flex items-center gap-1 text-[10px] text-gray-500 font-mono mt-1">
                                        <Crosshair size={10} /> {getGeoLocation(selectedNode)}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                    <button 
                        onClick={() => setSelectedNodeId(null)} 
                        className="text-gray-500 hover:text-white transition-colors p-1"
                    >
                        <X size={16} />
                    </button>
                </div>
                
                {/* Status Indicator */}
                <div className="flex items-center justify-between bg-white/5 p-2 rounded mb-3 border border-white/5">
                    <span className="text-xs text-gray-400 font-mono">STATUS</span>
                    <div className="flex items-center gap-2">
                        {selectedNodeStatus === 'NORMAL' && <CheckCircle2 size={14} className="text-neon-green" />}
                        {(selectedNodeStatus === 'WARNING' || selectedNodeStatus === 'CRITICAL') && <AlertTriangle size={14} className={selectedNodeStatus === 'CRITICAL' ? "text-neon-red" : "text-neon-orange"} />}
                        {selectedNodeStatus === 'COMPROMISED' && <ShieldAlert size={14} className="text-neon-purple" />}
                        {selectedNodeStatus === 'ISOLATED' && <PowerOff size={14} className="text-gray-400" />}
                        
                        <span className={`text-xs font-mono font-bold ${
                            selectedNodeStatus === 'NORMAL' ? 'text-neon-green' :
                            selectedNodeStatus === 'WARNING' ? 'text-neon-orange' :
                            selectedNodeStatus === 'CRITICAL' ? 'text-neon-red' :
                            selectedNodeStatus === 'COMPROMISED' ? 'text-neon-purple' : 'text-gray-400'
                        }`}>
                            {selectedNodeStatus}
                        </span>
                    </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="bg-white/5 p-2 rounded text-center">
                        <div className="text-[9px] text-gray-500 uppercase font-mono">Current Load</div>
                        <div className={`text-lg font-mono font-bold ${currentLoad > 90 ? 'text-neon-red' : 'text-white'}`}>
                            {currentLoad.toFixed(1)}%
                        </div>
                    </div>
                    <div className="bg-white/5 p-2 rounded text-center">
                        <div className="text-[9px] text-gray-500 uppercase font-mono">Efficiency</div>
                        <div className={`text-lg font-mono font-bold ${efficiency < 90 ? 'text-neon-orange' : 'text-neon-green'}`}>
                            {efficiency.toFixed(1)}%
                        </div>
                    </div>
                </div>

                {/* Historical Chart */}
                <div className="bg-black/40 rounded border border-white/5 p-2 mb-3">
                    <div className="text-[10px] font-mono text-gray-500 mb-2">LOAD VARIANCE (REAL-TIME)</div>
                    <div className="h-20 w-full">
                        <ResponsiveContainer width="100%" height="100%" minWidth={10} minHeight={10}>
                            <AreaChart data={historyData}>
                                <defs>
                                    <linearGradient id="colorV" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={selectedNodeStatus === 'CRITICAL' ? '#EF4444' : '#10B981'} stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor={selectedNodeStatus === 'CRITICAL' ? '#EF4444' : '#10B981'} stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <Area 
                                    type="monotone" 
                                    dataKey="v" 
                                    stroke={selectedNodeStatus === 'CRITICAL' ? '#EF4444' : '#10B981'} 
                                    fillOpacity={1} 
                                    fill="url(#colorV)" 
                                    isAnimationActive={false}
                                />
                                <YAxis hide domain={[0, 120]} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Action Buttons */}
                {(selectedNodeStatus === 'WARNING' || selectedNodeStatus === 'CRITICAL' || selectedNodeStatus === 'COMPROMISED') && !isEditing && (
                    <button 
                        disabled={isolatingNode === selectedNode.id}
                        onClick={() => handleIsolate(selectedNode.id)}
                        className={`
                            w-full text-xs font-bold py-3 px-2 rounded flex items-center justify-center gap-2 transition-all border
                            ${isolatingNode === selectedNode.id
                                ? 'bg-gray-800 text-gray-500 border-gray-700 cursor-wait' 
                                : 'bg-red-500/20 text-red-500 border-red-500/50 hover:bg-red-500 hover:text-black hover:border-red-500'
                            }
                        `}
                    >
                        {isolatingNode === selectedNode.id ? (
                            <>
                                <Loader2 size={14} className="animate-spin" />
                                ISOLATING FEEDER...
                            </>
                        ) : (
                            <>
                                <PowerOff size={14} />
                                EMERGENCY ISOLATE
                            </>
                        )}
                    </button>
                )}
                
                {selectedNodeStatus === 'ISOLATED' && (
                     <div className="text-[10px] text-gray-500 font-mono text-center border-t border-white/10 pt-2 italic">
                         Node disconnected. Rerouting required.
                     </div>
                )}
            </div>
       )}
    </div>
  );
};