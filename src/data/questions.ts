import type { Question, SubjectCode, UnitCode } from '../types/ipas';

let runtimeQuestions: Question[] = [];
let questionById: Record<string, Question> = {};

export function setRuntimeQuestions(questions: Question[]): void {
  runtimeQuestions = [...questions];
  questionById = Object.fromEntries(runtimeQuestions.map((q) => [q.id, q]));
}

export function getAllQuestions(): Question[] {
  return runtimeQuestions;
}

export function getQuestionById(id: string): Question | undefined {
  return questionById[id];
}

export function shuffleItems<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getQuestionsBySubject(subject: SubjectCode): Question[] {
  return runtimeQuestions.filter((q) => q.subject === subject);
}

export function getQuestionsByUnit(unit: UnitCode): Question[] {
  return runtimeQuestions.filter((q) => q.unit === unit);
}

export function getQuestionsByRoundAndSubject(round: string, subject: SubjectCode): Question[] {
  return runtimeQuestions.filter((q) => q.round === round && q.subject === subject);
}

export function getAvailableRounds(): string[] {
  const counts = new Set<string>();
  for (const q of runtimeQuestions) {
    if (q.round) counts.add(q.round);
  }
  return Array.from(counts).sort((a, b) => {
    if (a === '學習指引') return 1;
    if (b === '學習指引') return -1;
    return b.localeCompare(a, 'zh-Hant');
  });
}

export function getCodeQuestions(subjects?: SubjectCode[]): Question[] {
  return runtimeQuestions.filter(
    (q) =>
      (q.questionType === 'code' || q.questionType === 'image') &&
      (!subjects || subjects.includes(q.subject))
  );
}

export function getImageQuestions(subjects?: SubjectCode[]): Question[] {
  return runtimeQuestions.filter(
    (q) => Boolean(q.imageUrl) && (!subjects || subjects.includes(q.subject))
  );
}
