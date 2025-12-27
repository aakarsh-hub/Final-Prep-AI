import React from 'react';

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  COPILOT = 'COPILOT',
  MOCK_INTERVIEW = 'MOCK_INTERVIEW',
  RESUME_AI = 'RESUME_AI',
  QUESTIONS_BANK = 'QUESTIONS_BANK',
  SALARY_CALCULATOR = 'SALARY_CALCULATOR',
  LINKEDIN_OPTIMIZER = 'LINKEDIN_OPTIMIZER',
  SETTINGS = 'SETTINGS'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface InterviewConfig {
  jobTitle: string;
  experienceLevel: string;
  companyName?: string;
}

export interface StatMetric {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  color: string;
}

export interface FeatureCardProps {
  title: string;
  description: string;
  colorClass: string;
  icon: React.ReactNode;
  onClick: () => void;
  image?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  plan: string;
  password?: string; // stored locally for demo purposes
  joinedDate?: string;
}