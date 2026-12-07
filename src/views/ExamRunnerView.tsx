import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Clock, Flag, Maximize2, Send, ShieldAlert } from 'lucide-react';
import { ModalDialog } from '../components/ModalDialog';
import { QuestionImage } from '../components/QuestionImage';
import { QuestionPalette } from '../components/QuestionPalette';
import { getQuestionById } from '../data/questions';
import type { ExamAttempt, SubjectCode } from '../types/ipas';
import { CodeSnippet } from '../utils/pythonHighlight';

interface ExamRunnerViewProps {
  config: {
    mode: 'formal' | 'mock';
    packId?: string;
    title: string;
    subject: SubjectCode;
    questionIds: string[];
    durationMinutes: number;
    enforceFullscreen: boolean;
  };
  onSubmitAttempt: (attempt: ExamAttempt) => void;
  onCancel: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ExamRunnerView({ config, onSubmitAttempt, onCancel }: ExamRunnerViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(config.durationMinutes * 60);
  const [tabLeaves, setTabLeaves] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [abortConfirmOpen, setAbortConfirmOpen] = useState(false);

  const startedAtRef = useRef(Date.now());
  const submittedRef = useRef(false);

  const finalizeExam = useCallback(
    (submissionType: ExamAttempt['submissionType']) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }

      let correctCount = 0;
      let wrongCount = 0;
      let unansweredCount = 0;

      for (const qid of config.questionIds) {
        const q = getQuestionById(qid);
        const chosen = answers[qid];
        if (chosen === undefined) {
          unansweredCount += 1;
        } else if (q && chosen === q.answerIndex) {
          correctCount += 1;
        } else {
          wrongCount += 1;
        }
      }

      const total = config.questionIds.length || 1;
      const score = Math.round((correctCount / total) * 100);
      const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));

      onSubmitAttempt({
        id: `EXAM-${Date.now()}`,
        mode: config.mode,
        packId: config.packId,
        title: config.title,
        subject: config.subject,
        questionIds: config.questionIds,
        answers,
        flaggedIds,
        score,
        correctCount,
        wrongCount,
        unansweredCount,
        durationSec,
        tabLeaves,
        submissionType,
        createdAt: new Date().toISOString()
      });
    },
    [answers, config, flaggedIds, onSubmitAttempt, tabLeaves]
  );

  // Request fullscreen optionally
  useEffect(() => {
    if (config.enforceFullscreen && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    return () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, [config.enforceFullscreen]);

  // Countdown Timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (secondsLeft === 0 && !submittedRef.current) {
      finalizeExam('timeout');
    }
  }, [secondsLeft, finalizeExam]);

  // Tab visibility leave counter
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && !submittedRef.current) {
        setTabLeaves((n) => n + 1);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const currentQid = config.questionIds[currentIndex];
  const question = getQuestionById(currentQid);
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = config.questionIds.length - answeredCount;
  const isFlagged = flaggedIds.includes(currentQid);

  if (!question) {
    return null;
  }

  const toggleFlag = (qid: string) => {
    setFlaggedIds((prev) => (prev.includes(qid) ? prev.filter((id) => id !== qid) : [...prev, qid]));
  };

  return (
    <main className="page-container">
      <div className="exam-layout">
        {/* Main Question Area */}
        <article className="quiz-card">
          <div className="quiz-meta-row">
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="badge badge--brand">
                第 {currentIndex + 1} / {config.questionIds.length} 題
              </span>
              <span className="badge badge--neutral">{question.subject} 模擬試題</span>
              {question.round ? <span className="badge badge--neutral">{question.round}</span> : null}
              {question.imageUrl ? <span className="badge badge--info">🖼️ 附圖題</span> : null}
              {question.questionType === 'code' ? (
                <span className="badge badge--info">🐍 程式閱讀題</span>
              ) : null}
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button
                type="button"
                className={`btn btn--sm ${isFlagged ? 'btn--primary' : 'btn--outline'}`}
                onClick={() => toggleFlag(currentQid)}
                aria-pressed={isFlagged}
              >
                <Flag size={14} aria-hidden="true" />
                {isFlagged ? '已標記' : '標記存疑'}
              </button>
              {config.enforceFullscreen && !document.fullscreenElement ? (
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => document.documentElement.requestFullscreen().catch(() => {})}
                >
                  <Maximize2 size={14} aria-hidden="true" />
                  恢復全螢幕
                </button>
              ) : null}
            </div>
          </div>

          <div className="quiz-stem">{question.stem}</div>
          {question.imageUrl ? (
            <QuestionImage src={question.imageUrl} alt={`${question.id} 題目附圖`} />
          ) : null}
          {question.codeSnippet ? <CodeSnippet code={question.codeSnippet} /> : null}

          <div className="option-list" role="radiogroup" aria-label="模擬考選項">
            {question.options.map((opt, idx) => {
              const isSelected = answers[currentQid] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`option-btn ${isSelected ? 'option-btn--selected' : ''}`}
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQid]: idx }))}
                >
                  <span className="option-letter">{OPTION_LETTERS[idx]}</span>
                  <span style={{ flex: 1, whiteSpace: 'pre-wrap' }}>{opt}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '22px', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn btn--outline"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                上一題
              </button>
              <button
                type="button"
                className="btn btn--primary"
                disabled={currentIndex + 1 >= config.questionIds.length}
                onClick={() => setCurrentIndex((i) => Math.min(config.questionIds.length - 1, i + 1))}
              >
                下一題
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              className="btn btn--outline"
              onClick={() => setAbortConfirmOpen(true)}
            >
              放棄退出
            </button>
          </div>
        </article>

        {/* Right Sidebar: Timer, Stats & Palette */}
        <aside className="card exam-sidebar">
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '10px',
              background: secondsLeft < 300 ? 'var(--danger-soft)' : 'var(--brand-soft)',
              border: `1px solid ${secondsLeft < 300 ? 'var(--danger-border)' : 'var(--brand-accent)'}`,
              textAlign: 'center',
              marginBottom: '14px'
            }}
          >
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px' }}>
              <Clock size={14} aria-hidden="true" /> 剩餘時間
            </div>
            <div style={{ fontSize: '1.7rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: secondsLeft < 300 ? 'var(--danger)' : 'var(--brand-accent)' }}>
              {formatTimer(secondsLeft)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '10px' }}>
            <span>已作答：<strong>{answeredCount}</strong> / {config.questionIds.length}</span>
            <span>標記：<strong>{flaggedIds.length}</strong></span>
          </div>

          {config.mode === 'formal' ? (
            <div className="badge badge--neutral" style={{ width: '100%', justifyContent: 'center', marginBottom: '12px' }}>
              <ShieldAlert size={13} aria-hidden="true" />
              切換分頁／視窗次數：{tabLeaves} 次
            </div>
          ) : null}

          <QuestionPalette
            questionIds={config.questionIds}
            currentIndex={currentIndex}
            answers={answers}
            flaggedIds={flaggedIds}
            onJump={setCurrentIndex}
          />

          <button
            type="button"
            className="btn btn--primary"
            style={{ width: '100%', marginTop: '16px' }}
            onClick={() => setConfirmOpen(true)}
          >
            <Send size={16} aria-hidden="true" />
            交卷並查看解析
          </button>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      <ModalDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="確認交卷並計分？"
        maxWidth="440px"
        footer={
          <>
            <button type="button" className="btn btn--outline" autoFocus onClick={() => setConfirmOpen(false)}>
              繼續檢查作答
            </button>
            <button type="button" className="btn btn--primary" onClick={() => finalizeExam('manual')}>
              確定交卷
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.94rem' }}>
          <p style={{ margin: 0 }}>
            目前共有 <strong>{answeredCount}</strong> 題已作答、
            <strong style={{ color: unansweredCount > 0 ? 'var(--danger)' : 'var(--success)' }}>
              {unansweredCount} 題未作答
            </strong>
            、標記存疑 <strong>{flaggedIds.length}</strong> 題。
          </p>
          {unansweredCount > 0 ? (
            <div className="feedback-box feedback-box--warning" style={{ marginTop: 0 }}>
              尚有 {unansweredCount} 題空白未作答，單選題無倒扣，建議回去補答！
            </div>
          ) : null}
        </div>
      </ModalDialog>

      {/* Abort Confirmation Modal */}
      <ModalDialog
        open={abortConfirmOpen}
        onClose={() => setAbortConfirmOpen(false)}
        title="確定放棄本次測驗？"
        maxWidth="400px"
        footer={
          <>
            <button type="button" className="btn btn--outline" autoFocus onClick={() => setAbortConfirmOpen(false)}>
              繼續作答
            </button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => {
                if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
                onCancel();
              }}
            >
              確定放棄退出
            </button>
          </>
        }
      >
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          放棄後本次測驗作答進度將不會列入模擬成績紀錄。
        </p>
      </ModalDialog>
    </main>
  );
}
