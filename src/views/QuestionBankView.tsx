import { useMemo, useState } from 'react';
import { Bookmark, Eye, EyeOff, Play, Search } from 'lucide-react';
import { SUBJECTS, UNITS } from '../data/curriculum';
import { ALL_QUESTIONS } from '../data/questions';
import type { QuestionType, SubjectCode, UnitCode, UserProgress } from '../types/ipas';
import { CodeSnippet } from '../utils/pythonHighlight';

interface QuestionBankViewProps {
  progress: UserProgress;
  onToggleBookmark: (qid: string) => void;
  onPracticeFiltered: (title: string, ids: string[]) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuestionBankView({
  progress,
  onToggleBookmark,
  onPracticeFiltered
}: QuestionBankViewProps) {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<'ALL' | SubjectCode>('ALL');
  const [unitFilter, setUnitFilter] = useState<'ALL' | UnitCode>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | QuestionType>('ALL');
  const [onlyWrongOrSaved, setOnlyWrongOrSaved] = useState<'none' | 'wrong' | 'bookmarked'>('none');
  const [showAnswers, setShowAnswers] = useState(true);

  const filtered = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return ALL_QUESTIONS.filter((q) => {
      if (subjectFilter !== 'ALL' && q.subject !== subjectFilter) return false;
      if (unitFilter !== 'ALL' && q.unit !== unitFilter) return false;
      if (typeFilter !== 'ALL' && q.questionType !== typeFilter) return false;
      if (onlyWrongOrSaved === 'bookmarked' && !progress.bookmarks.includes(q.id)) return false;
      if (onlyWrongOrSaved === 'wrong' && (progress.answeredStats[q.id]?.wrongCount ?? 0) === 0) return false;
      if (qLower) {
        const hay = `${q.id} ${q.unit} ${q.indicator} ${q.stem} ${q.codeSnippet ?? ''} ${q.explanation} ${q.keyTakeaway}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [search, subjectFilter, unitFilter, typeFilter, onlyWrongOrSaved, progress.bookmarks, progress.answeredStats]);

  const availableUnits = UNITS.filter((u) => subjectFilter === 'ALL' || u.subject === subjectFilter);

  return (
    <main className="page-container">
      <section className="card" style={{ marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
          <div>
            <h2 style={{ margin: '0 0 4px' }}>📜 中級完整題庫總覽（共 {ALL_QUESTIONS.length} 題）</h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              支援關鍵字檢索、依科目/能力指標/程式閱讀題篩選，並可隨時切換「答案與解析」顯示或直接帶入測驗模式。
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={() => setShowAnswers((v) => !v)}
            >
              {showAnswers ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
              {showAnswers ? '隱藏答案與解析' : '顯示答案與解析'}
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={filtered.length === 0}
              onClick={() =>
                onPracticeFiltered(`題庫自選練習 (${filtered.length} 題)`, filtered.map((q) => q.id))
              }
            >
              <Play size={14} aria-hidden="true" />
              練習目前篩選 ({filtered.length} 題)
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 220px' }}>
            <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="search"
              placeholder="搜尋題幹、程式碼 (如 groupby, Pipeline) 或法規關鍵字..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px 9px 32px',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-subtle)'
              }}
            />
          </div>

          <select
            aria-label="篩選科目"
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value as 'ALL' | SubjectCode);
              setUnitFilter('ALL');
            }}
            style={{ padding: '9px 10px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }}
          >
            <option value="ALL">全部科目</option>
            <option value="L21">{SUBJECTS.L21.shortName}</option>
            <option value="L22">{SUBJECTS.L22.shortName}</option>
            <option value="L23">{SUBJECTS.L23.shortName}</option>
          </select>

          <select
            aria-label="篩選單元"
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value as 'ALL' | UnitCode)}
            style={{ padding: '9px 10px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }}
          >
            <option value="ALL">全部單元</option>
            {availableUnits.map((u) => (
              <option key={u.code} value={u.code}>
                {u.title}
              </option>
            ))}
          </select>

          <select
            aria-label="篩選題型"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'ALL' | QuestionType)}
            style={{ padding: '9px 10px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }}
          >
            <option value="ALL">全部題型</option>
            <option value="code">🐍 Python 程式閱讀</option>
            <option value="scenario">情境規劃題</option>
            <option value="governance">法規治理題</option>
            <option value="calculation">計算推導題</option>
            <option value="concept">核心觀念題</option>
          </select>

          <select
            aria-label="篩選作答狀態"
            value={onlyWrongOrSaved}
            onChange={(e) => setOnlyWrongOrSaved(e.target.value as 'none' | 'wrong' | 'bookmarked')}
            style={{ padding: '9px 10px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }}
          >
            <option value="none">不限狀態</option>
            <option value="wrong">曾答錯題目</option>
            <option value="bookmarked">已收藏題目</option>
          </select>
        </div>
      </section>

      <div style={{ marginBottom: '12px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
        共符合 <strong>{filtered.length}</strong> 題
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filtered.map((q) => {
          const bookmarked = progress.bookmarks.includes(q.id);
          return (
            <article key={q.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <span className="badge badge--brand">{q.id}</span>
                  <span className="badge badge--neutral">{q.unit} · {q.indicator}</span>
                  {q.questionType === 'code' ? (
                    <span className="badge badge--info">🐍 Python 程式閱讀</span>
                  ) : null}
                  <span className="badge badge--neutral">
                    {q.source === 'official-style' ? '高頻代表題' : '擴充實戰題'}
                  </span>
                </div>
                <button
                  type="button"
                  className={`btn btn--sm ${bookmarked ? 'btn--primary' : 'btn--outline'}`}
                  onClick={() => onToggleBookmark(q.id)}
                >
                  <Bookmark size={13} aria-hidden="true" />
                  {bookmarked ? '已收藏' : '收藏'}
                </button>
              </div>

              <p style={{ fontWeight: 600, marginBottom: '10px', whiteSpace: 'pre-line' }}>{q.stem}</p>
              {q.codeSnippet ? <CodeSnippet code={q.codeSnippet} /> : null}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: showAnswers ? '12px' : 0 }}>
                {q.options.map((opt, idx) => {
                  const isAns = showAnswers && idx === q.answerIndex;
                  return (
                    <div
                      key={idx}
                      style={{
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1px solid',
                        borderColor: isAns ? 'var(--success)' : 'var(--border-color)',
                        background: isAns ? 'var(--success-soft)' : 'var(--bg-subtle)',
                        fontSize: '0.9rem',
                        whiteSpace: 'pre-wrap'
                      }}
                    >
                      <strong>{OPTION_LETTERS[idx]}.</strong> {opt}
                      {isAns ? <strong style={{ marginLeft: '10px', color: 'var(--success)' }}>✔ 正解</strong> : null}
                    </div>
                  );
                })}
              </div>

              {showAnswers ? (
                <div className="feedback-box feedback-box--info" style={{ marginTop: 0 }}>
                  <p style={{ margin: '0 0 6px', fontSize: '0.9rem' }}>
                    <strong>解析：</strong>
                    {q.explanation}
                  </p>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--brand-accent)' }}>
                    💡 {q.keyTakeaway}
                  </div>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </main>
  );
}
