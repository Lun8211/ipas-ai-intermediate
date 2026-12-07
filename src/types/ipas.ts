export type SubjectCode = 'L21' | 'L22' | 'L23';

export type TrackId = 'data-analysis' | 'machine-learning' | 'all';

export type UnitCode =
  | 'L211'
  | 'L212'
  | 'L213'
  | 'L221'
  | 'L222'
  | 'L223'
  | 'L224'
  | 'L231'
  | 'L232'
  | 'L233'
  | 'L234';

export type QuestionType = 'scenario' | 'code' | 'calculation' | 'concept' | 'governance' | 'image';
export type QuestionSource = 'past-exam' | 'study-guide';
export type DifficultyLevel = 'basic' | 'intermediate' | 'hard';

export interface Question {
  id: string;
  subject: SubjectCode;
  unit: UnitCode;
  indicator: string;
  source: QuestionSource;
  round: string;
  chapter: string;
  topic: string;
  questionType: QuestionType;
  difficulty: DifficultyLevel;
  stem: string;
  codeSnippet?: string;
  imageUrl?: string;
  options: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  explanation: string;
  keyTakeaway?: string;
}

export interface ConceptCard {
  id: string;
  level: string;
  subject: SubjectCode;
  subjectLabel: string;
  chapter: string;
  title: string;
  body: string;
}

export interface ExamDatesData {
  note: string;
  pass: string;
  brochure: string;
  exams: {
    初級: string[];
    中級: string[];
  };
  after: Record<string, { score: string; cert: string }>;
}

export interface RemoteBankMeta {
  title: string;
  note: string;
  defaultTimeLimitMin: number;
  guides: Partial<Record<SubjectCode, string>>;
}

export interface RemoteBankData {
  meta: RemoteBankMeta;
  questions: Question[];
  concepts: ConceptCard[];
  examDates: ExamDatesData | null;
  fetchedAt: string;
  fromCache: boolean;
}

export interface GuideTable {
  headers: string[];
  rows: string[][];
}

export interface GuideSubsection {
  id: string;
  indicatorCode: string;
  title: string;
  summary: string;
  bullets: string[];
  table?: GuideTable;
  mnemonic?: string;
  codeExample?: string;
  trapWarning?: string;
}

export interface StudyUnitGuide {
  unit: UnitCode;
  subject: SubjectCode;
  title: string;
  subtitle: string;
  subsections: GuideSubsection[];
}

export interface Flashcard {
  id: string;
  subject: SubjectCode;
  unit: UnitCode;
  indicator: string;
  termZh: string;
  termEn: string;
  definition: string;
  examContext: string;
}

export type QuestChallenge =
  | {
      id: string;
      kind: 'mcq' | 'code';
      prompt: string;
      codeSnippet?: string;
      options: [string, string, string, string];
      answerIndex: 0 | 1 | 2 | 3;
      explanation: string;
    }
  | {
      id: string;
      kind: 'order';
      prompt: string;
      steps: string[]; // shuffled at runtime; this order is canonical
      explanation: string;
    }
  | {
      id: string;
      kind: 'match';
      prompt: string;
      pairs: { left: string; right: string }[];
      explanation: string;
    };

export interface QuestStage {
  id: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  subjectScope: string;
  isBoss?: boolean;
  xpReward: number;
  badgeName: string;
  cheatsheet: string[];
  challenges: QuestChallenge[];
}

export interface QuestionAttemptStat {
  attempts: number;
  correctCount: number;
  wrongCount: number;
  lastAnswer: number;
  lastCorrect: boolean;
  lastAnsweredAt: string;
}

export interface ExamAttempt {
  id: string;
  mode: 'formal' | 'mock';
  packId?: string;
  title: string;
  subject: SubjectCode;
  questionIds: string[];
  answers: Record<string, number>;
  flaggedIds: string[];
  score: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  durationSec: number;
  tabLeaves: number;
  submissionType: 'manual' | 'timeout' | 'fullscreen-violation';
  createdAt: string;
}

export interface ActivePracticeSession {
  title: string;
  filterLabel: string;
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, number>;
  updatedAt: string;
}

export interface QuestStageProgress {
  cleared: boolean;
  stars: number; // 0..3
  bestScore: number;
  attempts: number;
}

export interface RealExamLog {
  id: string;
  sessionLabel: string;
  track: 'data-analysis' | 'machine-learning';
  l21Score: number | null;
  electiveScore: number | null;
  examDate: string;
  note: string;
}

export interface UserProgress {
  profileName: string;
  selectedTrack: TrackId;
  targetExamDate: string;
  answeredStats: Record<string, QuestionAttemptStat>;
  bookmarks: string[];
  readGuideSubsections: string[];
  flashcardStatus: Record<string, 'mastered' | 'weak'>;
  questProgress: Record<string, QuestStageProgress>;
  questTotalXp: number;
  examAttempts: ExamAttempt[];
  activePracticeSession: ActivePracticeSession | null;
  realExamLogs: RealExamLog[];
}

export type AccountRole = 'admin' | 'student';
export type AccountStatus = 'pending' | 'approved' | 'rejected' | 'disabled';

export interface UserAccountDoc {
  uid: string;
  email: string;
  displayName: string;
  role: AccountRole;
  status: AccountStatus;
  applicationNote: string;
  createdAt: string;
  updatedAt: string;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
  totalAnswered?: number;
  overallReadiness?: number;
  examCount?: number;
  lastActiveAt?: string;
}

export type AppView =
  | 'dashboard'
  | 'practice'
  | 'exam-hub'
  | 'exam-runner'
  | 'exam-review'
  | 'study-guide'
  | 'flashcards'
  | 'quests'
  | 'labs'
  | 'question-bank'
  | 'analytics'
  | 'admin';

export type ColorSchemePreference = 'system' | 'light' | 'dark';
