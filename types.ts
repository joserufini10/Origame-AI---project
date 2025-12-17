import React from 'react';

export interface AIModel {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  systemInstruction: string;
}

export interface Message {
  id: number;
  type: 'user' | 'ai';
  content: string;
  image?: string; // base64 string
  timestamp: string;
  aiModel?: AIModel;
  isGeneratedImage?: boolean;
  isError?: boolean;
}

export interface GeneratorOption {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  promptPrefix: string;
  description: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  timestamp: string;
  modelId: string;
}
