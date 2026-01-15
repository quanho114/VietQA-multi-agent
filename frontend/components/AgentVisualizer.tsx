
import React from 'react';
import { AgentType, StepStatus, WorkflowStep } from '../types';

interface AgentVisualizerProps {
  steps: WorkflowStep[];
  currentAgent: AgentType | null;
}

const AgentVisualizer: React.FC<AgentVisualizerProps> = ({ steps, currentAgent }) => {
  const getAgentIcon = (agent: AgentType) => {
    switch (agent) {
      case AgentType.ROUTER: return 'fa-shuffle';
      case AgentType.TOXIC: return 'fa-ban';
      case AgentType.DIRECT: return 'fa-book-open';
      case AgentType.MATH: return 'fa-calculator';
      case AgentType.RAG: return 'fa-magnifying-glass';
      default: return 'fa-robot';
    }
  };

  const getStatusColor = (status: StepStatus) => {
    switch (status) {
      case StepStatus.COMPLETED: return 'bg-green-500 text-white shadow-lg shadow-green-200';
      case StepStatus.PROCESSING: return 'bg-blue-600 text-white shadow-lg shadow-blue-200 agent-pulse';
      case StepStatus.FAILED: return 'bg-red-500 text-white shadow-lg shadow-red-200';
      default: return 'bg-gray-200 text-gray-400';
    }
  };

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-6 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-x-auto">
      {steps.map((step, index) => (
        <React.Fragment key={step.id}>
          <div className="flex flex-col items-center min-w-[120px]">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl mb-3 transition-all duration-300 ${getStatusColor(step.status)}`}>
              <i className={`fa-solid ${getAgentIcon(step.agent)}`}></i>
            </div>
            <span className={`text-xs font-bold uppercase tracking-wider ${step.status === StepStatus.PROCESSING ? 'text-blue-600' : 'text-gray-500'}`}>
              {step.name}
            </span>
            <div className="h-1 w-12 bg-gray-100 mt-2 rounded-full overflow-hidden">
               {step.status === StepStatus.PROCESSING && <div className="h-full bg-blue-500 animate-[loading_1s_infinite]"></div>}
               {step.status === StepStatus.COMPLETED && <div className="h-full bg-green-500 w-full"></div>}
            </div>
          </div>
          
          {index < steps.length - 1 && (
            <div className="hidden md:block">
              <i className={`fa-solid fa-chevron-right text-gray-300 text-sm ${steps[index].status === StepStatus.COMPLETED ? 'text-green-300' : ''}`}></i>
            </div>
          )}
        </React.Fragment>
      ))}
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default AgentVisualizer;
