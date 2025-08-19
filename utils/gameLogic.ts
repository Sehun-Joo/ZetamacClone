import { Operation, Problem, GameSettings } from '../types/game';

export const DEFAULT_SETTINGS: GameSettings = {
  duration: 120, // 2 minutes
  operations: ['addition', 'subtraction', 'multiplication', 'division'],
  ranges: {
    addition: { min: 1, max: 20 },
    subtraction: { min: 1, max: 20 },
    multiplication: { min: 1, max: 12 },
    division: { min: 1, max: 12 },
  },
};

export function generateRandomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateProblem(settings: GameSettings): Problem {
  const operations = settings.operations;
  const operation = operations[Math.floor(Math.random() * operations.length)];
  const range = settings.ranges[operation];
  
  let operand1: number;
  let operand2: number;
  let answer: number;

  switch (operation) {
    case 'addition':
      operand1 = generateRandomNumber(range.min, range.max);
      operand2 = generateRandomNumber(range.min, range.max);
      answer = operand1 + operand2;
      break;
      
    case 'subtraction':
      operand1 = generateRandomNumber(range.min, range.max);
      operand2 = generateRandomNumber(range.min, operand1); // Ensure positive result
      answer = operand1 - operand2;
      break;
      
    case 'multiplication':
      operand1 = generateRandomNumber(range.min, range.max);
      operand2 = generateRandomNumber(range.min, range.max);
      answer = operand1 * operand2;
      break;
      
    case 'division':
      operand2 = generateRandomNumber(range.min, range.max);
      answer = generateRandomNumber(range.min, range.max);
      operand1 = operand2 * answer; // Ensure whole number result
      break;
      
    default:
      throw new Error(`Unknown operation: ${operation}`);
  }

  return {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    operation,
    operand1,
    operand2,
    answer,
    timeStarted: Date.now(),
  };
}

export function getOperationSymbol(operation: Operation): string {
  switch (operation) {
    case 'addition': return '+';
    case 'subtraction': return '-';
    case 'multiplication': return '×';
    case 'division': return '÷';
    default: return '?';
  }
}

export function formatProblem(problem: Problem): string {
  const symbol = getOperationSymbol(problem.operation);
  return `${problem.operand1} ${symbol} ${problem.operand2}`;
}

export function checkAnswer(problem: Problem, userAnswer: number): boolean {
  return problem.answer === userAnswer;
}

export function calculateScore(problems: Problem[]): {
  score: number;
  correctAnswers: number;
  totalAnswers: number;
  accuracy: number;
  averageTime: number;
} {
  const answeredProblems = problems.filter(p => p.userAnswer !== undefined);
  const correctAnswers = answeredProblems.filter(p => p.answer === p.userAnswer).length;
  const totalAnswers = answeredProblems.length;
  const accuracy = totalAnswers > 0 ? (correctAnswers / totalAnswers) * 100 : 0;
  
  const totalTime = answeredProblems.reduce((sum, p) => {
    return sum + ((p.timeAnswered || Date.now()) - p.timeStarted);
  }, 0);
  
  const averageTime = totalAnswers > 0 ? totalTime / totalAnswers : 0;
  const score = Math.round(correctAnswers * 100 + (totalAnswers > 0 ? (correctAnswers / totalAnswers) * 50 : 0));
  
  return {
    score,
    correctAnswers,
    totalAnswers,
    accuracy,
    averageTime,
  };
}