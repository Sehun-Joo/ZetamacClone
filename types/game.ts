export type Operation = 'addition' | 'subtraction' | 'multiplication' | 'division';

export interface GameSettings {
  duration: number; // in seconds
  operations: Operation[];
  ranges: {
    addition: { min: number; max: number };
    subtraction: { min: number; max: number };
    multiplication: { min: number; max: number };
    division: { min: number; max: number };
  };
}

export interface Problem {
  id: string;
  operation: Operation;
  operand1: number;
  operand2: number;
  answer: number;
  userAnswer?: number;
  timeStarted: number;
  timeAnswered?: number;
}

export interface GameState {
  isPlaying: boolean;
  isPaused: boolean;
  currentProblem: Problem | null;
  problems: Problem[];
  score: number;
  correctAnswers: number;
  totalAnswers: number;
  timeRemaining: number;
  gameStartTime: number;
}

export interface GameStats {
  id: string;
  date: number;
  duration: number;
  score: number;
  correctAnswers: number;
  totalAnswers: number;
  accuracy: number;
  averageTime: number;
  settings: GameSettings;
}