import type { Professional } from './professional';

export type MessageRole = 'user' | 'assistant';

export type ChatAction = 'breathing';

export interface ChatMessage {
  id: string;

  role: MessageRole;

  content: string;

  createdAt: string;

  professionals?: Professional[];

  professionalDetails?: Professional | null;

  action?: ChatAction | null;

  riskLevel?: string;
}

export interface ChatResponse {
  response: string;

  risk_level: string;

  professionals: Professional[];

  professional_details: Professional | null;

  action: ChatAction | null;
}