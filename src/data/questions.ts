import type { Question, SubjectCode, UnitCode } from '../types/ipas';
import { L21_QUESTIONS } from './l21Questions';
import { L22_QUESTIONS } from './l22Questions';
import { L23_QUESTIONS } from './l23Questions';

export const ALL_QUESTIONS: Question[] = [
  ...L21_QUESTIONS,
  ...L22_QUESTIONS,
  ...L23_QUESTIONS
];

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export function shuffleItems<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getQuestionsBySubject(subject: SubjectCode): Question[] {
  return ALL_QUESTIONS.filter((q) => q.subject === subject);
}

export function getQuestionsByUnit(unit: UnitCode): Question[] {
  return ALL_QUESTIONS.filter((q) => q.unit === unit);
}

export function getCodeQuestions(subjects?: SubjectCode[]): Question[] {
  return ALL_QUESTIONS.filter(
    (q) => q.questionType === 'code' && (!subjects || subjects.includes(q.subject))
  );
}
