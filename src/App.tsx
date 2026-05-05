import React, { useState } from 'react';
import { Scenario, InputMode, Vitals, NodeData, EdgeData } from './types';
import InputPane from './components/InputPane';
import ReasoningPane from './components/ReasoningPane';
import OutputPane from './components/OutputPane';
import { analyzeScenario } from './lib/gemini';

const BASE_NODES: NodeData[] = [
  { id: 'stress', label: 'Env/Psych Stress', x: 20, y: 15, confidence: 0.85, baseRisk: 0.8, evidence: ['Reported sleep disruption', 'Recent EVA strain'] },
  { id: 'immune', label: 'Immune Dysregulation', x: 50, y: 40, confidence: 0.45, baseRisk: 0.3, evidence: ['Elevated HR (minor driver)'] },
  { id: 'viral', label: 'Viral Reactivation (EBV)', x: 80, y: 35, confidence: 0.2, baseRisk: 0.1, evidence: ['Pending saliva assay'] },
  { id: 'inflame', label: 'Inflammation Pathways', x: 30, y: 70, confidence: 0.3, baseRisk: 0.2, evidence: ['Normal SpO2', 'Normal Temp'] },
  { id: 'clinical', label: 'Clinical Symptoms', x: 70, y: 80, confidence: 0.1, baseRisk: 0.05, evidence: ['No active complaints'] }
];

const EDGES: EdgeData[] = [
  { id: 'e1', source: 'stress', target: 'immune', strength: 'strong' },
  { id: 'e2', source: 'immune', target: 'viral', strength: 'medium' },
  { id: 'e3', source: 'immune', target: 'inflame', strength: 'strong' },
  { id: 'e4', source: 'viral', target: 'inflame', strength: 'weak' },
  { id: 'e5', source: 'inflame', target: 'clinical', strength: 'medium' },
  { id: 'e6', source: 'viral', target: 'clinical', strength: 'strong' },
];

export default function App() {
  const [scenario, setScenario] = useState<Scenario>('I4 Watch');
  const [inputMode, setInputMode] = useState<InputMode>('Sensor');
  const [vitals, setVitals] = useState<Vitals>({
    heartRate: 72,
    spo2: 98,
    temperature: 36.8,
    salivaCheckCompleted: false,
    symptoms: []
  });
  
  const [nodes, setNodes] = useState<NodeData[]>(BASE_NODES);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [agentSummary, setAgentSummary] = useState<string | null>(null);

  const runAgent = async () => {
    setIsAnalyzing(true);
    setAgentSummary(null);
    try {
      const response = await analyzeScenario(vitals, scenario, nodes);
      if (response && response.nodes) {
        setNodes(prev => prev.map(n => {
           const update = response.nodes.find(u => u.id === n.id);
           if (update) {
             return { ...n, confidence: update.confidence, evidence: update.evidence };
           }
           return n;
        }));
        setAgentSummary(response.summary);
      }
    } catch (e) {
      console.error(e);
      setAgentSummary("System Error: Failed to contact AI Reasoning core. Using fallback local heuristics.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="w-full h-screen flex flex-col">
      
      {/* Top Navbar */}
      <header className="h-14 border-b border-slate-200 bg-white flex items-center px-6 justify-between shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 w-8 h-8 rounded-lg flex items-center justify-center shadow-sm">
            <div className="w-4 h-4 border-2 border-white rotate-45" />
          </div>
          <span className="font-mono text-sm tracking-wider font-bold text-slate-800">ARES-CDSS // MEDICAL AI ENGINE v5.0</span>
        </div>
        <div className="flex items-center gap-8 text-[11px] uppercase tracking-wide text-slate-500">
          <div className="flex flex-col items-end">
            <span className="font-semibold text-slate-400">Mission Elapsed Time</span>
            <span className="font-mono text-blue-600 font-bold">{(new Date()).toISOString().substring(11, 19)} UTC</span>
          </div>
          <div className="flex flex-col items-end border-l border-slate-200 pl-6">
            <span className="font-semibold text-slate-400">Crew Subject</span>
            <span className="font-bold text-slate-700">C. HADFIELD [ID: 771]</span>
          </div>
        </div>
      </header>

      {/* Main Grid Layout */}
      <main className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[calc(100vh-56px)] bg-slate-50">
        {/* Left Pane (3 cols) */}
        <div className="md:col-span-3 h-[50vh] md:h-auto overflow-hidden">
          <InputPane 
            scenario={scenario} 
            setScenario={setScenario}
            inputMode={inputMode}
            setInputMode={setInputMode}
            vitals={vitals}
            setVitals={setVitals}
          />
        </div>
        
        {/* Middle Pane (5 cols) */}
        <div className="md:col-span-5 h-[60vh] md:h-auto overflow-hidden relative">
          <ReasoningPane 
            nodes={nodes} 
            edges={EDGES} 
            isAnalyzing={isAnalyzing}
            onRunAgent={runAgent}
          />
        </div>

        {/* Right Pane (4 cols) */}
        <div className="md:col-span-4 h-[50vh] md:h-auto overflow-hidden z-10">
          <OutputPane 
            nodes={nodes}
            salivaCheckDone={vitals.salivaCheckCompleted}
            isAnalyzing={isAnalyzing}
            agentSummary={agentSummary}
          />
        </div>
      </main>

    </div>
  );
}
