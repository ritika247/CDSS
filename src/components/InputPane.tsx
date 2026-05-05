import { motion } from 'motion/react';
import { Vitals, Scenario, InputMode } from '../types';
import { Activity, AlertTriangle, HeartPulse, Thermometer, Droplets, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import React from 'react';

interface InputPaneProps {
  scenario: Scenario;
  setScenario: (s: Scenario) => void;
  inputMode: InputMode;
  setInputMode: (m: InputMode) => void;
  vitals: Vitals;
  setVitals: React.Dispatch<React.SetStateAction<Vitals>>;
}

const timelineEvents = [
  { time: '-24h', desc: 'EVA completed, high physical exertion', type: 'activity' },
  { time: '-12h', desc: 'Mild sleep disruption reported', type: 'observation' },
  { time: '-2h', desc: 'Slightly elevated resting HR', type: 'vital' },
];

export default function InputPane({ scenario, setScenario, inputMode, setInputMode, vitals, setVitals }: InputPaneProps) {
  const handleVitalChange = (field: keyof Vitals, value: number | boolean) => {
    if (inputMode === 'Manual') {
      setVitals(prev => ({ ...prev, [field]: value }));
    }
  };

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 overflow-y-auto shadow-sm z-10 relative">
      <div className="p-5 border-b border-slate-100 bg-slate-50/50">
        <label className="text-[10px] uppercase text-slate-500 font-bold mb-2 block tracking-wider">Clinical Scenario</label>
        <select 
          className="w-full bg-white border border-slate-300 text-sm py-2 px-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-slate-800 font-medium shadow-sm transition-all"
          value={scenario}
          onChange={(e) => setScenario(e.target.value as Scenario)}
        >
          {(['I4 Watch', 'I4 Respiratory'] as Scenario[]).map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6">
        {/* Mode Selector */}
        <div className="flex items-center justify-between mb-8 bg-slate-100 rounded-lg p-1 shadow-inner">
          {(['Sensor', 'Manual'] as InputMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setInputMode(m)}
              className={cn(
                "flex-1 py-1.5 text-[11px] uppercase tracking-widest font-bold rounded-md transition-all",
                inputMode === m 
                  ? "bg-white text-blue-600 shadow-sm" 
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
              )}
            >
              {m} INTERFACE
            </button>
          ))}
        </div>

        {/* Vitals inputs */}
        <div className="space-y-4 mb-8">
          <label className="text-[10px] text-blue-600 uppercase tracking-wider font-bold block mb-2">Patient Telemetry</label>
          
          <div className="space-y-3">
            {/* Heart Rate */}
            <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-400 transition-all">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-rose-500" />
                Heart Rate
              </span>
              <div className="flex items-baseline gap-1">
                <input 
                  type="number" 
                  value={vitals.heartRate}
                  onChange={(e) => handleVitalChange('heartRate', Number(e.target.value))}
                  disabled={inputMode === 'Sensor'}
                  className="w-14 bg-transparent text-right text-sm text-slate-900 font-bold focus:outline-none font-mono"
                />
                <span className="text-[10px] font-medium text-slate-400">bpm</span>
              </div>
            </div>

            {/* SpO2 */}
            <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-400 transition-all">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-500" />
                Blood Oxygen
              </span>
              <div className="flex items-baseline gap-1">
                <input 
                  type="number" 
                  value={vitals.spo2}
                  onChange={(e) => handleVitalChange('spo2', Number(e.target.value))}
                  disabled={inputMode === 'Sensor'}
                  className="w-14 bg-transparent text-right text-sm text-slate-900 font-bold focus:outline-none font-mono"
                />
                <span className="text-[10px] font-medium text-slate-400">SpO2%</span>
              </div>
            </div>

            {/* Core Temp */}
            <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-400 transition-all">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-amber-500" />
                Core Temp
              </span>
              <div className="flex items-baseline gap-1">
                <input 
                  type="number" 
                  value={vitals.temperature}
                  onChange={(e) => handleVitalChange('temperature', Number(e.target.value))}
                  disabled={inputMode === 'Sensor'}
                  className="w-14 bg-transparent text-right text-sm text-slate-900 font-bold focus:outline-none font-mono"
                />
                <span className="text-[10px] font-medium text-slate-400">°C</span>
              </div>
            </div>
            
            {/* Saliva Check Toggle */}
            <button 
              onClick={() => handleVitalChange('salivaCheckCompleted', !vitals.salivaCheckCompleted)}
              disabled={inputMode === 'Sensor'}
              className="w-full flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg hover:border-blue-400 hover:bg-white transition-all shadow-sm group"
            >
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                <Droplets className="w-4 h-4 text-blue-500" />
                Biomarker Assay (EBV/Cortisol)
              </span>
              {vitals.salivaCheckCompleted ? (
                <div className="w-4 h-4 bg-blue-500 rounded-sm border border-blue-600 flex items-center justify-center shadow-sm">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                </div>
              ) : (
                <div className="w-4 h-4 rounded-sm border-2 border-slate-300 bg-white group-hover:border-blue-300" />
              )}
            </button>
          </div>
        </div>

        {/* Inline Validation Warning */}
        <div className="space-y-2 mb-8">
          {!vitals.salivaCheckCompleted && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex gap-3 shadow-sm"
            >
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-amber-700">Missing Protocol</span>
                <p className="text-xs text-amber-900 mt-1">Cortisol check required for accurate immune dysregulation evaluation.</p>
              </div>
            </motion.div>
          )}
          {vitals.salivaCheckCompleted && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-3 bg-teal-50 border border-teal-200 rounded-lg flex gap-3 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-teal-700">Records Synced</span>
                <p className="text-xs text-teal-900 mt-1">Biomarker data successfully reconciled from station laboratory.</p>
              </div>
            </motion.div>
          )}
        </div>

        {/* Timeline context */}
        <div>
          <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-4">Patient History</label>
          <div className="space-y-4 relative border-l-2 border-slate-200 ml-2 pl-4">
            {timelineEvents.map((evt, idx) => (
              <div key={idx} className="relative">
                <div className={cn(
                  "absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm",
                  evt.type === 'activity' ? "bg-indigo-500" : evt.type === 'vital' ? "bg-rose-500" : "bg-slate-400"
                )}></div>
                <span className="text-[10px] font-mono text-slate-400 font-semibold mb-0.5 block">{evt.time}</span>
                <p className="text-xs text-slate-700 font-medium">{evt.desc}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
