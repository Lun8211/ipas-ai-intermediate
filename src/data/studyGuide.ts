import type { StudyUnitGuide, UnitCode } from '../types/ipas';

export const STUDY_GUIDES: StudyUnitGuide[] = [
  {
    unit: 'L211',
    subject: 'L21',
    title: 'L211 AI 相關技術應用',
    subtitle: 'NLP 演進、生成式 AI（RAG / LoRA / DPO）、電腦視覺任務粒度與多模態選型',
    subsections: [
      {
        id: 'L211-1',
        indicatorCode: 'L21101',
        title: '自然語言處理（NLP）演進與表徵比較',
        summary: '掌握 NLP 四階段發展及 TF-IDF、Word2Vec、GloVe 與 BERT 的核心技術取捨。',
        bullets: [
          '四階段演進：規則式（Rule-based）→ 統計機率式（N-gram / HMM）→ 深度序列模型（RNN / LSTM）→ Transformer 與大型預訓練模型（BERT / GPT）。',
          'TF-IDF 屬高維稀疏詞袋統計，無法識別同義詞語意；Word2Vec（局部滑動視窗）與 GloVe（全域共現矩陣）屬「靜態詞向量」，遇一詞多義（如蘋果手機 vs 蘋果農產）仍會混淆。',
          'BERT 利用雙向 Self-Attention 產生「語境化（Contextualized）詞向量」，能隨上下文動態調整詞向量並兼顧長距離依賴。'
        ],
        table: {
          headers: ['技術', '向量特性', '解決一詞多義？', '核心適用情境'],
          rows: [
            ['TF-IDF / BM25', '高維稀疏詞頻權重', '否', '精確料號、關鍵字混合檢索（Hybrid Search）'],
            ['Word2Vec / GloVe', '低維稠密靜態向量', '否（單詞單向量）', '輕量詞彙相似度計算、小算力環境'],
            ['BERT / Encoder', '雙向語境動態向量', '是', '文本分類、NER、語意檢索重排（Rerank）'],
            ['GPT / Decoder LLM', '單向自迴歸生成', '是', '開放式問答、摘要、Tool Use、推理生成']
          ]
        },
        mnemonic: '🧠 口訣：「規統深變（規則→統計→深度→Transformer）；靜態詞向量怕多義，雙向注意 BERT 解語境。」',
        trapWarning: '⚠️ 高頻陷阱：Transformer 訓練可平行化，但一定要搭配 Positional Encoding 才能感知詞序；標準 Self-Attention 記憶體複雜度隨序列長度呈平方 O(n²) 成長。'
      },
      {
        id: 'L211-2',
        indicatorCode: 'L21103',
        title: '生成式 AI 落地三支箭：Prompt、RAG 與微調（LoRA / DPO）',
        summary: '企業情境題必考：何時用 RAG？何時用 LoRA / QLoRA？DPO 相較 RLHF 省在哪裡？',
        bullets: [
          'RAG（檢索增強生成）：專治「私有最新知識頻繁變動」、「要求附上法規來源出處」與「降低幻覺」。進階架構必搭 Hybrid Search（BM25 補精確料號＋向量語意檢索）與 Cross-Encoder Reranker（對抗 Lost in the Middle）。',
          'PEFT 微調（LoRA / QLoRA）：不重訓全參（省顯存），適合教會模型「特定格式、專業語氣、專用程式方言」。QLoRA 再將基底量化至 4-bit，一張 24GB 顯卡即可微調 7B 模型。',
          '對齊技術（Alignment）：RLHF 須另訓 Reward Model 並用 PPO（流程複雜不穩）；DPO 直接用成對偏好資料（Chosen vs Rejected）最佳化策略模型，免除獨立 Reward Model。'
        ],
        mnemonic: '🧠 口訣：「知識會變靠 RAG（管知道什麼），說話風格靠 LoRA（管怎麼做），對齊省力選 DPO。」',
        trapWarning: '⚠️ 高頻陷阱：把「需要每天更新產品價目表」選成全參數微調是典型錯誤答案！動態事實知識一律優先 RAG。'
      },
      {
        id: 'L211-3',
        indicatorCode: 'L21102 / L21104',
        title: '電腦視覺任務粒度、OCR 管線與多模態對齊',
        summary: '分辨影像分類、物件偵測、語意/實例分割之邊界，與 CLIP/VLM 多模態融合邏輯。',
        bullets: [
          '影像分類（Classification）：判斷整張圖是什麼；物件偵測（Object Detection，如 YOLO）：框出 Bounding Box 位置＋類別，產線即時首選；語意分割（Semantic Segmentation）：像素級分類但不分個體；實例分割（Instance Segmentation）：像素級且區分重疊同類個體（行人 A vs B）。',
          '智慧文件處理（Document AI）：影像校正 → OCR 擷取文字與座標 → 版面/LLM 結構化 JSON 解析與總額邏輯驗算。',
          '跨模態檢索（如 CLIP）：透過對比學習將圖文投影至同一共享向量空間，實現以文搜圖 / 以圖搜文；VLM 則以 Vision Encoder → Projector → LLM 架構對齊多模態理解。'
        ]
      }
    ]
  },
  {
    unit: 'L212',
    subject: 'L21',
    title: 'L212 AI 導入評估規劃',
    subtitle: 'ROI 計算、導入階段、政府三大 AI 指引（數發部/金管會/經濟部）與 EU AI Act',
    subsections: [
      {
        id: 'L212-1',
        indicatorCode: 'L21201 / L21202',
        title: '專案評估、ROI 計算與系統性導入程序',
        summary: '中級情境題核心：為什麼高準確率模型上線還是失敗？TCO 與 ROI 怎麼算？',
        bullets: [
          'ROI 計算公式：ROI = [(直接效益 + 間接效益) − (建置成本 + 維運成本)] ÷ (建置成本 + 維運成本) × 100%。',
          'Build vs. Buy TCO 比較：商用 API 初期接入門檻低但月費隨用量線性擴張；地端自建初期 CapEx 高但長期邊際推論成本較低，需計算損益平衡月數並評估技術折舊。',
          '企業 AI 失敗三大主因（常非演算法問題）：(1) 資料品質與主資料未治理；(2) 未切中業務痛點或缺乏商業↔技術 KPI 映射；(3) 缺乏組織變革管理（Change Management）導致員工拒用。',
          '經濟部《AI 導入指引》三階段：AI 診斷與資料盤點 → 小規模概念驗證（PoC）→ 擴大應用導入與人才培訓。'
        ],
        mnemonic: '🧠 口訣：「AI 專案死因三巨頭：資料爛、流程斷、人不買單；啟動先盤點、再做 Quick Win PoC！」'
      },
      {
        id: 'L212-2',
        indicatorCode: 'L21203',
        title: '台灣官方三大指引與國際 AI 法規（極高頻必考）',
        summary: '整合數發部手冊、金管會金融 AI 指引、NIST AI RMF 與歐盟 EU AI Act 四級風險。',
        bullets: [
          '金管會《金融業運用 AI 指引》六大核心原則：(1) 治理及問責機制、(2) 公平性及以人為本、(3) 保護隱私及客戶權益、(4) 系統穩健性及安全性（含第三方委外監管）、(5) 透明性及可解釋性、(6) 永續發展。特別規定：「洗錢防制（AML）與詐騙偵防」因防弊公益考量，在透明性揭露與不利結果救濟上得給予適度彈性！',
          '數發部《公部門 AI 應用參考手冊》：嚴禁將機敏公文與未去識別化個資投入未簽保密協議之外部公有雲 GenAI，輸出須經公務人員專業覆核把關（Human-in-the-loop）。',
          '歐盟 EU AI Act 四風險分級：不可接受（禁止：社會評分、潛意識操縱）→ 高風險（強制合規：信貸、醫療、招聘、關鍵基建）→ 有限風險（揭露為 AI/深偽）→ 極低風險（自由使用：垃圾郵件過濾）。',
          'NIST AI RMF 四功能循環：Govern（治理）→ Map（情境測繪）→ Measure（量化評測）→ Manage（風險管理處置）。'
        ],
        table: {
          headers: ['政策 / 法規框架', '核心特色與必背考點', '常見例外或陷阱'],
          rows: [
            ['金管會《金融 AI 指引》', '以風險為基礎、含六大原則與第三方委外納管', 'AML 洗錢防制與防詐得適度放寬透明度與救濟'],
            ['數發部《公部門 AI 手冊》', '機敏不上外部公有雲、Human-in-the-loop 問責', '委外或使用 AI 無法免除機關最終行政責任'],
            ['EU AI Act（歐盟 AI 法案）', '不可接受／高／有限／極低四級風險監管', '社會評分屬「禁止（不可接受）」，信用評分屬「高風險」'],
            ['AI 治理 vs IT 治理', 'AI 額外控管：機率不確定性、幻覺、偏見、XAI', '傳統資安防火牆無法解決模型代理歧視或幻覺']
          ]
        }
      }
    ]
  },
  {
    unit: 'L213',
    subject: 'L21',
    title: 'L213 AI 技術應用與系統部署',
    subtitle: 'AI 四層架構、MLOps vs DevOps、漂移監控、部署策略與 Edge AI 輕量化',
    subsections: [
      {
        id: 'L213-1',
        indicatorCode: 'L21301 / L21302',
        title: 'AI 四層架構、Feature Store 與資料準備品質',
        summary: '分清資料層／模型層／服務層／應用層瓶頸，以及為何 Feature Store 能根治線上線下偏移。',
        bullets: [
          'AI 四層架構：資料層（ETL / 倉儲 / 特徵庫）→ 模型層（訓練 / 評估 / Model Registry）→ 服務層（推論 API / 併發擴縮 / 快取 / Guardrails）→ 應用層（前端介面與業務流程整合）。',
          'Training-Serving Skew（訓練服務偏移）：離線訓練與線上推論因分開撰寫特徵轉換邏輯導致結果不一致，標準解法是導入「特徵庫（Feature Store）」統一特徵定義。',
          '標註品質管理：明確標註規範＋標註者一致性（Cohen’s Kappa）＋黃金集（Gold Set）抽檢；嚴防混入未來資訊造成目標洩漏（Target Leakage）。'
        ]
      },
      {
        id: 'L213-2',
        indicatorCode: 'L21302',
        title: 'MLOps 維運、雙重漂移監控與進階部署策略',
        summary: '區別 Data Drift 與 Concept Drift，熟悉混合雲、影子部署、Edge 壓縮與 Guardrails。',
        bullets: [
          'MLOps 比 DevOps 多了：Code + Data + Model 三重版本控管、CT（Continuous Training 持續再訓練）、Champion vs Challenger 模型評估閘門，以及線上漂移監控。',
          'Data Drift（資料漂移）：輸入特徵分佈 P(X) 偏移（可在標籤尚未回流前透過 PSI / KS 檢定發現）；Concept Drift（觀念漂移）：特徵與目標間的映射規律 P(Y|X) 改變（如疫情後消費者行為改變）。',
          '部署策略：混合雲（機敏原資料留地端＋去識別化上雲算力）、Shadow Deployment（複製真流量背景跑新模型不影響用戶）、Canary（小比例真流量實際生效）、Batch Inference（隔日名單等高吞吐低成本需求）。',
          '推論優化與安全：Edge AI 輕量化三招（量化 Quantization、剪枝 Pruning、知識蒸餾 Distillation）；LLM 服務加速（KV Cache、PagedAttention、Continuous Batching）＋ 雙向 Guardrails 防注入與敏感資料外洩。'
        ],
        mnemonic: '🧠 口訣：「Data Drift 變的是 X 長相，Concept Drift 變的是 X→Y 規矩；Shadow 偷跑不生效，Canary 小步先試水。」'
      }
    ]
  },
  {
    unit: 'L221',
    subject: 'L22',
    title: 'L221 機率統計基礎',
    subtitle: '偏態與盒鬚圖公式、Z-score、常見分佈與五大假設檢定精準選型',
    subsections: [
      {
        id: 'L221-1',
        indicatorCode: 'L22101 / L22102',
        title: '敘述統計、離群值公式與常見機率分佈',
        summary: '必背盒鬚圖離群界線與右偏關係，並能為業務計數/是非情境配對機率模型。',
        bullets: [
          '偏態關係：右偏（正偏，極大尾在右）→ Mean > Median > Mode；遇極端離群值優先採用穩健統計量配對：「中位數 ＋ 四分位距（IQR）」。',
          '盒鬚圖異常值準則：IQR = Q3 − Q1；下界 = Q1 − 1.5 × IQR，上界 = Q3 + 1.5 × IQR（嚴格超出才判為 Outlier）。',
          'Z-score = (X − μ) / σ；常態經驗法則：±1σ ≈ 68%，±2σ ≈ 95%，±3σ ≈ 99.7%。',
          '三大高頻分佈：二項分佈 Binomial（固定 n 次獨立是非試驗成功次數）；卜瓦松分佈 Poisson（固定時空內獨立隨機計數事件次數，參數 λ）；指數分佈（兩事件間連續等待時間）。'
        ]
      },
      {
        id: 'L221-2',
        indicatorCode: 'L22103',
        title: '假設檢定選用決策與 α / β / Power 權衡',
        summary: '看題目關鍵字一秒決定用 Z 檢定、獨立 t、成對 t、ANOVA 還是卡方檢定。',
        table: {
          headers: ['比較情境', '變數型態與組數', '標準檢定方法'],
          rows: [
            ['A/B 版按鈕轉換率（%）或良率比較', '2 獨立組 × 二元比例', '雙樣本比例 Z 檢定'],
            ['A/B 兩種互不相干促銷組之平均消費額', '2 獨立組 × 連續數值', '獨立雙樣本 t 檢定'],
            ['同一群員工「培訓前 vs 培訓後」業績', '同組配對前後 × 連續數值', '成對樣本 t 檢定（Paired t-Test）'],
            ['3 組以上促銷方案比較平均客單價', '≥3 組 × 連續數值', '單因子 ANOVA（防多次 t 檢定膨脹型一錯誤）'],
            ['會員等級 × 付款方式有無關聯', '類別變數 × 類別變數', '卡方獨立性檢定（Chi-Square）']
          ]
        },
        bullets: [
          'p-value < α 時拒絕 H₀；注意超大樣本（百萬筆）下微小無感差異也能讓 p < 0.05，需搭配效應量（Effect Size）確認商業價值。',
          '型一錯誤（α）：H₀ 為真卻誤拒（偽陽性）；型二錯誤（β）：H₀ 為假卻未拒絕（漏報 / 偽陰性）；檢定力 Power = 1 − β。樣本固定時 α 與 β 彼此消長，唯有增加樣本數能同時雙降。'
        ],
        mnemonic: '🧠 口訣：「比轉換率找比例 Z、同批前後找成對 t、三組以上用 ANOVA（怕 α 膨脹）、類別列聯找卡方。」'
      }
    ]
  },
  {
    unit: 'L222',
    subject: 'L22',
    title: 'L222 大數據處理技術',
    subtitle: 'ETL/ELT、倉儲 vs 湖 vs 湖倉、Spark/Kafka 與 Pandas / PySpark 程式碼閱讀',
    subsections: [
      {
        id: 'L222-1',
        indicatorCode: 'L22201 / L22202',
        title: 'ETL / ELT、資料湖倉架構與 Spark / Kafka 核心機制',
        summary: '釐清 Schema-on-Write vs Schema-on-Read、Spark 延遲求值與 Kafka 分區順序。',
        bullets: [
          'ETL 先轉再載（傳統寫入前清洗）；現代雲端 ELT 先載入 Raw Data 再於強算力倉儲內按需轉換，保留完整原始資料溯源。',
          '資料倉儲（Schema-on-Write，結構化 BI）；資料湖（Schema-on-Read，可存圖/文/日誌，缺管理易變資料沼澤）；Lakehouse（Delta Lake / Iceberg：在低成本物件儲存補上 ACID 交易與 Time Travel）。',
          'Spark 比 MapReduce 快：靠記憶體內運算（In-Memory）與 DAG 排程大幅減少磁碟 HDFS I/O；PySpark 分為延遲執行的 Transformation（filter/groupBy/join）與真正觸發計算的 Action（show/count/collect/write）。',
          'Kafka 設計：同一 Entity（如 `user_id`）設為 Message Key 路由至同一個 Partition（僅單一 Partition 內保證嚴格先後順序），且同一 Consumer Group 內每個 Partition 至多配 1 個 Consumer。'
        ]
      },
      {
        id: 'L222-2',
        indicatorCode: 'L22203',
        title: '🐍 Pandas / PySpark 程式閱讀高頻陷阱速查',
        summary: '約 25% 考題重鎮！掌握 groupby、merge、loc/iloc、concat 與 broadcast join 執行細節。',
        bullets: [
          '`groupby().mean()` / `.sum()` / `.count()` 預設會自動略過 `NaN`（不計入分母）；但 `.groupby().size()` 會把包含 `NaN` 的列也算進去！',
          '`.loc[1:3]` 依標籤切片是「含頭含尾（共 3 筆）」；`.iloc[1:3]` 依整數位置切片是「含頭不含尾（共 2 筆）」。',
          '多條件篩選必須用 `&` / `|` 且每個條件必須加括號 `df[(cond1) & (cond2)]`，不可寫 Python `and`/`or`。',
          '`pd.merge(left, right, how="left")` 若右表有多筆匹配同一 Key，結果總列數會一對多展開增加；無匹配右表欄位補 `NaN`。`pd.concat(..., axis=1)` 會依 Index 做 Outer Join 對齊！',
          'PySpark 大表 Join 小表用 `big_df.join(broadcast(small_df), ...)` 把小表廣播至各 Executor 免除大表 Shuffle。'
        ],
        codeExample: `# 1. 分群均值填補標準寫法
df['price'] = df['price'].fillna(df.groupby('cat')['price'].transform('mean'))

# 2. 篩選必須加小括號並用 & / |
sub = df[(df['dept'] == 'AI') & (df['years'] >= 3)]

# 3. 保留重複鍵最後一筆 + 指定關鍵欄檢查 NaN
latest = df.drop_duplicates(subset=['user'], keep='last').dropna(subset=['age'])`,
        trapWarning: '⚠️ 高頻陷阱：考題常考 `loc[1:3]` vs `iloc[1:3]` 元素個數差一，以及 `groupby().count()` vs `.size()` 對 NaN 的差異！'
      }
    ]
  },
  {
    unit: 'L223',
    subject: 'L22',
    title: 'L223 大數據分析方法與工具',
    subtitle: '辛普森悖論、VIF 共線性、缺失機制、類別編碼、SMOTE 與圖表選型',
    subsections: [
      {
        id: 'L223-1',
        indicatorCode: 'L22301 / L22302',
        title: '統計陷阱、缺失機制與特徵工程策略',
        summary: '辨識辛普森悖論、多重共線性 VIF、虛擬變數陷阱與 SMOTE 唯一安全操作時機。',
        bullets: [
          '辛普森悖論（Simpson’s Paradox）：分層看趨勢一致（皆 A > B），合併加總卻反轉（變成 B > A），源於忽略混淆變數與各層人數權重差異。',
          '多重共線性：以 VIF > 10 為嚴重警戒線，會使迴歸係數正負號與顯著性不穩定；`pd.get_dummies(..., drop_first=True)` 產出 k−1 欄可避開虛擬變數陷阱。',
          '缺失機制三類：MCAR（純隨機）、MAR（與其他已觀測欄相關）、MNAR（缺失取決於自身未觀測值，如高收入者拒填收入 → 不可隨便刪除或均值填補，應加缺失指示欄）。',
          '不平衡處理（SMOTE）：絕不可在切分資料集之前做 SMOTE！必須嚴格限定僅在「訓練集（或每折 CV 訓練折內部）」執行，測試集保持真實分佈。',
          '高基數類別特徵（如 368 鄉鎮）避用盲目 One-Hot 造成維度爆炸，改用 Out-of-Fold Target Encoding、頻率編碼或 Embedding；有序類別用 Ordinal，無序名目用 One-Hot。'
        ]
      },
      {
        id: 'L223-2',
        indicatorCode: 'L22303',
        title: '數據視覺化圖表選型對照',
        summary: '依資料維度與樣本規模選擇最能揭露規律、不失真的圖表類型。',
        bullets: [
          '直方圖看單一連續變數分佈（柱體相連、X 軸不可調換）；長條圖比離散類別大小（柱間留間隙）。',
          '百萬級雙連續點雲防重疊黑塊（Overplotting）應改用 Hexbin Plot 或 2D 密度熱圖；多組分佈比較選盒鬚圖（Box Plot）。'
        ],
        table: {
          headers: ['分析任務與資料型態', '最適圖表', '注意細節'],
          rows: [
            ['單一連續變數分佈形狀', '直方圖（Histogram）', '柱體相鄰緊貼、X 軸不可任意調換順序'],
            ['離散類別數值大小比較', '長條圖（Bar Chart）', '柱間有間隙、通常依數值高低排序'],
            ['多組連續分佈的中位數與離群值', '盒鬚圖（Box Plot）/ Violin', '直接呈現 Q1, Median, Q3 與異常點'],
            ['百萬級雙連續變數克服點重疊', 'Hexbin Plot / 2D 密度圖', '解決傳統散佈圖 Overplotting 黑塊問題'],
            ['多數值特徵兩兩線性相關矩陣', '相關性熱圖（Heatmap）', '一眼揪出高度共線性特徵群']
          ]
        }
      }
    ]
  },
  {
    unit: 'L224',
    subject: 'L22',
    title: 'L224 大數據在人工智慧之應用',
    subtitle: '5V 與 Scaling、鑑別式聚合寬表、GenAI 語料去重/分詞與去識別化（k-匿名 / DP）',
    subsections: [
      {
        id: 'L224-1',
        indicatorCode: 'L22401 / L22402 / L22403',
        title: '5V 對 ML 影響與鑑別式／生成式數據管線',
        summary: '搞懂 Veracity 真實性優先於盲目擴 Volume，以及 LLM 語料與串流特徵工程實務。',
        bullets: [
          '5V 核心權衡：低 Veracity（髒亂重複資料）搭高 Volume 只會加速 GIGO（Garbage In, Garbage Out）；高 Velocity 串流個人化須由 Kafka + Flink/Spark Streaming 以滑動時間窗即時更新 Online Feature Store。',
          '鑑別式 AI 處理十億級日誌：先經分散式 SQL/Spark 按時間窗聚合為「實體（Entity）層級特徵寬表」再建模；時序補值僅能依過去資訊做 `ffill` 或局部插值，嚴禁偷看未來均值。',
          '生成式 AI 語料處理：網路爬文語料必經 MinHash/LSH 模糊去重複（防模型死背記憶洩漏並提升單位 Token 密度）；分詞採用 BPE / SentencePiece 等 Subword 技術徹底消除未登錄詞（OOV）。'
        ]
      },
      {
        id: 'L224-2',
        indicatorCode: 'L22404',
        title: '大數據隱私保護、去識別化與資料血緣',
        summary: '熟記 k-匿名性防連結攻擊、差分隱私數學保障及測試環境遮罩標準。',
        bullets: [
          '準識別碼（Quasi-identifiers：生日+郵遞區號+性別）可透過連結攻擊重識別身分，應執行泛化/抑制達成「k-匿名性（每等價類 ≥ k 筆無法區分）」並搭配「l-多樣性」。',
          '差分隱私（Differential Privacy）：對查詢結果或梯度加入受控隨機雜訊（由隱私預算 ε 控制），數學上使攻擊者無法區分特定個人是否在資料集中。',
          '非生產（開發/測試）環境嚴禁使用明文真實個資，應採靜態遮罩、Tokenization、加鹽雜湊或合成資料；並建置 Data Lineage（資料血緣）實現端到端錯誤溯源與稽核。'
        ],
        mnemonic: '🧠 口訣：「去身分證還有生日郵遞區號可連結 → 上 k-匿名＋l-多樣；要數學防反推個人存在 → 上差分隱私（DP）。」'
      }
    ]
  },
  {
    unit: 'L231',
    subject: 'L23',
    title: 'L231 機器學習基礎數學',
    subtitle: '貝氏與 MLE/MAP、餘弦相似度、PCA 特徵值與梯度下降 / Adam / 鞍點優化',
    subsections: [
      {
        id: 'L231-1',
        indicatorCode: 'L23101 / L23102',
        title: '機率統計推論（貝氏 / MLE / MAP）與線性代數降維',
        summary: '掌握 MAP 與 L1/L2 正則化的等價直覺、餘弦相似度及 PCA 標準化前提。',
        bullets: [
          '貝氏事後機率計算：P(A|B) = P(B|A)P(A) ÷ [P(B|A)P(A) + P(B|¬A)P(¬A)]，常見於垃圾信與疾病篩檢偽陽性題。',
          'MLE 只看資料似然度；MAP 加上參數 Prior，對數化後高斯 Prior 等價於 L2 正則（Ridge）、Laplace Prior 等價於 L1（Lasso）。',
          'Sigmoid 輸出搭配二元交叉熵（源自伯努利 MLE）可保持凸優化特性並避免 Sigmoid 兩端飽和區梯度消失（不可隨意改用 MSE）。',
          '餘弦相似度衡量向量方向夾角（不受文件長短與模長影響）；執行 PCA 前幾乎必須先標準化（StandardScaler），否則大單位欄位主導第一主成分，其特徵值 λᵢ 即對應解釋變異量。',
          '高維 p >> n 易觸發「維度災難」（距離趨同、空間極稀疏、過擬合）。'
        ]
      },
      {
        id: 'L231-2',
        indicatorCode: 'L23103',
        title: '數值優化：梯度下降、學習率、Adam 與高維鞍點',
        summary: '看懂 Loss 曲線震盪發散原因與現代優化器/學習率排程設計。',
        bullets: [
          'Learning Rate 過大會造成 Loss 劇烈震盪或發散變 `NaN`（解法：調降 LR、Warmup、Gradient Clipping）；Cosine Annealing 讓 LR 後期平滑下降以精細收斂。',
          'Adam = Momentum（累積歷史梯度一階動量，助衝出平坦區與鞍點）＋ RMSProp（梯度平方二階矩自適應各參數步幅）。',
          '高維深層神經網路卡住的主因多為「鞍點（Saddle Point，部分維度極小、部分極大）」而非傳統想像的 Local Minimum，Mini-batch 隨機雜訊與 Momentum 有助脫困。'
        ],
        mnemonic: '🧠 口訣：「PCA 先縮放看特徵值變異，Loss 震盪爆掉降 LR、加 Clip；高維卡在鞍點靠 Momentum 與 Adam。」'
      }
    ]
  },
  {
    unit: 'L232',
    subject: 'L23',
    title: 'L232 機器學習與深度學習',
    subtitle: 'Bias-Variance、Bagging vs Boosting、K-Means vs DBSCAN、CNN/LSTM/ResNet/Transformer',
    subsections: [
      {
        id: 'L232-1',
        indicatorCode: 'L23201 / L23202',
        title: '傳統 ML 演算法選型與偏差－變異數診斷',
        summary: '分清高偏差 vs 高變異數、Random Forest vs XGBoost、SVM 超參數與兩大分群模型死穴。',
        bullets: [
          '訓練差＋驗證也差 → 高偏差（Underfitting）：加特徵、升複雜度、降正則化（純加同質資料幫助有限）；訓練極佳＋驗證很差 → 高變異數（Overfitting）：增資料、L1/L2 正則化、早停、降樹深。',
          'Bagging（Random Forest）：平行多棵獨立深樹投票平均，專降 Variance；Boosting（XGBoost / LightGBM / CatBoost）：序列淺樹修殘差，專降 Bias，結構化表格資料首選強基準。',
          'SVM：必做特徵縮放，RBF 核的 `C` 越大或 `gamma` 越大，邊界越曲折複雜、越容易過擬合。',
          'K-Means 必須預先指定群數 k、對尺度敏感且怕離群值（質心是算術平均），且僅適合凸球狀群集；DBSCAN 依密度（`eps`、`min_samples`）自動找任意彎曲形狀群並濾除雜訊 `-1`、免預設 k。',
          '「非參數模型（如 KNN、決策樹）」並非沒超參數，而是結構容量隨資料量動態擴展；Naive Bayes 假設特徵在給定類別下條件獨立，高維文本極快穩健。'
        ]
      },
      {
        id: 'L232-2',
        indicatorCode: 'L23203',
        title: '深度學習核心組件與架構對應',
        summary: 'CNN 權重共享、LSTM 門控、ResNet 跳躍連接、ReLU/Softmax 與 Normalization。',
        bullets: [
          'CNN：靠局部感受野＋權重共享克服圖像參數爆炸，並具平移特性；LSTM 靠 Cell State 與三門控（遺忘/輸入/輸出）緩解長序列梯度消失。',
          'ResNet 跳躍連接（y = F(x) + x）：解決極深層網路梯度消失與退化問題。',
          '啟動函數選擇：隱藏層首選 ReLU / GELU（正區間導數 1 免除 Sigmoid 梯度消失）；互斥多分類輸出層必用 Softmax＋(Sparse) Categorical Cross-Entropy。',
          'BatchNorm（CNN 大 Batch）與 LayerNorm（Transformer 序列）可穩定中間層分佈並允許使用較大 LR 加速收斂。'
        ],
        mnemonic: '🧠 口訣：「表格找 GBDT、彎曲含雜訊找 DBSCAN、防過擬合用 Bagging/L2/Dropout、極深靠 ResNet 跳接。」'
      }
    ]
  },
  {
    unit: 'L233',
    subject: 'L23',
    title: 'L233 機器學習建模與參數調校',
    subtitle: '資料洩漏防堵、Sklearn / Keras 程式閱讀、混淆矩陣、PR-AUC 與正則化',
    subsections: [
      {
        id: 'L233-1',
        indicatorCode: 'L23301 / L23302 / L23304',
        title: '🐍 Scikit-learn & Keras 程式碼高頻考點',
        summary: '約 25% 程式考題核心：Pipeline 防洩漏、雙底線調參、TimeSeriesSplit 與 Keras 損失函數配對。',
        bullets: [
          '防資料洩漏鐵律：對 `X_train` 用 `scaler.fit_transform(X_train)`，對 `X_test` 僅能用 `scaler.transform(X_test)`！交叉驗證必須把前處理包進 `Pipeline / make_pipeline` 再交給 `cross_val_score`。',
          '`train_test_split(..., stratify=y, random_state=42)`：不平衡分類必加 `stratify=y` 維持正負類比例。',
          '`GridSearchCV` 調校 Pipeline 參數須用雙底線語法：`\'clf__C\': [0.1, 1, 10]`。`ColumnTransformer` 可對數值與類別欄套用不同前處理。',
          '時間序列禁止隨機打散 KFold（防偷看未來 Look-ahead Bias），必須改用 `TimeSeriesSplit`。',
          '正則化：`Lasso`（L1）可把無關特徵係數壓成精確 `0` 做特徵選擇；`Ridge`（L2）係數縮小但不歸零。`PCA(n_components=0.95)` 浮點數代表保留 ≥ 95% 解釋變異量。',
          'Keras 編譯配對：二元輸出 `Dense(1, activation=\'sigmoid\')` 配 `binary_crossentropy`；整數標籤多分類 `Dense(K, activation=\'softmax\')` 必配 `sparse_categorical_crossentropy`（One-Hot 才用 `categorical_crossentropy`）。推論期 Dropout 自動停用。'
        ],
        codeExample: `from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV, StratifiedKFold

pipe = Pipeline([('scaler', StandardScaler()), ('clf', LogisticRegression())])
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
gs = GridSearchCV(pipe, {'clf__C': [0.1, 1, 10]}, cv=cv, scoring='roc_auc')
gs.fit(X_train, y_train)`
      },
      {
        id: 'L233-2',
        indicatorCode: 'L23303 / L23304',
        title: '模型評估指標、混淆矩陣判讀與調參策略',
        summary: 'Sklearn 混淆矩陣排列位置、ROC-AUC 傳參陷阱、PR-AUC 與 RMSE vs MAE。',
        bullets: [
          'Sklearn `confusion_matrix(y_true, y_pred)` 格局為 `[[TN, FP], [FN, TP]]`（第 0 列負類、第 1 列正類）。Precision = TP/(TP+FP)，Recall = TP/(TP+FN)。',
          '`roc_auc_score(y_true, y_prob[:, 1])` 必須傳入「第 1 欄正類連續機率」，不可傳 `predict()` 0/1 離散值！',
          '極度不平衡正類稀少（如 0.2% 盜刷）：大量 TN 會讓 ROC-AUC 過度樂觀，應改看 PR-AUC；多分類重視少數類公平權重改看 `f1_score(..., average=\'macro\')`。',
          '迴歸指標：大誤差重罰且保留原單位選 RMSE；抗離群值穩健選 MAE。昂貴多超參數優化優先選貝氏最佳化（Bayesian Optimization）或 Random Search，並搭配 `early_stopping_rounds` 看驗證集及早停損。'
        ],
        trapWarning: '⚠️ 官方常考陷阱：記得核對 Sklearn 混淆矩陣行列方向（列=真實、行=預測），並切勿把 predict() 傳入 roc_auc_score！'
      }
    ]
  },
  {
    unit: 'L234',
    subject: 'L23',
    title: 'L234 機器學習治理',
    subtitle: '聯邦學習、對抗/投毒/成員推論攻防、代理歧視、公平性指標與 SHAP/LIME',
    subsections: [
      {
        id: 'L234-1',
        indicatorCode: 'L23401',
        title: '隱私保護 ML 與三大安全威脅攻防',
        summary: '區分逃避對抗、資料投毒後門、成員推論與聯邦學習防護角色。',
        bullets: [
          '聯邦學習（Federated Learning）：原始資料留在各自機構（如醫院），僅加密交換本地更新的模型權重/梯度至中央聚合，達成「資料不動、模型動」。',
          '逃避 / 對抗樣本攻擊（Evasion / Adversarial Attack）：推論時對輸入加人眼難察覺擾動欺騙模型（如 STOP 貼紙誤判限速）→ 以對抗訓練防禦。',
          '資料投毒 / 後門攻擊（Data Poisoning / Backdoor）：訓練階段摻入帶 Trigger 的毒樣本或篡改權重，平時正常但見觸發圖案就誤判 → 重視資料來源與 Safetensors 模型供應鏈安全。',
          '成員推論攻擊（Membership Inference Attack, MIA）：利用模型對訓練樣本的過度自信（過擬合）反推「某特定人是否在訓練集中」→ 透過抑制過擬合＋DP-SGD 差分隱私防禦。'
        ]
      },
      {
        id: 'L234-2',
        indicatorCode: 'L23402',
        title: '演算法偏見、代理歧視與可解釋性 AI（XAI）',
        summary: '為何刪掉性別特徵還是歧視？SHAP vs LIME 與三階段去偏策略。',
        bullets: [
          '歷史偏見（Historical Bias）：過去人事/授信紀錄本身不公，模型忠實學習並複製放大歧視；代理歧視（Proxy Discrimination）：即使刪除性別/種族欄，郵遞區號、消費偏好仍高度相關而間接重現歧視！',
          '公平性指標權衡：人口統計均等（Demographic Parity）要求整體正預測率相同；均等機會（Equal Opportunity）要求真正合格者（Y=1）在各族群的 TPR（Recall）一致。',
          '三階段去偏：Pre-processing（重加權/重採樣）→ In-processing（損失加公平約束）→ Post-processing（不改權重，在輸出端依族群調整決策門檻）。',
          '單筆決策解釋（Local XAI）：SHAP 基於賽局 Shapley Value 提供具一致性的正負特徵歸因；LIME 在個案局部鄰域擬合簡單線性代理模型。配合 Model Cards 與 Datasheets for Datasets 完整公開適用邊界與族群誤差。'
        ],
        mnemonic: '🧠 口訣：「推論欺騙是 Evasion、訓練下毒是 Poisoning、反推在裡面是 MIA；刪敏感欄防不了 Proxy 歧視，個案解釋找 SHAP/LIME。」'
      }
    ]
  }
];

export function getStudyGuideByUnit(unit: UnitCode): StudyUnitGuide {
  return STUDY_GUIDES.find((g) => g.unit === unit) ?? STUDY_GUIDES[0];
}
