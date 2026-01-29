export type Language = 'fr' | 'ar';

export enum QuestionType {
  SelectOne = 'select_one',
  SelectMultiple = 'select_multiple',
}

export interface Option {
  name: string;
  labelFr: string;
  labelAr: string;
}

export interface Question {
  id: string;
  name: string; // The variable name in XLSForm
  type: QuestionType;
  labelFr: string;
  labelAr: string;
  options: Option[];
  correctAnswer: string | string[]; // name or array of names
  points: number;
  relevant?: string; // Skip logic expression
}

export interface StudentSubmission {
  studentName?: string;
  phoneNumber: string;
  answers: Record<string, string | string[]>;
  score: number;
  totalPoints: number;
}