/**
 * API Service - Connects to VietQA Backend
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface Model {
  id: string;
  name: string;
}

export interface SolveResponse {
  answer: string;
  route: string;
  reasoning: string;
  context: string;
}

export interface ChatResponse {
  response: string;
  route: string;
}

export const getModels = async (): Promise<Model[]> => {
  const res = await fetch(`${API_BASE}/api/models`);
  if (!res.ok) throw new Error('Failed to fetch models');
  const data = await res.json();
  return data.models;
};

export const solveQuestion = async (
  question: string,
  choices: string[],
  model?: string
): Promise<SolveResponse> => {
  const res = await fetch(`${API_BASE}/api/solve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, choices, model }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(err.detail || 'Failed to solve question');
  }
  return res.json();
};

export const chatMessage = async (
  message: string,
  model?: string
): Promise<ChatResponse> => {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, model }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(err.detail || 'Failed to send message');
  }
  return res.json();
};

// Map route from backend to AgentType
export const mapRouteToAgent = (route: string): string => {
  const r = route.toLowerCase();
  if (r.includes('rag') || r.includes('knowledge')) return 'Knowledge RAG';
  if (r.includes('math') || r.includes('logic')) return 'Logic/Math';
  if (r.includes('direct')) return 'Direct';
  if (r.includes('toxic')) return 'Toxic';
  return 'Router';
};
