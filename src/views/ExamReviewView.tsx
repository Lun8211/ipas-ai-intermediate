import { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QuestionImage } from '../components/QuestionImage';
import { getUnitMeta } from '../data/curriculum';
import { getQuestionById } from '../data/questions';
import type { ExamAttempt, UnitCode, UserProgress } from '../types/ipas';
import { CodeSnippet } from '../utils/pythonHighlight';
import { evaluateIntermediateCertification } from '../utils/scoring';

interface ExamReviewViewProps {
  attempt: ExamAttempt;
  progress: UserProgress;
  onToggleBookmark: (qid: string) => void;
  onPracticeWrongIds: (ids: string[]) => void;
  onBackToHub: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

type ReviewFilter = 'all' | 'wrong' | 'flagged' | 'unanswered';

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')} 分 ${String(s).padStart(2, '0')} 秒`;
}

export function ExamReviewView({
  attempt,
  progress,
  onToggleBookmark,
  onPracticeWrongIds,
  onBackToHub
}: ExamReviewViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const unitBreakdown = useMemo(() => {
    const map = new Map<UnitCode, { total: number; correct: number }>();
    for (const qid of attempt.questionIds) {
      const q = getQuestionById(qid);
      if (!q) continue;
      const entry = map.get(q.unit) ?? { total: 0, correct: 0 };
      entry.total += 1;
      if (attempt.answers[qid] === q.answerIndex) entry.correct += 1;
      map.set(q.unit, entry);
    }
    return Array.from(map.entries()).map(([unit, stats]) => ({
      unit,
      meta: getUnitMeta(unit),
      total: stats.total,
      correct: stats.correct,
      pct: Math.round((stats.correct / Math.max(1, stats.total)) * 100)
    }));
  }, [attempt]);

  const wrongIds = useMemo(
    () =>
      attempt.questionIds.filter((qid) => {
        const q = getQuestionById(qid);
        const ans = attempt.answers[qid];
        return q && ans !== undefined && ans !== q.answerIndex;
      }),
    [attempt]
  );

  // Dual-subject certification evaluation when formal pack exists
  const packCertStatus = useMemo(() => {
    if (!attempt.packId) return null;
    const isDA = attempt.packId.startsWith('DA');
    const track = isDA ? 'data-analysis' : 'machine-learning';
    const elecCode = isDA ? 'L22' : 'L23';
    const l21Att =
      attempt.subject === 'L21'
        ? attempt
        : progress.examAttempts.find((a) => a.mode === 'formal' && a.packId === attempt.packId && a.subject === 'L21');
    const elecAtt =
      attempt.subject === elecCode
        ? attempt
        : progress.examAttempts.find((a) => a.mode === 'formal' && a.packId === attempt.packId && a.subject === elecCode);
    return evaluateIntermediateCertification(track, l21Att?.score ?? null, elecAtt?.score ?? null);
  }, [attempt, progress.examAttempts]);

  const filteredIds = attempt.questionIds.filter((qid) => {
    const q = getQuestionById(qid);
    if (!q) return false;
    const chosen = attempt.answers[qid];
    if (filter === 'wrong') return chosen !== undefined && chosen !== q.answerIndex;
    if (filter === 'unanswered') return chosen === undefined;
    if (filter === 'flagged') return attempt.flaggedIds.includes(qid);
    return true;
  });

  const passed = attempt.score >= 70;

  return (
    <main className="page-container page-container--narrow">
      {/* Hero Summary Card (Mirrors formal_review.php) */}
      <section className="card" style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div style={{ fontSize: '2.2rem', marginBottom: '6px' }}>{passed ? '🎉' : '📝'}</div>
        <h2 style={{ margin: '0 0 6px' }}>
          {passed ? '本科已達 70 分及格標準！' : '本科尚未達 70 分及格標準，建議針對錯題加強！'}
        </h2>
        <p style={{ margin: '0 0 14px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          {attempt.title} · 中級單科及格門檻 70 分（各科獨立計算，無兩科平均制）
        </p>

        <div style={{ fontSize: '3rem', fontWeight: 900, lineHeight: 1.1, marginBottom: '18px' }}>
          <span style={{ color: passed ? 'var(--success)' : 'var(--danger)' }}>{attempt.score}</span>
          <span style={{ fontSize: '1.2rem', color: 'var(--text-muted)', fontWeight: 600 }}> / 100</span>
        </div>

        <div className="kpi-grid-4" style={{ marginBottom: '16px' }}>
          <div className="kpi-box">
            <div className="kpi-value" style={{ color: 'var(--brand-accent)' }}>{attempt.questionIds.length}</div>
            <div className="kpi-label">總題數</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value" style={{ color: 'var(--success)' }}>{attempt.correctCount}</div>
            <div className="kpi-label">答對</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value" style={{ color: 'var(--danger)' }}>{attempt.wrongCount}</div>
            <div className="kpi-label">答錯</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value">{attempt.unansweredCount}</div>
            <div className="kpi-label">未作答</div>
          </div>
        </div>

        <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
          作答時間 {formatDuration(attempt.durationSec)} ·{' '}
          {attempt.submissionType === 'timeout' ? '時間到自動交卷' : '主動交卷'} · 離開畫面 {attempt.tabLeaves} 次
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {wrongIds.length > 0 ? (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onPracticeWrongIds(wrongIds)}
            >
              <RotateCcw size={16} aria-hidden="true" />
              針對本次答錯題再特訓 ({wrongIds.length} 題)
            </button>
          ) : null}
          <button type="button" className="btn btn--outline" onClick={onBackToHub}>
            返回模擬考區
          </button>
        </div>
      </section>

      {/* Dual-Subject Certification Evaluation (if pack) */}
      {packCertStatus ? (
        <section
          className={`feedback-box ${
            packCertStatus.status === 'certified'
              ? 'feedback-box--correct'
              : packCertStatus.status === 'single-retained'
                ? 'feedback-box--warning'
                : 'feedback-box--wrong'
          }`}
          style={{ marginTop: 0, marginBottom: '20px' }}
        >
          <strong style={{ display: 'block', marginBottom: '4px' }}>
            🎓 中級發證判定（{packCertStatus.certificateName}）
          </strong>
          <div style={{ fontWeight: 700, marginBottom: '4px' }}>{packCertStatus.headline}</div>
          <p style={{ margin: 0, fontSize: '0.88rem' }}>{packCertStatus.detail}</p>
        </section>
      ) : null}

      {/* Unit Performance Breakdown */}
      <section className="card" style={{ marginBottom: '20px' }}>
        <h3 style={{ margin: '0 0 12px' }}>📊 各單元表現分佈</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {unitBreakdown.map((u) => (
            <div key={u.unit}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '4px' }}>
                <strong>{u.meta.title}</strong>
                <span>
                  {u.correct} / {u.total} 題（<strong style={{ color: u.pct >= 70 ? 'var(--success)' : 'var(--danger)' }}>{u.pct}%</strong>）
                </span>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill ${u.pct >= 70 ? 'progress-fill--success' : ''}`}
                  style={{ width: `${u.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Question-by-Question Review */}
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
          <h3 style={{ margin: 0 }}>🔍 逐題解析與回顧</h3>
          <div className="segmented-control" role="tablist" aria-label="篩選回顧題目">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              className={`segmented-btn ${filter === 'all' ? 'segmented-btn--active' : ''}`}
              onClick={() => setFilter('all')}
            >
              全部 ({attempt.questionIds.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'wrong'}
              className={`segmented-btn ${filter === 'wrong' ? 'segmented-btn--active' : ''}`}
              onClick={() => setFilter('wrong')}
            >
              只看答錯 ({attempt.wrongCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'flagged'}
              className={`segmented-btn ${filter === 'flagged' ? 'segmented-btn--active' : ''}`}
              onClick={() => setFilter('flagged')}
            >
              已標記 ({attempt.flaggedIds.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'unanswered'}
              className={`segmented-btn ${filter === 'unanswered' ? 'segmented-btn--active' : ''}`}
              onClick={() => setFilter('unanswered')}
            >
              未作答 ({attempt.unansweredCount})
            </button>
          </div>
        </div>

        {filteredIds.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>
            此篩選條件下沒有符合的題目。
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {filteredIds.map((qid) => {
              const q = getQuestionById(qid);
              if (!q) return null;
              const origNum = attempt.questionIds.indexOf(qid) + 1;
              const chosen = attempt.answers[qid];
              const isCorrect = chosen === q.answerIndex;
              const bookmarked = progress.bookmarks.includes(qid);

              return (
                <article
                  key={qid}
                  className="card card--subtle"
                  style={{
                    borderLeft: `4px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'}`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className="badge badge--neutral">第 {origNum} 題</span>
                      {q.round ? <span className="badge badge--neutral">{q.round}</span> : null}
                      <span className="badge badge--brand">{q.unit} · {q.indicator}</span>
                      {isCorrect ? (
                        <span className="badge badge--success">
                          <CheckCircle2 size={13} aria-hidden="true" /> 答對
                        </span>
                      ) : chosen === undefined ? (
                        <span className="badge badge--warning">未作答</span>
                      ) : (
                        <span className="badge badge--danger">
                          <XCircle size={13} aria-hidden="true" /> 答錯
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className={`btn btn--sm ${bookmarked ? 'btn--primary' : 'btn--outline'}`}
                      onClick={() => onToggleBookmark(qid)}
                    >
                      <Bookmark size={13} aria-hidden="true" />
                      {bookmarked ? '已收藏' : '收藏'}
                    </button>
                  </div>

                  <p style={{ fontWeight: 600, marginBottom: '10px', whiteSpace: 'pre-line' }}>{q.stem}</p>
                  {q.imageUrl ? <QuestionImage src={q.imageUrl} alt={`${q.id} 題目附圖`} /> : null}
                  {q.codeSnippet ? <CodeSnippet code={q.codeSnippet} /> : null}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                    {q.options.map((opt, idx) => {
                      const isAns = idx === q.answerIndex;
                      const isYours = chosen === idx;
                      return (
                        <div
                          key={idx}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: '1px solid',
                            borderColor: isAns ? 'var(--success)' : isYours ? 'var(--danger)' : 'var(--border-color)',
                            background: isAns ? 'var(--success-soft)' : isYours ? 'var(--danger-soft)' : 'var(--bg-surface)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: '10px',
                            fontSize: '0.9rem'
                          }}
                        >
                          <span style={{ whiteSpace: 'pre-wrap' }}>
                            <strong>{OPTION_LETTERS[idx]}.</strong> {opt}
                          </span>
                          <span style={{ flexShrink: 0, fontWeight: 700, fontSize: '0.82rem' }}>
                            {isAns ? '✔ 正確答案' : isYours ? '👈 你的選擇' : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="feedback-box feedback-box--info" style={{ marginTop: 0 }}>
                    <div style={{ fontWeight: 700, marginBottom: '4px' }}>解析：</div>
                    <p style={{ margin: '0 0 6px', fontSize: '0.9rem' }}>{q.explanation}</p>
                    {q.keyTakeaway ? (
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--brand-accent)' }}>
                        💡 {q.keyTakeaway}
                      </div>
                    ) : q.topic ? (
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--brand-accent)' }}>
                        📌 主題：{q.chapter ? `${q.chapter} · ` : ''}{q.topic}
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
