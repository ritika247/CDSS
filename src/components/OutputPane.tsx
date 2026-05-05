import { NodeData } from '../types';
import { Target, Activity, Stethoscope, ChevronRight, CheckCircle2, ShieldAlert, FileText, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import React from 'react';

interface OutputPaneProps {
  nodes: NodeData[];
  salivaCheckDone: boolean;
  isAnalyzing: boolean;
  agentSummary?: string | null;
}

export default function OutputPane({ nodes, salivaCheckDone, isAnalyzing, agentSummary }: OutputPaneProps) {
  // Aggregate mock risk
  const immuneRisk = nodes.find(n => n.id === 'immune')?.confidence || 0;
  const loadNode = nodes.find(n => n.id === 'viral');
  const inflameNode = nodes.find(n => n.id === 'inflame');

  // Simple rule-based outputs derived from DAG
  let diag = "Baseline / Optimal Health";
  let priority = "Routine";
  let prioColor = "text-teal-700 bg-teal-100 border-teal-200";
  
  if (immuneRisk > 0.4 && (inflameNode?.confidence || 0) > 0.3) {
    diag = "Suspected Immune Dysregulation";
    priority = "Elevated";
    prioColor = "text-amber-700 bg-amber-100 border-amber-200";
  }
  
  if (immuneRisk > 0.7 && (loadNode?.confidence || 0) > 0.6) {
    diag = "High-Risk Viral Reactivation Alert";
    priority = "Critical";
    prioColor = "text-rose-700 bg-rose-100 border-rose-200 shadow-sm";
  }

  const immediateActions = [];
  const monitoringActions = [];
  const uncertaintyActions = [];

  if (immuneRisk > 0.7) immediateActions.push("Isolate crew member to dedicated quarters");
  if ((inflameNode?.confidence || 0) > 0.5) immediateActions.push("Administer broad-spectrum antiviral regimen as per I4 Protocol.");
  
  monitoringActions.push("Assess core temperature every 4 hours.");
  if (!salivaCheckDone) {
    uncertaintyActions.push("Expedite saliva cortisol & EBV assay to resolve statistical uncertainty in Viral Reactivation node.");
  } else if ((loadNode?.confidence || 0) > 0.5) {
    monitoringActions.push("Monitor epidermis for rash or active lesions (lymphadenopathy check).");
  }

  if (immediateActions.length === 0) immediateActions.push("Continue nominal mission timeline, remain active on watch protocol.");

  return (
    <div className="flex flex-col h-full bg-white border-l border-slate-200 z-20 shadow-[-4px_0_15px_rgba(0,0,0,0.03)] relative">
      <div className="p-5 flex-1 overflow-y-auto">
        
        {/* Diagnosis Header */}
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
          <FileText className="w-4 h-4 text-slate-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Clinical Synopsis</h3>
        </div>

        {/* Diagnosis Card */}
        <div className={cn("border rounded-xl p-5 mb-6 transition-all duration-300 relative overflow-hidden", 
          immuneRisk > 0.7 ? "bg-rose-50 border-rose-200" : immuneRisk > 0.4 ? "bg-amber-50 border-amber-200" : "bg-slate-50 border-slate-200")}>
          
          {immuneRisk > 0.7 && (
             <div className="absolute top-0 right-0 w-16 h-16 bg-rose-500 blur-3xl opacity-20" />
          )}

          <div className="relative z-10">
            <span className={cn("text-[10px] uppercase font-bold tracking-wider mb-2 block", 
              immuneRisk > 0.7 ? "text-rose-600" : immuneRisk > 0.4 ? "text-amber-600" : "text-blue-600")}>
                Primary System Assessment
            </span>
            <h4 className="text-xl font-bold text-slate-800 leading-tight mb-4">
              {isAnalyzing ? (
                <span className="flex items-center gap-2 text-slate-400 italic">
                  <Loader2 className="w-4 h-4 animate-spin" /> Synthesizing...
                </span>
              ) : diag}
            </h4>
            <div className="flex items-center justify-between border-t border-slate-200/50 pt-3">
              <span className="text-xs font-semibold text-slate-500 uppercase">Case Priority</span>
              <span className={cn("text-[10px] px-2.5 py-1 rounded-md font-bold uppercase border", 
                isAnalyzing ? "bg-slate-100 text-slate-400 border-slate-200" : prioColor)}>
                {isAnalyzing ? 'PENDING' : priority}
              </span>
            </div>
          </div>
        </div>

        {/* Risk Meter */}
        <div className="mb-8">
          <div className="flex justify-between text-xs mb-2 font-bold uppercase tracking-wide">
            <span className="text-slate-500">Criticality Index</span>
            <span className={immuneRisk > 0.7 ? 'text-rose-600' : immuneRisk > 0.4 ? 'text-amber-600' : 'text-teal-600'}>
              {immuneRisk > 0.7 ? 'HIGH RISK' : immuneRisk > 0.4 ? 'ELEVATED' : 'NOMINAL'}
            </span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full flex overflow-hidden border border-slate-200">
            <motion.div 
              className={cn("h-full", immuneRisk > 0.7 ? "bg-gradient-to-r from-rose-400 to-rose-600" : immuneRisk > 0.4 ? "bg-gradient-to-r from-amber-400 to-amber-500" : "bg-gradient-to-r from-teal-400 to-teal-500")}
              initial={{ width: 0 }}
              animate={{ width: `${immuneRisk * 100}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* AI REASONING BLOCK */}
        <AnimatePresence>
          {agentSummary && !isAnalyzing && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 bg-blue-50/50 border border-blue-100 rounded-xl p-4 relative"
            >
              <div className="flex items-center gap-2 mb-2">
                <BrainCircuit className="w-5 h-5 text-blue-600" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-800">Agent Rationale</h4>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed font-medium">
                {agentSummary}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-6">
          {/* Actions */}
          {(immediateActions.length > 0 || monitoringActions.length > 0) && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                 <ShieldAlert className="w-4 h-4 text-slate-500" />
                 <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider">Recommended Action Plans</span>
              </div>
              <div className="space-y-3">
                {[...immediateActions, ...monitoringActions].map((act, i) => (
                  <div key={i} className="flex gap-3 items-start bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <div className={cn("w-2 h-2 rounded-full mt-1.5 flex-shrink-0", i < immediateActions.length ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]" : "bg-blue-500")}></div>
                    <p className="text-[13px] font-medium text-slate-700">{act}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Uncertainty Reduction */}
          {uncertaintyActions.length > 0 && (
            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
               <span className="text-[10px] text-indigo-600 uppercase font-bold block mb-3 tracking-widest border-b border-indigo-200/50 pb-2">Information Gaps Identified</span>
               <div className="space-y-3">
                 {uncertaintyActions.map((act, i) => (
                   <div key={i} className="flex gap-3 items-start">
                     <ChevronRight className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                     <p className="text-xs font-medium text-indigo-900 leading-snug">{act}</p>
                   </div>
                 ))}
               </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-5 border-t border-slate-200 bg-slate-50 shrink-0">
        <button className="w-full bg-slate-900 text-white font-bold text-xs py-3.5 rounded-lg uppercase tracking-wider hover:bg-blue-600 transition-colors shadow-md active:scale-[0.98]">
          Approve & Log Recommendations
        </button>
      </div>

    </div>
  );
}
