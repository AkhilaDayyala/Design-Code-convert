
export enum AppView {
  CHAT = 'CHAT',
  IMAGES = 'IMAGES',
  LIVE = 'LIVE',
  ANALYTICS = 'ANALYTICS'
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  timestamp: number;
}

export interface AnalyticsData {
  name: string;
  value: number;
}
