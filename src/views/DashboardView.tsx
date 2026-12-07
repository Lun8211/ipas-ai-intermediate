import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Calendar,
  Code2,
  ExternalLink,
  Flame,
  FlaskConical,
  Gamepad2,
  Play,
  RefreshCw,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Target,
  TrendingUp
} from 'lucide-react';
import { EXAM_RULES, getTrackSubjects, SUBJECTS, TRACKS, UNITS } from '../data/curriculum';
import {
  getAllQuestions,
  getAvailableRounds,
  getCodeQuestions,
  getImageQuestions,
  getQuestionsBySubject,
  getQuestionsByUnit
} from '../data/questions';
import { QUEST_STAGES } from '../data/quests';
import type { AppView, RemoteBankData, TrackId, UnitCode, UserProgress } from '../types/ipas';
import { computeOverallReadiness, computeUnitReadiness, getQuestTitle, getWeakQuestionIds } from '../utils/scoring';

interface DashboardViewProps {
  progress: UserProgress;
  remoteBank: RemoteBankData | null;
  refreshingBank: boolean;
  onRefreshBank: () => void;
  onSelectExamDate: (examDate: string) => void;
  onChangeTrack: (track: TrackId) => void;
  onNavigate: (view: AppView) => void;
  onStartPractice: (config: { title: string; filterLabel: string; questionIds: string[] }) => void;
  onResumePractice: () => void;
  onOpenGuideUnit: (unit: UnitCode) => void;
  onOpenLab: (labIndex: number) => void;
}

export function DashboardView({
  progress,
  remoteBank,
  refreshingBank,
  onRefreshBank,
  onSelectExamDate,
  onChangeTrack,
  onNavigate,
  onStartPractice,
  onResumePractice,
  onOpenGuideUnit,
  onOpenLab
}: DashboardViewProps) {
  const [conceptOffset, setConceptOffset] = useState(0);

  const allQuestions = getAllQuestions();
  const allImageQuestions = getImageQuestions();
  const rounds = getAvailableRounds();
  const concepts = remoteBank?.concepts ?? [];
  const examDates = remoteBank?.examDates ?? null;

  const readiness = computeOverallReadiness(progress);
  const activeSubjects = getTrackSubjects(progress.selectedTrack);
  const weakIds = getWeakQuestionIds(progress, progress.selectedTrack);
  const codeQuestions = getCodeQuestions(activeSubjects.filter((s) => s === 'L22' || s === 'L23'));
  const allCodeQuestions = getCodeQuestions();
  const trackMeta = TRACKS.find((t) => t.id === progress.selectedTrack) ?? TRACKS[1];

  // Pick effective exam date for countdown: user's chosen date, else next upcoming 中級 official exam date
  const todayIso = new Date().toISOString().slice(0, 10);
  const midExamDates = examDates?.exams['中級'] ?? [];
  const upcomingMidDate = midExamDates.find((d) => d >= todayIso) ?? '';
  const effectiveTargetDate = progress.targetExamDate || upcomingMidDate;

  const daysUntilExam = (() => {
    if (!effectiveTargetDate) return null;
    const target = new Date(effectiveTargetDate + 'T00:00:00');
    const now = new Date();
    return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  })();

  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  const activeConcept =
    concepts.length > 0
      ? concepts[((dayOfYear + conceptOffset) % concepts.length + concepts.length) % concepts.length]
      : null;

  const formalAttempts = progress.examAttempts.filter((a) => a.mode === 'formal').length;
  const questCleared = readiness.pillars.quests.clearedCount;
  const questTotal = readiness.pillars.quests.totalStages;
  const questStars = readiness.pillars.quests.totalStars;
  const questMaxStars = readiness.pillars.quests.maxStars;
  const xpPct = Math.min(100, Math.round((progress.questTotalXp / 1500) * 100));

  const pastExamIds = allQuestions
    .filter((q) => activeSubjects.includes(q.subject) && q.source === 'past-exam')
    .map((q) => q.id);
  const studyGuideIds = allQuestions
    .filter((q) => activeSubjects.includes(q.subject) && q.source === 'study-guide')
    .map((q) => q.id);

  // Order subjects so active track appears first
  const orderedSubjectCodes = [
    ...activeSubjects,
    ...(['L21', 'L22', 'L23'] as const).filter((s) => !activeSubjects.includes(s))
  ];

  return (
    <main className="page-container">
      {/* Track Switcher & 中級 Pass Rule Banner */}
      <section className="card track-banner" aria-label="報考組別與認證規範">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
            <span className="badge badge--brand">經濟部 iPAS 中級規範</span>
            <span className="badge badge--warning">每科獨立 ≥ 70 分及格（無平均制）</span>
            <span className="badge badge--info">單科及格保留 {EXAM_RULES.singleSubjectRetentionYears} 年</span>
            {daysUntilExam !== null ? (
              <span className={`badge ${daysUntilExam >= 0 ? 'badge--success' : 'badge--neutral'}`}>
                {daysUntilExam > 0
                  ? `距離目標考期 (${effectiveTargetDate}) 尚餘 ${daysUntilExam} 天`
                  : daysUntilExam === 0
                    ? '今日考期，祝金榜題名！'
                    : `已選擇考期：${effectiveTargetDate}`}
              </span>
            ) : null}
          </div>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            目前目標：<strong>{trackMeta.certificateTitle}</strong>（{EXAM_RULES.questionsPerSubject} 題單選 / {EXAM_RULES.durationMinutes} 分鐘，{EXAM_RULES.codeQuestionRatioHint}）
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div className="segmented-control" role="tablist" aria-label="切換報考組別">
            <button
              type="button"
              role="tab"
              aria-selected={progress.selectedTrack === 'data-analysis'}
              className={`segmented-btn ${progress.selectedTrack === 'data-analysis' ? 'segmented-btn--active' : ''}`}
              onClick={() => onChangeTrack('data-analysis')}
            >
              數據分析組 (L21+L22)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={progress.selectedTrack === 'machine-learning'}
              className={`segmented-btn ${progress.selectedTrack === 'machine-learning' ? 'segmented-btn--active' : ''}`}
              onClick={() => onChangeTrack('machine-learning')}
            >
              機器學習組 (L21+L23)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={progress.selectedTrack === 'all'}
              className={`segmented-btn ${progress.selectedTrack === 'all' ? 'segmented-btn--active' : ''}`}
              onClick={() => onChangeTrack('all')}
            >
              全三科
            </button>
          </div>

          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() => onNavigate('analytics')}
          >
            <TrendingUp size={15} aria-hidden="true" />
            綜合準備度 {readiness.overallScore} 分
          </button>
        </div>
      </section>

      {/* Live Public JSON Bank Status Strip */}
      <section
        className="card"
        style={{
          marginBottom: '18px',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap'
        }}
        aria-label="公開題庫即時同步狀態"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '0.88rem' }}>
          <span className={`badge ${remoteBank?.fromCache ? 'badge--warning' : 'badge--success'}`}>
            {remoteBank?.fromCache ? '⚠️ 離線快取題庫' : '🟢 即時公開 JSON 題庫'}
          </span>
          <strong>
            已載入 {allQuestions.length} 道官方中級題（{rounds.filter((r) => r !== '學習指引').join('、') || '官方公開梯次'}＋學習指引）
          </strong>
          <span style={{ color: 'var(--text-muted)' }}>
            · 🖼️ {allImageQuestions.length} 題附圖 · 💡 {concepts.length} 張觀念卡 · 來源：yazelin.github.io/ipas-ai-quiz
          </span>
        </div>
        <button
          type="button"
          className="btn btn--outline btn--sm"
          disabled={refreshingBank}
          onClick={onRefreshBank}
        >
          <RefreshCw size={14} aria-hidden="true" />
          {refreshingBank ? '重新抓取中...' : '重新抓取最新題庫'}
        </button>
      </section>

      {/* Conditional Resume Session Banner */}
      {progress.activePracticeSession ? (
        <section
          className="card"
          style={{
            marginBottom: '18px',
            borderColor: 'var(--brand-accent)',
            background: 'var(--brand-soft)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            flexWrap: 'wrap'
          }}
        >
          <div>
            <div className="badge badge--brand" style={{ marginBottom: '4px' }}>
              💾 偵測到未完成練習進度
            </div>
            <h2 style={{ margin: '0 0 2px', fontSize: '1.05rem' }}>
              繼續上次的練習：{progress.activePracticeSession.title}
            </h2>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              目前進度：第 {progress.activePracticeSession.currentIndex + 1} /{' '}
              {progress.activePracticeSession.questionIds.length} 題 · 已作答{' '}
              {Object.keys(progress.activePracticeSession.answers).length} 題
            </p>
          </div>
          <button type="button" className="btn btn--primary" onClick={onResumePractice}>
            <Play size={16} aria-hidden="true" />
            繼續上次練習
          </button>
        </section>
      ) : null}

      {/* Daily Concept Card & Official 中級 Exam Dates */}
      {(activeConcept || examDates) ? (
        <section className="lab-grid-2" style={{ marginBottom: '20px' }} aria-label="每日觀念卡與官方考期">
          {activeConcept ? (
            <article className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <h2 style={{ margin: 0, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={18} color="var(--brand-accent)" aria-hidden="true" />
                    每日觀念卡（官方中級精選 {concepts.length} 張）
                  </h2>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="badge badge--brand">{activeConcept.subject}</span>
                    {activeConcept.chapter ? (
                      <span className="badge badge--neutral">{activeConcept.chapter}</span>
                    ) : null}
                  </div>
                </div>
                <div className="concept-card">
                  <strong style={{ display: 'block', fontSize: '1.02rem', marginBottom: '6px', color: 'var(--brand-accent)' }}>
                    {activeConcept.title}
                  </strong>
                  <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.68, whiteSpace: 'pre-line' }}>
                    {activeConcept.body}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => setConceptOffset((o) => o - 1)}
                    aria-label="上一張觀念卡"
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() =>
                      setConceptOffset((o) => o + 1 + Math.floor(Math.random() * Math.max(1, concepts.length - 1)))
                    }
                  >
                    <Shuffle size={13} aria-hidden="true" />
                    換一張
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => setConceptOffset((o) => o + 1)}
                    aria-label="下一張觀念卡"
                  >
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => onNavigate('flashcards')}
                >
                  瀏覽全部觀念卡 ({concepts.length}) →
                </button>
              </div>
            </article>
          ) : null}

          {examDates ? (
            <article className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <h2 style={{ margin: 0, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={18} color="var(--brand-accent)" aria-hidden="true" />
                    官方中級考試日期與成績日程
                  </h2>
                  {examDates.brochure ? (
                    <a
                      href={examDates.brochure}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--outline btn--sm"
                    >
                      <ExternalLink size={13} aria-hidden="true" />
                      官方簡章 PDF
                    </a>
                  ) : null}
                </div>

                <div className="exam-date-list" style={{ marginBottom: '10px' }}>
                  {examDates.exams['中級'].map((d) => {
                    const after = examDates.after[d];
                    const isSelected = progress.targetExamDate === d;
                    return (
                      <div key={d} className="exam-date-row">
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <strong>{d}（中級測驗）</strong>
                            {isSelected ? <span className="badge badge--success">目前目標</span> : null}
                          </div>
                          {after ? (
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              公告成績：{after.score} · 寄發證書：{after.cert}
                            </div>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          className={`btn btn--sm ${isSelected ? 'btn--primary' : 'btn--outline'}`}
                          onClick={() => onSelectExamDate(d)}
                        >
                          {isSelected ? '已設為目標' : '設為目標考期'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                📌 {examDates.pass}
              </p>
            </article>
          ) : null}
        </section>
      ) : null}

      {/* 4 Vibrant Hero Banners */}
      <section className="hero-stack" aria-label="核心備考特訓專區">
        {/* 1. 正式模擬考區 */}
        <article className="hero-banner hero-banner--formal">
          <div className="hero-banner-top">
            <h2>
              <Target size={22} aria-hidden="true" />
              正式體驗考區與模擬測驗
            </h2>
            <p>
              比照經濟部 iPAS 中級 CBT 規格：每科 50 題單選、90 分鐘限時、70 分獨立及格線＋單科保留 3 年判定，支援依官方真實梯次出卷。
            </p>
          </div>
          <div className="hero-inner-panel">
            <div>
              <strong>已完成 {formalAttempts} 次模擬／體驗測驗</strong>
              <div style={{ fontSize: '0.86rem', opacity: 0.9 }}>
                {readiness.pillars.formal.certified
                  ? '🎉 目前模擬成績已達中級雙科發證門檻！'
                  : '支援數據分析（L21+L22）與機器學習（L21+L23）雙科認證組卷'}
              </div>
            </div>
            <button type="button" className="btn btn--white" onClick={() => onNavigate('exam-hub')}>
              進入正式模擬考區
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* 2. Python 程式閱讀與附圖題特訓 */}
        <article className="hero-banner hero-banner--python">
          <div className="hero-banner-top">
            <h2>
              <Code2 size={22} aria-hidden="true" />
              Python 程式碼與附圖題特訓（L22 / L23 實戰）
            </h2>
            <p>
              匯整公開題庫中的程式追蹤、偽代碼與模型架構／曲線圖表附圖題（支援點擊圖片放大檢視），鎖定高鑑別度實作題型。
            </p>
          </div>
          <div className="hero-inner-panel">
            <div>
              <strong>
                目前組別共有 {codeQuestions.length > 0 ? codeQuestions.length : allCodeQuestions.length} 題程式／附圖題（全站共 {allCodeQuestions.length} 題，含 {allImageQuestions.length} 題原圖）
              </strong>
              <div style={{ fontSize: '0.86rem', opacity: 0.9 }}>
                直接串接官方附圖題原圖（.webp），作答與檢討均可放大檢視細節
              </div>
            </div>
            <button
              type="button"
              className="btn btn--white"
              onClick={() =>
                onStartPractice({
                  title: '程式與附圖題特訓',
                  filterLabel:
                    codeQuestions.length > 0
                      ? `${trackMeta.name} 程式／附圖題`
                      : '全站程式與附圖題',
                  questionIds: (codeQuestions.length > 0 ? codeQuestions : allCodeQuestions).map((q) => q.id)
                })
              }
            >
              立即刷程式／附圖題
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* 3. 互動闖關挑戰 */}
        <article className="hero-banner hero-banner--quest">
          <div className="hero-banner-top">
            <h2>
              <Gamepad2 size={22} aria-hidden="true" />
              中級知識闖關地圖（情境 · 配對 · 管線排序 · 程式追縱）
            </h2>
            <p>
              結合每關出發前小抄、3 顆愛心體力機制與錯題關末複測，輕鬆攻克 RAG、金管會指引、假設檢定與 Sklearn 防洩漏管線。
            </p>
          </div>
          <div className="hero-inner-panel">
            <div style={{ flex: 1, minWidth: '220px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', fontWeight: 700 }}>
                <span>👑 頭銜：{getQuestTitle(progress.questTotalXp)}</span>
                <span>⚡ {progress.questTotalXp} XP</span>
              </div>
              <div className="xp-bar-track" aria-label={`XP 進度 ${xpPct}%`}>
                <div className="xp-bar-fill" style={{ width: `${xpPct}%` }} />
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', fontSize: '0.84rem', opacity: 0.95 }}>
                <span>通關 {questCleared} / {questTotal} 關</span>
                <span>·</span>
                <span>⭐ {questStars} / {questMaxStars} 星</span>
                <span>·</span>
                <span>共 {QUEST_STAGES.length} 關含終極 Boss 戰</span>
              </div>
            </div>
            <button type="button" className="btn btn--white" onClick={() => onNavigate('quests')}>
              進入闖關地圖
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* 4. 統計與評估指標互動實驗室 */}
        <article className="hero-banner hero-banner--lab">
          <div className="hero-banner-top">
            <h2>
              <FlaskConical size={22} aria-hidden="true" />
              互動實驗室：混淆矩陣 ROC · 統計檢定精靈 · 過擬合與 AI ROI 試算
            </h2>
            <p>
              把抽象指標變直覺！拖曳分類門檻觀察 Precision/Recall 消長、用決策精靈秒選檢定方法，實作 L21 AI 專案投資報酬率。
            </p>
          </div>
          <div className="hero-inner-panel">
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="nav-pill" onClick={() => onOpenLab(0)}>
                🎯 混淆矩陣與 ROC 實驗
              </button>
              <button type="button" className="nav-pill" onClick={() => onOpenLab(1)}>
                📐 統計檢定決策精靈
              </button>
              <button type="button" className="nav-pill" onClick={() => onOpenLab(2)}>
                📈 過擬合與 AI ROI 試算
              </button>
            </div>
            <button type="button" className="btn btn--white" onClick={() => onNavigate('labs')}>
              開啟互動實驗室
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </article>
      </section>

      {/* 4 Core Study Mode Cards */}
      <section className="mode-grid-4" aria-label="四大刷題練習模式">
        <article className="mode-card">
          <div>
            <h3>
              <Flame size={18} color="var(--brand-accent)" aria-hidden="true" />
              歷屆官方公告試題
            </h3>
            <p>
              收錄 114 年第二次、115 年第一次官方公告真實中級試題（{pastExamIds.length} 題），逐字保留題幹、正解與完整選項解析。
            </p>
          </div>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            disabled={pastExamIds.length === 0}
            onClick={() =>
              onStartPractice({
                title: '歷屆官方公告試題練習',
                filterLabel: `${trackMeta.name} · 官方真實考古題`,
                questionIds: pastExamIds
              })
            }
          >
            開始刷題 ({pastExamIds.length} 題)
          </button>
        </article>

        <article className="mode-card">
          <div>
            <h3>
              <BookOpen size={18} color="var(--info)" aria-hidden="true" />
              官方學習指引題庫
            </h3>
            <p>
              依據經濟部官方《iPAS 中級學習指引》公開題庫整理（{studyGuideIds.length} 題），涵蓋各章節核心觀念與情境題。
            </p>
          </div>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            disabled={studyGuideIds.length === 0}
            onClick={() =>
              onStartPractice({
                title: '官方學習指引題庫練習',
                filterLabel: `${trackMeta.name} · 官方學習指引`,
                questionIds: studyGuideIds
              })
            }
          >
            開始刷題 ({studyGuideIds.length} 題)
          </button>
        </article>

        <article className="mode-card">
          <div>
            <h3>
              <ShieldAlert size={18} color="var(--danger)" aria-hidden="true" />
              弱點加強錯題本
            </h3>
            <p>
              自動優先彙整目前組別中曾經答錯與錯誤率最高的題目（目前 {weakIds.length} 題），精準補洞。
            </p>
          </div>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            disabled={weakIds.length === 0}
            onClick={() =>
              onStartPractice({
                title: '弱點加強錯題本',
                filterLabel: '依錯誤率排序重點複習',
                questionIds: weakIds.slice(0, 20)
              })
            }
          >
            {weakIds.length > 0 ? `複習錯題 (${Math.min(20, weakIds.length)} 題)` : '尚無錯題紀錄'}
          </button>
        </article>

        <article className="mode-card">
          <div>
            <h3>
              <Bookmark size={18} color="var(--warning)" aria-hidden="true" />
              我的收藏題庫
            </h3>
            <p>
              刷題時點擊右上角收藏的重要題型與易混淆程式碼題目（目前 {progress.bookmarks.length} 題）。
            </p>
          </div>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            disabled={progress.bookmarks.length === 0}
            onClick={() =>
              onStartPractice({
                title: '我的收藏題庫複習',
                filterLabel: '精選收藏題目',
                questionIds: progress.bookmarks
              })
            }
          >
            {progress.bookmarks.length > 0 ? `複習收藏 (${progress.bookmarks.length} 題)` : '尚無收藏題目'}
          </button>
        </article>
      </section>

      {/* Subject -> Unit Breakdown */}
      {orderedSubjectCodes.map((subCode) => {
        const subMeta = SUBJECTS[subCode];
        const subUnits = UNITS.filter((u) => u.subject === subCode);
        const subQuestions = getQuestionsBySubject(subCode);
        const isTrackMember = activeSubjects.includes(subCode);

        return (
          <section key={subCode} className="subject-section" aria-label={subMeta.name}>
            <div className="subject-header">
              <div>
                <h2>
                  <span>{subMeta.icon}</span>
                  <span>{subMeta.name}</span>
                  <span className={`badge ${isTrackMember ? 'badge--brand' : 'badge--neutral'}`}>
                    {subMeta.roleLabel}
                  </span>
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  {subMeta.description}（{subMeta.codeFocusNote}）
                </p>
              </div>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                disabled={subQuestions.length === 0}
                onClick={() =>
                  onStartPractice({
                    title: `${subMeta.shortName} 全單元綜合練習`,
                    filterLabel: `全科共 ${subQuestions.length} 題`,
                    questionIds: subQuestions.map((q) => q.id)
                  })
                }
              >
                全科練習 ({subQuestions.length} 題)
              </button>
            </div>

            <div className="unit-grid">
              {subUnits.map((u) => {
                const metric = computeUnitReadiness(progress, u.code);
                const unitQs = getQuestionsByUnit(u.code);
                const codeCount = unitQs.filter((q) => q.questionType === 'code').length;
                const imgCount = unitQs.filter((q) => Boolean(q.imageUrl)).length;

                return (
                  <article
                    key={u.code}
                    className={`unit-card ${metric.mastered ? 'unit-card--mastered' : ''}`}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '6px' }}>
                        <strong style={{ fontSize: '0.98rem' }}>{u.title}</strong>
                        {metric.mastered ? (
                          <span className="badge badge--success">已精熟</span>
                        ) : metric.totalAttempts > 0 ? (
                          <span className="badge badge--warning">{metric.accuracyPct}% 正確率</span>
                        ) : (
                          <span className="badge badge--neutral">待練習</span>
                        )}
                      </div>
                      <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                        {u.summary}
                      </p>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
                        <span className="badge badge--neutral">共 {unitQs.length} 題</span>
                        {codeCount > 0 ? (
                          <span className="badge badge--info">🐍 {codeCount} 題程式</span>
                        ) : null}
                        {imgCount > 0 ? (
                          <span className="badge badge--info">🖼️ {imgCount} 題附圖</span>
                        ) : null}
                        <span className="badge badge--neutral">
                          已做 {metric.answeredUnique}/{unitQs.length}
                        </span>
                      </div>
                      <div className="progress-track" aria-label={`${u.code} 完成度 ${metric.unitCompletionPct}%`}>
                        <div
                          className={`progress-fill ${metric.mastered ? 'progress-fill--success' : ''}`}
                          style={{ width: `${Math.min(100, metric.unitCompletionPct)}%` }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        style={{ flex: 1 }}
                        disabled={unitQs.length === 0}
                        onClick={() =>
                          onStartPractice({
                            title: u.title,
                            filterLabel: `${subMeta.shortName} 單元練習`,
                            questionIds: unitQs.map((q) => q.id)
                          })
                        }
                      >
                        <Play size={13} aria-hidden="true" />
                        開始刷題
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        onClick={() => onOpenGuideUnit(u.code)}
                      >
                        <BookOpen size={13} aria-hidden="true" />
                        讀指南
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </main>
  );
}
