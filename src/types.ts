export type MoodType = '😊 ดี' | '😐 เฉย ๆ' | '😢 เศร้า' | '😣 เครียด';

export interface MoodLog {
  id: string;
  userId: string;
  username: string;
  mood: MoodType;
  note: string;
  createdAt: string;
}

export interface ProblemTree {
  id: string;
  userId: string;
  category: 'การเรียน' | 'การเงิน' | 'ความสัมพันธ์' | 'ความเครียดสะสม';
  problemStatement: string;
  rootCauses: string;
  effects: string;
  createdAt: string;
}

export interface AssessmentLog {
  id: string;
  userId: string;
  username: string;
  assessmentType: '2Q' | '9Q' | '8Q' | 'ST-5';
  score: number;
  resultStatus: string;
  fullAnswers: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  createdAt: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  messages: ChatMessage[];
  updatedAt: string;
}
