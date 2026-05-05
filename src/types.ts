export type Scenario = 'I4 Watch' | 'I4 Respiratory';
export type InputMode = 'Manual' | 'Sensor';

export interface Vitals {
  heartRate: number;
  spo2: number;
  temperature: number;
  salivaCheckCompleted: boolean;
  symptoms: string[];
}

export interface NodeData {
  id: string;
  label: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  evidence: string[];
  confidence: number; // 0-1
  baseRisk: number;
}

export interface EdgeData {
  id: string;
  source: string;
  target: string;
  strength: 'strong' | 'medium' | 'weak';
}
