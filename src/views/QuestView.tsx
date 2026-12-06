import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Award, CheckCircle2, Heart, Lightbulb, Play, RotateCcw, Sparkles, Star } from 'lucide-react';
import { shuffleItems } from '../data/questions';
import { QUEST_STAGES } from '../data/quests';
import type { QuestChallenge, QuestStage, UserProgress } from '../types/ipas';
import { CodeSnippet } from '../utils/pythonHighlight';
import { getQuestTitle } from '../utils/scoring';

interface QuestViewProps {
  progress: UserProgress;
  onCompleteStage: (stageId: string, stars: number, scorePct: number, xpBonus: number) => void;
}

export function QuestView({ progress, onCompleteStage }: QuestViewProps) {
  const [activeStage, setActiveStage] = useState<QuestStage | null>(null);
  const [openCheatsheetId, setOpenCheatsheetId] = useState<string | null>(null);

  // Stage runner state
  const [queue, setQueue] = useState<QuestChallenge[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [totalOriginCount, setTotalOriginCount] = useState(0);
  const [attemptedOriginalIds, setAttemptedOriginalIds] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [stageDone, setStageDone] = useState<'won' | 'lost' | null>(null);

  // Interactive widget states for current challenge
  const [orderItems, setOrderItems] = useState<string[]>([]);
  const [matchSelection, setMatchSelection] = useState<Record<number, string>>({});
  const [shuffledRights, setShuffledRights] = useState<string[]>([]);

  const clearedCount = QUEST_STAGES.filter((s) => progress.questProgress[s.id]?.cleared).length;
  const totalStars = QUEST_STAGES.reduce((acc, s) => acc + (progress.questProgress[s.id]?.stars ?? 0), 0);
  const badgesEarned = QUEST_STAGES.filter((s) => progress.questProgress[s.id]?.cleared).map((s) => s.badgeName);
  const xpPct = Math.min(100, Math.round((progress.questTotalXp / 1500) * 100));

  const setupWidgetForChallenge = (ch: QuestChallenge | undefined) => {
    setFeedback(null);
    if (!ch) return;
    if (ch.kind === 'order') {
      setOrderItems(shuffleItems(ch.steps));
    } else if (ch.kind === 'match') {
      setShuffledRights(shuffleItems(ch.pairs.map((p) => p.right)));
      setMatchSelection({});
    }
  };

  const startStage = (stage: QuestStage) => {
    const initialQueue = [...stage.challenges];
    setActiveStage(stage);
    setQueue(initialQueue);
    setStepIdx(0);
    setHearts(3);
    setFirstTryCorrect(0);
    setTotalOriginCount(stage.challenges.length);
    setAttemptedOriginalIds(new Set());
    setStageDone(null);
    setupWidgetForChallenge(initialQueue[0]);
  };

  const currentChallenge = queue[stepIdx];

  const handleSubmitResult = (isCorrect: boolean) => {
    if (!activeStage || !currentChallenge || feedback !== null) return;

    const alreadySeen = attemptedOriginalIds.has(currentChallenge.id);
    if (!alreadySeen) {
      setAttemptedOriginalIds((prev) => new Set(prev).add(currentChallenge.id));
      if (isCorrect) setFirstTryCorrect((n) => n + 1);
    }

    if (isCorrect) {
      setFeedback({ ok: true, text: currentChallenge.explanation });
    } else {
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      setFeedback({ ok: false, text: currentChallenge.explanation });
      // Re-queue wrong challenge at the end of stage to verify mastery if still alive
      if (nextHearts > 0) {
        setQueue((q) => [...q, currentChallenge]);
      } else {
        setStageDone('lost');
        onCompleteStage(activeStage.id, 0, 0, activeStage.xpReward);
      }
    }
  };

  const handleNextChallenge = () => {
    if (!activeStage) return;
    if (hearts <= 0) {
      setStageDone('lost');
      return;
    }
    if (stepIdx + 1 >= queue.length) {
      const stars = hearts === 3 ? 3 : hearts === 2 ? 2 : 1;
      const pct = Math.round((firstTryCorrect / Math.max(1, totalOriginCount)) * 100);
      setStageDone('won');
      onCompleteStage(activeStage.id, stars, pct, activeStage.xpReward);
      return;
    }
    const nextIdx = stepIdx + 1;
    setStepIdx(nextIdx);
    setupWidgetForChallenge(queue[nextIdx]);
  };

  const moveOrderItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= orderItems.length) return;
    const copy = [...orderItems];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setOrderItems(copy);
  };

  const allMatched = useMemo(() => {
    if (currentChallenge?.kind !== 'match') return false;
    return currentChallenge.pairs.every((_, i) => Boolean(matchSelection[i]));
  }, [currentChallenge, matchSelection]);

  if (activeStage) {
    return (
      <main className="page-container page-container--narrow">
        <div className="card" style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <span className="badge badge--brand" style={{ marginBottom: '4px' }}>
              STAGE {activeStage.stageNumber} {activeStage.isBoss ? '· BOSS 關' : ''}
            </span>
            <h2 style={{ margin: 0, fontSize: '1.12rem' }}>{activeStage.title}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div aria-label={`剩餘體力 ${hearts} 顆愛心`} style={{ display: 'flex', gap: '4px' }}>
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  size={20}
                  fill={i < hearts ? '#ef4444' : 'none'}
                  color={i < hearts ? '#ef4444' : 'var(--border-strong)'}
                  aria-hidden="true"
                />
              ))}
            </div>
            <button type="button" className="btn btn--outline btn--sm" onClick={() => setActiveStage(null)}>
              返回地圖
            </button>
          </div>
        </div>

        {stageDone === 'won' ? (
          <div className="quiz-card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.6rem', marginBottom: '8px' }}>🏆</div>
            <h2>恭喜通關：{activeStage.title}</h2>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', margin: '10px 0' }}>
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  size={28}
                  fill={s <= hearts ? '#f59e0b' : 'none'}
                  color={s <= hearts ? '#f59e0b' : 'var(--border-strong)'}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p style={{ color: 'var(--text-muted)' }}>
              獲得徽章「<strong>{activeStage.badgeName}</strong>」！剩餘體力 {hearts} 顆獲得 {hearts} 星評價。
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '16px' }}>
              <button type="button" className="btn btn--outline" onClick={() => startStage(activeStage)}>
                <RotateCcw size={15} aria-hidden="true" /> 重新挑戰
              </button>
              <button type="button" className="btn btn--primary" onClick={() => setActiveStage(null)}>
                回到闖關地圖
              </button>
            </div>
          </div>
        ) : stageDone === 'lost' ? (
          <div className="quiz-card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.6rem', marginBottom: '8px' }}>💔</div>
            <h2>體力歸零，挑戰中斷！</h2>
            <p style={{ color: 'var(--text-muted)' }}>
              別氣餒！可以先複習本關「出發前小抄」，熟悉核心判斷原則後再戰！
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '16px' }}>
              <button type="button" className="btn btn--primary" onClick={() => startStage(activeStage)}>
                <RotateCcw size={15} aria-hidden="true" /> 立即再挑戰
              </button>
              <button type="button" className="btn btn--outline" onClick={() => setActiveStage(null)}>
                返回地圖看小抄
              </button>
            </div>
          </div>
        ) : currentChallenge ? (
          <article className="quiz-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span className="badge badge--neutral">
                關卡進度 {stepIdx + 1} / {queue.length}
                {stepIdx >= totalOriginCount ? '（錯題複測確認）' : ''}
              </span>
              <span className="badge badge--info">
                {currentChallenge.kind === 'order'
                  ? '🧩 管線排序題'
                  : currentChallenge.kind === 'match'
                    ? '🔗 情境配對題'
                    : currentChallenge.kind === 'code'
                      ? '🐍 程式判讀題'
                      : '🎯 情境選擇題'}
              </span>
            </div>

            <div className="quiz-stem">{currentChallenge.prompt}</div>
            {'codeSnippet' in currentChallenge && currentChallenge.codeSnippet ? (
              <CodeSnippet code={currentChallenge.codeSnippet} />
            ) : null}

            {(currentChallenge.kind === 'mcq' || currentChallenge.kind === 'code') && (
              <div className="option-list">
                {currentChallenge.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={feedback !== null}
                    className={`option-btn ${
                      feedback !== null
                        ? idx === currentChallenge.answerIndex
                          ? 'option-btn--correct'
                          : ''
                        : ''
                    }`}
                    onClick={() => handleSubmitResult(idx === currentChallenge.answerIndex)}
                  >
                    <span className="option-letter">{['A', 'B', 'C', 'D'][idx]}</span>
                    <span style={{ flex: 1, whiteSpace: 'pre-wrap' }}>{opt}</span>
                  </button>
                ))}
              </div>
            )}

            {currentChallenge.kind === 'order' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {orderItems.map((stepText, idx) => (
                  <div
                    key={stepText}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      padding: '11px 14px',
                      borderRadius: '10px',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>
                      第 {idx + 1} 步：{stepText.replace(/^\d+\.\s*/, '')}
                    </span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        disabled={feedback !== null || idx === 0}
                        aria-label="上移"
                        onClick={() => moveOrderItem(idx, -1)}
                      >
                        <ArrowUp size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        disabled={feedback !== null || idx === orderItems.length - 1}
                        aria-label="下移"
                        onClick={() => moveOrderItem(idx, 1)}
                      >
                        <ArrowDown size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}

                {feedback === null ? (
                  <button
                    type="button"
                    className="btn btn--primary"
                    style={{ alignSelf: 'flex-end', marginTop: '8px' }}
                    onClick={() => {
                      const ok = orderItems.every((val, i) => val === currentChallenge.steps[i]);
                      handleSubmitResult(ok);
                    }}
                  >
                    送出排序答案
                  </button>
                ) : null}
              </div>
            )}

            {currentChallenge.kind === 'match' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {currentChallenge.pairs.map((pair, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr minmax(190px, 260px)',
                      gap: '10px',
                      alignItems: 'center',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{pair.left}</span>
                    <select
                      aria-label={`配對：${pair.left}`}
                      disabled={feedback !== null}
                      value={matchSelection[idx] ?? ''}
                      onChange={(e) =>
                        setMatchSelection((prev) => ({ ...prev, [idx]: e.target.value }))
                      }
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: '1px solid var(--border-strong)',
                        background: 'var(--bg-surface)'
                      }}
                    >
                      <option value="">-- 請選擇對應技術 --</option>
                      {shuffledRights.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}

                {feedback === null ? (
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={!allMatched}
                    style={{ alignSelf: 'flex-end', marginTop: '6px' }}
                    onClick={() => {
                      const ok = currentChallenge.pairs.every((p, i) => matchSelection[i] === p.right);
                      handleSubmitResult(ok);
                    }}
                  >
                    檢查配對結果
                  </button>
                ) : null}
              </div>
            )}

            {feedback ? (
              <div className={`feedback-box ${feedback.ok ? 'feedback-box--correct' : 'feedback-box--wrong'}`}>
                <strong style={{ display: 'block', marginBottom: '6px' }}>
                  {feedback.ok
                    ? '✅ 回答正確！'
                    : '❌ 答錯扣 1 顆愛心（此題稍後會於關末再次出現複測）'}
                </strong>
                <p style={{ margin: '0 0 10px', fontSize: '0.92rem' }}>{feedback.text}</p>
                <button type="button" className="btn btn--primary btn--sm" onClick={handleNextChallenge}>
                  繼續下一關卡題目
                </button>
              </div>
            ) : null}
          </article>
        ) : null}
      </main>
    );
  }

  return (
    <main className="page-container page-container--narrow">
      {/* Top XP & Title Hero Card (Mirrors ml_quest.php) */}
      <section className="hero-banner hero-banner--quest" style={{ marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              👑 目前頭銜：{getQuestTitle(progress.questTotalXp)}
            </div>
            <div className="xp-bar-track" style={{ width: 'min(420px, 76vw)', marginTop: '8px' }}>
              <div className="xp-bar-fill" style={{ width: `${xpPct}%` }} />
            </div>
            <div style={{ fontSize: '0.88rem', opacity: 0.94 }}>
              經驗值 <strong>{progress.questTotalXp} XP</strong> · 涵蓋 L21 / L22 / L23 全中級實戰關卡
            </div>
          </div>
          <Sparkles size={34} opacity={0.9} aria-hidden="true" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '10px' }}>
          <div className="hero-inner-panel" style={{ justifyContent: 'center', textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{clearedCount}/{QUEST_STAGES.length}</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.9 }}>通關關卡</div>
            </div>
          </div>
          <div className="hero-inner-panel" style={{ justifyContent: 'center', textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>⭐ {totalStars}/{QUEST_STAGES.length * 3}</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.9 }}>總星等</div>
            </div>
          </div>
          <div className="hero-inner-panel" style={{ justifyContent: 'center', textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>🏅 {badgesEarned.length}/{QUEST_STAGES.length}</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.9 }}>取得徽章</div>
            </div>
          </div>
        </div>
      </section>

      {/* Rules Card */}
      <section className="card" style={{ marginBottom: '18px' }}>
        <h3 style={{ margin: '0 0 8px' }}>🧭 玩法說明</h3>
        <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.9rem', lineHeight: 1.75, color: 'var(--text-muted)' }}>
          <li>每關結合情境選擇、管線排序、技術配對與 Python 程式判讀；可先展開「出發前小抄」快速複習口訣。</li>
          <li>體力 ❤️❤️❤️：每答錯一題扣 1 顆愛心，且錯題會在該關結尾再次出現確認真的學會；體力歸零則須重頭挑戰。</li>
          <li>星等 ⭐：通關時剩餘 3/2/1 顆愛心分別獲得 3/2/1 星，首次過關可取得專屬徽章與 XP！</li>
        </ul>
      </section>

      {/* Vertical Stage Map */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {QUEST_STAGES.map((stage, idx) => {
          const stProg = progress.questProgress[stage.id];
          const prevCleared = idx === 0 || Boolean(progress.questProgress[QUEST_STAGES[idx - 1].id]?.cleared);
          const unlocked = !stage.isBoss || prevCleared;
          const isSheetOpen = openCheatsheetId === stage.id;

          return (
            <article
              key={stage.id}
              className="card"
              style={{
                borderColor: stage.isBoss ? 'var(--warning)' : stProg?.cleared ? 'var(--success-border)' : 'var(--border-color)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <span className={`badge ${stage.isBoss ? 'badge--warning' : 'badge--brand'}`}>
                      STAGE {stage.stageNumber} {stage.isBoss ? '🔥 FINAL BOSS' : ''}
                    </span>
                    <span className="badge badge--neutral">{stage.subjectScope}</span>
                    <span className="badge badge--info">+{stage.xpReward} XP</span>
                    {stProg?.cleared ? (
                      <span className="badge badge--success">
                        <CheckCircle2 size={13} aria-hidden="true" /> 已獲徽章：{stage.badgeName}
                      </span>
                    ) : null}
                  </div>
                  <h3 style={{ margin: '0 0 4px' }}>{stage.title}</h3>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>{stage.subtitle}</p>
                </div>

                <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }} aria-label={`獲得星等 ${stProg?.stars ?? 0} 星`}>
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      size={18}
                      fill={s <= (stProg?.stars ?? 0) ? '#f59e0b' : 'none'}
                      color={s <= (stProg?.stars ?? 0) ? '#f59e0b' : 'var(--border-strong)'}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>

              {isSheetOpen ? (
                <div className="feedback-box feedback-box--info" style={{ marginTop: '12px' }}>
                  <strong style={{ display: 'block', marginBottom: '4px' }}>📝 出發前小抄：</strong>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.88rem' }}>
                    {stage.cheatsheet.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div style={{ display: 'flex', gap: '10px', marginTop: '14px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  disabled={!unlocked}
                  onClick={() => startStage(stage)}
                >
                  <Play size={14} aria-hidden="true" />
                  {!unlocked ? '需先通關前面一般關卡解鎖' : stProg?.cleared ? '再挑戰刷三星' : '開始闖關'}
                </button>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => setOpenCheatsheetId(isSheetOpen ? null : stage.id)}
                >
                  <Lightbulb size={14} aria-hidden="true" />
                  {isSheetOpen ? '收起小抄' : '出發前小抄'}
                </button>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  <Award size={14} aria-hidden="true" />
                  共 {stage.challenges.length} 題互動挑戰 · 已挑戰 {stProg?.attempts ?? 0} 次
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
