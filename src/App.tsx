import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { Header } from './components/Header';
import { SettingsModal } from './components/SettingsModal';
import { getUnitMeta } from './data/curriculum';
import { getQuestionsByUnit, QUESTION_BY_ID, shuffleItems } from './data/questions';
import { auth, SUPER_ADMIN_EMAIL } from './lib/firebase';
import type {
  ActivePracticeSession,
  AppView,
  ColorSchemePreference,
  ExamAttempt,
  RealExamLog,
  SubjectCode,
  TrackId,
  UnitCode,
  UserAccountDoc,
  UserProgress
} from './types/ipas';
import {
  ensureUserAccountDoc,
  loadCloudProgress,
  saveCloudProgress,
  subscribeAllUsers,
  subscribeUserAccount
} from './utils/cloudSync';
import { computeOverallReadiness } from './utils/scoring';
import {
  addRealExamLog,
  applyColorScheme,
  deleteRealExamLog,
  getDefaultProgress,
  getStoredColorScheme,
  recordQuestionAnswer,
  saveExamAttempt,
  saveQuestResult,
  saveUserCachedProgress,
  toggleBookmark,
  updateActivePracticeSession
} from './utils/storage';
import { AdminView } from './views/AdminView';
import { AnalyticsView } from './views/AnalyticsView';
import { AuthView } from './views/AuthView';
import { DashboardView } from './views/DashboardView';
import { ExamHubView } from './views/ExamHubView';
import { ExamReviewView } from './views/ExamReviewView';
import { ExamRunnerView } from './views/ExamRunnerView';
import { FlashcardView } from './views/FlashcardView';
import { LabsView } from './views/LabsView';
import { PracticeView } from './views/PracticeView';
import { QuestView } from './views/QuestView';
import { QuestionBankView } from './views/QuestionBankView';
import { StudyGuideView } from './views/StudyGuideView';

export function App() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [account, setAccount] = useState<UserAccountDoc | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authTick, setAuthTick] = useState(0);
  const [allUsers, setAllUsers] = useState<UserAccountDoc[]>([]);

  const [progress, setProgress] = useState<UserProgress>(() => getDefaultProgress());
  const [syncStatus, setSyncStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const loadedUidRef = useRef<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const latestProgressRef = useRef<UserProgress>(progress);
  latestProgressRef.current = progress;

  const [view, setView] = useState<AppView>('dashboard');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [colorScheme, setColorScheme] = useState<ColorSchemePreference>(() => getStoredColorScheme());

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
    if (loadedUidRef.current !== uid) return;
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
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
      setSyncStatus('error');
    }
  }, []);

  // Load account & progress whenever Firebase Auth state changes
  const syncUserSession = useCallback(async (user: User): Promise<UserAccountDoc | null> => {
    const emailLower = (user.email ?? '').trim().toLowerCase();
    if (emailLower === SUPER_ADMIN_EMAIL && !user.emailVerified) {
      setAccount(null);
      loadedUidRef.current = null;
      setAuthLoading(false);
      return null;
    }

    try {
      const acc = await ensureUserAccountDoc(user);
      setAccount(acc);
      if (acc.status === 'approved') {
        const cloudProg = await loadCloudProgress(user.uid, acc.displayName);
        loadedUidRef.current = user.uid;
        setProgress(cloudProg);
        setSyncStatus('saved');
      } else {
        loadedUidRef.current = null;
      }
      return acc;
    } catch {
      setAccount(null);
      loadedUidRef.current = null;
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        if (saveTimerRef.current !== null) {
          window.clearTimeout(saveTimerRef.current);
          saveTimerRef.current = null;
        }
        loadedUidRef.current = null;
        setFirebaseUser(null);
        setAccount(null);
        setAllUsers([]);
        setProgress(getDefaultProgress());
        setActivePractice(null);
        setActiveExamConfig(null);
        setReviewAttempt(null);
        setView('dashboard');
        setSyncStatus('idle');
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      setFirebaseUser(user);
      await syncUserSession(user);
    });
    return () => unsubAuth();
  }, [syncUserSession]);

  // Live subscription on current user's approval doc
  useEffect(() => {
    if (!firebaseUser) return;
    const emailLower = (firebaseUser.email ?? '').trim().toLowerCase();
    if (emailLower === SUPER_ADMIN_EMAIL && !firebaseUser.emailVerified) return;

    const unsub = subscribeUserAccount(firebaseUser.uid, async (acc) => {
      if (!acc) return;
      setAccount(acc);
      if (acc.status === 'approved' && loadedUidRef.current !== firebaseUser.uid) {
        const cloudProg = await loadCloudProgress(firebaseUser.uid, acc.displayName);
        loadedUidRef.current = firebaseUser.uid;
        setProgress(cloudProg);
        setSyncStatus('saved');
      }
    });
    return () => unsub();
  }, [firebaseUser, firebaseUser?.emailVerified, authTick]);

  // Admin-only live subscription on all user accounts
  useEffect(() => {
    if (!firebaseUser || account?.role !== 'admin' || account?.status !== 'approved') {
      setAllUsers([]);
      return;
    }
    const unsub = subscribeAllUsers((list) => setAllUsers(list));
    return () => unsub();
  }, [firebaseUser, account?.role, account?.status]);

  // Debounced auto-save to Firestore whenever progress updates
  useEffect(() => {
    if (!firebaseUser || account?.status !== 'approved') return;
    if (loadedUidRef.current !== firebaseUser.uid) return;

    saveUserCachedProgress(firebaseUser.uid, progress);
    setSyncStatus('saving');

    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    const uid = firebaseUser.uid;
    saveTimerRef.current = window.setTimeout(() => {
      void flushCloudSave(uid, latestProgressRef.current);
    }, 700);

    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [progress, firebaseUser, account?.status, flushCloudSave]);

  // Flush cloud save when hiding tab or closing page
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && firebaseUser && account?.status === 'approved') {
        void flushCloudSave(firebaseUser.uid, latestProgressRef.current);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [firebaseUser, account?.status, flushCloudSave]);

  // Sync color scheme override across tabs via window storage event
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'ipas_l2_color_scheme') {
        const next = getStoredColorScheme();
        setColorScheme(next);
        applyColorScheme(next);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleChangeColorScheme = (pref: ColorSchemePreference) => {
    setColorScheme(pref);
    applyColorScheme(pref);
  };

  const handleLogout = async () => {
    if (firebaseUser && account?.status === 'approved') {
      await flushCloudSave(firebaseUser.uid, latestProgressRef.current);
    }
    await signOut(auth);
  };

  const handleRefreshGate = async (): Promise<string | null> => {
    if (!firebaseUser) return null;
    await firebaseUser.reload();
    await firebaseUser.getIdToken(true);
    const refreshed = auth.currentUser;
    setAuthTick((t) => t + 1);
    if (refreshed) {
      setFirebaseUser(refreshed);
      const em = (refreshed.email ?? '').trim().toLowerCase();
      if (em === SUPER_ADMIN_EMAIL && !refreshed.emailVerified) {
        return '尚未偵測到信箱驗證完成，請確認已點擊 Gmail 驗證信中的連結，稍候 2 秒再點擊一次。';
      }
      const acc = await syncUserSession(refreshed);
      if (acc && acc.status === 'pending') {
        return '已重新檢查：您的帳號目前仍在等待管理員審核中。';
      }
    }
    return null;
  };

  // Gate rendering before entering main study app
  const emailLower = (firebaseUser?.email ?? '').trim().toLowerCase();
  const isUnverifiedSuperAdmin = Boolean(
    firebaseUser && emailLower === SUPER_ADMIN_EMAIL && !firebaseUser.emailVerified
  );

  if (authLoading) {
    return (
      <AuthView
        currentUser={firebaseUser}
        account={account}
        gateMode="loading"
        onRefreshGate={handleRefreshGate}
        onLogout={handleLogout}
        onAppliedAccountReady={(acc) => setAccount(acc)}
      />
    );
  }

  if (!firebaseUser) {
    return (
      <AuthView
        currentUser={null}
        account={null}
        gateMode="auth-form"
        onRefreshGate={handleRefreshGate}
        onLogout={handleLogout}
        onAppliedAccountReady={(acc) => setAccount(acc)}
      />
    );
  }

  if (isUnverifiedSuperAdmin) {
    return (
      <AuthView
        currentUser={firebaseUser}
        account={account}
        gateMode="admin-verify"
        onRefreshGate={handleRefreshGate}
        onLogout={handleLogout}
        onAppliedAccountReady={(acc) => setAccount(acc)}
      />
    );
  }

  if (!account || account.status !== 'approved') {
    const mode =
      account?.status === 'rejected'
        ? 'rejected'
        : account?.status === 'disabled'
          ? 'disabled'
          : 'pending';
    return (
      <AuthView
        currentUser={firebaseUser}
        account={account}
        gateMode={mode}
        onRefreshGate={handleRefreshGate}
        onLogout={handleLogout}
        onAppliedAccountReady={(acc) => setAccount(acc)}
      />
    );
  }

  const isAdmin = account.role === 'admin';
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
        const q = QUESTION_BY_ID[qid];
        if (chosen !== undefined && q) {
          next = recordQuestionAnswer(next, qid, chosen, chosen === q.answerIndex);
        }
      }
      if (firebaseUser) {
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
        return { title: '名詞閃卡練習', detail: '66 張中級高頻術語卡 · 翻卡 / 快測 / 總清單' };
      case 'quests':
        return { title: '中級知識闖關地圖', detail: '情境判斷 · 管線排序 · 配對 · 程式追蹤挑戰' };
      case 'labs':
        return { title: '互動實驗室', detail: '混淆矩陣 ROC · 統計檢定精靈 · 過擬合與 AI ROI' };
      case 'question-bank':
        return { title: '完整題庫總覽', detail: '搜尋與瀏覽 L21 / L22 / L23 全部 165 題精選題庫' };
      case 'analytics':
        return { title: '我的學習紀錄與成熟度分析', detail: '六大構面完成度與 3 年單科保留追蹤' };
      case 'admin':
        return { title: '管理員審批中心', detail: '審核新帳號申請與檢視各學員雲端備考進度' };
      default:
        return {};
    }
  })();

  return (
    <div className="app-shell">
      <Header
        view={view}
        subTitle={subHeaderMeta.title}
        subDetail={subHeaderMeta.detail}
        profileName={progress.profileName}
        userEmail={account.email}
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

      {view === 'dashboard' ? (
        <DashboardView
          progress={progress}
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

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        firebaseUser={firebaseUser}
        colorScheme={colorScheme}
        onChangeColorScheme={handleChangeColorScheme}
        progress={progress}
        onUpdateProfile={(patch) => setProgress((p) => ({ ...p, ...patch }))}
        onImportProgress={(imported) => setProgress(imported)}
        onResetProgress={() => {
          const fresh = getDefaultProgress(account.displayName);
          setProgress(fresh);
          setActivePractice(null);
          setReviewAttempt(null);
        }}
      />
    </div>
  );
}

export default App;
