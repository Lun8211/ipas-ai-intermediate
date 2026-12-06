import type {
  ActivePracticeSession,
  ColorSchemePreference,
  ExamAttempt,
  QuestStageProgress,
  RealExamLog,
  TrackId,
  UserProgress
} from '../types/ipas';

const PROGRESS_KEY = 'ipas_l2_progress_v1';
const COLOR_SCHEME_KEY = 'ipas_l2_color_scheme';

export function getDefaultProgress(displayName = '中級備考學員'): UserProgress {
  return {
    profileName: displayName.slice(0, 40) || '中級備考學員',
    selectedTrack: 'machine-learning',
    targetExamDate: '',
    answeredStats: {},
    bookmarks: [],
    readGuideSubsections: [],
    flashcardStatus: {},
    questProgress: {},
    questTotalXp: 0,
    examAttempts: [],
    activePracticeSession: null,
    realExamLogs: []
  };
}

function normalizeProgress(rawObj: Partial<UserProgress> | null | undefined, fallbackName = '中級備考學員'): UserProgress {
  const defaults = getDefaultProgress(fallbackName);
  if (!rawObj || typeof rawObj !== 'object') return defaults;
  return {
    ...defaults,
    ...rawObj,
    profileName: (rawObj.profileName || fallbackName).slice(0, 40) || '中級備考學員',
    answeredStats: rawObj.answeredStats ?? {},
    bookmarks: Array.isArray(rawObj.bookmarks) ? rawObj.bookmarks : [],
    readGuideSubsections: Array.isArray(rawObj.readGuideSubsections) ? rawObj.readGuideSubsections : [],
    flashcardStatus: rawObj.flashcardStatus ?? {},
    questProgress: rawObj.questProgress ?? {},
    questTotalXp: Math.max(0, Math.round(Number(rawObj.questTotalXp) || 0)),
    examAttempts: Array.isArray(rawObj.examAttempts) ? rawObj.examAttempts : [],
    realExamLogs: Array.isArray(rawObj.realExamLogs) ? rawObj.realExamLogs : [],
    activePracticeSession: rawObj.activePracticeSession ?? null
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return getDefaultProgress();
    return normalizeProgress(JSON.parse(raw) as Partial<UserProgress>);
  } catch {
    return getDefaultProgress();
  }
}

export function hasLegacyGuestProgress(): boolean {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return (
      Object.keys(parsed.answeredStats ?? {}).length > 0 ||
      (parsed.examAttempts?.length ?? 0) > 0 ||
      (parsed.readGuideSubsections?.length ?? 0) > 0 ||
      Object.keys(parsed.flashcardStatus ?? {}).length > 0 ||
      (parsed.questTotalXp ?? 0) > 0
    );
  } catch {
    return false;
  }
}

export function loadLegacyGuestProgress(): UserProgress | null {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return null;
    return normalizeProgress(JSON.parse(raw) as Partial<UserProgress>);
  } catch {
    return null;
  }
}

export function loadUserCachedProgress(uid: string, fallbackName = '中級備考學員'): UserProgress {
  try {
    const raw = localStorage.getItem(`${PROGRESS_KEY}_u_${uid}`);
    if (!raw) return getDefaultProgress(fallbackName);
    return normalizeProgress(JSON.parse(raw) as Partial<UserProgress>, fallbackName);
  } catch {
    return getDefaultProgress(fallbackName);
  }
}

export function saveUserCachedProgress(uid: string, progress: UserProgress): void {
  try {
    localStorage.setItem(`${PROGRESS_KEY}_u_${uid}`, JSON.stringify(progress));
  } catch {
    // Ignore quota or storage restriction gracefully
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota or storage restriction gracefully
  }
}

export function clearProgress(displayName = '中級備考學員'): UserProgress {
  const fresh = getDefaultProgress(displayName);
  saveProgress(fresh);
  return fresh;
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(
    {
      schema: 'ipas-l2-progress-v1',
      exportedAt: new Date().toISOString(),
      data: progress
    },
    null,
    2
  );
}

export function parseImportedProgress(jsonText: string): UserProgress | null {
  try {
    const parsed = JSON.parse(jsonText) as { schema?: string; data?: Partial<UserProgress> };
    const candidate = parsed?.data ?? (parsed as Partial<UserProgress>);
    if (!candidate || typeof candidate !== 'object') return null;
    const defaults = getDefaultProgress();
    const validTracks: TrackId[] = ['data-analysis', 'machine-learning', 'all'];
    return {
      ...defaults,
      ...candidate,
      selectedTrack: validTracks.includes(candidate.selectedTrack as TrackId)
        ? (candidate.selectedTrack as TrackId)
        : defaults.selectedTrack,
      answeredStats: candidate.answeredStats ?? {},
      bookmarks: Array.isArray(candidate.bookmarks) ? candidate.bookmarks : [],
      readGuideSubsections: Array.isArray(candidate.readGuideSubsections) ? candidate.readGuideSubsections : [],
      flashcardStatus: candidate.flashcardStatus ?? {},
      questProgress: candidate.questProgress ?? {},
      examAttempts: Array.isArray(candidate.examAttempts) ? candidate.examAttempts : [],
      realExamLogs: Array.isArray(candidate.realExamLogs) ? candidate.realExamLogs : []
    };
  } catch {
    return null;
  }
}

export function recordQuestionAnswer(
  progress: UserProgress,
  questionId: string,
  answerIndex: number,
  isCorrect: boolean
): UserProgress {
  const prev = progress.answeredStats[questionId];
  const nextStat = {
    attempts: (prev?.attempts ?? 0) + 1,
    correctCount: (prev?.correctCount ?? 0) + (isCorrect ? 1 : 0),
    wrongCount: (prev?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
    lastAnswer: answerIndex,
    lastCorrect: isCorrect,
    lastAnsweredAt: new Date().toISOString()
  };
  return {
    ...progress,
    answeredStats: {
      ...progress.answeredStats,
      [questionId]: nextStat
    }
  };
}

export function toggleBookmark(progress: UserProgress, questionId: string): UserProgress {
  const exists = progress.bookmarks.includes(questionId);
  return {
    ...progress,
    bookmarks: exists
      ? progress.bookmarks.filter((id) => id !== questionId)
      : [...progress.bookmarks, questionId]
  };
}

export function updateActivePracticeSession(
  progress: UserProgress,
  session: ActivePracticeSession | null
): UserProgress {
  return {
    ...progress,
    activePracticeSession: session
  };
}

export function saveExamAttempt(progress: UserProgress, attempt: ExamAttempt): UserProgress {
  return {
    ...progress,
    examAttempts: [attempt, ...progress.examAttempts].slice(0, 60)
  };
}

export function saveQuestResult(
  progress: UserProgress,
  stageId: string,
  stars: number,
  scorePct: number,
  xpBonus: number
): UserProgress {
  const prev: QuestStageProgress = progress.questProgress[stageId] ?? {
    cleared: false,
    stars: 0,
    bestScore: 0,
    attempts: 0
  };
  const cleared = stars >= 1;
  const firstClear = cleared && !prev.cleared;
  const gainedXp = firstClear ? xpBonus : cleared ? Math.round(xpBonus * 0.25) : Math.round(xpBonus * 0.1);
  return {
    ...progress,
    questTotalXp: progress.questTotalXp + gainedXp,
    questProgress: {
      ...progress.questProgress,
      [stageId]: {
        cleared: prev.cleared || cleared,
        stars: Math.max(prev.stars, stars),
        bestScore: Math.max(prev.bestScore, scorePct),
        attempts: prev.attempts + 1
      }
    }
  };
}

export function addRealExamLog(progress: UserProgress, log: RealExamLog): UserProgress {
  return {
    ...progress,
    realExamLogs: [log, ...progress.realExamLogs]
  };
}

export function deleteRealExamLog(progress: UserProgress, id: string): UserProgress {
  return {
    ...progress,
    realExamLogs: progress.realExamLogs.filter((l) => l.id !== id)
  };
}

// Color Scheme Management (Modern Web Guidance dark-mode-toggle)
export function getStoredColorScheme(): ColorSchemePreference {
  try {
    const v = localStorage.getItem(COLOR_SCHEME_KEY);
    if (v === 'light' || v === 'dark') return v;
  } catch {
    // ignore
  }
  return 'system';
}

export function applyColorScheme(pref: ColorSchemePreference): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (pref === 'system') {
    try {
      localStorage.removeItem(COLOR_SCHEME_KEY);
    } catch {
      // ignore
    }
    if (meta) meta.content = 'light dark';
  } else {
    try {
      localStorage.setItem(COLOR_SCHEME_KEY, pref);
    } catch {
      // ignore
    }
    if (meta) meta.content = pref;
  }
}
