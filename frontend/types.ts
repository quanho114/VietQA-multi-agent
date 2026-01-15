
export enum AgentType {
  ROUTER = 'Router',
  TOXIC = 'Toxic',
  DIRECT = 'Direct',
  MATH = 'Logic/Math',
  RAG = 'Knowledge RAG'
}

export enum StepStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

export enum AppView {
  DASHBOARD = 'dashboard',
  DATA = 'data',
  HISTORY = 'history',
  DOCS = 'docs',
  MODEL = 'model',
  ADMIN = 'admin',
  PROFILE = 'profile',
  SETTINGS = 'settings'
}

export type UserRole = 'USER' | 'ADMIN' | 'SUPERVISOR';

export interface User {
  name: string;
  email: string;
  role: UserRole;
  avatarSeed?: string;
  quota?: number; // For admin management view
  lastAccess?: number;
}

export interface AppSettings {
  emailNotification: boolean;
  autoRouting: boolean;
  language: 'vi' | 'en';
  soundEnabled: boolean;
}

export interface AccessLog {
  id: string;
  userName: string;
  userEmail: string;
  timestamp: number;
  ip: string; // Simulated IP
  status: 'Success' | 'Failed';
}

export interface WorkflowStep {
  id: string;
  name: string;
  description: string;
  agent: AgentType;
  status: StepStatus;
  output?: string;
  metadata?: any;
}

export interface HistoryItem {
  id: string;
  question: string;
  answer: string | null;
  choice: string | null;
  agent: AgentType | null;
  timestamp: number;
}

export interface QAProcessingState {
  isProcessing: boolean;
  currentAgent: AgentType | null;
  steps: WorkflowStep[];
  finalAnswer: string | null;
  finalChoice: string | null;
}
