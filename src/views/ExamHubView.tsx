import { useState } from 'react';
import { Award, Calendar, CheckCircle2, Clock, FileCheck2, Play, ShieldAlert } from 'lucide-react';
import { ModalDialog } from '../components/ModalDialog';
import { EXAM_RULES, SUBJECTS } from '../data/curriculum';
import {
  getAllQuestions,
  getAvailableRounds,
  getQuestionsByRoundAndSubject,
  getQuestionsBySubject,
  shuffleItems
} from '../data/questions';
import type { ExamAttempt, ExamDatesData, SubjectCode, UserProgress } from '../types/ipas';
import { evaluateIntermediateCertification } from '../utils/scoring';

interface ExamHubViewProps {
  progress: UserProgress;
  examDates?: ExamDatesData | null;
  onStartExam: (config: {
    mode: 'formal' | 'mock';
    packId?: string;
    title: string;
    subject: SubjectCode;
    questionIds: string[];
    durationMinutes: number;
    enforceFullscreen: boolean;
  }) => void;
  onOpenReview: (attempt: ExamAttempt) => void;
}

interface PendingExamStart {
  mode: 'formal' | 'mock';
  packId?: string;
  title: string;
  subject: SubjectCode;
  questionIds: string[];
  durationMinutes: number;
  enforceFullscreen: boolean;
}

export function ExamHubView({ progress, examDates = null, onStartExam, onOpenReview }: ExamHubViewProps) {
  const allQuestions = getAllQuestions();
  const rounds = getAvailableRounds();
  const [mockSubject, setMockSubject] = useState<SubjectCode>('L21');
  const [mockRound, setMockRound] = useState<string>('ALL');
  const [mockCount, setMockCount] = useState<10 | 20 | 50>(20);
  const [codeFocusOnly, setCodeFocusOnly] = useState(false);
  const [pendingExam, setPendingExam] = useState<PendingExamStart | null>(null);
  const [enableFullscreen, setEnableFullscreen] = useState(true);

  const getLatestFormalByPackAndSub = (packId: string, sub: SubjectCode): ExamAttempt | undefined =>
    progress.examAttempts.find((a) => a.mode === 'formal' && a.packId === packId && a.subject === sub);

  const daL21 = getLatestFormalByPackAndSub('DA-PACK-1', 'L21');
  const daL22 = getLatestFormalByPackAndSub('DA-PACK-1', 'L22');
  const daStatus = evaluateIntermediateCertification('data-analysis', daL21?.score ?? null, daL22?.score ?? null);

  const mlL21 = getLatestFormalByPackAndSub('ML-PACK-1', 'L21');
  const mlL23 = getLatestFormalByPackAndSub('ML-PACK-1', 'L23');
  const mlStatus = evaluateIntermediateCertification('machine-learning', mlL21?.score ?? null, mlL23?.score ?? null);

  const launchFormalPaper = (packId: string, sub: SubjectCode, title: string) => {
    const pool = getQuestionsBySubject(sub);
    const chosen = shuffleItems(pool).slice(0, EXAM_RULES.questionsPerSubject);
    setPendingExam({
      mode: 'formal',
      packId,
      title,
      subject: sub,
      questionIds: chosen.map((q) => q.id),
      durationMinutes: EXAM_RULES.durationMinutes,
      enforceFullscreen: true
    });
  };

  const launchCustomMock = () => {
    let pool =
      mockRound === 'ALL'
        ? getQuestionsBySubject(mockSubject)
        : getQuestionsByRoundAndSubject(mockRound, mockSubject);
    if (codeFocusOnly && (mockSubject === 'L22' || mockSubject === 'L23')) {
      pool = pool.filter((q) => q.questionType === 'code' || Boolean(q.imageUrl));
    }
    if (pool.length === 0) return;
    const actualCount = Math.min(mockCount, pool.length);
    const chosen = shuffleItems(pool).slice(0, actualCount);
    const scaledMinutes = Math.max(10, Math.round((actualCount / 50) * 90));
    const roundPrefix = mockRound === 'ALL' ? '' : `${mockRound} · `;
    onStartExam({
      mode: 'mock',
      title: `${roundPrefix}${SUBJECTS[mockSubject].shortName} ${actualCount} 題自訂模擬考`,
      subject: mockSubject,
      questionIds: chosen.map((q) => q.id),
      durationMinutes: scaledMinutes,
      enforceFullscreen: false
    });
  };

  const launchRoundPaper = (round: string, sub: SubjectCode) => {
    const pool = getQuestionsByRoundAndSubject(round, sub);
    if (pool.length === 0) return;
    const scaledMinutes = Math.max(20, Math.round((pool.length / 50) * EXAM_RULES.durationMinutes));
    setPendingExam({
      mode: 'formal',
      title: `${round} — ${SUBJECTS[sub].shortName} 官方原卷測驗`,
      subject: sub,
      questionIds: pool.map((q) => q.id),
      durationMinutes: scaledMinutes,
      enforceFullscreen: true
    });
  };

  const renderCertStatusBox = (
    status: ReturnType<typeof evaluateIntermediateCertification>,
    l21?: ExamAttempt,
    elective?: ExamAttempt,
    electiveCode?: 'L22' | 'L23'
  ) => {
    const boxClass =
      status.status === 'certified'
        ? 'feedback-box feedback-box--correct'
        : status.status === 'single-retained'
          ? 'feedback-box feedback-box--warning'
          : status.status === 'not-passed'
            ? 'feedback-box feedback-box--wrong'
            : 'feedback-box feedback-box--info';

    return (
      <div className={boxClass} style={{ marginTop: 0, marginBottom: '14px' }}>
        <div style={{ fontWeight: 800, marginBottom: '6px' }}>{status.headline}</div>
        <div className="data-table-wrap" style={{ marginBottom: '8px', background: 'var(--bg-surface)' }}>
          <table className="data-table">
            <tbody>
              <tr>
                <td>
                  <strong>科目一：L21 人工智慧技術應用與規劃（必考）</strong>
                </td>
                <td>{l21 ? `${l21.score} / 100 分` : '尚未應考'}</td>
                <td>
                  {l21 ? (
                    l21.score >= 70 ? (
                      <span className="badge badge--success">✓ 達 70 分（可保留 3 年）</span>
                    ) : (
                      <span className="badge badge--danger">✗ 未達 70 分</span>
                    )
                  ) : (
                    <span className="badge badge--neutral">待測驗</span>
                  )}
                </td>
              </tr>
              <tr>
                <td>
                  <strong>
                    {electiveCode === 'L22'
                      ? '科目二：L22 大數據處理分析與應用（選考）'
                      : '科目三：L23 機器學習技術與應用（選考）'}
                  </strong>
                </td>
                <td>{elective ? `${elective.score} / 100 分` : '尚未應考'}</td>
                <td>
                  {elective ? (
                    elective.score >= 70 ? (
                      <span className="badge badge--success">✓ 達 70 分（可保留 3 年）</span>
                    ) : (
                      <span className="badge badge--danger">✗ 未達 70 分</span>
                    )
                  ) : (
                    <span className="badge badge--neutral">待測驗</span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style={{ margin: 0, fontSize: '0.86rem' }}>{status.detail}</p>
      </div>
    );
  };

  return (
    <main className="page-container">
      {/* Header Intro Card */}
      <section className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <span className="badge badge--brand" style={{ marginBottom: '8px' }}>
              比照經濟部 iPAS 正式 CBT 考場規格
            </span>
            <h2 style={{ margin: '0 0 6px' }}>正式體驗考區 & 彈性模擬測驗</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              {examDates?.pass
                ? examDates.pass
                : '提醒您：中級考試與初級最大差異在於「無兩科平均 70 分制」，報考兩科必須各自獨立達 70 分才算取證；但單科 ≥ 70 分成績可申請保留 3 年。'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge badge--neutral">
              <FileCheck2 size={13} aria-hidden="true" /> 50 題單選（每題 2 分）
            </span>
            <span className="badge badge--neutral">
              <Clock size={13} aria-hidden="true" /> 90 分鐘限時
            </span>
            <span className="badge badge--warning">
              <ShieldAlert size={13} aria-hidden="true" /> 切窗次數追蹤
            </span>
          </div>
        </div>
      </section>

      {/* Pack 1: 數據分析證書體驗套卷 */}
      <section className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={20} color="var(--brand-accent)" aria-hidden="true" />
            套卷 A：iPAS 中級【數據分析證書】全真體驗考（L21 + L22）
          </h3>
          <span className="badge badge--info">雙科各 ≥ 70 分發證 · L22 含 Python 程式題</span>
        </div>

        {renderCertStatusBox(daStatus, daL21, daL22, 'L22')}

        <div className="lab-grid-2">
          <div className="card card--subtle">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <strong>🧠 科目一：L21 人工智慧技術應用與規劃</strong>
              {daL21 ? <span className="badge badge--success">已考 {daL21.score} 分</span> : <span className="badge badge--neutral">50題 · 90分</span>}
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
              涵蓋 NLP/RAG、CV/多模態、ROI 評估、金管會/數發部/EU AI Act 指引及 MLOps 漂移監控。
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => launchFormalPaper('DA-PACK-1', 'L21', '數據分析組正式體驗考 — 科目一 (L21)')}
              >
                <Play size={14} aria-hidden="true" />
                {daL21 ? '重新挑戰 (50題)' : '開始應考 (50題)'}
              </button>
              {daL21 ? (
                <button type="button" className="btn btn--outline btn--sm" onClick={() => onOpenReview(daL21)}>
                  檢視上次成績與解析
                </button>
              ) : null}
            </div>
          </div>

          <div className="card card--subtle">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <strong>📊 科目二：L22 大數據處理分析與應用</strong>
              {daL22 ? <span className="badge badge--success">已考 {daL22.score} 分</span> : <span className="badge badge--neutral">50題 · 90分</span>}
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
              涵蓋假設檢定、ETL/Lakehouse、Kafka/Spark、不平衡與視覺化，含 Pandas/PySpark 程式題。
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => launchFormalPaper('DA-PACK-1', 'L22', '數據分析組正式體驗考 — 科目二 (L22)')}
              >
                <Play size={14} aria-hidden="true" />
                {daL22 ? '重新挑戰 (50題)' : '開始應考 (50題)'}
              </button>
              {daL22 ? (
                <button type="button" className="btn btn--outline btn--sm" onClick={() => onOpenReview(daL22)}>
                  檢視上次成績與解析
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Pack 2: 機器學習證書體驗套卷 */}
      <section className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={20} color="var(--brand-accent)" aria-hidden="true" />
            套卷 B：iPAS 中級【機器學習證書】全真體驗考（L21 + L23）
          </h3>
          <span className="badge badge--info">雙科各 ≥ 70 分發證 · L23 含 Sklearn/Keras 程式題</span>
        </div>

        {renderCertStatusBox(mlStatus, mlL21, mlL23, 'L23')}

        <div className="lab-grid-2">
          <div className="card card--subtle">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <strong>🧠 科目一：L21 人工智慧技術應用與規劃</strong>
              {mlL21 ? <span className="badge badge--success">已考 {mlL21.score} 分</span> : <span className="badge badge--neutral">50題 · 90分</span>}
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
              必考科目：系統規劃、選型權衡、官方風險指引與 MLOps 維運架構全卷 50 題模擬。
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => launchFormalPaper('ML-PACK-1', 'L21', '機器學習組正式體驗考 — 科目一 (L21)')}
              >
                <Play size={14} aria-hidden="true" />
                {mlL21 ? '重新挑戰 (50題)' : '開始應考 (50題)'}
              </button>
              {mlL21 ? (
                <button type="button" className="btn btn--outline btn--sm" onClick={() => onOpenReview(mlL21)}>
                  檢視上次成績與解析
                </button>
              ) : null}
            </div>
          </div>

          <div className="card card--subtle">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <strong>🤖 科目三：L23 機器學習技術與應用</strong>
              {mlL23 ? <span className="badge badge--success">已考 {mlL23.score} 分</span> : <span className="badge badge--neutral">50題 · 90分</span>}
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
              涵蓋數學優化、演算法與深度學習、Sklearn/Keras 程式題、混淆矩陣及對抗防禦治理。
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => launchFormalPaper('ML-PACK-1', 'L23', '機器學習組正式體驗考 — 科目三 (L23)')}
              >
                <Play size={14} aria-hidden="true" />
                {mlL23 ? '重新挑戰 (50題)' : '開始應考 (50題)'}
              </button>
              {mlL23 ? (
                <button type="button" className="btn btn--outline btn--sm" onClick={() => onOpenReview(mlL23)}>
                  檢視上次成績與解析
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Official Past Exam Rounds Direct Launch */}
      {rounds.length > 0 ? (
        <section className="card" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={19} color="var(--brand-accent)" aria-hidden="true" />
              歷屆官方公開試題原卷測驗（依梯次）
            </h3>
            <span className="badge badge--neutral">完整收錄公開 JSON 各梯次全科試題與附圖</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {rounds.map((r) => (
              <div key={r} className="exam-date-row">
                <div>
                  <strong>{r}</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    依該梯次公開公告全部試題順序出題，支援模擬場計時與切窗紀錄
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {(['L21', 'L22', 'L23'] as const).map((sub) => {
                    const count = getQuestionsByRoundAndSubject(r, sub).length;
                    if (count === 0) return null;
                    return (
                      <button
                        key={sub}
                        type="button"
                        className="btn btn--outline btn--sm"
                        onClick={() => launchRoundPaper(r, sub)}
                      >
                        <Play size={13} aria-hidden="true" />
                        {sub} ({count} 題)
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Flexible Quick Mock Exam Builder */}
      <section className="card" style={{ marginBottom: '20px' }}>
        <h3 style={{ margin: '0 0 8px' }}>⚡ 彈性隨選模擬測驗（無全螢幕限制 · 適合通勤快刷）</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '14px' }}>
          自由設定應考科目、梯次與題數（10 / 20 / 50 題），作答過程中不顯示解析，交卷後統一計分並附逐題錯題檢討。
        </p>

        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.88rem' }}>
            <span style={{ fontWeight: 600 }}>測驗科目</span>
            <select
              value={mockSubject}
              onChange={(e) => setMockSubject(e.target.value as SubjectCode)}
              style={{
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-subtle)'
              }}
            >
              <option value="L21">L21 人工智慧技術應用與規劃（共 {allQuestions.filter((q) => q.subject === 'L21').length} 題）</option>
              <option value="L22">L22 大數據處理分析與應用（共 {allQuestions.filter((q) => q.subject === 'L22').length} 題）</option>
              <option value="L23">L23 機器學習技術與應用（共 {allQuestions.filter((q) => q.subject === 'L23').length} 題）</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.88rem' }}>
            <span style={{ fontWeight: 600 }}>試題梯次</span>
            <select
              value={mockRound}
              onChange={(e) => setMockRound(e.target.value)}
              style={{
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-subtle)'
              }}
            >
              <option value="ALL">全部梯次混合抽題</option>
              {rounds.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.88rem' }}>
            <span style={{ fontWeight: 600 }}>抽題題數</span>
            <select
              value={mockCount}
              onChange={(e) => setMockCount(Number(e.target.value) as 10 | 20 | 50)}
              style={{
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-subtle)'
              }}
            >
              <option value={10}>10 題快測（18 分鐘）</option>
              <option value={20}>20 題半卷（36 分鐘）</option>
              <option value={50}>50 題全卷（90 分鐘）</option>
            </select>
          </label>

          {(mockSubject === 'L22' || mockSubject === 'L23') ? (
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', paddingBottom: '8px', fontSize: '0.9rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={codeFocusOnly}
                onChange={(e) => setCodeFocusOnly(e.target.checked)}
              />
              <span>僅抽程式／附圖題</span>
            </label>
          ) : null}

          <button type="button" className="btn btn--primary" onClick={launchCustomMock}>
            <Play size={16} aria-hidden="true" />
            立即開始模擬考
          </button>
        </div>
      </section>

      {/* Recent Exam Attempts */}
      {progress.examAttempts.length > 0 ? (
        <section className="card">
          <h3 style={{ margin: '0 0 12px' }}>📋 最近測驗紀錄（點擊查看詳細解析）</h3>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>測驗名稱</th>
                  <th>類型</th>
                  <th>分數</th>
                  <th>答對 / 總題</th>
                  <th>日期</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {progress.examAttempts.slice(0, 8).map((att) => (
                  <tr key={att.id}>
                    <td><strong>{att.title}</strong></td>
                    <td>
                      <span className={`badge ${att.mode === 'formal' ? 'badge--brand' : 'badge--neutral'}`}>
                        {att.mode === 'formal' ? '正式體驗考' : '彈性模擬'}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: att.score >= 70 ? 'var(--success)' : 'var(--danger)' }}>
                        {att.score} 分
                      </strong>
                    </td>
                    <td>{att.correctCount} / {att.questionIds.length}</td>
                    <td style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {new Date(att.createdAt).toLocaleString('zh-TW')}
                    </td>
                    <td>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => onOpenReview(att)}>
                        查看解析
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* Pre-exam Instructions Dialog */}
      <ModalDialog
        open={pendingExam !== null}
        onClose={() => setPendingExam(null)}
        title="正式體驗考：考前說明與規則確認"
        footer={
          <>
            <button type="button" className="btn btn--outline" onClick={() => setPendingExam(null)}>
              再準備一下
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                if (!pendingExam) return;
                const toStart = { ...pendingExam, enforceFullscreen: enableFullscreen };
                setPendingExam(null);
                onStartExam(toStart);
              }}
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              我已閱讀，開始作答
            </button>
          </>
        }
      >
        {pendingExam ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="badge badge--brand" style={{ alignSelf: 'flex-start' }}>
              {pendingExam.title}
            </div>
            <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.92rem', lineHeight: 1.75 }}>
              <li>總題數：<strong>{pendingExam.questionIds.length} 題單選題</strong>（滿分 100 分，每題 {Math.round((100 / pendingExam.questionIds.length) * 10) / 10} 分）。</li>
              <li>測驗時間：<strong>{pendingExam.durationMinutes} 分鐘</strong>，倒數歸零系統將自動交卷。</li>
              <li>及格門檻：比照 iPAS 中級規範，<strong>該科須達 70 分以上</strong>；單科成績保留 3 年，無平均 70 分補救。</li>
              <li>交卷前可隨時使用題號格跳題與標記「不確定」題目；交卷後立即呈現雙科發證判定、單元統計與逐題解析。</li>
            </ul>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '8px', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={enableFullscreen}
                onChange={(e) => setEnableFullscreen(e.target.checked)}
              />
              <span style={{ fontSize: '0.88rem' }}>
                模擬真實考場全螢幕作答並追蹤離開分頁次數（可自行取消勾選以一般視窗作答）
              </span>
            </label>
          </div>
        ) : null}
      </ModalDialog>
    </main>
  );
}
