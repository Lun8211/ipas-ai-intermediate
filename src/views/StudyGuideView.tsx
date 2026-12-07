import { useEffect, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronRight, ExternalLink, Menu, Play, X } from 'lucide-react';
import { SUBJECTS } from '../data/curriculum';
import { getQuestionsByUnit } from '../data/questions';
import { STUDY_GUIDES } from '../data/studyGuide';
import type { SubjectCode, UnitCode, UserProgress } from '../types/ipas';
import { CodeSnippet } from '../utils/pythonHighlight';

interface StudyGuideViewProps {
  initialUnit: UnitCode | 'overview';
  progress: UserProgress;
  officialGuides?: Partial<Record<SubjectCode, string>>;
  onToggleSubsectionRead: (subId: string) => void;
  onMarkUnitRead: (unit: UnitCode, subIds: string[], markAll: boolean) => void;
  onStartUnitPractice: (unit: UnitCode) => void;
}

export function StudyGuideView({
  initialUnit,
  progress,
  officialGuides = {},
  onToggleSubsectionRead,
  onMarkUnitRead,
  onStartUnitPractice
}: StudyGuideViewProps) {
  const [selected, setSelected] = useState<UnitCode | 'overview'>(initialUnit);
  const drawerRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setSelected(initialUnit);
  }, [initialUnit]);

  const allSubsections = STUDY_GUIDES.flatMap((g) => g.subsections);
  const readSubCount = allSubsections.filter((s) => progress.readGuideSubsections.includes(s.id)).length;
  const readUnitCount = STUDY_GUIDES.filter((g) =>
    g.subsections.every((s) => progress.readGuideSubsections.includes(s.id))
  ).length;
  const totalUnits = STUDY_GUIDES.length;
  const overallPct = totalUnits > 0 ? Math.round((readUnitCount / totalUnits) * 100) : 0;

  const openDrawer = () => {
    drawerRef.current?.showModal();
  };

  const closeDrawer = () => {
    drawerRef.current?.close();
  };

  const selectAndClose = (target: UnitCode | 'overview') => {
    setSelected(target);
    closeDrawer();
  };

  const renderSidebarTree = (inDrawer: boolean) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <button
        type="button"
        className={`guide-nav-item ${selected === 'overview' ? 'guide-nav-item--active' : ''}`}
        onClick={() => (inDrawer ? selectAndClose('overview') : setSelected('overview'))}
      >
        <span>🏠 學習總覽 ({readUnitCount}/{totalUnits})</span>
        <ChevronRight size={15} aria-hidden="true" />
      </button>

      {(['L21', 'L22', 'L23'] as SubjectCode[]).map((subCode) => {
        const subMeta = SUBJECTS[subCode];
        const guides = STUDY_GUIDES.filter((g) => g.subject === subCode);
        const doneInSub = guides.filter((g) =>
          g.subsections.every((s) => progress.readGuideSubsections.includes(s.id))
        ).length;

        return (
          <div key={subCode}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', padding: '4px 6px' }}>
              <span>{subMeta.icon} {subMeta.shortName}</span>
              <span>{doneInSub}/{guides.length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {guides.map((g) => {
                const isDone = g.subsections.every((s) => progress.readGuideSubsections.includes(s.id));
                return (
                  <button
                    key={g.unit}
                    type="button"
                    className={`guide-nav-item ${selected === g.unit ? 'guide-nav-item--active' : ''}`}
                    onClick={() => (inDrawer ? selectAndClose(g.unit) : setSelected(g.unit))}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', textAlign: 'left' }}>
                      <span>{isDone ? '✅' : '📘'}</span>
                      <span>{g.title}</span>
                    </span>
                    <ChevronRight size={14} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  const activeGuide = selected === 'overview' ? null : STUDY_GUIDES.find((g) => g.unit === selected);

  return (
    <main className="page-container">
      {/* Mobile Drawer Button */}
      <div style={{ marginBottom: '12px' }}>
        <button type="button" className="btn btn--outline btn--sm mobile-only-btn" onClick={openDrawer}>
          <Menu size={16} aria-hidden="true" />
          章節選單 ({readUnitCount}/{totalUnits})
        </button>
      </div>

      {/* Mobile Native Modal Drawer (Modern Web Guidance navigation-drawer pattern) */}
      <dialog ref={drawerRef} className="nav-drawer" aria-label="學習指南章節導覽">
        <div className="dialog-header">
          <h1>📖 章節選單</h1>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            aria-label="關閉章節選單"
            autoFocus
            onClick={closeDrawer}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="dialog-body" style={{ maxHeight: 'none', flex: 1 }}>
          {renderSidebarTree(true)}
        </div>
      </dialog>

      <div className="guide-layout">
        {/* Desktop Sticky Sidebar */}
        <aside className="card guide-sidebar" aria-label="章節列表">
          <div style={{ fontWeight: 800, marginBottom: '10px', fontSize: '0.96rem' }}>📖 章節選單</div>
          {renderSidebarTree(false)}
        </aside>

        {/* Right Content Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {selected === 'overview' ? (
            <>
              <section className="card">
                <h2 style={{ margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <BookOpen size={20} color="var(--brand-accent)" aria-hidden="true" />
                  我的中級學習狀況
                </h2>
                <p style={{ margin: '0 0 16px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  左側選單依經濟部官方評鑑內容整理出全部 11 個中級單元筆記、記憶口訣、Python 速查與高頻陷阱。讀完各小節可勾選「已讀完」，系統會自動更新學習進度。
                </p>

                <div className="kpi-grid-4" style={{ marginBottom: '14px' }}>
                  <div className="kpi-box">
                    <div className="kpi-value" style={{ color: 'var(--brand-accent)' }}>
                      {readUnitCount}/{totalUnits}
                    </div>
                    <div className="kpi-label">已讀完單元</div>
                  </div>
                  <div className="kpi-box">
                    <div className="kpi-value" style={{ color: 'var(--success)' }}>{overallPct}%</div>
                    <div className="kpi-label">單元完成率</div>
                  </div>
                  <div className="kpi-box">
                    <div className="kpi-value">
                      {readSubCount}/{allSubsections.length}
                    </div>
                    <div className="kpi-label">已讀完小節</div>
                  </div>
                  <div className="kpi-box">
                    <div className="kpi-value">{totalUnits - readUnitCount}</div>
                    <div className="kpi-label">尚待閱讀單元</div>
                  </div>
                </div>

                <div className="progress-track">
                  <div
                    className={`progress-fill ${overallPct === 100 ? 'progress-fill--success' : ''}`}
                    style={{ width: `${overallPct}%` }}
                  />
                </div>
              </section>

              {(['L21', 'L22', 'L23'] as SubjectCode[]).map((subCode) => {
                const subMeta = SUBJECTS[subCode];
                const guides = STUDY_GUIDES.filter((g) => g.subject === subCode);
                return (
                  <section key={subCode} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                      <h3 style={{ margin: 0 }}>
                        {subMeta.icon} {subMeta.name}
                      </h3>
                      {officialGuides[subCode] ? (
                        <a
                          href={officialGuides[subCode]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn--outline btn--sm"
                        >
                          <ExternalLink size={13} aria-hidden="true" />
                          官方學習指引 PDF
                        </a>
                      ) : null}
                    </div>
                    <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      {subMeta.description}
                    </p>
                    <div className="unit-grid">
                      {guides.map((g) => {
                        const subDone = g.subsections.filter((s) =>
                          progress.readGuideSubsections.includes(s.id)
                        ).length;
                        const allDone = subDone === g.subsections.length;
                        const qCount = getQuestionsByUnit(g.unit).length;

                        return (
                          <article
                            key={g.unit}
                            className={`unit-card ${allDone ? 'unit-card--mastered' : ''}`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => setSelected(g.unit)}
                          >
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                                <strong style={{ fontSize: '0.96rem' }}>{g.title}</strong>
                                {allDone ? (
                                  <span className="badge badge--success">✓ 已讀完</span>
                                ) : (
                                  <span className="badge badge--neutral">
                                    {subDone}/{g.subsections.length}
                                  </span>
                                )}
                              </div>
                              <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                                {g.subtitle}
                              </p>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                📑 小節已讀 {subDone}/{g.subsections.length} · 共 {qCount} 題練習題
                              </div>
                            </div>
                            <button
                              type="button"
                              className="btn btn--outline btn--sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelected(g.unit);
                              }}
                            >
                              閱讀單元筆記
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </>
          ) : activeGuide ? (
            <>
              <section className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                  <div>
                    <span className="badge badge--brand" style={{ marginBottom: '6px' }}>
                      {SUBJECTS[activeGuide.subject].shortName}
                    </span>
                    <h2 style={{ margin: '0 0 4px' }}>{activeGuide.title}</h2>
                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                      {activeGuide.subtitle}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {officialGuides[activeGuide.subject] ? (
                      <a
                        href={officialGuides[activeGuide.subject]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--outline btn--sm"
                      >
                        <ExternalLink size={14} aria-hidden="true" />
                        下載 {SUBJECTS[activeGuide.subject].shortName} 官方指引 PDF
                      </a>
                    ) : null}
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => onStartUnitPractice(activeGuide.unit)}
                    >
                      <Play size={14} aria-hidden="true" />
                      練習本單元 ({getQuestionsByUnit(activeGuide.unit).length} 題)
                    </button>
                    {(() => {
                      const subIds = activeGuide.subsections.map((s) => s.id);
                      const allRead = subIds.every((id) => progress.readGuideSubsections.includes(id));
                      return (
                        <button
                          type="button"
                          className={`btn btn--sm ${allRead ? 'btn--outline' : 'btn--primary'}`}
                          onClick={() => onMarkUnitRead(activeGuide.unit, subIds, !allRead)}
                        >
                          <CheckCircle2 size={14} aria-hidden="true" />
                          {allRead ? '取消本單元已讀' : '標記整單元已讀完'}
                        </button>
                      );
                    })()}
                  </div>
                </div>
              </section>

              {activeGuide.subsections.map((sub) => {
                const isRead = progress.readGuideSubsections.includes(sub.id);
                return (
                  <article key={sub.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                      <div>
                        <span className="badge badge--neutral" style={{ marginBottom: '6px' }}>
                          能力指標 {sub.indicatorCode}
                        </span>
                        <h3 style={{ margin: 0 }}>{sub.title}</h3>
                      </div>

                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600 }}>
                        <input
                          type="checkbox"
                          checked={isRead}
                          onChange={() => onToggleSubsectionRead(sub.id)}
                        />
                        <span>{isRead ? '已讀完' : '標記已讀'}</span>
                      </label>
                    </div>

                    <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '12px' }}>
                      {sub.summary}
                    </p>

                    <ul style={{ margin: '0 0 14px', paddingLeft: '20px', lineHeight: 1.75, fontSize: '0.93rem' }}>
                      {sub.bullets.map((b, i) => (
                        <li key={i} style={{ marginBottom: '6px' }}>
                          {b}
                        </li>
                      ))}
                    </ul>

                    {sub.table ? (
                      <div className="data-table-wrap" style={{ marginBottom: '14px' }}>
                        <table className="data-table">
                          <thead>
                            <tr>
                              {sub.table.headers.map((h, i) => (
                                <th key={i}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {sub.table.rows.map((row, ri) => (
                              <tr key={ri}>
                                {row.map((cell, ci) => (
                                  <td key={ci}>{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : null}

                    {sub.codeExample ? <CodeSnippet code={sub.codeExample} /> : null}

                    {sub.mnemonic ? (
                      <div className="feedback-box feedback-box--info" style={{ marginTop: '10px' }}>
                        <strong>{sub.mnemonic}</strong>
                      </div>
                    ) : null}

                    {sub.trapWarning ? (
                      <div className="feedback-box feedback-box--warning" style={{ marginTop: '10px' }}>
                        <strong>{sub.trapWarning}</strong>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </>
          ) : null}
        </div>
      </div>
    </main>
  );
}
