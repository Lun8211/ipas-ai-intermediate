import { useState } from 'react';
import { Award, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { EXAM_RULES } from '../data/curriculum';
import { getQuestionsByUnit } from '../data/questions';
import type { ExamAttempt, RealExamLog, UnitCode, UserProgress } from '../types/ipas';
import { computeOverallReadiness, evaluateIntermediateCertification } from '../utils/scoring';

interface AnalyticsViewProps {
  progress: UserProgress;
  onPracticeUnit: (unit: UnitCode) => void;
  onOpenReview: (attempt: ExamAttempt) => void;
  onAddRealLog: (log: RealExamLog) => void;
  onDeleteRealLog: (id: string) => void;
}

type PillarTab = 'units' | 'guide' | 'quests' | 'flashcards' | 'mock' | 'formal';

export function AnalyticsView({
  progress,
  onPracticeUnit,
  onOpenReview,
  onAddRealLog,
  onDeleteRealLog
}: AnalyticsViewProps) {
  const [activePillar, setActivePillar] = useState<PillarTab>('units');

  // Local real exam tracker form
  const [sessionLabel, setSessionLabel] = useState('115 年第 1 梯次');
  const [logTrack, setLogTrack] = useState<'data-analysis' | 'machine-learning'>('machine-learning');
  const [l21Input, setL21Input] = useState('');
  const [elecInput, setElecInput] = useState('');
  const [examDate, setExamDate] = useState('');

  const readiness = computeOverallReadiness(progress);
  const { guide, units, quests, flashcards, mock, formal } = readiness.pillars;

  const unfinishedUnits = units.details.filter((d) => !d.mastered);

  const handleSaveRealLog = (e: React.FormEvent) => {
    e.preventDefault();
    const l21 = l21Input.trim() === '' ? null : Math.min(100, Math.max(0, Number(l21Input)));
    const elec = elecInput.trim() === '' ? null : Math.min(100, Math.max(0, Number(elecInput)));
    if (l21 === null && elec === null) return;
    onAddRealLog({
      id: `REAL-${Date.now()}`,
      sessionLabel: sessionLabel.trim() || '正式梯次',
      track: logTrack,
      l21Score: l21,
      electiveScore: elec,
      examDate: examDate || new Date().toISOString().slice(0, 10),
      note: ''
    });
    setL21Input('');
    setElecInput('');
  };

  return (
    <main className="page-container">
      {/* Top 6-Pillar Overall Readiness Summary */}
      <section className="card" style={{ marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
          <div>
            <span className="badge badge--brand" style={{ marginBottom: '6px' }}>
              六維度備考完成度儀表板
            </span>
            <h2 style={{ margin: '0 0 4px' }}>綜合備考成熟度：{readiness.overallScore} / 100 分</h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              加權權重：學習指南 15% + 單元精熟 25% + 闖關 15% + 閃卡 10% + 模擬考 15% + 正式體驗考 20%
            </p>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 900, color: readiness.overallScore >= 75 ? 'var(--success)' : 'var(--brand-accent)' }}>
            {readiness.overallScore}%
          </div>
        </div>

        {/* 6 Pillar Pill Tabs (Mirrors score_detail.php) */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }} role="tablist" aria-label="六大構面完成度">
          <button
            type="button"
            role="tab"
            aria-selected={activePillar === 'guide'}
            className={`btn btn--sm ${activePillar === 'guide' ? 'btn--primary' : 'btn--outline'}`}
            onClick={() => setActivePillar('guide')}
          >
            📖 學習指南 {guide.pct}%
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activePillar === 'units'}
            className={`btn btn--sm ${activePillar === 'units' ? 'btn--primary' : 'btn--outline'}`}
            onClick={() => setActivePillar('units')}
          >
            ✏️ 單元練習 {units.pct}%
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activePillar === 'quests'}
            className={`btn btn--sm ${activePillar === 'quests' ? 'btn--primary' : 'btn--outline'}`}
            onClick={() => setActivePillar('quests')}
          >
            🎮 闖關學習 {quests.pct}%
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activePillar === 'flashcards'}
            className={`btn btn--sm ${activePillar === 'flashcards' ? 'btn--primary' : 'btn--outline'}`}
            onClick={() => setActivePillar('flashcards')}
          >
            🗂️ 閃卡複習 {flashcards.pct}%
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activePillar === 'mock'}
            className={`btn btn--sm ${activePillar === 'mock' ? 'btn--primary' : 'btn--outline'}`}
            onClick={() => setActivePillar('mock')}
          >
            📄 模擬測驗 {mock.pct}%
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activePillar === 'formal'}
            className={`btn btn--sm ${activePillar === 'formal' ? 'btn--primary' : 'btn--outline'}`}
            onClick={() => setActivePillar('formal')}
          >
            🎯 正式體驗考 {formal.pct}%
          </button>
        </div>
      </section>

      {/* Active Pillar Detail Panel */}
      {activePillar === 'units' ? (
        <section className="card" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <span style={{ fontSize: '2rem', fontWeight: 900, color: units.pct >= 80 ? 'var(--success)' : 'var(--brand-accent)' }}>
              {units.pct}% 完成度
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              目前得分 <strong>{units.weighted} / {units.maxWeight} 分</strong> · 已達標 {units.masteredCount} / {units.totalUnits} 單元
            </span>
          </div>

          <div className="progress-track" style={{ marginBottom: '12px' }}>
            <div className="progress-fill progress-fill--success" style={{ width: `${units.pct}%` }} />
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
            🏷️ 計分方式：目前組別中每個單元須同時達成 ① 累計作答滿 10 題以上（不足 10 題的單元為全數）、② 累計正確率達 80%（含）以上，即視為完全精熟。
          </p>

          {unfinishedUnits.length > 0 ? (
            <div className="feedback-box feedback-box--warning" style={{ marginBottom: '16px', marginTop: 0 }}>
              <strong style={{ display: 'block', marginBottom: '6px' }}>
                📌 為什麼還不是 100%？以下是尚未滿分的單元與精準追分目標：
              </strong>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.88rem', lineHeight: 1.7 }}>
                {unfinishedUnits.map((d) => (
                  <li key={d.unit}>
                    <strong>{d.title}</strong>：
                    {d.totalAttempts === 0
                      ? `尚未開始練習（需完成至少 ${Math.min(10, d.totalQuestions)} 題並達 80% 正確率）。`
                      : d.questionsNeeded > 0
                        ? `已答 ${d.answeredUnique} 題（正確率 ${d.accuracyPct}%），尚需再做 ${d.questionsNeeded} 題新題${d.streakNeededFor80 > 0 ? `，且最快再連續答對 ${d.streakNeededFor80} 題即可拉上 80%` : ''}。`
                        : `題數已足夠（${d.answeredUnique} 題），但累計正確率只有 ${d.accuracyPct}%（需 80%）；最快再連續答對 ${d.streakNeededFor80} 題即可達標！`}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="feedback-box feedback-box--correct" style={{ marginBottom: '16px', marginTop: 0 }}>
              🎉 太強了！目前目標組別內所有單元皆已達到 80% 以上高精熟度！
            </div>
          )}

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>單元</th>
                  <th>已作答題數</th>
                  <th>答對 / 總次</th>
                  <th>累計正確率</th>
                  <th>完成度</th>
                  <th>狀態 / 追分建議</th>
                </tr>
              </thead>
              <tbody>
                {units.details.map((d) => (
                  <tr key={d.unit}>
                    <td>
                      <strong>{d.title}</strong>
                    </td>
                    <td>{d.answeredUnique} / {d.totalQuestions} 題</td>
                    <td>{d.correctAttempts} / {d.totalAttempts}</td>
                    <td>
                      <strong style={{ color: d.accuracyPct >= 80 ? 'var(--success)' : d.totalAttempts > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>
                        {d.accuracyPct}%
                      </strong>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>目標 80%</div>
                    </td>
                    <td style={{ minWidth: '110px' }}>
                      <div className="progress-track">
                        <div className={`progress-fill ${d.mastered ? 'progress-fill--success' : ''}`} style={{ width: `${d.unitCompletionPct}%` }} />
                      </div>
                      <span style={{ fontSize: '0.78rem' }}>{d.unitCompletionPct}%</span>
                    </td>
                    <td>
                      {d.mastered ? (
                        <span className="badge badge--success">
                          <CheckCircle2 size={13} aria-hidden="true" /> 已達標
                        </span>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                          {d.totalAttempts > 0 && d.accuracyPct < 80 ? (
                            <span className="badge badge--danger">最快再連對 {d.streakNeededFor80} 題</span>
                          ) : (
                            <span className="badge badge--neutral">需再練 {d.questionsNeeded} 題</span>
                          )}
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            onClick={() => onPracticeUnit(d.unit)}
                          >
                            去練習 ({getQuestionsByUnit(d.unit).length} 題)
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="card" style={{ marginBottom: '20px' }}>
          {activePillar === 'guide' ? (
            <div>
              <h3>📖 學習指南閱讀：{guide.pct}%（{guide.weighted} / 15 分）</h3>
              <p>已讀完 {guide.readCount} / {guide.totalCount} 個學習小節。建議將所有單元筆記與對照表讀完並勾選「已讀完」。</p>
            </div>
          ) : activePillar === 'quests' ? (
            <div>
              <h3>🎮 闖關學習：{quests.pct}%（{quests.weighted} / 15 分）</h3>
              <p>已通關 {quests.clearedCount} / {quests.totalStages} 關 · 累計獲得 ⭐ {quests.totalStars} / {quests.maxStars} 星 · 總經驗 {progress.questTotalXp} XP。</p>
            </div>
          ) : activePillar === 'flashcards' ? (
            <div>
              <h3>🗂️ 名詞閃卡複習：{flashcards.pct}%（{flashcards.weighted} / 10 分）</h3>
              <p>已標記「😊 已熟悉」{flashcards.masteredCount} / {flashcards.totalCount} 張 · 尚有 {flashcards.weakCount} 張「🤔 待加強」待複習。</p>
            </div>
          ) : activePillar === 'mock' ? (
            <div>
              <h3>📄 彈性模擬測驗表現：{mock.pct}%（{mock.weighted} / 15 分）</h3>
              <p>累計完成 {mock.attempts} 次彈性模擬測驗，平均成績 {mock.avgScore} 分。</p>
            </div>
          ) : (
            <div>
              <h3>🎯 正式體驗考表現：{formal.pct}%（{formal.weighted} / 20 分）</h3>
              <p>
                L21 最佳：{formal.l21Best !== null ? `${formal.l21Best} 分` : '尚未應考'} · 選考最佳：
                {formal.electiveBest !== null ? `${formal.electiveBest} 分` : '尚未應考'} ·{' '}
                {formal.certified ? '🎉 已雙科達標！' : '雙科均需達 70 分以上'}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Exam Attempt History */}
      {progress.examAttempts.length > 0 ? (
        <section className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ margin: '0 0 12px' }}>📚 模擬與體驗測驗歷史紀錄（共 {progress.examAttempts.length} 次）</h3>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>測驗名稱</th>
                  <th>科目</th>
                  <th>分數</th>
                  <th>作答狀況</th>
                  <th>時間</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {progress.examAttempts.map((att) => (
                  <tr key={att.id}>
                    <td><strong>{att.title}</strong></td>
                    <td>{att.subject}</td>
                    <td>
                      <strong style={{ color: att.score >= 70 ? 'var(--success)' : 'var(--danger)' }}>
                        {att.score} 分
                      </strong>
                    </td>
                    <td>對 {att.correctCount} / 錯 {att.wrongCount} / 空 {att.unansweredCount}</td>
                    <td style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {new Date(att.createdAt).toLocaleString('zh-TW')}
                    </td>
                    <td>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => onOpenReview(att)}>
                        查看詳解
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* Real iPAS Exam Score & 3-Year Single-Subject Retention Tracker */}
      <section className="card">
        <h3 style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Award size={20} color="var(--brand-accent)" aria-hidden="true" />
          真實考場成績紀錄 & 單科保留 {EXAM_RULES.singleSubjectRetentionYears} 年追蹤器
        </h3>
        <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          紀錄您實際報考經濟部 iPAS 中級的各梯次成績（僅儲存於您本機瀏覽器），系統會自動判定是否已取證或哪一科享有 3 年單科保留資格。
        </p>

        <form onSubmit={handleSaveRealLog} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: '16px' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.85rem' }}>
            <span>梯次名稱</span>
            <input
              type="text"
              value={sessionLabel}
              onChange={(e) => setSessionLabel(e.target.value)}
              style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.85rem' }}>
            <span>組別</span>
            <select
              value={logTrack}
              onChange={(e) => setLogTrack(e.target.value as 'data-analysis' | 'machine-learning')}
              style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }}
            >
              <option value="machine-learning">機器學習 (L21+L23)</option>
              <option value="data-analysis">數據分析 (L21+L22)</option>
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.85rem', width: '105px' }}>
            <span>L21 成績</span>
            <input
              type="number"
              min={0}
              max={100}
              placeholder="0-100"
              value={l21Input}
              onChange={(e) => setL21Input(e.target.value)}
              style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.85rem', width: '115px' }}>
            <span>{logTrack === 'data-analysis' ? 'L22 成績' : 'L23 成績'}</span>
            <input
              type="number"
              min={0}
              max={100}
              placeholder="0-100"
              value={elecInput}
              onChange={(e) => setElecInput(e.target.value)}
              style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.85rem' }}>
            <span>應考日期</span>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }}
            />
          </label>
          <button type="submit" className="btn btn--primary btn--sm">
            <Plus size={15} aria-hidden="true" />
            新增實考紀錄
          </button>
        </form>

        {progress.realExamLogs.length === 0 ? (
          <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>尚未登錄實考成績紀錄。</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {progress.realExamLogs.map((log) => {
              const evalRes = evaluateIntermediateCertification(log.track, log.l21Score, log.electiveScore);
              const yearNum = Number(log.examDate.slice(0, 4));
              const validUntilYear = Number.isFinite(yearNum) ? yearNum + 3 : null;
              return (
                <div key={log.id} className="card card--subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: '4px' }}>
                      {log.sessionLabel}（{log.examDate}）· {log.track === 'data-analysis' ? '數據分析組' : '機器學習組'}
                    </div>
                    <div style={{ fontSize: '0.88rem' }}>
                      L21：{log.l21Score ?? '未填'} 分 · {log.track === 'data-analysis' ? 'L22' : 'L23'}：{log.electiveScore ?? '未填'} 分
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {evalRes.headline}
                      {evalRes.status === 'single-retained' && validUntilYear
                        ? `（單科保留至 ${validUntilYear} 年底有效）`
                        : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    aria-label="刪除此紀錄"
                    onClick={() => onDeleteRealLog(log.id)}
                  >
                    <Trash2 size={15} color="var(--danger)" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
