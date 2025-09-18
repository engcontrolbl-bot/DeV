
export interface MCQ {
  id: string;
  question: string;
  options: string[];
  answer: number; // index of the correct option
  explanation?: string;
}

export interface Chapter {
  id: number;
  title: string;
  totalQuestions: number;
}

export interface UserProgress {
  [questionId: string]: {
    attempted: boolean;
    correct: boolean;
  };
}

export interface TestResult {
  id: string;
  chapterId: number;
  chapterTitle: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  timeTaken: number; // in seconds
  date: string;
}

export interface Bookmark {
  [questionId: string]: boolean;
}

export interface PdfStore {
  [chapterId: number]: string; // base64 encoded PDF data
}
