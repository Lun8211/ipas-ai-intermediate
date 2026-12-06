import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Code2,
  Flame,
  FlaskConical,
  Gamepad2,
  Play,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp
} from 'lucide-react';
import { EXAM_RULES, getTrackSubjects, SUBJECTS, TRACKS, UNITS } from '../data/curriculum';
import { ALL_QUESTIONS, getCodeQuestions, getQuestionsBySubject, getQuestionsByUnit } from '../data/questions';
import { QUEST_STAGES } from '../data/quests';
import type { AppView, TrackId, UnitCode, UserProgress } from '../types/ipas';
import { computeOverallReadiness, computeUnitReadiness, getQuestTitle, getWeakQuestionIds } from '../utils/scoring';

interface DashboardViewProps {
  progress: UserProgress;
  onChangeTrack: (track: TrackId) => void;
  onNavigate: (view: AppView) => void;
  onStartPractice: (config: { title: string; filterLabel: string; questionIds: string[] }) => void;
  onResumePractice: () => void;
  onOpenGuideUnit: (unit: UnitCode) => void;
  onOpenLab: (labIndex: number) => void;
}

export function DashboardView({
  progress,
  onChangeTrack,
  onNavigate,
  onStartPractice,
  onResumePractice,
  onOpenGuideUnit,
  onOpenLab
}: DashboardViewProps) {
  const readiness = computeOverallReadiness(progress);
  const activeSubjects = getTrackSubjects(progress.selectedTrack);
  const weakIds = getWeakQuestionIds(progress, progress.selectedTrack);
  const codeQuestions = getCodeQuestions(activeSubjects.filter((s) => s === 'L22' || s === 'L23'));
  const allCodeQuestions = getCodeQuestions();
  const trackMeta = TRACKS.find((t) => t.id === progress.selectedTrack) ?? TRACKS[1];

  const daysUntilExam = (() => {
    if (!progress.targetExamDate) return null;
    const target = new Date(progress.targetExamDate + 'T00:00:00');
    const now = new Date();
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  })();

  const formalAttempts = progress.examAttempts.filter((a) => a.mode === 'formal').length;
  const questCleared = readiness.pillars.quests.clearedCount;
  const questTotal = readiness.pillars.quests.totalStages;
  const questStars = readiness.pillars.quests.totalStars;
  const questMaxStars = readiness.pillars.quests.maxStars;
  const xpPct = Math.min(100, Math.round((progress.questTotalXp / 1500) * 100));

  const officialStyleIds = ALL_QUESTIONS.filter(
    (q) => activeSubjects.includes(q.subject) && q.source === 'official-style'
  ).map((q) => q.id);
  const extendedIds = ALL_QUESTIONS.filter(
    (q) => activeSubjects.includes(q.subject) && q.source === 'extended'
  ).map((q) => q.id);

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
              <span className="badge badge--success">
                {daysUntilExam > 0 ? `距離目標考期尚餘 ${daysUntilExam} 天` : '目標考期已到，全力衝刺！'}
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

      {/* 4 Vibrant Hero Banners (Inspired by ipasai01.imi.tw) */}
      <section className="hero-stack" aria-label="核心備考特訓專區">
        {/* 1. 正式模擬考區 */}
        <article className="hero-banner hero-banner--formal">
          <div className="hero-banner-top">
            <h2>
              <Target size={22} aria-hidden="true" />
              正式體驗考區與模擬測驗
            </h2>
            <p>
              比照經濟部 iPAS 中級 CBT 規格：每科 50 題單選、90 分鐘限時、70 分獨立及格線＋單科保留 3 年判定，交卷即產出各單元弱點解析。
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

        {/* 2. Python 程式閱讀特訓 */}
        <article className="hero-banner hero-banner--python">
          <div className="hero-banner-top">
            <h2>
              <Code2 size={22} aria-hidden="true" />
              Python 程式碼閱讀特訓（L22 Pandas/PySpark · L23 Scikit-learn/Keras）
            </h2>
            <p>
              中級選考約 20%–25% 為程式碼邏輯與執行結果判讀題！不須手寫程式，重點鎖定 `loc/iloc`、`groupby`、`Pipeline` 防資料洩漏與混淆矩陣。
            </p>
          </div>
          <div className="hero-inner-panel">
            <div>
              <strong>
                目前組別共有 {codeQuestions.length > 0 ? codeQuestions.length : allCodeQuestions.length} 題精選程式判讀題（全站共 {allCodeQuestions.length} 題）
              </strong>
              <div style={{ fontSize: '0.86rem', opacity: 0.9 }}>
                內建深色語法高亮與逐行陷阱拆解，考前必刷高投資報酬題型
              </div>
            </div>
            <button
              type="button"
              className="btn btn--white"
              onClick={() =>
                onStartPractice({
                  title: 'Python 程式碼閱讀特訓',
                  filterLabel:
                    codeQuestions.length > 0
                      ? `${trackMeta.name} 程式判讀題`
                      : 'L22 & L23 全站程式判讀題',
                  questionIds: (codeQuestions.length > 0 ? codeQuestions : allCodeQuestions).map((q) => q.id)
                })
              }
            >
              立即刷程式題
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
              歷屆高頻題型練習
            </h3>
            <p>
              依據經濟部 114–115 年中級公告試題與考後高頻主題編製（{officialStyleIds.length} 題），熟悉情境與實務語氣。
            </p>
          </div>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() =>
              onStartPractice({
                title: '歷屆高頻題型練習',
                filterLabel: `${trackMeta.name} · 高頻代表題`,
                questionIds: officialStyleIds
              })
            }
          >
            開始刷題 ({officialStyleIds.length} 題)
          </button>
        </article>

        <article className="mode-card">
          <div>
            <h3>
              <Sparkles size={18} color="var(--info)" aria-hidden="true" />
              官方指引擴充特訓
            </h3>
            <p>
              針對數發部、金管會、EU AI Act、MLOps 與進階程式語法設計擴充實戰題（{extendedIds.length} 題）。
            </p>
          </div>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() =>
              onStartPractice({
                title: '官方指引擴充特訓',
                filterLabel: `${trackMeta.name} · 進階擴充題`,
                questionIds: extendedIds
              })
            }
          >
            開始刷題 ({extendedIds.length} 題)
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
                          <span className="badge badge--info">🐍 含 {codeCount} 題程式</span>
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

                    <div className="unit-card-actions">
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        style={{ flex: 1 }}
                        onClick={() =>
                          onStartPractice({
                            title: u.title,
                            filterLabel: `${subMeta.code} 單元特訓`,
                            questionIds: unitQs.map((q) => q.id)
                          })
                        }
                      >
                        <Play size={14} aria-hidden="true" />
                        練習 ({unitQs.length} 題)
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        onClick={() => onOpenGuideUnit(u.code)}
                      >
                        <BookOpen size={14} aria-hidden="true" />
                        指南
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
