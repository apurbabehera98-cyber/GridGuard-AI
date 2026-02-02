export enum Scenario {
  NORMAL = 'Normal Operation',
  HIGH_LOAD = 'High Load (Evening Peak)',
  STORM = 'Storm Mode (Fault Prediction)',
  CYBER_ATTACK = 'Cyber Attack Simulation'
}

export type GridStatus = 'OPTIMAL' | 'WARNING' | 'CRITICAL' | 'SECURITY BREACH';

export interface GridMetrics {
  voltage: number;
  temperature: number;
  frequency: number;
  load: number;
}
