import type {
  ConceptCard,
  ExamDatesData,
  Question,
  QuestionType,
  RemoteBankData,
  RemoteBankMeta,
  SubjectCode,
  UnitCode
} from '../types/ipas';

export const REMOTE_BASE_URL = 'https://yazelin.github.io/ipas-ai-quiz';
export const QUESTIONS_JSON_URL = `${REMOTE_BASE_URL}/questions.json`;
export const CONCEPTS_JSON_URL = `${REMOTE_BASE_URL}/concepts.json`;
export const EXAM_DATES_JSON_URL = `${REMOTE_BASE_URL}/exam-dates.json`;

const REMOTE_BANK_CACHE_KEY = 'ipas_l2_remote_bank_cache_v1';

interface RawRemoteQuestion {
  id?: unknown;
  level?: unknown;
  round?: unknown;
  subject?: unknown;
  chapter?: unknown;
  topic?: unknown;
  question?: unknown;
  options?: unknown;
  answer?: unknown;
  explanation?: unknown;
  image?: unknown;
  source?: unknown;
}

interface RawRemoteQuestionsPayload {
  meta?: {
    title?: unknown;
    note?: unknown;
    defaultTimeLimitMin?: unknown;
    guides?: Record<string, unknown>;
  };
  questions?: unknown;
}

interface RawRemoteConceptsPayload {
  cards?: unknown;
}

export function mapRemoteSubject(subjectText: string): SubjectCode | null {
  const s = subjectText.trim();
  if (!s) return null;
  if (s.includes('科目1') || s.includes('人工智慧技術應用')) return 'L21';
  if (s.includes('科目2') || s.includes('大數據處理分析')) return 'L22';
  if (s.includes('科目3') || s.includes('機器學習技術')) return 'L23';
  return null;
}

export function mapRemoteUnit(
  subject: SubjectCode,
  chapter: string,
  stem: string,
  topic: string
): UnitCode {
  const ch = chapter.trim();
  const hay = `${topic} ${stem}`;

  if (subject === 'L21') {
    if (ch.includes('AI技術應用')) return 'L211';
    if (ch.includes('導入評估與規劃')) return 'L212';
    if (ch.includes('系統建置與部署')) return 'L213';
    if (
      /法規|指引|風險|歐盟|EU AI|金管會|數發部|ROI|投資|可行性|導入|變革|評估指標|TCO|治理|供應商|責任|合約|分級|倫理/i.test(
        hay
      )
    ) {
      return 'L212';
    }
    if (
      /MLOps|部署|漂移|drift|混合雲|地端|微服務|API|容器|監控|CI\/CD|架構|成本|延遲|算力|資料準備|No-Code|Low-Code|RPA|Vibe Coding|工作流|串接|MCP/i.test(
        hay
      )
    ) {
      return 'L213';
    }
    return 'L211';
  }

  if (subject === 'L22') {
    if (ch.includes('統計與機率基礎')) return 'L221';
    if (ch.includes('數據工程與管理')) return 'L222';
    if (ch.includes('大數據分析與可視化')) return 'L223';
    if (ch.includes('大數據與機器學習')) return 'L224';
    if (
      /偏態|常態|二項|卜瓦松|Poisson|z-score|p-value|假設檢定|t檢定|t 檢定|ANOVA|卡方|信賴區間|母體|樣本|標準差|四分位|機率|分佈|分布/i.test(
        hay
      )
    ) {
      return 'L221';
    }
    if (
      /視覺化|可視化|圖表|散佈圖|折線圖|直方圖|盒鬚圖|箱形圖|辛普森|共線性|VIF|相關|因果|SMOTE|不平衡|ROC|Apriori|關聯規則|One-Hot|編碼/i.test(
        hay
      )
    ) {
      return 'L223';
    }
    if (/去識別|差分隱私|隱私|合規|個資|GDPR|RAG|生成式|鑑別式|分詞|token|5V|大數據與機器學習/i.test(hay)) {
      return 'L224';
    }
    return 'L222';
  }

  // L23
  if (ch.includes('機器學習數學基礎')) return 'L231';
  if (ch.includes('ML原理與演算法')) return 'L232';
  if (ch.includes('深度學習與模型工作流')) return 'L233';
  if (ch.includes('AI隱私安全與公平')) return 'L234';
  if (
    /梯度|Gradient|Hessian|PCA|特徵值|矩陣|向量|餘弦|歐氏|貝氏|MLE|極大似然|常態化|最佳化|優化|Adam|學習率|損失函數|交叉熵|MSE/i.test(
      hay
    )
  ) {
    return 'L231';
  }
  if (/聯邦學習|投毒|對抗|隱私|公平|偏見|歧視|SHAP|LIME|XAI|可解釋|成員推論|越獄|護欄/i.test(hay)) {
    return 'L234';
  }
  if (
    /Pipeline|fit|transform|GridSearch|交叉驗證|Cross-Validation|過度擬合|過擬合|Overfitting|正則化|L1|L2|混淆矩陣|Precision|Recall|F1|AUC|Keras|dropout|early stopping|BatchNorm|Epochs|Validation/i.test(
      hay
    )
  ) {
    return 'L233';
  }
  return 'L232';
}

export function resolveQuestionImageUrl(id: string, rawImage?: unknown): string | undefined {
  if (typeof rawImage !== 'string') return undefined;
  const trimmed = rawImage.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed === `assets/${id}.webp`) {
    return `${REMOTE_BASE_URL}/assets/${encodeURIComponent(id)}.webp`;
  }
  return `${REMOTE_BASE_URL}/${trimmed.replace(/^\/+/, '')}`;
}

export function classifyQuestionType(
  stem: string,
  options: string[],
  topic: string,
  hasImage: boolean
): QuestionType {
  const fullText = `${stem} ${options.join(' ')}`;
  if (/程式|python|pandas|numpy|sklearn|keras|pytorch|spark|sql|pseudocode|def |import |\.fit\(|df\./i.test(fullText)) {
    return 'code';
  }
  if (hasImage) return 'image';
  const topicAndStem = `${topic} ${stem}`;
  if (/法規|指引|治理|隱私|偏見|公平|歐盟|EU AI|金管會|數發部|投毒|對抗|安全/i.test(topicAndStem)) {
    return 'governance';
  }
  if (/計算|機率|期望值|變異數|標準差|F1|精確率|召回率|ROC|熵|Entropy|支持度|信賴度|ROI/i.test(topicAndStem)) {
    return 'calculation';
  }
  if (/某企業|某公司|某銀行|某醫院|某電商|團隊|主管|情境/i.test(stem)) {
    return 'scenario';
  }
  return 'concept';
}

export function adaptRemoteQuestions(rawPayload: unknown): {
  meta: RemoteBankMeta;
  questions: Question[];
} {
  const payload = (rawPayload ?? {}) as RawRemoteQuestionsPayload;
  const rawMeta = payload.meta ?? {};
  const guides: Partial<Record<SubjectCode, string>> = {};

  if (rawMeta.guides && typeof rawMeta.guides === 'object') {
    for (const [label, url] of Object.entries(rawMeta.guides)) {
      if (typeof url !== 'string' || !url.trim()) continue;
      const sub = mapRemoteSubject(label);
      if (sub) {
        guides[sub] = url.trim();
      }
    }
  }

  const meta: RemoteBankMeta = {
    title: typeof rawMeta.title === 'string' && rawMeta.title.trim() ? rawMeta.title : 'iPAS AI 應用規劃師（中級）',
    note: typeof rawMeta.note === 'string' ? rawMeta.note : '',
    defaultTimeLimitMin:
      typeof rawMeta.defaultTimeLimitMin === 'number' && rawMeta.defaultTimeLimitMin > 0
        ? rawMeta.defaultTimeLimitMin
        : 90,
    guides
  };

  const list = Array.isArray(payload.questions) ? (payload.questions as RawRemoteQuestion[]) : [];
  const seenIds = new Set<string>();
  const questions: Question[] = [];

  for (const raw of list) {
    if (raw.level !== '中級') continue;
    if (typeof raw.id !== 'string' || !raw.id.trim()) continue;
    const id = raw.id.trim();
    if (seenIds.has(id)) continue;

    if (typeof raw.question !== 'string' || !raw.question.trim()) continue;
    if (!Array.isArray(raw.options) || raw.options.length !== 4) continue;
    if (!raw.options.every((opt) => typeof opt === 'string')) continue;
    if (typeof raw.answer !== 'number' || ![0, 1, 2, 3].includes(raw.answer)) continue;

    const subject = typeof raw.subject === 'string' ? mapRemoteSubject(raw.subject) : null;
    if (!subject) continue;

    const round = typeof raw.round === 'string' ? raw.round : '';
    const chapter = typeof raw.chapter === 'string' ? raw.chapter : '';
    const topic = typeof raw.topic === 'string' ? raw.topic : '';
    const stem = raw.question;
    const explanation = typeof raw.explanation === 'string' ? raw.explanation : '';
    const options: [string, string, string, string] = [
      raw.options[0],
      raw.options[1],
      raw.options[2],
      raw.options[3]
    ];
    const imageUrl = resolveQuestionImageUrl(id, raw.image);
    const unit = mapRemoteUnit(subject, chapter, stem, topic);
    const source = raw.source === '學習指引' || round === '學習指引' ? 'study-guide' : 'past-exam';
    const indicator = (topic || chapter || unit).trim();
    const questionType = classifyQuestionType(stem, options, topic, Boolean(imageUrl));

    seenIds.add(id);
    questions.push({
      id,
      subject,
      unit,
      indicator,
      source,
      round,
      chapter,
      topic,
      questionType,
      difficulty: 'intermediate',
      stem,
      imageUrl,
      options,
      answerIndex: raw.answer as 0 | 1 | 2 | 3,
      explanation
    });
  }

  return { meta, questions };
}

export function adaptRemoteConcepts(rawPayload: unknown): ConceptCard[] {
  const payload = (rawPayload ?? {}) as RawRemoteConceptsPayload;
  const list = Array.isArray(payload.cards) ? payload.cards : [];
  const concepts: ConceptCard[] = [];

  for (let i = 0; i < list.length; i++) {
    const raw = list[i] as Record<string, unknown>;
    if (!raw || raw.level !== '中級') continue;
    const subjectLabel = typeof raw.subject === 'string' ? raw.subject : '';
    const subject = mapRemoteSubject(subjectLabel);
    if (!subject) continue;
    const title = typeof raw.title === 'string' ? raw.title : '';
    const body = typeof raw.body === 'string' ? raw.body : '';
    if (!title || !body) continue;

    concepts.push({
      id: `concept-${i}`,
      level: '中級',
      subject,
      subjectLabel,
      chapter: typeof raw.chapter === 'string' ? raw.chapter : '',
      title,
      body
    });
  }

  return concepts;
}

export function adaptRemoteExamDates(rawPayload: unknown): ExamDatesData | null {
  if (!rawPayload || typeof rawPayload !== 'object') return null;
  const obj = rawPayload as Record<string, unknown>;
  const exams = obj.exams as Record<string, unknown> | undefined;
  if (!exams || !Array.isArray(exams['中級'])) return null;

  return {
    note: typeof obj.note === 'string' ? obj.note : '',
    pass: typeof obj.pass === 'string' ? obj.pass : '',
    brochure: typeof obj.brochure === 'string' ? obj.brochure : '',
    exams: {
      初級: Array.isArray(exams['初級']) ? exams['初級'].filter((x): x is string => typeof x === 'string') : [],
      中級: exams['中級'].filter((x): x is string => typeof x === 'string')
    },
    after:
      obj.after && typeof obj.after === 'object'
        ? (obj.after as Record<string, { score: string; cert: string }>)
        : {}
  };
}

function readCachedRemoteBank(): RemoteBankData | null {
  try {
    const raw = localStorage.getItem(REMOTE_BANK_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RemoteBankData;
    if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) return null;
    return { ...parsed, fromCache: true };
  } catch {
    return null;
  }
}

function writeCachedRemoteBank(data: RemoteBankData): void {
  try {
    localStorage.setItem(REMOTE_BANK_CACHE_KEY, JSON.stringify({ ...data, fromCache: false }));
  } catch {
    // Ignore quota errors in private mode
  }
}

export async function fetchRemoteBank(forceRefresh = false): Promise<RemoteBankData> {
  const fetchInit: RequestInit = {
    cache: forceRefresh ? 'no-cache' : 'default'
  };

  try {
    const [qRes, cRes, eRes] = await Promise.all([
      fetch(QUESTIONS_JSON_URL, fetchInit),
      fetch(CONCEPTS_JSON_URL, fetchInit).catch(() => null),
      fetch(EXAM_DATES_JSON_URL, fetchInit).catch(() => null)
    ]);

    if (!qRes.ok) {
      throw new Error(`HTTP ${qRes.status}`);
    }

    const qJson: unknown = await qRes.json();
    const { meta, questions } = adaptRemoteQuestions(qJson);
    if (questions.length === 0) {
      throw new Error('公開題庫 JSON 中查無中級試題資料');
    }

    let concepts: ConceptCard[] = [];
    if (cRes && cRes.ok) {
      const cJson: unknown = await cRes.json();
      concepts = adaptRemoteConcepts(cJson);
    }

    let examDates: ExamDatesData | null = null;
    if (eRes && eRes.ok) {
      const eJson: unknown = await eRes.json();
      examDates = adaptRemoteExamDates(eJson);
    }

    const result: RemoteBankData = {
      meta,
      questions,
      concepts,
      examDates,
      fetchedAt: new Date().toISOString(),
      fromCache: false
    };

    writeCachedRemoteBank(result);
    return result;
  } catch (err) {
    const cached = readCachedRemoteBank();
    if (cached) {
      return cached;
    }
    throw new Error(
      `無法抓取公開題庫（${(err as Error)?.message ?? '網路連線失敗'}），請檢查網路後重試。`
    );
  }
}
