import { EXAM_RULES, getTrackSubjects, getUnitsByTrack, UNITS } from '../data/curriculum';
import { FLASHCARDS } from '../data/flashcards';
import { getAllQuestions, getQuestionsByUnit } from '../data/questions';
import { QUEST_STAGES } from '../data/quests';
import { STUDY_GUIDES } from '../data/studyGuide';
import type { SubjectCode, TrackId, UnitCode, UserProgress } from '../types/ipas';

export interface UnitReadinessMetric {
  unit: UnitCode;
  subject: SubjectCode;
  title: string;
  totalQuestions: number;
  answeredUnique: number;
  totalAttempts: number;
  correctAttempts: number;
  accuracyPct: number;
  mastered: boolean;
  unitCompletionPct: number;
  /** Exact consecutive correct answers needed to raise cumulative accuracy to >= 80% */
  streakNeededFor80: number;
  /** Remaining unique questions needed to reach target question count */
  questionsNeeded: number;
}

export interface ReadinessBreakdown {
  overallScore: number; // 0..100
  pillars: {
    guide: { pct: number; weighted: number; maxWeight: 15; readCount: number; totalCount: number };
    units: { pct: number; weighted: number; maxWeight: 25; masteredCount: number; totalUnits: number; details: UnitReadinessMetric[] };
    quests: { pct: number; weighted: number; maxWeight: 15; clearedCount: number; totalStages: number; totalStars: number; maxStars: number };
    flashcards: { pct: number; weighted: number; maxWeight: 10; masteredCount: number; weakCount: number; totalCount: number };
    mock: { pct: number; weighted: number; maxWeight: 15; attempts: number; avgScore: number };
    formal: { pct: number; weighted: number; maxWeight: 20; attempts: number; l21Best: number | null; electiveBest: number | null; certified: boolean };
  };
}

export function getConsecutiveNeededForTarget(correct: number, total: number, targetRatio = 0.8): number {
  if (total === 0) return 0;
  if (correct / total >= targetRatio) return 0;
  // (c + x) / (n + x) >= 0.8 => c + x >= 0.8n + 0.8x => 0.2x >= 0.8n - c => x >= 4n - 5c
  const needed = Math.ceil((targetRatio * total - correct) / (1 - targetRatio));
  return Math.max(1, needed);
}

export function computeUnitReadiness(progress: UserProgress, unitCode: UnitCode): UnitReadinessMetric {
  const unitMeta = UNITS.find((u) => u.code === unitCode) ?? UNITS[0];
  const unitQuestions = getQuestionsByUnit(unitCode);
  const targetThreshold = Math.min(10, unitQuestions.length);

  let answeredUnique = 0;
  let totalAttempts = 0;
  let correctAttempts = 0;

  for (const q of unitQuestions) {
    const st = progress.answeredStats[q.id];
    if (st && st.attempts > 0) {
      answeredUnique += 1;
      totalAttempts += st.attempts;
      correctAttempts += st.correctCount;
    }
  }

  const accuracyPct = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 1000) / 10 : 0;
  const volumeRatio = Math.min(1, answeredUnique / Math.max(1, targetThreshold));
  const accRatio = totalAttempts > 0 ? Math.min(1, accuracyPct / 80) : 0;
  const mastered = targetThreshold > 0 && answeredUnique >= targetThreshold && accuracyPct >= 80;
  const unitCompletionPct = Math.round((volumeRatio * 0.45 + accRatio * 0.55) * 1000) / 10;

  return {
    unit: unitCode,
    subject: unitMeta.subject,
    title: unitMeta.title,
    totalQuestions: unitQuestions.length,
    answeredUnique,
    totalAttempts,
    correctAttempts,
    accuracyPct,
    mastered,
    unitCompletionPct,
    streakNeededFor80: getConsecutiveNeededForTarget(correctAttempts, totalAttempts, 0.8),
    questionsNeeded: Math.max(0, targetThreshold - answeredUnique)
  };
}

export function computeOverallReadiness(progress: UserProgress): ReadinessBreakdown {
  const activeSubjects = getTrackSubjects(progress.selectedTrack);
  const activeUnits = getUnitsByTrack(progress.selectedTrack);
  const activeUnitCodes = activeUnits.map((u) => u.code);

  // 1. Study Guide (15%)
  const guideSubsections = STUDY_GUIDES.filter((g) => activeSubjects.includes(g.subject)).flatMap(
    (g) => g.subsections
  );
  const readCount = guideSubsections.filter((s) => progress.readGuideSubsections.includes(s.id)).length;
  const guidePct = guideSubsections.length > 0 ? Math.round((readCount / guideSubsections.length) * 100) : 0;

  // 2. Unit Practice (25%)
  const unitDetails = activeUnitCodes.map((code) => computeUnitReadiness(progress, code));
  const masteredCount = unitDetails.filter((d) => d.mastered).length;
  const unitsAvgPct =
    unitDetails.length > 0
      ? unitDetails.reduce((acc, d) => acc + d.unitCompletionPct, 0) / unitDetails.length
      : 0;
  const unitsPct = Math.round(unitsAvgPct);

  // 3. Quests (15%)
  const totalStages = QUEST_STAGES.length;
  const maxStars = totalStages * 3;
  const clearedCount = QUEST_STAGES.filter((s) => progress.questProgress[s.id]?.cleared).length;
  const totalStars = QUEST_STAGES.reduce((acc, s) => acc + (progress.questProgress[s.id]?.stars ?? 0), 0);
  const questsPct = Math.round(((clearedCount / totalStages) * 0.65 + (totalStars / maxStars) * 0.35) * 100);

  // 4. Flashcards (10%)
  const activeCards = FLASHCARDS.filter((c) => activeSubjects.includes(c.subject));
  const masteredCards = activeCards.filter((c) => progress.flashcardStatus[c.id] === 'mastered').length;
  const weakCards = activeCards.filter((c) => progress.flashcardStatus[c.id] === 'weak').length;
  const flashcardsPct = activeCards.length > 0 ? Math.round((masteredCards / activeCards.length) * 100) : 0;

  // 5. Mock Exams (15%)
  const mockAttempts = progress.examAttempts.filter((a) => a.mode === 'mock');
  const mockAvg =
    mockAttempts.length > 0
      ? Math.round(mockAttempts.reduce((acc, a) => acc + a.score, 0) / mockAttempts.length)
      : 0;
  const mockPct = mockAttempts.length > 0 ? Math.min(100, Math.round((mockAvg / 75) * 100)) : 0;

  // 6. Formal Exams (20%) — evaluates strict iPAS 中級 dual-subject >= 70 rule
  const formalAttempts = progress.examAttempts.filter((a) => a.mode === 'formal');
  const bestFor = (sub: SubjectCode): number | null => {
    const scores = formalAttempts.filter((a) => a.subject === sub).map((a) => a.score);
    return scores.length > 0 ? Math.max(...scores) : null;
  };
  const l21Best = bestFor('L21');
  const electiveSub: SubjectCode = progress.selectedTrack === 'data-analysis' ? 'L22' : 'L23';
  const electiveBest = bestFor(electiveSub);
  const certified =
    l21Best !== null &&
    electiveBest !== null &&
    l21Best >= EXAM_RULES.passingScore &&
    electiveBest >= EXAM_RULES.passingScore;
  const formalPct = Math.round(
    (((l21Best ?? 0) >= 70 ? 1 : (l21Best ?? 0) / 70) * 0.5 +
      ((electiveBest ?? 0) >= 70 ? 1 : (electiveBest ?? 0) / 70) * 0.5) *
      100
  );

  const guideW = Math.round((guidePct / 100) * 15 * 10) / 10;
  const unitsW = Math.round((unitsPct / 100) * 25 * 10) / 10;
  const questsW = Math.round((questsPct / 100) * 15 * 10) / 10;
  const flashcardsW = Math.round((flashcardsPct / 100) * 10 * 10) / 10;
  const mockW = Math.round((mockPct / 100) * 15 * 10) / 10;
  const formalW = Math.round((formalPct / 100) * 20 * 10) / 10;

  return {
    overallScore: Math.round(guideW + unitsW + questsW + flashcardsW + mockW + formalW),
    pillars: {
      guide: { pct: guidePct, weighted: guideW, maxWeight: 15, readCount, totalCount: guideSubsections.length },
      units: {
        pct: unitsPct,
        weighted: unitsW,
        maxWeight: 25,
        masteredCount,
        totalUnits: activeUnits.length,
        details: unitDetails
      },
      quests: {
        pct: questsPct,
        weighted: questsW,
        maxWeight: 15,
        clearedCount,
        totalStages,
        totalStars,
        maxStars
      },
      flashcards: {
        pct: flashcardsPct,
        weighted: flashcardsW,
        maxWeight: 10,
        masteredCount: masteredCards,
        weakCount: weakCards,
        totalCount: activeCards.length
      },
      mock: { pct: mockPct, weighted: mockW, maxWeight: 15, attempts: mockAttempts.length, avgScore: mockAvg },
      formal: {
        pct: formalPct,
        weighted: formalW,
        maxWeight: 20,
        attempts: formalAttempts.length,
        l21Best,
        electiveBest,
        certified
      }
    }
  };
}

export interface DualCertStatus {
  status: 'certified' | 'single-retained' | 'not-passed' | 'incomplete';
  headline: string;
  detail: string;
  certificateName: string;
}

export function evaluateIntermediateCertification(
  track: TrackId,
  l21Score: number | null,
  electiveScore: number | null
): DualCertStatus {
  const effectiveTrack = track === 'data-analysis' ? 'data-analysis' : 'machine-learning';
  const certificateName =
    effectiveTrack === 'data-analysis'
      ? 'iPAS AI應用規劃師（數據分析）中級證書'
      : 'iPAS AI應用規劃師（機器學習）中級證書';
  const electiveLabel = effectiveTrack === 'data-analysis' ? '科目二（L22 大數據）' : '科目三（L23 機器學習）';

  if (l21Score === null && electiveScore === null) {
    return {
      status: 'incomplete',
      headline: '尚未完成兩科測驗',
      detail: `中級無平均及格制，須「科目一（L21）」與「${electiveLabel}」各自獨立達 70 分（含）以上方可發證。`,
      certificateName
    };
  }

  if (l21Score !== null && electiveScore !== null) {
    const l21Pass = l21Score >= 70;
    const elecPass = electiveScore >= 70;
    if (l21Pass && elecPass) {
      return {
        status: 'certified',
        headline: '🎉 恭喜達成中級雙科發證標準！',
        detail: `兩科均獨立達 70 分以上（L21: ${l21Score} 分、${electiveLabel}: ${electiveScore} 分），符合「${certificateName}」授證條件！`,
        certificateName
      };
    }
    if (l21Pass || elecPass) {
      const passedName = l21Pass ? '科目一（L21）' : electiveLabel;
      const failedName = l21Pass ? electiveLabel : '科目一（L21）';
      return {
        status: 'single-retained',
        headline: `📌 單科及格（可保留 ${EXAM_RULES.singleSubjectRetentionYears} 年），尚未取證`,
        detail: `注意：中級不採兩科平均制！雖然 ${passedName} 已達 70 分並可保留成績 3 年，但 ${failedName} 未達 70 分，仍須補考通過該科後方能發證。`,
        certificateName
      };
    }
    return {
      status: 'not-passed',
      headline: '⚠️ 兩科皆未達 70 分及格門檻',
      detail: '建議先透過「弱點加強」與「單元精熟分析」找出失分指標，目標各科獨立衝刺 75 分以上。',
      certificateName
    };
  }

  const singleScore = (l21Score ?? electiveScore) as number;
  const doneLabel = l21Score !== null ? '科目一（L21）' : electiveLabel;
  const todoLabel = l21Score !== null ? electiveLabel : '科目一（L21）';
  if (singleScore >= 70) {
    return {
      status: 'single-retained',
      headline: `✅ ${doneLabel} 已達 ${singleScore} 分（可保留 3 年），尚待完成 ${todoLabel}`,
      detail: `中級兩科須各自獨立 ≥ 70 分，請接著完成 ${todoLabel} 正式測驗以檢驗整體發證資格。`,
      certificateName
    };
  }
  return {
    status: 'incomplete',
    headline: `${doneLabel} 為 ${singleScore} 分（未達 70 分），尚待完成 ${todoLabel}`,
    detail: `中級無平均補救機制（即便另一科考 95 分也無法補足），請再加強 ${doneLabel} 後重新應試。`,
    certificateName
  };
}

export function getQuestTitle(xp: number): string {
  if (xp >= 1200) return 'iPAS 中級 AI 規劃統帥';
  if (xp >= 800) return '資深機器學習架構師';
  if (xp >= 450) return '企業 AI 專案顧問';
  if (xp >= 150) return '中級進階實戰手';
  return '初級認證晉級生';
}

export function getWeakQuestionIds(progress: UserProgress, track: TrackId): string[] {
  const subs = getTrackSubjects(track);
  return getAllQuestions().filter((q) => subs.includes(q.subject))
    .map((q) => {
      const st = progress.answeredStats[q.id];
      if (!st || st.wrongCount === 0) return null;
      const errRate = st.wrongCount / Math.max(1, st.attempts);
      const priority = (st.lastCorrect ? 0 : 10) + errRate * 5 + st.wrongCount;
      return { id: q.id, priority };
    })
    .filter((x): x is { id: string; priority: number } => x !== null)
    .sort((a, b) => b.priority - a.priority)
    .map((x) => x.id);
}
