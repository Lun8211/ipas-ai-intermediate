import { useMemo, useState } from 'react';
import { Calculator, Compass, FlaskConical } from 'lucide-react';

interface LabsViewProps {
  initialTab: number;
}

// Synthetic 20-sample scored test cases for interactive threshold / ROC lab
const SCORED_SAMPLES: { prob: number; actual: 0 | 1 }[] = [
  { prob: 0.96, actual: 1 },
  { prob: 0.91, actual: 1 },
  { prob: 0.86, actual: 1 },
  { prob: 0.81, actual: 0 },
  { prob: 0.77, actual: 1 },
  { prob: 0.72, actual: 1 },
  { prob: 0.68, actual: 0 },
  { prob: 0.63, actual: 1 },
  { prob: 0.57, actual: 0 },
  { prob: 0.53, actual: 1 },
  { prob: 0.48, actual: 0 },
  { prob: 0.42, actual: 1 },
  { prob: 0.37, actual: 0 },
  { prob: 0.31, actual: 0 },
  { prob: 0.27, actual: 1 },
  { prob: 0.22, actual: 0 },
  { prob: 0.16, actual: 0 },
  { prob: 0.12, actual: 0 },
  { prob: 0.08, actual: 0 },
  { prob: 0.04, actual: 0 }
];

export function LabsView({ initialTab }: LabsViewProps) {
  const [tab, setTab] = useState<number>(initialTab);

  // Lab 1: Threshold & ROC
  const [threshold, setThreshold] = useState(0.5);

  // Lab 2: Stat Test Wizard + alpha slider
  const [goalType, setGoalType] = useState<'proportion' | 'mean' | 'association'>('mean');
  const [groupCount, setGroupCount] = useState<'2' | '3+'>('2');
  const [paired, setPaired] = useState<'independent' | 'paired'>('independent');
  const [alphaLevel, setAlphaLevel] = useState(0.05);

  // Lab 3: Complexity / Regularization & AI ROI Calculator
  const [complexity, setComplexity] = useState(5);
  const [lambdaReg, setLambdaReg] = useState(2);
  const [directBenefit, setDirectBenefit] = useState(210);
  const [indirectBenefit, setIndirectBenefit] = useState(120);
  const [buildCost, setBuildCost] = useState(180);
  const [opsCost, setOpsCost] = useState(40);

  // Lab 1 computations
  const cmStats = useMemo(() => {
    let tp = 0;
    let fp = 0;
    let tn = 0;
    let fn = 0;
    for (const s of SCORED_SAMPLES) {
      const pred = s.prob >= threshold ? 1 : 0;
      if (pred === 1 && s.actual === 1) tp++;
      else if (pred === 1 && s.actual === 0) fp++;
      else if (pred === 0 && s.actual === 0) tn++;
      else fn++;
    }
    const accuracy = (tp + tn) / SCORED_SAMPLES.length;
    const precision = tp + fp > 0 ? tp / (tp + fp) : 1;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
    const fpr = fp + tn > 0 ? fp / (fp + tn) : 0;
    const specificity = 1 - fpr;
    return { tp, fp, tn, fn, accuracy, precision, recall, f1, fpr, specificity };
  }, [threshold]);

  const rocPoints = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    for (let t = 1.05; t >= -0.05; t -= 0.05) {
      let tp = 0, fp = 0, tn = 0, fn = 0;
      for (const s of SCORED_SAMPLES) {
        const pred = s.prob >= t ? 1 : 0;
        if (pred === 1 && s.actual === 1) tp++;
        else if (pred === 1 && s.actual === 0) fp++;
        else if (pred === 0 && s.actual === 0) tn++;
        else fn++;
      }
      pts.push({
        x: fp + tn > 0 ? fp / (fp + tn) : 0,
        y: tp + fn > 0 ? tp / (tp + fn) : 0
      });
    }
    return pts;
  }, []);

  // Lab 2 Stat test recommendation
  const statRecommendation = useMemo(() => {
    if (goalType === 'association') {
      return {
        name: '卡方獨立性檢定（Chi-Square Test of Independence）',
        reason: '兩個以上離散類別變數整理成列聯表，檢定彼此是否相互獨立無關聯。',
        example: '考題範例：會員等級（金/銀/普）與付款偏好（信用卡/行動支付/現金）是否相關。'
      };
    }
    if (goalType === 'proportion') {
      if (groupCount === '2') {
        return {
          name: '雙樣本比例 Z 檢定（Two-Proportion Z-Test）',
          reason: '比較兩組獨立樣本的成功比例（轉換率、良率、點擊率）是否顯著不同。',
          example: '考題範例：A/B 網頁改版按鈕之購買轉換率（%）檢定。'
        };
      }
      return {
        name: '多組比例卡方同質性檢定（Chi-Square Test of Homogeneity）',
        reason: '比較 3 組以上獨立群體的成功/失敗比例分佈是否一致。',
        example: '考題範例：北、中、南三家門市退貨率是否具顯著差異。'
      };
    }
    if (groupCount === '3+') {
      return {
        name: '單因子變異數分析（One-Way ANOVA）',
        reason: '3 組或以上連續平均數比較時，直接連做多次 t 檢定會導致型一錯誤（α）大幅膨脹，必須先用 ANOVA。',
        example: '考題範例：比較 A、B、C、D 四種促銷方案之平均客單價。'
      };
    }
    if (paired === 'paired') {
      return {
        name: '成對樣本 t 檢定（Paired Sample t-Test）',
        reason: '同一群受試對象在兩種時間點或前後處理的連續指標差值檢定。',
        example: '考題範例：同一批 40 位業務員參加 AI 培訓前 vs 培訓後一個月業績比較。'
      };
    }
    return {
      name: '獨立雙樣本 t 檢定（Independent Two-Sample t-Test）',
      reason: '比較兩個相互獨立群組的連續數值平均數是否具統計顯著差異。',
      example: '考題範例：實驗組與對照組不同受試者之平均停留時間比較。'
    };
  }, [goalType, groupCount, paired]);

  // Simulated Type II beta tradeoff curve with alpha
  const simulatedBeta = Math.max(0.03, Math.min(0.65, Number((0.42 - alphaLevel * 2.1).toFixed(3))));
  const simulatedPower = Number((1 - simulatedBeta).toFixed(3));

  // Lab 3 Overfitting curve & ROI
  const effectiveComplexity = Math.max(1, complexity - lambdaReg * 0.45);
  const trainErr = Number((0.42 * Math.exp(-0.35 * effectiveComplexity) + 0.03).toFixed(3));
  const valErr = Number(
    (0.42 * Math.exp(-0.35 * effectiveComplexity) + 0.06 + 0.012 * Math.pow(Math.max(0, effectiveComplexity - 4.2), 2)).toFixed(3)
  );
  const fitState =
    effectiveComplexity < 3.2
      ? '高偏差（欠擬合 Underfitting）：模型過於簡單或正則化 λ 過大，訓練與驗證誤差雙高！'
      : effectiveComplexity > 6.5
        ? '高變異數（過擬合 Overfitting）：訓練誤差極低但驗證誤差飆高，建議增大正則化 λ 或增加資料！'
        : '甜蜜點（Balanced Fit）：兼顧泛化能力與擬合精度！';

  const totalCost = Math.max(1, buildCost + opsCost);
  const totalBenefit = directBenefit + indirectBenefit;
  const netBenefit = totalBenefit - totalCost;
  const roiPct = Math.round((netBenefit / totalCost) * 1000) / 10;

  return (
    <main className="page-container">
      {/* Lab Navigation Pills */}
      <section className="card" style={{ marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FlaskConical size={22} color="var(--brand-accent)" aria-hidden="true" />
              iPAS 中級互動實驗室
            </h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              親手調整參數與門檻，把考綱中的抽象指標與公式化為直覺！
            </p>
          </div>
          <div className="segmented-control" role="tablist" aria-label="實驗室切換">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 0}
              className={`segmented-btn ${tab === 0 ? 'segmented-btn--active' : ''}`}
              onClick={() => setTab(0)}
            >
              🎯 混淆矩陣 & ROC
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 1}
              className={`segmented-btn ${tab === 1 ? 'segmented-btn--active' : ''}`}
              onClick={() => setTab(1)}
            >
              📐 統計檢定精靈
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 2}
              className={`segmented-btn ${tab === 2 ? 'segmented-btn--active' : ''}`}
              onClick={() => setTab(2)}
            >
              📈 過擬合與 AI ROI
            </button>
          </div>
        </div>
      </section>

      {/* LAB 0: Confusion Matrix & ROC */}
      {tab === 0 ? (
        <div className="lab-grid-2">
          <section className="card">
            <h3 style={{ margin: '0 0 10px' }}>1. 調整分類門檻（Decision Threshold）</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
              當模型輸出正類機率 <code>p &ge; {threshold.toFixed(2)}</code> 時判定為陽性（1）。試著拖曳門檻或點擊產業情境預設：
            </p>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setThreshold(0.25)}>
                🏥 醫療腫瘤篩檢（高 Recall）
              </button>
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setThreshold(0.5)}>
                ⚖️ 標準預設 0.50
              </button>
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setThreshold(0.8)}>
                📧 重要信件垃圾過濾（高 Precision）
              </button>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                <span>決策門檻 Threshold</span>
                <span style={{ color: 'var(--brand-accent)' }}>{threshold.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.95"
                step="0.05"
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
              />
            </label>

            {/* Sklearn layout Confusion Matrix */}
            <h4 style={{ margin: '0 0 8px', fontSize: '0.92rem' }}>
              Scikit-learn 混淆矩陣格局 <code>[[TN, FP], [FN, TP]]</code>
            </h4>
            <div className="data-table-wrap" style={{ marginBottom: '14px' }}>
              <table className="data-table" style={{ textAlign: 'center' }}>
                <thead>
                  <tr>
                    <th>真實 \ 預測</th>
                    <th>預測負類 (0)</th>
                    <th>預測正類 (1)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>真實負類 (0)</strong></td>
                    <td style={{ background: 'var(--success-soft)', fontWeight: 700 }}>TN = {cmStats.tn}</td>
                    <td style={{ background: 'var(--danger-soft)', fontWeight: 700 }}>FP = {cmStats.fp} (誤報)</td>
                  </tr>
                  <tr>
                    <td><strong>真實正類 (1)</strong></td>
                    <td style={{ background: 'var(--danger-soft)', fontWeight: 700 }}>FN = {cmStats.fn} (漏抓)</td>
                    <td style={{ background: 'var(--success-soft)', fontWeight: 700 }}>TP = {cmStats.tp}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="kpi-grid-4">
              <div className="kpi-box">
                <div className="kpi-value" style={{ fontSize: '1.25rem' }}>{(cmStats.accuracy * 100).toFixed(0)}%</div>
                <div className="kpi-label">Accuracy</div>
              </div>
              <div className="kpi-box">
                <div className="kpi-value" style={{ fontSize: '1.25rem', color: 'var(--brand-accent)' }}>
                  {(cmStats.precision * 100).toFixed(0)}%
                </div>
                <div className="kpi-label">Precision</div>
              </div>
              <div className="kpi-box">
                <div className="kpi-value" style={{ fontSize: '1.25rem', color: 'var(--success)' }}>
                  {(cmStats.recall * 100).toFixed(0)}%
                </div>
                <div className="kpi-label">Recall (TPR)</div>
              </div>
              <div className="kpi-box">
                <div className="kpi-value" style={{ fontSize: '1.25rem' }}>{(cmStats.f1 * 100).toFixed(0)}%</div>
                <div className="kpi-label">F1-Score</div>
              </div>
            </div>
          </section>

          <section className="card">
            <h3 style={{ margin: '0 0 10px' }}>2. ROC 曲線與目前操作點（FPR vs TPR）</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
              橫軸為 <strong>FPR = FP / (FP + TN) = {(cmStats.fpr * 100).toFixed(1)}%</strong>；縱軸為{' '}
              <strong>TPR (Recall) = {(cmStats.recall * 100).toFixed(1)}%</strong>。調低門檻時操作點往右上移動，召回更多正類但也增加誤報！
            </p>
            <svg viewBox="0 0 320 260" style={{ width: '100%', maxWidth: '400px', display: 'block', margin: '0 auto', background: 'var(--bg-subtle)', borderRadius: '12px', border: '1px solid var(--border-color)' }} role="img" aria-label="ROC 曲線互動圖">
              {/* Diagonal random baseline */}
              <line x1="40" y1="220" x2="290" y2="20" stroke="var(--border-strong)" strokeDasharray="5 5" strokeWidth="1.5" />
              {/* Axes */}
              <line x1="40" y1="220" x2="290" y2="220" stroke="var(--text-muted)" strokeWidth="1.5" />
              <line x1="40" y1="20" x2="40" y2="220" stroke="var(--text-muted)" strokeWidth="1.5" />
              {/* ROC Polyline */}
              <polyline
                fill="none"
                stroke="var(--brand-accent)"
                strokeWidth="3"
                points={rocPoints.map((p) => `${40 + p.x * 250},${220 - p.y * 200}`).join(' ')}
              />
              {/* Active Operating Point */}
              <circle
                cx={40 + cmStats.fpr * 250}
                cy={220 - cmStats.recall * 200}
                r="7"
                fill="#ef4444"
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text x="165" y="246" textAnchor="middle" fontSize="12" fill="var(--text-muted)">
                FPR (偽陽性率)
              </text>
              <text x="16" y="120" textAnchor="middle" fontSize="12" fill="var(--text-muted)" transform="rotate(-90 16 120)">
                TPR (召回率)
              </text>
            </svg>
            <div className="feedback-box feedback-box--info" style={{ marginTop: '14px' }}>
              💡 <strong>考前必記：</strong>若正類極度稀少（如 0.2% 盜刷），因 TN 過大掩蓋 FP，ROC-AUC 看起來依然很高，此時務必改看 <strong>PR-AUC</strong>！
            </div>
          </section>
        </div>
      ) : null}

      {/* LAB 1: Statistical Test Wizard */}
      {tab === 1 ? (
        <div className="lab-grid-2">
          <section className="card">
            <h3 style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Compass size={19} color="var(--brand-accent)" aria-hidden="true" />
              L22 假設檢定決策精靈
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <strong style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem' }}>1. 想檢定的目標指標類型？</strong>
                <div className="segmented-control">
                  <button type="button" className={`segmented-btn ${goalType === 'proportion' ? 'segmented-btn--active' : ''}`} onClick={() => setGoalType('proportion')}>
                    比例 / 轉換率 (%)
                  </button>
                  <button type="button" className={`segmented-btn ${goalType === 'mean' ? 'segmented-btn--active' : ''}`} onClick={() => setGoalType('mean')}>
                    連續數值平均數
                  </button>
                  <button type="button" className={`segmented-btn ${goalType === 'association' ? 'segmented-btn--active' : ''}`} onClick={() => setGoalType('association')}>
                    雙類別變數關聯性
                  </button>
                </div>
              </div>

              {goalType !== 'association' ? (
                <div>
                  <strong style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem' }}>2. 比較組數？</strong>
                  <div className="segmented-control">
                    <button type="button" className={`segmented-btn ${groupCount === '2' ? 'segmented-btn--active' : ''}`} onClick={() => setGroupCount('2')}>
                      2 組比較
                    </button>
                    <button type="button" className={`segmented-btn ${groupCount === '3+' ? 'segmented-btn--active' : ''}`} onClick={() => setGroupCount('3+')}>
                      3 組或以上
                    </button>
                  </div>
                </div>
              ) : null}

              {goalType === 'mean' && groupCount === '2' ? (
                <div>
                  <strong style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem' }}>3. 兩組樣本是否為同一批對象？</strong>
                  <div className="segmented-control">
                    <button type="button" className={`segmented-btn ${paired === 'independent' ? 'segmented-btn--active' : ''}`} onClick={() => setPaired('independent')}>
                      互相獨立（A/B 不同批人）
                    </button>
                    <button type="button" className={`segmented-btn ${paired === 'paired' ? 'segmented-btn--active' : ''}`} onClick={() => setPaired('paired')}>
                      配對相依（同批人前後測）
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="feedback-box feedback-box--correct" style={{ marginTop: '4px' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '4px' }}>推薦統計方法：</div>
                <div style={{ fontSize: '1.12rem', fontWeight: 800, color: 'var(--brand-accent)', marginBottom: '6px' }}>
                  {statRecommendation.name}
                </div>
                <p style={{ margin: '0 0 6px', fontSize: '0.9rem' }}>{statRecommendation.reason}</p>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>📌 {statRecommendation.example}</div>
              </div>
            </div>
          </section>

          <section className="card">
            <h3 style={{ margin: '0 0 10px' }}>顯著水準 α、型二錯誤 β 與檢定力（1 - β）權衡</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
              在樣本數 n 固定時，若把顯著水準 <code>α</code> 壓得極嚴格（防偽陽性），會導致型二錯誤 <code>β</code>（漏報偽陰性）上升！
            </p>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                <span>顯著水準 α（Type I Error 容忍上限）</span>
                <span style={{ color: 'var(--brand-accent)' }}>{alphaLevel.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.15"
                step="0.01"
                value={alphaLevel}
                onChange={(e) => setAlphaLevel(Number(e.target.value))}
              />
            </label>

            <div className="kpi-grid-4" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              <div className="kpi-box">
                <div className="kpi-value" style={{ fontSize: '1.3rem', color: 'var(--danger)' }}>
                  {(alphaLevel * 100).toFixed(0)}%
                </div>
                <div className="kpi-label">型一錯誤 α (偽陽性)</div>
              </div>
              <div className="kpi-box">
                <div className="kpi-value" style={{ fontSize: '1.3rem', color: 'var(--warning)' }}>
                  {(simulatedBeta * 100).toFixed(1)}%
                </div>
                <div className="kpi-label">模擬型二錯誤 β</div>
              </div>
              <div className="kpi-box">
                <div className="kpi-value" style={{ fontSize: '1.3rem', color: 'var(--success)' }}>
                  {(simulatedPower * 100).toFixed(1)}%
                </div>
                <div className="kpi-label">檢定力 Power (1-β)</div>
              </div>
            </div>

            <div className="feedback-box feedback-box--info" style={{ marginTop: '14px' }}>
              💡 <strong>要如何同時壓低 α 與 β？</strong> 唯一根本之道是「<strong>增加有效樣本數 n</strong>」或擴大實驗效應量差異！
            </div>
          </section>
        </div>
      ) : null}

      {/* LAB 2: Overfitting & AI ROI */}
      {tab === 2 ? (
        <div className="lab-grid-2">
          <section className="card">
            <h3 style={{ margin: '0 0 10px' }}>1. 偏差－變異數權衡與 L2 正則化 λ 診斷</h3>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '0.9rem' }}>
                <span>模型自由度 / 複雜度</span>
                <span>{complexity}</span>
              </div>
              <input type="range" min="1" max="10" step="0.5" value={complexity} onChange={(e) => setComplexity(Number(e.target.value))} />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '0.9rem' }}>
                <span>正則化強度 λ（如 Ridge alpha）</span>
                <span>{lambdaReg}</span>
              </div>
              <input type="range" min="0" max="6" step="0.5" value={lambdaReg} onChange={(e) => setLambdaReg(Number(e.target.value))} />
            </label>

            <div className="lab-grid-2" style={{ marginBottom: '12px' }}>
              <div className="kpi-box">
                <div className="kpi-value" style={{ fontSize: '1.35rem', color: 'var(--brand-accent)' }}>{trainErr}</div>
                <div className="kpi-label">訓練集誤差 (Train Loss)</div>
              </div>
              <div className="kpi-box">
                <div className="kpi-value" style={{ fontSize: '1.35rem', color: valErr > 0.28 ? 'var(--danger)' : 'var(--success)' }}>{valErr}</div>
                <div className="kpi-label">驗證集誤差 (Val Loss)</div>
              </div>
            </div>

            <div className={`feedback-box ${effectiveComplexity >= 3.2 && effectiveComplexity <= 6.5 ? 'feedback-box--correct' : 'feedback-box--warning'}`}>
              <strong>{fitState}</strong>
            </div>
          </section>

          <section className="card">
            <h3 style={{ margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calculator size={19} color="var(--brand-accent)" aria-hidden="true" />
              2. L21 企業 AI 專案 ROI 投資報酬率試算器（萬元）
            </h3>

            <div className="lab-grid-2" style={{ gap: '10px', marginBottom: '14px' }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.86rem' }}>
                <span>直接效益（省下人工等）</span>
                <input type="number" min={0} value={directBenefit} onChange={(e) => setDirectBenefit(Number(e.target.value) || 0)} style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.86rem' }}>
                <span>間接效益（減客訴/商譽）</span>
                <input type="number" min={0} value={indirectBenefit} onChange={(e) => setIndirectBenefit(Number(e.target.value) || 0)} style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.86rem' }}>
                <span>導入建置成本（CapEx）</span>
                <input type="number" min={0} value={buildCost} onChange={(e) => setBuildCost(Number(e.target.value) || 0)} style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.86rem' }}>
                <span>年度維運成本（OpEx）</span>
                <input type="number" min={0} value={opsCost} onChange={(e) => setOpsCost(Number(e.target.value) || 0)} style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-subtle)' }} />
              </label>
            </div>

            <div className="kpi-box" style={{ background: netBenefit >= 0 ? 'var(--success-soft)' : 'var(--danger-soft)' }}>
              <div className="kpi-value" style={{ color: netBenefit >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                ROI = {roiPct}%
              </div>
              <div className="kpi-label" style={{ marginTop: '6px' }}>
                總效益 {totalBenefit} 萬 − 總成本 {totalCost} 萬 ＝ 淨效益 <strong>{netBenefit} 萬</strong>
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}
