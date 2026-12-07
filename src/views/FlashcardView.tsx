import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, HelpCircle, List, RotateCw, Smile, Sparkles, Zap } from 'lucide-react';
import { SUBJECTS } from '../data/curriculum';
import { FLASHCARDS } from '../data/flashcards';
import { shuffleItems } from '../data/questions';
import type { ConceptCard, SubjectCode, UnitCode, UserProgress } from '../types/ipas';

interface FlashcardViewProps {
  progress: UserProgress;
  concepts?: ConceptCard[];
  onRateCard: (cardId: string, status: 'mastered' | 'weak') => void;
}

type FlashMode = 'flip' | 'quiz' | 'list' | 'daily';

export function FlashcardView({ progress, concepts = [], onRateCard }: FlashcardViewProps) {
  const [mode, setMode] = useState<FlashMode>('flip');
  const [subjectFilter, setSubjectFilter] = useState<'ALL' | SubjectCode>('ALL');
  const [unitFilter, setUnitFilter] = useState<'ALL' | UnitCode>('ALL');
  const [onlyWeak, setOnlyWeak] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz state
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

  const filteredCards = useMemo(() => {
    return FLASHCARDS.filter((c) => {
      if (subjectFilter !== 'ALL' && c.subject !== subjectFilter) return false;
      if (unitFilter !== 'ALL' && c.unit !== unitFilter) return false;
      if (onlyWeak && progress.flashcardStatus[c.id] !== 'weak') return false;
      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        const hay = `${c.termZh} ${c.termEn} ${c.definition} ${c.examContext}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subjectFilter, unitFilter, onlyWeak, searchTerm, progress.flashcardStatus]);

  const filteredConcepts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return concepts.filter((c) => {
      if (subjectFilter !== 'ALL' && c.subject !== subjectFilter) return false;
      if (q) {
        const hay = `${c.title} ${c.chapter} ${c.subjectLabel} ${c.body}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [concepts, subjectFilter, searchTerm]);

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
    setQuizAnswer(null);
  }, [subjectFilter, unitFilter, onlyWeak, mode]);

  const safeIdx = Math.min(cardIndex, Math.max(0, filteredCards.length - 1));
  const currentCard = filteredCards[safeIdx];

  // Build deterministic 4 options for quiz mode per card
  const quizOptions = useMemo(() => {
    if (!currentCard) return [];
    const others = shuffleItems(FLASHCARDS.filter((c) => c.id !== currentCard.id)).slice(0, 3);
    const all = shuffleItems([currentCard, ...others]);
    return all;
  }, [currentCard?.id]);

  // Keyboard shortcut Space to flip in flip mode
  useEffect(() => {
    if (mode !== 'flip') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFlipped(false);
        setCardIndex((i) => (filteredCards.length > 0 ? (i + 1) % filteredCards.length : 0));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFlipped(false);
        setCardIndex((i) => (filteredCards.length > 0 ? (i - 1 + filteredCards.length) % filteredCards.length : 0));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, filteredCards.length]);

  const masteredCount = FLASHCARDS.filter((c) => progress.flashcardStatus[c.id] === 'mastered').length;
  const weakCount = FLASHCARDS.filter((c) => progress.flashcardStatus[c.id] === 'weak').length;

  const availableUnits = useMemo(() => {
    const set = new Set<UnitCode>();
    for (const c of FLASHCARDS) {
      if (subjectFilter === 'ALL' || c.subject === subjectFilter) set.add(c.unit);
    }
    return Array.from(set);
  }, [subjectFilter]);

  const advanceCard = () => {
    setFlipped(false);
    setQuizAnswer(null);
    setCardIndex((i) => (filteredCards.length > 0 ? (i + 1) % filteredCards.length : 0));
  };

  return (
    <main className="page-container page-container--narrow">
      {/* Mode Switcher & Filter Toolbar */}
      <section className="card" style={{ marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
          <div className="segmented-control" role="tablist" aria-label="閃卡學習模式">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'flip'}
              className={`segmented-btn ${mode === 'flip' ? 'segmented-btn--active' : ''}`}
              onClick={() => setMode('flip')}
            >
              <RotateCw size={14} aria-hidden="true" style={{ marginRight: 5, verticalAlign: '-2px' }} />
              翻卡記憶
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'quiz'}
              className={`segmented-btn ${mode === 'quiz' ? 'segmented-btn--active' : ''}`}
              onClick={() => setMode('quiz')}
            >
              <Zap size={14} aria-hidden="true" style={{ marginRight: 5, verticalAlign: '-2px' }} />
              閃卡快測
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'list'}
              className={`segmented-btn ${mode === 'list' ? 'segmented-btn--active' : ''}`}
              onClick={() => setMode('list')}
            >
              <List size={14} aria-hidden="true" style={{ marginRight: 5, verticalAlign: '-2px' }} />
              全部名詞清單 ({FLASHCARDS.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'daily'}
              className={`segmented-btn ${mode === 'daily' ? 'segmented-btn--active' : ''}`}
              onClick={() => setMode('daily')}
            >
              <Sparkles size={14} aria-hidden="true" style={{ marginRight: 5, verticalAlign: '-2px' }} />
              每日觀念卡 ({concepts.length})
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge badge--success">😊 已熟悉 {masteredCount}</span>
            <span className="badge badge--warning">🤔 待加強 {weakCount}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            aria-label="依科目篩選閃卡"
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value as 'ALL' | SubjectCode);
              setUnitFilter('ALL');
            }}
            style={{
              padding: '8px 10px',
              borderRadius: '8px',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-subtle)'
            }}
          >
            <option value="ALL">全部科目</option>
            <option value="L21">{SUBJECTS.L21.shortName}</option>
            <option value="L22">{SUBJECTS.L22.shortName}</option>
            <option value="L23">{SUBJECTS.L23.shortName}</option>
          </select>

          {mode !== 'daily' ? (
            <>
              <select
                aria-label="依單元篩選閃卡"
                value={unitFilter}
                onChange={(e) => setUnitFilter(e.target.value as 'ALL' | UnitCode)}
                style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-subtle)'
                }}
              >
                <option value="ALL">全部單元</option>
                {availableUnits.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={onlyWeak} onChange={(e) => setOnlyWeak(e.target.checked)} />
                <span>只複習「待加強」卡片</span>
              </label>
            </>
          ) : null}

          {mode === 'list' || mode === 'daily' ? (
            <input
              type="search"
              placeholder={mode === 'daily' ? '搜尋公開觀念卡標題、章節或內容...' : '搜尋中/英文名詞或考點...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                flex: 1,
                minWidth: '180px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-subtle)'
              }}
            />
          ) : null}
        </div>
      </section>

      {mode === 'daily' ? (
        filteredConcepts.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
            {concepts.length === 0 ? '目前未載入公開觀念卡，請回首頁重新整理題庫。' : '目前篩選條件下沒有符合的觀念卡。'}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredConcepts.map((c) => (
              <article key={c.id} className="card concept-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--brand-accent)' }}>{c.title}</strong>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="badge badge--brand">{c.subject}</span>
                    {c.chapter ? <span className="badge badge--neutral">{c.chapter}</span> : null}
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: '0.93rem', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                  {c.body}
                </p>
              </article>
            ))}
          </div>
        )
      ) : filteredCards.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '32px' }}>
          <p style={{ color: 'var(--text-muted)' }}>目前篩選條件下沒有符合的閃卡，請放寬條件後再試。</p>
          {onlyWeak ? (
            <button type="button" className="btn btn--outline btn--sm" onClick={() => setOnlyWeak(false)}>
              顯示全部卡片
            </button>
          ) : null}
        </div>
      ) : mode === 'flip' && currentCard ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', fontSize: '0.9rem' }}>
            <strong>第 {safeIdx + 1} / {filteredCards.length} 張</strong>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              點擊卡片或按空白鍵 Space 翻面 · 左右鍵切題
            </span>
          </div>

          <div className="progress-track" style={{ marginBottom: '16px' }}>
            <div
              className="progress-fill"
              style={{ width: `${Math.round(((safeIdx + 1) / filteredCards.length) * 100)}%` }}
            />
          </div>

          <div className="flashcard-scene">
            <div
              role="button"
              tabIndex={0}
              aria-label={`閃卡：${currentCard.termZh}，點擊翻面查看定義`}
              className={`flashcard-card ${flipped ? 'flashcard-card--flipped' : ''}`}
              onClick={() => setFlipped((v) => !v)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setFlipped((v) => !v);
              }}
            >
              {/* Front Face */}
              <div className="flashcard-face">
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <span className="badge badge--brand">
                    {currentCard.subject} · {currentCard.unit} ({currentCard.indicator})
                  </span>
                  {progress.flashcardStatus[currentCard.id] === 'mastered' ? (
                    <span className="badge badge--success">已熟悉</span>
                  ) : progress.flashcardStatus[currentCard.id] === 'weak' ? (
                    <span className="badge badge--warning">待加強</span>
                  ) : null}
                </div>

                <div>
                  <h2 style={{ fontSize: '1.65rem', margin: '0 0 8px', color: 'var(--brand-accent)' }}>
                    {currentCard.termZh}
                  </h2>
                  <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    {currentCard.termEn}
                  </div>
                </div>

                <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  👆 點擊卡片查看中級核心定義與考點提示
                </div>
              </div>

              {/* Back Face */}
              <div className="flashcard-face flashcard-face--back">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <strong style={{ color: 'var(--brand-accent)', fontSize: '1.08rem' }}>
                    {currentCard.termZh}（{currentCard.termEn}）
                  </strong>
                  <span className="badge badge--neutral">{currentCard.unit}</span>
                </div>

                <p style={{ fontSize: '0.97rem', lineHeight: 1.7, margin: '0 0 12px', flex: 1 }}>
                  {currentCard.definition}
                </p>

                <div className="feedback-box feedback-box--info" style={{ marginTop: 0 }}>
                  <strong>📌 中級出題線索：</strong>
                  <span>{currentCard.examContext}</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '18px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => {
                onRateCard(currentCard.id, 'weak');
                advanceCard();
              }}
            >
              <HelpCircle size={16} color="var(--warning)" aria-hidden="true" />
              🤔 待加強（下一張）
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                onRateCard(currentCard.id, 'mastered');
                advanceCard();
              }}
            >
              <Smile size={16} aria-hidden="true" />
              😊 已熟悉（下一張）
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14px' }}>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i - 1 + filteredCards.length) % filteredCards.length);
              }}
            >
              <ArrowLeft size={14} aria-hidden="true" /> 上一張
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={advanceCard}>
              下一張 <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : mode === 'quiz' && currentCard ? (
        <div className="quiz-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span className="badge badge--brand">
              第 {safeIdx + 1} / {filteredCards.length} 題 · {currentCard.unit}
            </span>
            <span className="badge badge--success">
              閃卡測驗得分 {quizScore.correct} / {quizScore.total}
            </span>
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '8px' }}>
            請根據以下核心定義，選出最精確對應的中級專有名詞：
          </p>
          <div className="quiz-stem" style={{ background: 'var(--bg-subtle)', padding: '14px 16px', borderRadius: '10px' }}>
            {currentCard.definition}
          </div>

          <div className="option-list">
            {quizOptions.map((optCard, idx) => {
              const isChosen = quizAnswer === idx;
              const isAns = optCard.id === currentCard.id;
              let cls = '';
              if (quizAnswer !== null) {
                if (isAns) cls = 'option-btn--correct';
                else if (isChosen) cls = 'option-btn--wrong';
              }
              return (
                <button
                  key={optCard.id}
                  type="button"
                  disabled={quizAnswer !== null}
                  className={`option-btn ${cls}`}
                  onClick={() => {
                    setQuizAnswer(idx);
                    const ok = optCard.id === currentCard.id;
                    setQuizScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }));
                    onRateCard(currentCard.id, ok ? 'mastered' : 'weak');
                  }}
                >
                  <span className="option-letter">{['A', 'B', 'C', 'D'][idx]}</span>
                  <span>
                    <strong>{optCard.termZh}</strong>（{optCard.termEn}）
                  </span>
                </button>
              );
            })}
          </div>

          {quizAnswer !== null ? (
            <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <span className="badge badge--info">📌 {currentCard.examContext}</span>
              <button type="button" className="btn btn--primary" onClick={advanceCard}>
                下一張閃卡 <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredCards.map((c) => {
            const status = progress.flashcardStatus[c.id];
            return (
              <article key={c.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                  <div>
                    <strong style={{ fontSize: '1.04rem', color: 'var(--brand-accent)' }}>{c.termZh}</strong>{' '}
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>({c.termEn})</span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span className="badge badge--neutral">{c.unit} · {c.indicator}</span>
                    {status === 'mastered' ? (
                      <span className="badge badge--success">已熟悉</span>
                    ) : status === 'weak' ? (
                      <span className="badge badge--warning">待加強</span>
                    ) : null}
                  </div>
                </div>
                <p style={{ margin: '0 0 6px', fontSize: '0.92rem' }}>{c.definition}</p>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>📌 {c.examContext}</div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
