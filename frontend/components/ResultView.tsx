
import React from 'react';
import { QAProcessingState, AgentType } from '../types';

interface ResultViewProps {
  state: QAProcessingState;
}

const ResultView: React.FC<ResultViewProps> = ({ state }) => {
  if (!state.finalAnswer && !state.isProcessing) return null;

  return (
    <div className="space-y-8">
      {/* Reasoning Section */}
      <div className="bg-white dark:bg-[#09090b] p-10 rounded-[3rem] border border-gray-100 dark:border-white/10 shadow-xl overflow-hidden relative transition-colors">
        <div className="absolute top-0 left-0 w-2 h-full bg-blue-500"></div>
        <h3 className="text-2xl font-black text-gray-800 dark:text-white mb-8 flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center">
            <i className="fa-solid fa-brain"></i>
          </div>
          Phân tích chi tiết từ Agents
        </h3>
        
        <div className="space-y-8">
          {state.steps.filter(s => s.status === 'completed' && s.output).map((step) => (
            <div key={step.id} className="bg-gray-50/50 dark:bg-[#121214] p-8 rounded-[2rem] border border-gray-100 dark:border-white/5 transition-all hover:bg-white dark:hover:bg-[#18181b] hover:shadow-xl hover:shadow-blue-900/5 group">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                   <span className="w-10 h-10 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 rounded-xl flex items-center justify-center text-sm font-black shadow-inner group-hover:bg-blue-600 group-hover:text-white transition-all">
                      {step.id}
                   </span>
                   <div>
                     <h4 className="font-black text-gray-900 dark:text-white text-lg tracking-tight leading-none">{step.name}</h4>
                     <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Status: Processed</p>
                   </div>
                </div>
                <span className="px-4 py-1.5 bg-blue-600 text-white text-[10px] rounded-lg uppercase font-black tracking-[0.2em] shadow-lg shadow-blue-100 dark:shadow-none">
                  {step.agent}
                </span>
              </div>
              <div className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap font-mono text-sm overflow-auto max-h-[500px] scroll-smooth bg-white/50 dark:bg-black/20 p-6 rounded-2xl border border-gray-50 dark:border-white/5 shadow-inner">
                {step.output}
              </div>
            </div>
          ))}
          
          {state.isProcessing && (
            <div className="animate-pulse space-y-6 p-4">
              <div className="h-6 bg-gray-100 dark:bg-white/10 rounded-full w-3/4"></div>
              <div className="h-6 bg-gray-100 dark:bg-white/10 rounded-full w-1/2"></div>
              <div className="h-6 bg-gray-100 dark:bg-white/10 rounded-full w-5/6"></div>
              <div className="flex gap-4">
                <div className="w-16 h-16 bg-gray-50 dark:bg-white/5 rounded-2xl"></div>
                <div className="flex-1 space-y-4 py-2">
                   <div className="h-3 bg-gray-100 dark:bg-white/10 rounded-full"></div>
                   <div className="h-3 bg-gray-100 dark:bg-white/10 rounded-full w-2/3"></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultView;
