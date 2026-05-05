import { motion } from 'motion/react';
import { NodeData, EdgeData } from '../types';
import { Search, BrainCircuit, Check, AlertOctagon, Loader2, Network } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';
import React from 'react';

interface ReasoningPaneProps {
  nodes: NodeData[];
  edges: EdgeData[];
  isAnalyzing: boolean;
  onRunAgent: () => void;
}

export default function ReasoningPane({ nodes, edges, isAnalyzing, onRunAgent }: ReasoningPaneProps) {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const activeNodeData = nodes.find(n => n.id === selectedNode);

  return (
    <div className="flex flex-col h-full bg-slate-50 relative overflow-hidden">
      
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-white z-20 shrink-0 shadow-sm relative">
        <h2 className="text-sm font-bold tracking-wide text-slate-800 flex items-center gap-2">
          <Network className="w-5 h-5 text-blue-500" />
          Probabilistic AI Causal Graph
        </h2>
        
        <div className="flex gap-2">
          <button 
            onClick={onRunAgent}
            disabled={isAnalyzing}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all shadow-sm active:scale-95",
              isAnalyzing 
                ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed" 
                : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md border border-blue-700"
            )}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Agent Working...
              </>
            ) : (
              <>
                <BrainCircuit className="w-4 h-4" />
                Request AI Reasoning
              </>
            )}
          </button>
        </div>
      </div>

      {/* DAG Visualization Area */}
      <div className="flex-1 relative bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-[size:24px_24px] overflow-hidden">
        {isAnalyzing && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center z-50 transition-all p-4">
             <div className="flex flex-col items-center bg-white border border-slate-200 p-8 rounded-2xl shadow-xl">
               <div className="relative">
                 <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full blur opacity-30 animate-pulse"></div>
                 <BrainCircuit className="w-16 h-16 text-blue-600 animate-bounce mb-6 relative" />
               </div>
               <p className="text-blue-800 font-semibold text-sm uppercase tracking-widest text-center">ARES Generative Agent<br/>Evaluating Clinical Vectors</p>
               <div className="flex gap-1 mt-4">
                 <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                 <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                 <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
               </div>
             </div>
          </div>
        )}

        {/* SVG Edges Layer */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
          {edges.map((edge) => {
            const sourceInfo = nodes.find(n => n.id === edge.source);
            const targetInfo = nodes.find(n => n.id === edge.target);
            if (!sourceInfo || !targetInfo) return null;

            const isHighlighted = selectedNode === edge.source || selectedNode === edge.target;
            const strokeColor = isHighlighted ? '#3b82f6' : '#94a3b8';
            
            return (
              <motion.line 
                key={edge.id}
                x1={`${sourceInfo.x}%`} 
                y1={`${sourceInfo.y}%`} 
                x2={`${targetInfo.x}%`} 
                y2={`${targetInfo.y}%`} 
                stroke={strokeColor}
                strokeWidth={edge.strength === 'strong' ? 3 : 1.5}
                strokeDasharray={edge.strength === 'weak' ? '6,6' : 'none'}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            );
          })}
        </svg>

        {/* HTML Nodes Layer */}
        {nodes.map((node) => {
          const isSelected = selectedNode === node.id;
          const conf = node.confidence;
          let nodeColor = "bg-slate-400";
          
          if (conf > 0.7) nodeColor = "bg-rose-500";
          else if (conf > 0.4) nodeColor = "bg-amber-500";
          else if (conf > 0) nodeColor = "bg-blue-500";
          
          return (
            <motion.div
              key={node.id}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 rounded-xl cursor-pointer transition-all z-10 w-44",
                isSelected 
                  ? "bg-white border-2 border-blue-500 p-3 shadow-xl z-30" 
                  : "bg-white border border-slate-300 p-2.5 hover:border-blue-400 hover:shadow-md shadow-sm"
              )}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              onClick={() => setSelectedNode(isSelected ? null : node.id)}
              whileHover={{ scale: isSelected ? 1 : 1.03 }}
            >
               <span className={cn(
                 "text-[10px] uppercase font-bold text-center block mb-1.5",
                 isSelected ? "text-blue-700" : "text-slate-600"
               )}>
                 {node.label}
               </span>
               
               <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 border border-slate-200">
                  <motion.div 
                    className={cn("h-full", nodeColor)}
                    initial={{ width: 0 }}
                    animate={{ width: `${conf * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
               </div>

               {isSelected && (
                 <motion.div 
                   initial={{ opacity: 0, height: 0 }}
                   animate={{ opacity: 1, height: 'auto' }}
                   className="mt-3 text-xs overflow-hidden"
                 >
                   <p className="text-slate-600 max-h-16 overflow-y-auto leading-snug border-l-2 border-blue-200 pl-2">
                     <span className="font-semibold text-slate-800">Agent Note: </span>
                     {node.evidence[0] || 'Awaiting agent correlation'}
                   </p>
                   {node.evidence[1] && (
                     <p className="text-slate-600 leading-snug border-l-2 border-blue-200 pl-2 mt-1">
                       {node.evidence[1]}
                     </p>
                   )}
                   <div className="mt-3 flex justify-between items-center bg-slate-50 rounded-lg p-2 border border-slate-100">
                     <span className="text-[10px] font-semibold text-slate-500 uppercase">
                       Bayesian Weight
                     </span>
                     <span className={cn("font-bold text-sm", conf > 0.7 ? "text-rose-600" : conf > 0.4 ? "text-amber-600" : "text-blue-600")}>
                       {(conf * 100).toFixed(1)}%
                     </span>
                   </div>
                 </motion.div>
               )}
            </motion.div>
          )
        })}
      </div>

      {/* Multi-Agent Logic Footers */}
      <div className="h-20 bg-white border-t border-slate-200 grid grid-cols-3 divide-x divide-slate-200 shrink-0 z-20">
        <div className="p-3 flex flex-col justify-center">
          <span className="text-[9px] text-slate-400 uppercase font-bold mb-1">Retrieval Augmented Generation</span>
          <div className="text-xs font-mono font-medium text-emerald-600 flex items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
            ACTIVE: {isAnalyzing ? 'FETCHING' : '142 DOMAINS'}
          </div>
        </div>
        <div className="p-3 flex flex-col justify-center">
          <span className="text-[9px] text-slate-400 uppercase font-bold mb-1">Active Medical Protocol</span>
          <div className="text-xs font-mono font-medium text-blue-600 flex items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-2"></span>
            I4_WATCH_ROUTINE
          </div>
        </div>
        <div className="p-3 flex flex-col justify-center">
          <span className="text-[9px] text-slate-400 uppercase font-bold mb-1">Model Inference Engine</span>
          <div className="text-xs font-mono font-medium text-indigo-600 flex items-center">
             <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mr-2"></span>
             GEMINI-3.1-PRO
          </div>
        </div>
      </div>

    </div>
  );
}
