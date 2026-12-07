import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Grid,
  Lightbulb,
  RotateCcw,
  Save,
  XCircle
} from 'lucide-react';
import { QuestionImage } from '../components/QuestionImage';
import { QuestionPalette } from '../components/QuestionPalette';
import { getQuestionById } from '../data/questions';
import { getStudyGuideByUnit } from '../data/studyGuide';
import type { ActivePracticeSession, UserProgress } from '../types/ipas';
import { CodeSnippet } from '../utils/pythonHighlight';

interface PracticeViewProps {
  session: ActivePracticeSession;
  progress: UserProgress;
  onUpdateSession: (next: ActivePracticeSession | null) => void;
  onRecordAnswer: (questionId: string, answerIndex: number, isCorrect: boolean) => void;
  onToggleBookmark: (questionId: string) => void;
  onRestartWithIds: (title: string, filterLabel: string, ids: string[]) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const TYPE_LABEL: Record<string, string> = {
  scenario: '情境判斷題',
  code: '🐍 Python 程式閱讀',
  calculation: '計算推導題',
  concept: '核心觀念題',
  governance: '治理法規題',
  image: '🖼️ 附圖判讀題'
};

export function PracticeView({
  session,
  progress,
  onUpdateSession,
  onRecordAnswer,
  onToggleBookmark,
  onRestartWithIds,
  onExit
}: PracticeViewProps) {
  const [showPalette, setShowPalette] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);

  const validIds = useMemo(
    () => session.questionIds.filter((id) => Boolean(getQuestionById(id))),
    [session.questionIds]
  );

  const safeIndex = Math.min(Math.max(0, session.currentIndex), Math.max(0, validIds.length - 1));
  const currentId = validIds[safeIndex];
  const question = currentId ? getQuestionById(currentId) : undefined;

  const chosen = question ? session.answers[question.id] : undefined;
  const isAnswered = chosen !== undefined;
  const isBookmarked = question ? progress.bookmarks.includes(question.id) : false;

  const answerKey = useMemo(() => {
    const map: Record<string, number> = {};
    for (const id of validIds) {
      const q = getQuestionById(id);
      if (q) map[id] = q.answerIndex;
    }
    return map;
  }, [validIds]);

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    const wrongIds: string[] = [];
    for (const id of validIds) {
      const ans = session.answers[id];
      if (ans !== undefined) {
        answered += 1;
        if (ans === getQuestionById(id)?.answerIndex) {
          correct += 1;
        } else {
          wrongIds.push(id);
        }
      }
    }
    return { answered, correct, wrongIds };
  }, [validIds, session.answers]);

  const unitGuide = question ? getStudyGuideByUnit(question.unit) : null;

  const handleSelectOption = (optionIdx: number) => {
    if (!question || isAnswered) return;
    const isCorrect = optionIdx === question.answerIndex;
    onRecordAnswer(question.id, optionIdx, isCorrect);
    onUpdateSession({
      ...session,
      answers: {
        ...session.answers,
        [question.id]: optionIdx
      },
      updatedAt: new Date().toISOString()
    });
  };

  const handleJump = (idx: number) => {
    onUpdateSession({
      ...session,
      currentIndex: idx,
      updatedAt: new Date().toISOString()
    });
  };

  const handleNext = () => {
    if (safeIndex + 1 >= validIds.length) {
      setFinished(true);
    } else {
      handleJump(safeIndex + 1);
    }
  };

  const handlePrev = () => {
    if (safeIndex > 0) handleJump(safeIndex - 1);
  };

  // Keyboard shortcuts: 1-4 / A-D select, Enter/ArrowRight next, ArrowLeft prev, F bookmark
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || !question) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (document.querySelector('dialog[open]')) return;

      const key = e.key.toLowerCase();
      if (!isAnswered) {
        if (key === '1' || key === 'a') {
          e.preventDefault();
          handleSelectOption(0);
          return;
        }
        if (key === '2' || key === 'b') {
          e.preventDefault();
          handleSelectOption(1);
          return;
        }
        if (key === '3' || key === 'c') {
          e.preventDefault();
          handleSelectOption(2);
          return;
        }
        if (key === '4' || key === 'd') {
          e.preventDefault();
          handleSelectOption(3);
          return;
        }
      }
      if (key === 'arrowright' || (key === 'enter' && isAnswered)) {
        e.preventDefault();
        handleNext();
      } else if (key === 'arrowleft') {
        e.preventDefault();
        handlePrev();
      } else if (key === 'f') {
        e.preventDefault();
        onToggleBookmark(question.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!question) {
    return (
      <main className="page-container page-container--narrow">
        <div className="card" style={{ textAlign: 'center' }}>
          <h2>目前清單沒有可練習題目</h2>
          <button type="button" className="btn btn--primary" onClick={onExit}>
            返回首頁
          </button>
        </div>
      </main>
    );
  }

  if (finished) {
    const accuracy = stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;
    return (
      <main className="page-container page-container--narrow">
        <div className="quiz-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.4rem', marginBottom: '8px' }}>
            {accuracy >= 70 ? '🎉' : '💪'}
          </div>
          <h2 style={{ marginBottom: '4px' }}>練習完成：{session.title}</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>{session.filterLabel}</p>

          <div className="kpi-grid-4" style={{ marginBottom: '22px' }}>
            <div className="kpi-box">
              <div className="kpi-value" style={{ color: 'var(--brand-accent)' }}>{validIds.length}</div>
              <div className="kpi-label">總題數</div>
            </div>
            <div className="kpi-box">
              <div className="kpi-value" style={{ color: 'var(--success)' }}>{stats.correct}</div>
              <div className="kpi-label">答對</div>
            </div>
            <div className="kpi-box">
              <div className="kpi-value" style={{ color: 'var(--danger)' }}>{stats.wrongIds.length}</div>
              <div className="kpi-label">答錯</div>
            </div>
            <div className="kpi-box">
              <div className="kpi-value">{accuracy}%</div>
              <div className="kpi-label">本次正確率</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {stats.wrongIds.length > 0 ? (
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setFinished(false);
                  onRestartWithIds(`${session.title}（錯題重練）`, '僅練習本次答錯題目', stats.wrongIds);
                }}
              >
                <RotateCcw size={16} aria-hidden="true" />
                只練答錯題 ({stats.wrongIds.length} 題)
              </button>
            ) : null}
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => {
                setFinished(false);
                onRestartWithIds(session.title, session.filterLabel, validIds);
              }}
            >
              重新練習本組
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                onUpdateSession(null);
                onExit();
              }}
            >
              返回首頁
            </button>
          </div>
        </div>
      </main>
    );
  }

  const pct = Math.round(((safeIndex + 1) / validIds.length) * 100);

  return (
    <main className="page-container page-container--narrow">
      {/* Top Progress Strip */}
      <div className="quiz-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <strong style={{ fontSize: '0.96rem' }}>
            第 {safeIndex + 1} / {validIds.length} 題
          </strong>
          <span className="badge badge--neutral">{session.filterLabel}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className="badge badge--brand">
            目前得分 {stats.correct} / {stats.answered}
          </span>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() => setShowPalette((v) => !v)}
            aria-expanded={showPalette}
          >
            <Grid size={14} aria-hidden="true" />
            題號格
          </button>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() => setShowHint((v) => !v)}
            aria-expanded={showHint}
          >
            <Lightbulb size={14} aria-hidden="true" />
            考前速記
          </button>
        </div>
      </div>

      <div className="progress-track" style={{ marginBottom: '16px' }}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>

      {/* Collapsible Question Palette */}
      {showPalette ? (
        <div className="card" style={{ marginBottom: '16px', padding: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            <span>點擊題號快速跳題</span>
            <span>已作答 {stats.answered} / {validIds.length}</span>
          </div>
          <QuestionPalette
            questionIds={validIds}
            currentIndex={safeIndex}
            answers={session.answers}
            answerKey={answerKey}
            onJump={handleJump}
          />
        </div>
      ) : null}

      {/* Collapsible Unit Quick Hint Panel */}
      {showHint && unitGuide ? (
        <aside className="feedback-box feedback-box--info" style={{ marginTop: 0, marginBottom: '16px' }}>
          <strong style={{ display: 'block', marginBottom: '6px' }}>
            📖 {unitGuide.title} — 本單元高頻速記
          </strong>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.88rem' }}>
            {unitGuide.subsections.map((sub) => (
              <li key={sub.id} style={{ marginBottom: '4px' }}>
                <strong>{sub.title}：</strong>
                {sub.mnemonic ?? sub.summary}
              </li>
            ))}
          </ul>
        </aside>
      ) : null}

      {/* Main Quiz Card */}
      <article className="quiz-card">
        <div className="quiz-meta-row">
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <span className="badge badge--brand">單選題</span>
            <span className="badge badge--neutral">
              {question.subject} · {question.unit} ({question.indicator})
            </span>
            {question.round ? (
              <span className="badge badge--neutral">{question.round}</span>
            ) : null}
            <span className={`badge ${question.questionType === 'code' || question.questionType === 'image' ? 'badge--info' : 'badge--neutral'}`}>
              {TYPE_LABEL[question.questionType] ?? question.questionType}
            </span>
            {question.imageUrl ? <span className="badge badge--info">🖼️ 附圖題</span> : null}
            <span className="badge badge--neutral">
              {question.source === 'past-exam' ? '官方歷屆試題' : '官方學習指引'}
            </span>
          </div>

          <button
            type="button"
            className={`btn btn--sm ${isBookmarked ? 'btn--primary' : 'btn--outline'}`}
            onClick={() => onToggleBookmark(question.id)}
            aria-pressed={isBookmarked}
          >
            <Bookmark size={14} aria-hidden="true" />
            {isBookmarked ? '已收藏' : '收藏 (F)'}
          </button>
        </div>

        <div className="quiz-stem">{question.stem}</div>

        {question.imageUrl ? (
          <QuestionImage src={question.imageUrl} alt={`${question.id} 題目附圖`} />
        ) : null}

        {question.codeSnippet ? <CodeSnippet code={question.codeSnippet} /> : null}

        <div className="option-list" role="radiogroup" aria-label="選項清單">
          {question.options.map((opt, idx) => {
            const isSelected = chosen === idx;
            const isCorrectOption = idx === question.answerIndex;
            let stateClass = '';
            if (isAnswered) {
              if (isCorrectOption) stateClass = 'option-btn--correct';
              else if (isSelected) stateClass = 'option-btn--wrong';
            } else if (isSelected) {
              stateClass = 'option-btn--selected';
            }

            return (
              <button
                key={idx}
                type="button"
                className={`option-btn ${stateClass}`}
                disabled={isAnswered}
                onClick={() => handleSelectOption(idx)}
              >
                <span className="option-letter">{OPTION_LETTERS[idx]}</span>
                <span style={{ flex: 1, whiteSpace: 'pre-wrap' }}>{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Immediate Feedback */}
        {isAnswered ? (
          <div
            className={`feedback-box ${chosen === question.answerIndex ? 'feedback-box--correct' : 'feedback-box--wrong'}`}
            role="status"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, marginBottom: '8px' }}>
              {chosen === question.answerIndex ? (
                <>
                  <CheckCircle2 size={18} color="var(--success)" aria-hidden="true" />
                  <span style={{ color: 'var(--success)' }}>
                    答對了！（正確答案：{OPTION_LETTERS[question.answerIndex]}）
                  </span>
                </>
              ) : (
                <>
                  <XCircle size={18} color="var(--danger)" aria-hidden="true" />
                  <span style={{ color: 'var(--danger)' }}>
                    答錯了！你的選擇：{OPTION_LETTERS[chosen]} · 正確答案：{OPTION_LETTERS[question.answerIndex]}
                  </span>
                </>
              )}
            </div>
            <p style={{ margin: '0 0 8px', fontSize: '0.93rem', lineHeight: 1.65 }}>
              {question.explanation}
            </p>
            {question.keyTakeaway ? (
              <div className="badge badge--brand" style={{ whiteSpace: 'normal', textAlign: 'left', padding: '6px 10px' }}>
                💡 考點速記：{question.keyTakeaway}
              </div>
            ) : question.topic ? (
              <div className="badge badge--brand" style={{ whiteSpace: 'normal', textAlign: 'left', padding: '6px 10px' }}>
                📌 主題分類：{question.chapter ? `${question.chapter} · ` : ''}{question.topic}
              </div>
            ) : null}
          </div>
        ) : null}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
            marginTop: '14px'
          }}
        >
          <Save size={14} aria-hidden="true" />
          <span>進度會自動儲存，中途離開也可從首頁「繼續上次的練習」接續。快捷鍵：1–4 作答 · F 收藏 · Enter/→ 下一題</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '18px', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" className="btn btn--outline" onClick={handlePrev} disabled={safeIndex === 0}>
              <ArrowLeft size={16} aria-hidden="true" />
              上一題
            </button>
            <button type="button" className="btn btn--ghost" onClick={onExit}>
              暫存並離開
            </button>
          </div>

          <button type="button" className="btn btn--primary" onClick={handleNext}>
            {safeIndex + 1 >= validIds.length ? '查看練習總結' : '下一題'}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </article>
    </main>
  );
}
