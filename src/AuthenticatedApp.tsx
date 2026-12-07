import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { signOut, type User } from 'firebase/auth';
import { Header } from './components/Header';
import { getUnitMeta } from './data/curriculum';
import {
  getAllQuestions,
  getQuestionById,
  getQuestionsByUnit,
  setRuntimeQuestions,
  shuffleItems
} from './data/questions';
import { fetchRemoteBank } from './data/remoteBank';
import { auth } from './lib/firebase';
import type {
  ActivePracticeSession,
  AppView,
  ColorSchemePreference,
  ExamAttempt,
  RealExamLog,
  RemoteBankData,
  SubjectCode,
  TrackId,
  UnitCode,
  UserAccountDoc,
  UserProgress
} from './types/ipas';
import { trackAppView } from './utils/analytics';
import { loadCloudProgress, saveCloudProgress, subscribeAllUsers } from './utils/cloudSync';
import { computeOverallReadiness } from './utils/scoring';
import {
  addRealExamLog,
  deleteRealExamLog,
  getDefaultProgress,
  recordQuestionAnswer,
  saveExamAttempt,
  saveQuestResult,
  saveUserCachedProgress,
  toggleBookmark,
  updateActivePracticeSession
} from './utils/storage';
import { DashboardView } from './views/DashboardView';

const PracticeView = lazy(() =>
  import('./views/PracticeView').then((m) => ({ default: m.PracticeView }))
);
const ExamHubView = lazy(() =>
  import('./views/ExamHubView').then((m) => ({ default: m.ExamHubView }))
);
const ExamRunnerView = lazy(() =>
  import('./views/ExamRunnerView').then((m) => ({ default: m.ExamRunnerView }))
);
const ExamReviewView = lazy(() =>
  import('./views/ExamReviewView').then((m) => ({ default: m.ExamReviewView }))
);
const StudyGuideView = lazy(() =>
  import('./views/StudyGuideView').then((m) => ({ default: m.StudyGuideView }))
);
const FlashcardView = lazy(() =>
  import('./views/FlashcardView').then((m) => ({ default: m.FlashcardView }))
);
const QuestView = lazy(() =>
  import('./views/QuestView').then((m) => ({ default: m.QuestView }))
);
const LabsView = lazy(() =>
  import('./views/LabsView').then((m) => ({ default: m.LabsView }))
);
const QuestionBankView = lazy(() =>
  import('./views/QuestionBankView').then((m) => ({ default: m.QuestionBankView }))
);
const AnalyticsView = lazy(() =>
  import('./views/AnalyticsView').then((m) => ({ default: m.AnalyticsView }))
);
const AdminView = lazy(() =>
  import('./views/AdminView').then((m) => ({ default: m.AdminView }))
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);

const CLOUD_SAVE_DEBOUNCE_MS = 8000;

interface AuthenticatedAppProps {
  isGuest?: boolean;
  firebaseUser: User | null;
  account: UserAccountDoc;
  colorScheme: ColorSchemePreference;
  onChangeColorScheme: (pref: ColorSchemePreference) => void;
  onExitGuest?: (targetTab?: 'login' | 'apply') => void;
}

export function AuthenticatedApp({
  isGuest = false,
  firebaseUser,
  account,
  colorScheme,
  onChangeColorScheme,
  onExitGuest
}: AuthenticatedAppProps) {
  const [progress, setProgress] = useState<UserProgress>(() =>
    getDefaultProgress(account.displayName)
  );
  const [progressLoading, setProgressLoading] = useState<boolean>(() => !isGuest);
  const [remoteBank, setRemoteBank] = useState<RemoteBankData | null>(null);
  const [bankLoading, setBankLoading] = useState<boolean>(true);
  const [refreshingBank, setRefreshingBank] = useState<boolean>(false);
  const [bankError, setBankError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'saving' | 'saved' | 'error' | 'guest'>(() =>
    isGuest ? 'guest' : 'idle'
  );
  const [allUsers, setAllUsers] = useState<UserAccountDoc[]>([]);

  const loadedUidRef = useRef<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const lastSavedProgressRef = useRef<UserProgress | null>(null);
  const hasPendingCloudSaveRef = useRef<boolean>(false);
  const latestProgressRef = useRef<UserProgress>(progress);
  latestProgressRef.current = progress;

  const [view, setView] = useState<AppView>('dashboard');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [guideInitialUnit, setGuideInitialUnit] = useState<UnitCode | 'overview'>('overview');
  const [labInitialTab, setLabInitialTab] = useState<number>(0);

  const [activePractice, setActivePractice] = useState<ActivePracticeSession | null>(null);
  const [activeExamConfig, setActiveExamConfig] = useState<{
    mode: 'formal' | 'mock';
    packId?: string;
    title: string;
    subject: SubjectCode;
    questionIds: string[];
    durationMinutes: number;
    enforceFullscreen: boolean;
  } | null>(null);
  const [reviewAttempt, setReviewAttempt] = useState<ExamAttempt | null>(null);

  const flushCloudSave = useCallback(async (uid: string, data: UserProgress) => {
    if (isGuest || loadedUidRef.current !== uid) return;
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    lastSavedProgressRef.current = data;
    hasPendingCloudSaveRef.current = false;
    setSyncStatus('saving');
    try {
      const readiness = computeOverallReadiness(data);
      await saveCloudProgress(uid, data, {
        totalAnswered: Object.keys(data.answeredStats).length,
        overallReadiness: readiness.overallScore,
        examCount: data.examAttempts.length
      });
      setSyncStatus('saved');
    } catch {
      hasPendingCloudSaveRef.current = true;
      setSyncStatus('error');
    }
  }, [isGuest]);

  // Load user's cloud progress on login/user change before enabling auto-save
  useEffect(() => {
    let cancelled = false;
    loadedUidRef.current = null;
    lastSavedProgressRef.current = null;
    hasPendingCloudSaveRef.current = false;
    setActivePractice(null);
    setActiveExamConfig(null);
    setReviewAttempt(null);
    setView('dashboard');

    if (isGuest || !firebaseUser) {
      const freshGuest = getDefaultProgress(account.displayName);
      lastSavedProgressRef.current = freshGuest;
      setProgress(freshGuest);
      setSyncStatus('guest');
      setProgressLoading(false);
      return;
    }

    setProgressLoading(true);
    const uid = firebaseUser.uid;
    void loadCloudProgress(uid, account.displayName)
      .then((cloudProg) => {
        if (cancelled) return;
        loadedUidRef.current = uid;
        lastSavedProgressRef.current = cloudProg;
        hasPendingCloudSaveRef.current = false;
        setProgress(cloudProg);
        setSyncStatus('saved');
      })
      .catch(() => {
        if (cancelled) return;
        loadedUidRef.current = uid;
        setSyncStatus('error');
      })
      .finally(() => {
        if (!cancelled) {
          setProgressLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isGuest, firebaseUser, account.displayName]);

  const loadBank = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) setRefreshingBank(true);
    else setBankLoading(true);
    setBankError(null);
    try {
      const data = await fetchRemoteBank(forceRefresh);
      setRuntimeQuestions(data.questions);
      setRemoteBank(data);
    } catch (err) {
      setBankError((err as Error)?.message ?? '公開題庫載入失敗，請檢查網路後重試。');
    } finally {
      setBankLoading(false);
      setRefreshingBank(false);
    }
  }, []);

  useEffect(() => {
    void loadBank(false);
  }, [loadBank]);

  // Track SPA view transitions in Google Analytics 4 (no PII sent)
  useEffect(() => {
    trackAppView(view, isGuest);
  }, [view, isGuest]);

  // Admin-only live subscription on all user accounts
  useEffect(() => {
    if (isGuest || account.role !== 'admin' || account.status !== 'approved') {
      setAllUsers([]);
      return;
    }
    const unsub = subscribeAllUsers((list) => setAllUsers(list));
    return () => unsub();
  }, [isGuest, account.role, account.status]);

  // Debounced auto-save to Firestore whenever progress updates (disabled in guest mode)
  useEffect(() => {
    if (isGuest || !firebaseUser) return;
    if (progressLoading || account.status !== 'approved') return;
    if (loadedUidRef.current !== firebaseUser.uid) return;
    if (progress === lastSavedProgressRef.current) return;

    saveUserCachedProgress(firebaseUser.uid, progress);
    hasPendingCloudSaveRef.current = true;
    setSyncStatus('saving');

    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    const uid = firebaseUser.uid;
    saveTimerRef.current = window.setTimeout(() => {
      void flushCloudSave(uid, latestProgressRef.current);
    }, CLOUD_SAVE_DEBOUNCE_MS);

    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [isGuest, progress, progressLoading, firebaseUser, account.status, flushCloudSave]);

  // Flush pending cloud save immediately when hiding tab or leaving page
  useEffect(() => {
    if (isGuest || !firebaseUser) return;
    const uid = firebaseUser.uid;
    const flushIfPending = () => {
      if (
        hasPendingCloudSaveRef.current &&
        !progressLoading &&
        account.status === 'approved' &&
        loadedUidRef.current === uid
      ) {
        void flushCloudSave(uid, latestProgressRef.current);
      }
    };
    const handleVisibility = () => {
      if (document.hidden) {
        flushIfPending();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', flushIfPending);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', flushIfPending);
    };
  }, [isGuest, progressLoading, firebaseUser, account.status, flushCloudSave]);

  // Flush pending cloud save immediately when returning to dashboard
  useEffect(() => {
    if (
      view === 'dashboard' &&
      !isGuest &&
      firebaseUser &&
      hasPendingCloudSaveRef.current &&
      !progressLoading &&
      account.status === 'approved' &&
      loadedUidRef.current === firebaseUser.uid
    ) {
      void flushCloudSave(firebaseUser.uid, latestProgressRef.current);
    }
  }, [view, isGuest, firebaseUser, progressLoading, account.status, flushCloudSave]);

  const handleLogout = async () => {
    if (isGuest || !firebaseUser) {
      onExitGuest?.('login');
      return;
    }
    if (hasPendingCloudSaveRef.current && !progressLoading && account.status === 'approved') {
      await flushCloudSave(firebaseUser.uid, latestProgressRef.current);
    }
    await signOut(auth);
  };

  const isAdmin = !isGuest && account.role === 'admin';
  const pendingCount = allUsers.filter((u) => u.status === 'pending').length;

  const handleStartPractice = (config: { title: string; filterLabel: string; questionIds: string[] }) => {
    const randomizedIds = shuffleItems(config.questionIds);
    const session: ActivePracticeSession = {
      title: config.title,
      filterLabel: config.filterLabel,
      questionIds: randomizedIds,
      currentIndex: 0,
      answers: {},
      updatedAt: new Date().toISOString()
    };
    setActivePractice(session);
    setProgress((p) => updateActivePracticeSession(p, session));
    setView('practice');
  };

  const handleResumePractice = () => {
    if (!progress.activePracticeSession) return;
    setActivePractice(progress.activePracticeSession);
    setView('practice');
  };

  const handlePracticeUnit = (unit: UnitCode) => {
    const meta = getUnitMeta(unit);
    const qs = getQuestionsByUnit(unit);
    handleStartPractice({
      title: meta.title,
      filterLabel: `${meta.subject} 單元練習`,
      questionIds: qs.map((q) => q.id)
    });
  };

  const handleOpenGuideUnit = (unit: UnitCode) => {
    setGuideInitialUnit(unit);
    setView('study-guide');
  };

  const handleOpenLab = (tabIdx: number) => {
    setLabInitialTab(tabIdx);
    setView('labs');
  };

  const handleExamSubmit = (attempt: ExamAttempt) => {
    setProgress((prev) => {
      let next = saveExamAttempt(prev, attempt);
      for (const qid of attempt.questionIds) {
        const chosen = attempt.answers[qid];
        const q = getQuestionById(qid);
        if (chosen !== undefined && q) {
          next = recordQuestionAnswer(next, qid, chosen, chosen === q.answerIndex);
        }
      }
      if (!isGuest && firebaseUser) {
        void flushCloudSave(firebaseUser.uid, next);
      }
      return next;
    });
    setActiveExamConfig(null);
    setReviewAttempt(attempt);
    setView('exam-review');
  };

  const subHeaderMeta = (() => {
    switch (view) {
      case 'practice':
        return {
          title: activePractice?.title ?? '單元刷題練習',
          detail: activePractice?.filterLabel
        };
      case 'exam-hub':
        return { title: '正式體驗考區 & 模擬測驗', detail: '比照經濟部 iPAS 中級 CBT 規格（50題/90分鐘/70分獨立及格）' };
      case 'exam-runner':
        return { title: activeExamConfig?.title ?? '模擬測驗進行中', detail: '限時作答，交卷後統一計分並提供解析' };
      case 'exam-review':
        return { title: reviewAttempt?.title ?? '成績分析與解析', detail: '中級發證判定與逐題檢討' };
      case 'study-guide':
        return { title: '學習指南', detail: '依 iPAS 中級 11 大能力指標整理之重點、口訣與 Python 速查' };
      case 'flashcards':
        return {
          title: '名詞閃卡與每日觀念卡',
          detail: `66 張術語閃卡 ＋ ${remoteBank?.concepts.length ?? 0} 張公開觀念卡`
        };
      case 'quests':
        return { title: '中級知識闖關地圖', detail: '情境判斷 · 管線排序 · 配對 · 程式追蹤挑戰' };
      case 'labs':
        return { title: '互動實驗室', detail: '混淆矩陣 ROC · 統計檢定精靈 · 過擬合與 AI ROI' };
      case 'question-bank':
        return {
          title: '完整題庫總覽',
          detail: `搜尋與瀏覽官方公開 JSON 全部 ${getAllQuestions().length} 題中級題庫`
        };
      case 'analytics':
        return { title: '我的學習紀錄與成熟度分析', detail: '六大構面完成度與 3 年單科保留追蹤' };
      case 'admin':
        return { title: '管理員審批中心', detail: '審核新帳號申請與檢視各學員雲端備考進度' };
      default:
        return {};
    }
  })();

  if (progressLoading || bankLoading) {
    return (
      <div className="app-shell">
        <Header
          view="dashboard"
          profileName={account.displayName}
          userEmail={account.email}
          isGuest={isGuest}
          isAdmin={isAdmin}
          pendingCount={pendingCount}
          syncStatus={isGuest ? 'guest' : 'saving'}
          selectedTrack={progress.selectedTrack}
          onNavigate={setView}
          onOpenSettings={() => setSettingsOpen(true)}
          onLogout={() => void handleLogout()}
        />
        <main className="page-container">
          <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏳</div>
            <h2 style={{ margin: '0 0 6px' }}>
              {isGuest ? '正在載入官方公開題庫...' : '正在載入官方公開題庫與雲端進度...'}
            </h2>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {isGuest
                ? '連線至公開題庫 JSON（questions / concepts / exam-dates）中'
                : '連線至公開題庫 JSON（questions / concepts / exam-dates）與台灣機房進度同步中'}
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (!remoteBank && bankError) {
    return (
      <div className="app-shell">
        <Header
          view="dashboard"
          profileName={account.displayName}
          userEmail={account.email}
          isGuest={isGuest}
          isAdmin={isAdmin}
          pendingCount={pendingCount}
          syncStatus={syncStatus}
          selectedTrack={progress.selectedTrack}
          onNavigate={setView}
          onOpenSettings={() => setSettingsOpen(true)}
          onLogout={() => void handleLogout()}
        />
        <main className="page-container">
          <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⚠️</div>
            <h2 style={{ margin: '0 0 8px' }}>公開題庫載入失敗</h2>
            <p style={{ margin: '0 0 18px', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              {bankError}
            </p>
            <button type="button" className="btn btn--primary" onClick={() => void loadBank(true)}>
              🔄 重新載入公開題庫
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Header
        view={view}
        subTitle={subHeaderMeta.title}
        subDetail={subHeaderMeta.detail}
        profileName={progress.profileName}
        userEmail={account.email}
        isGuest={isGuest}
        isAdmin={isAdmin}
        pendingCount={pendingCount}
        syncStatus={syncStatus}
        selectedTrack={progress.selectedTrack}
        onNavigate={(target) => {
          if (target === 'study-guide') setGuideInitialUnit('overview');
          setView(target);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        onLogout={() => void handleLogout()}
      />

      {isGuest ? (
        <div className="guest-notice-bar" role="status">
          <div className="guest-notice-inner">
            <span>
              👀 <strong>遊客體驗模式</strong>：可免費體驗平台所有題庫、模擬考與學習功能，但<strong>練習進度與成績紀錄不會保存</strong>（重新整理或離開即清空）。
            </span>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => onExitGuest?.('apply')}
            >
              申請正式帳號保存進度
            </button>
          </div>
        </div>
      ) : null}

      {view === 'dashboard' ? (
        <DashboardView
          progress={progress}
          remoteBank={remoteBank}
          refreshingBank={refreshingBank}
          onRefreshBank={() => void loadBank(true)}
          onSelectExamDate={(examDate) =>
            setProgress((p) => ({ ...p, targetExamDate: examDate }))
          }
          onChangeTrack={(track: TrackId) => setProgress((p) => ({ ...p, selectedTrack: track }))}
          onNavigate={(target) => {
            if (target === 'study-guide') setGuideInitialUnit('overview');
            setView(target);
          }}
          onStartPractice={handleStartPractice}
          onResumePractice={handleResumePractice}
          onOpenGuideUnit={handleOpenGuideUnit}
          onOpenLab={handleOpenLab}
        />
      ) : null}

      <Suspense
        fallback={
          <main className="page-container">
            <div className="card" style={{ textAlign: 'center', padding: '40px 24px', color: 'var(--text-muted)' }}>
              ⏳ 正在載入學習模組...
            </div>
          </main>
        }
      >
        {view === 'practice' && activePractice ? (
          <PracticeView
            session={activePractice}
            progress={progress}
            onUpdateSession={(next) => {
              setActivePractice(next);
              setProgress((p) => updateActivePracticeSession(p, next));
            }}
            onRecordAnswer={(qid, ansIdx, ok) =>
              setProgress((p) => recordQuestionAnswer(p, qid, ansIdx, ok))
            }
            onToggleBookmark={(qid) => setProgress((p) => toggleBookmark(p, qid))}
            onRestartWithIds={(title, filterLabel, ids) =>
              handleStartPractice({ title, filterLabel, questionIds: ids })
            }
            onExit={() => setView('dashboard')}
          />
        ) : null}

        {view === 'exam-hub' ? (
          <ExamHubView
            progress={progress}
            examDates={remoteBank?.examDates ?? null}
            onStartExam={(cfg) => {
              setActiveExamConfig(cfg);
              setView('exam-runner');
            }}
            onOpenReview={(att) => {
              setReviewAttempt(att);
              setView('exam-review');
            }}
          />
        ) : null}

        {view === 'exam-runner' && activeExamConfig ? (
          <ExamRunnerView
            config={activeExamConfig}
            onSubmitAttempt={handleExamSubmit}
            onCancel={() => {
              setActiveExamConfig(null);
              setView('exam-hub');
            }}
          />
        ) : null}

        {view === 'exam-review' && reviewAttempt ? (
          <ExamReviewView
            attempt={reviewAttempt}
            progress={progress}
            onToggleBookmark={(qid) => setProgress((p) => toggleBookmark(p, qid))}
            onPracticeWrongIds={(ids) =>
              handleStartPractice({
                title: `${reviewAttempt.title} — 錯題加強特訓`,
                filterLabel: '針對本次模擬考答錯題目重練',
                questionIds: ids
              })
            }
            onBackToHub={() => setView('exam-hub')}
          />
        ) : null}

        {view === 'study-guide' ? (
          <StudyGuideView
            initialUnit={guideInitialUnit}
            progress={progress}
            officialGuides={remoteBank?.meta.guides ?? {}}
            onToggleSubsectionRead={(subId) =>
              setProgress((p) => ({
                ...p,
                readGuideSubsections: p.readGuideSubsections.includes(subId)
                  ? p.readGuideSubsections.filter((id) => id !== subId)
                  : [...p.readGuideSubsections, subId]
              }))
            }
            onMarkUnitRead={(_unit, subIds, markAll) =>
              setProgress((p) => {
                const set = new Set(p.readGuideSubsections);
                for (const id of subIds) {
                  if (markAll) set.add(id);
                  else set.delete(id);
                }
                return { ...p, readGuideSubsections: Array.from(set) };
              })
            }
            onStartUnitPractice={handlePracticeUnit}
          />
        ) : null}

        {view === 'flashcards' ? (
          <FlashcardView
            progress={progress}
            concepts={remoteBank?.concepts ?? []}
            onRateCard={(cardId, status) =>
              setProgress((p) => ({
                ...p,
                flashcardStatus: { ...p.flashcardStatus, [cardId]: status }
              }))
            }
          />
        ) : null}

        {view === 'quests' ? (
          <QuestView
            progress={progress}
            onCompleteStage={(stageId, stars, scorePct, xpBonus) =>
              setProgress((p) => saveQuestResult(p, stageId, stars, scorePct, xpBonus))
            }
          />
        ) : null}

        {view === 'labs' ? <LabsView initialTab={labInitialTab} /> : null}

        {view === 'question-bank' ? (
          <QuestionBankView
            progress={progress}
            onToggleBookmark={(qid) => setProgress((p) => toggleBookmark(p, qid))}
            onPracticeFiltered={(title, ids) =>
              handleStartPractice({ title, filterLabel: '題庫總覽自選練習', questionIds: ids })
            }
          />
        ) : null}

        {view === 'analytics' ? (
          <AnalyticsView
            progress={progress}
            onPracticeUnit={handlePracticeUnit}
            onOpenReview={(att) => {
              setReviewAttempt(att);
              setView('exam-review');
            }}
            onAddRealLog={(log: RealExamLog) => setProgress((p) => addRealExamLog(p, log))}
            onDeleteRealLog={(id) => setProgress((p) => deleteRealExamLog(p, id))}
          />
        ) : null}

        {view === 'admin' && isAdmin ? (
          <AdminView currentAdmin={account} accounts={allUsers} />
        ) : null}
      </Suspense>

      {settingsOpen ? (
        <Suspense fallback={null}>
          <SettingsModal
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            isGuest={isGuest}
            firebaseUser={firebaseUser}
            colorScheme={colorScheme}
            onChangeColorScheme={onChangeColorScheme}
            progress={progress}
            onUpdateProfile={(patch) => setProgress((p) => ({ ...p, ...patch }))}
            onImportProgress={(imported) => setProgress(imported)}
            onResetProgress={() => {
              const fresh = getDefaultProgress(account.displayName);
              setProgress(fresh);
              setActivePractice(null);
              setReviewAttempt(null);
            }}
            onApplyAccount={isGuest ? () => {
              setSettingsOpen(false);
              onExitGuest?.('apply');
            } : undefined}
          />
        </Suspense>
      ) : null}
    </div>
  );
}

export default AuthenticatedApp;
