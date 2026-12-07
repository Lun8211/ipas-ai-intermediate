import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Eye, EyeOff, Play, Search } from 'lucide-react';
import { QuestionImage } from '../components/QuestionImage';
import { SUBJECTS, UNITS } from '../data/curriculum';
import { getAllQuestions, getAvailableRounds } from '../data/questions';
import type { QuestionType, SubjectCode, UnitCode, UserProgress } from '../types/ipas';
import { CodeSnippet } from '../utils/pythonHighlight';

interface QuestionBankViewProps {
  progress: UserProgress;
  onToggleBookmark: (qid: string) => void;
  onPracticeFiltered: (title: string, ids: string[]) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const PAGE_SIZE = 30;

export function QuestionBankView({
  progress,
  onToggleBookmark,
  onPracticeFiltered
}: QuestionBankViewProps) {
  const allQuestions = getAllQuestions();
  const rounds = getAvailableRounds();

  const [search, setSearch] = useState('');
  const [roundFilter, setRoundFilter] = useState<string>('ALL');
  const [subjectFilter, setSubjectFilter] = useState<'ALL' | SubjectCode>('ALL');
  const [unitFilter, setUnitFilter] = useState<'ALL' | UnitCode>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | QuestionType>('ALL');
  const [onlyWrongOrSaved, setOnlyWrongOrSaved] = useState<'none' | 'wrong' | 'bookmarked'>('none');
  const [imageOnly, setImageOnly] = useState(false);
  const [showAnswers, setShowAnswers] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, roundFilter, subjectFilter, unitFilter, typeFilter, onlyWrongOrSaved, imageOnly]);

  const filtered = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return allQuestions.filter((q) => {
      if (roundFilter !== 'ALL' && q.round !== roundFilter) return false;
      if (subjectFilter !== 'ALL' && q.subject !== subjectFilter) return false;
      if (unitFilter !== 'ALL' && q.unit !== unitFilter) return false;
      if (typeFilter !== 'ALL' && q.questionType !== typeFilter) return false;
      if (imageOnly && !q.imageUrl) return false;
      if (onlyWrongOrSaved === 'bookmarked' && !progress.bookmarks.includes(q.id)) return false;
      if (onlyWrongOrSaved === 'wrong' && (progress.answeredStats[q.id]?.wrongCount ?? 0) === 0) return false;
      if (qLower) {
        const hay = `${q.id} ${q.round} ${q.unit} ${q.chapter} ${q.topic} ${q.indicator} ${q.stem} ${q.options.join(' ')} ${q.codeSnippet ?? ''} ${q.explanation} ${q.keyTakeaway ?? ''}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [
    allQuestions,
    roundFilter,
    search,
    subjectFilter,
    unitFilter,
    typeFilter,
    imageOnly,
    onlyWrongOrSaved,
    progress.bookmarks,
    progress.answeredStats
  ]);

  const availableUnits = UNITS.filter((u) => subjectFilter === 'ALL' || u.subject === subjectFilter);
  const visibleItems = filtered.slice(0, visibleCount);

  return (
    <main className="page-container">
      <section className="card" style={{ marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
          <div>
            <h2 style={{ margin: '0 0 4px' }}>📜 中級完整題庫總覽（共 {allQuestions.length} 題）</h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              直接擷取自官方公開 JSON 題庫，支援依梯次（114年第二次、115年第一次、學習指引）、科目、單元、附圖題與關鍵字篩選。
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
              placeholder="搜尋題幹、主題 (如 RAG, 卜瓦松) 或題號..."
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
            aria-label="篩選梯次來源"
            value={roundFilter}
            onChange={(e) => setRoundFilter(e.target.value)}
            style={{ padding: '9px 10px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }}
          >
            <option value="ALL">全部梯次 / 來源</option>
            {rounds.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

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
            <option value="code">🐍 程式 / 虛擬碼閱讀</option>
            <option value="image">🖼️ 附圖判讀題</option>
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

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={imageOnly} onChange={(e) => setImageOnly(e.target.checked)} />
            <span>僅顯示附圖題</span>
          </label>
        </div>
      </section>

      <div style={{ marginBottom: '12px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
        共符合 <strong>{filtered.length}</strong> 題（目前顯示前 {visibleItems.length} 題）
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {visibleItems.map((q) => {
          const bookmarked = progress.bookmarks.includes(q.id);
          return (
            <article key={q.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <span className="badge badge--brand">{q.id}</span>
                  {q.round ? <span className="badge badge--neutral">{q.round}</span> : null}
                  <span className="badge badge--neutral">{q.unit} · {q.indicator}</span>
                  {q.questionType === 'code' ? (
                    <span className="badge badge--info">🐍 程式閱讀</span>
                  ) : null}
                  {q.imageUrl ? <span className="badge badge--info">🖼️ 附圖題</span> : null}
                  <span className="badge badge--neutral">
                    {q.source === 'past-exam' ? '官方歷屆試題' : '官方學習指引'}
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
              {q.imageUrl ? <QuestionImage src={q.imageUrl} alt={`${q.id} 題目附圖`} /> : null}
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
              ) : null}
            </article>
          );
        })}
      </div>

      {filtered.length > visibleCount ? (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          >
            載入更多題目（還有 {filtered.length - visibleCount} 題）
          </button>
        </div>
      ) : null}
    </main>
  );
}
