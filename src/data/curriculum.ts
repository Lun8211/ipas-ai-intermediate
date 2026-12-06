import type { SubjectCode, TrackId, UnitCode } from '../types/ipas';

export interface SubjectMeta {
  code: SubjectCode;
  name: string;
  shortName: string;
  roleLabel: string;
  description: string;
  icon: string;
  hasCodeQuestions: boolean;
  codeFocusNote: string;
}

export interface UnitMeta {
  code: UnitCode;
  subject: SubjectCode;
  title: string;
  shortTitle: string;
  indicators: { code: string; title: string }[];
  summary: string;
}

export const EXAM_RULES = {
  questionsPerSubject: 50,
  durationMinutes: 90,
  pointsPerQuestion: 2,
  passingScore: 70,
  singleSubjectRetentionYears: 3,
  allowsAverageCompensation: false, // 中級無兩科平均及格制
  codeQuestionRatioHint: '科目二 (L22) 與科目三 (L23) 約佔 20%–25% Python 程式碼閱讀題'
} as const;

export const TRACKS: {
  id: TrackId;
  name: string;
  certificateTitle: string;
  subjects: SubjectCode[];
  description: string;
}[] = [
  {
    id: 'data-analysis',
    name: '數據分析組（L21 + L22）',
    certificateTitle: 'iPAS AI應用規劃師（數據分析）中級證書',
    subjects: ['L21', 'L22'],
    description: '必考科目一 + 選考科目二，適合商業分析、數據工程與資料管線規劃路線。'
  },
  {
    id: 'machine-learning',
    name: '機器學習組（L21 + L23）',
    certificateTitle: 'iPAS AI應用規劃師（機器學習）中級證書',
    subjects: ['L21', 'L23'],
    description: '必考科目一 + 選考科目三，適合模型選型、演算法調校與 ML 系統落地路線。'
  },
  {
    id: 'all',
    name: '全三科總覽（L21 + L22 + L23）',
    certificateTitle: '跨組完整題庫練習',
    subjects: ['L21', 'L22', 'L23'],
    description: '同時涵蓋數據分析與機器學習雙選考科目，全面強化 AI 中級技術廣度。'
  }
];

export const SUBJECTS: Record<SubjectCode, SubjectMeta> = {
  L21: {
    code: 'L21',
    name: '科目一：人工智慧技術應用與規劃',
    shortName: 'L21 AI 技術應用與規劃',
    roleLabel: '全體必考',
    description: '涵蓋 NLP/CV/生成式 AI 選型、導入評估與 ROI、政府 AI 指引風險管理及 MLOps 系統部署。',
    icon: '🧠',
    hasCodeQuestions: false,
    codeFocusNote: '情境決策、系統架構與治理合規為主'
  },
  L22: {
    code: 'L22',
    name: '科目二：大數據處理分析與應用',
    shortName: 'L22 大數據處理分析與應用',
    roleLabel: '選考（數據分析證書）',
    description: '涵蓋機率統計與假設檢定、ETL/資料湖倉架構、特徵處理與視覺化，含 Pandas / PySpark 程式碼閱讀。',
    icon: '📊',
    hasCodeQuestions: true,
    codeFocusNote: '含約 25% Pandas / NumPy / PySpark 程式邏輯判讀題'
  },
  L23: {
    code: 'L23',
    name: '科目三：機器學習技術與應用',
    shortName: 'L23 機器學習技術與應用',
    roleLabel: '選考（機器學習證書）',
    description: '涵蓋 ML 數學與梯度優化、傳統與深度學習模型、驗證調校與評估指標、模型治理與 Scikit-learn 程式閱讀。',
    icon: '🤖',
    hasCodeQuestions: true,
    codeFocusNote: '含約 25% Scikit-learn / Keras 管線與指標程式碼判讀題'
  }
};

export const UNITS: UnitMeta[] = [
  {
    code: 'L211',
    subject: 'L21',
    title: 'L211 AI 相關技術應用',
    shortTitle: 'AI 相關技術應用',
    summary: 'NLP 演進、RAG 與微調（LoRA/DPO）、電腦視覺任務粒度、多模態應用選型。',
    indicators: [
      { code: 'L21101', title: '自然語言處理技術與應用' },
      { code: 'L21102', title: '電腦視覺技術與應用' },
      { code: 'L21103', title: '生成式AI技術與應用' },
      { code: 'L21104', title: '多模態人工智慧應用' }
    ]
  },
  {
    code: 'L212',
    subject: 'L21',
    title: 'L212 AI 導入評估規劃',
    shortTitle: 'AI 導入評估規劃',
    summary: '企業導入可行性、ROI 效益計算、變革管理，以及數發部/金管會/經濟部指引與 EU AI Act 風險治理。',
    indicators: [
      { code: 'L21201', title: 'AI導入評估' },
      { code: 'L21202', title: 'AI導入規劃' },
      { code: 'L21203', title: 'AI風險管理' }
    ]
  },
  {
    code: 'L213',
    subject: 'L21',
    title: 'L213 AI 技術應用與系統部署',
    shortTitle: '系統部署與 MLOps',
    summary: '訓練資料準備、自建 vs API vs 混合雲選型、AI 四層架構、MLOps、Data/Concept Drift 監控。',
    indicators: [
      { code: 'L21301', title: '數據準備與模型選擇' },
      { code: 'L21302', title: 'AI技術系統集成與部署' }
    ]
  },
  {
    code: 'L221',
    subject: 'L22',
    title: 'L221 機率統計基礎',
    shortTitle: '機率統計基礎',
    summary: '偏態與盒鬚圖異常值、Z-score、常態/二項/卜瓦松分佈、p-value、型一/型二錯誤與假設檢定選用。',
    indicators: [
      { code: 'L22101', title: '敘述性統計與資料摘要技術' },
      { code: 'L22102', title: '機率分佈與資料分佈模型' },
      { code: 'L22103', title: '假設檢定與統計推論' }
    ]
  },
  {
    code: 'L222',
    subject: 'L22',
    title: 'L222 大數據處理技術',
    shortTitle: '大數據處理與 Pandas',
    summary: 'ETL/ELT、資料倉儲/湖/湖倉一體、Hadoop/Spark/Kafka，以及 Pandas/PySpark 程式碼執行結果判讀。',
    indicators: [
      { code: 'L22201', title: '數據收集與清理' },
      { code: 'L22202', title: '數據儲存與管理' },
      { code: 'L22203', title: '數據處理技術與工具' }
    ]
  },
  {
    code: 'L223',
    subject: 'L22',
    title: 'L223 大數據分析方法與工具',
    shortTitle: '大數據分析與視覺化',
    summary: '相關與因果、辛普森悖論、多重共線性、特徵編碼、不平衡資料（SMOTE）與視覺化圖表選用原則。',
    indicators: [
      { code: 'L22301', title: '統計學在大數據中的應用' },
      { code: 'L22302', title: '常見的大數據分析方法' },
      { code: 'L22303', title: '數據可視化工具與技術' }
    ]
  },
  {
    code: 'L224',
    subject: 'L22',
    title: 'L224 大數據在人工智慧之應用',
    shortTitle: '大數據於 AI 與隱私合規',
    summary: '大數據 5V 對 ML 影響、鑑別式與生成式語料處理（去重/分詞/RAG）、去識別化與差分隱私。',
    indicators: [
      { code: 'L22401', title: '大數據特性對機器學習之影響' },
      { code: 'L22402', title: '大數據在鑑別式AI中的應用' },
      { code: 'L22403', title: '大數據在生成式AI中的應用' },
      { code: 'L22404', title: '大數據隱私保護、安全與合規' }
    ]
  },
  {
    code: 'L231',
    subject: 'L23',
    title: 'L231 機器學習基礎數學',
    shortTitle: 'ML 基礎數學與優化',
    summary: '貝氏定理與 MLE、餘弦相似度、PCA 特徵降維與標準化前提、梯度下降/學習率/Adam 與局部最佳解。',
    indicators: [
      { code: 'L23101', title: '機率/統計之機器學習基礎應用' },
      { code: 'L23102', title: '線性代數之機器學習基礎應用' },
      { code: 'L23103', title: '數值優化技術與方法' }
    ]
  },
  {
    code: 'L232',
    subject: 'L23',
    title: 'L232 機器學習與深度學習',
    shortTitle: 'ML 與深度學習演算法',
    summary: 'Bias-Variance、SVM/決策樹/Random Forest/XGBoost、K-Means vs DBSCAN、CNN/LSTM/ResNet/Transformer。',
    indicators: [
      { code: 'L23201', title: '機器學習原理與技術' },
      { code: 'L23202', title: '常見機器學習演算法' },
      { code: 'L23203', title: '深度學習原理與框架' }
    ]
  },
  {
    code: 'L233',
    subject: 'L23',
    title: 'L233 機器學習建模與參數調校',
    shortTitle: '建模調校與 Sklearn',
    summary: '避免資料洩漏、Scikit-learn Pipeline/CV/GridSearch 程式碼閱讀、混淆矩陣與 ROC/PR-AUC、L1/L2 正則化。',
    indicators: [
      { code: 'L23301', title: '數據準備與特徵工程' },
      { code: 'L23302', title: '模型選擇與架構設計' },
      { code: 'L23303', title: '模型訓練、評估與驗證' },
      { code: 'L23304', title: '模型調整與優化' }
    ]
  },
  {
    code: 'L234',
    subject: 'L23',
    title: 'L234 機器學習治理',
    shortTitle: 'ML 治理、安全與 XAI',
    summary: '聯邦學習、成員推論與資料投毒/對抗攻擊防禦、代理歧視偵測、公平性指標及 SHAP/LIME 可解釋性。',
    indicators: [
      { code: 'L23401', title: '數據隱私、安全與合規' },
      { code: 'L23402', title: '演算法偏見與公平性' }
    ]
  }
];

export function getTrackSubjects(track: TrackId): SubjectCode[] {
  return TRACKS.find((t) => t.id === track)?.subjects ?? ['L21', 'L22', 'L23'];
}

export function getUnitsByTrack(track: TrackId): UnitMeta[] {
  const subs = getTrackSubjects(track);
  return UNITS.filter((u) => subs.includes(u.subject));
}

export function getUnitMeta(unit: UnitCode): UnitMeta {
  return UNITS.find((u) => u.code === unit) ?? UNITS[0];
}
