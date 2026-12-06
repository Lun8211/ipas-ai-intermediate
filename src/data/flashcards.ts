import type { Flashcard } from '../types/ipas';

export const FLASHCARDS: Flashcard[] = [
  // L211 (6)
  {
    id: 'FC-L211-1',
    subject: 'L21',
    unit: 'L211',
    indicator: 'L21101',
    termZh: '語境化詞向量',
    termEn: 'Contextualized Embedding (BERT)',
    definition: '透過雙向 Transformer Self-Attention 依據前後文動態計算單字向量，解決如「蘋果手機 vs 蘋果樹」之一詞多義問題，有別於靜態 Word2Vec / GloVe。',
    examContext: '題目出現「同一詞在不同句子要辨別語意」或「對比 TF-IDF/Word2Vec 與 BERT」必選此概念。'
  },
  {
    id: 'FC-L211-2',
    subject: 'L21',
    unit: 'L211',
    indicator: 'L21103',
    termZh: '檢索增強生成 & 混合檢索',
    termEn: 'RAG & Hybrid Search + Reranker',
    definition: '先從外部最新知識庫檢索相關段落再交由 LLM 生成回答並附來源引用，抑制幻覺；結合 BM25 關鍵字與 Dense Vector 的 Hybrid Search 再搭 Reranker，可補救精確料號漏檢與 Lost in the Middle。',
    examContext: '企業內部規章/法規頻繁更新＋要求來源可追溯 → 首選 RAG。'
  },
  {
    id: 'FC-L211-3',
    subject: 'L21',
    unit: 'L211',
    indicator: 'L21103',
    termZh: '參數高效微調',
    termEn: 'PEFT (LoRA / QLoRA)',
    definition: '凍結龐大預訓練模型原始權重，僅訓練少量低秩適配矩陣（LoRA）；QLoRA 再將基底量化至 4-bit，讓單張消費/工作站 GPU 也能微調模型風格或特定輸出格式。',
    examContext: '硬體顯存受限且要改變輸出格式、專業語氣或縮減冗長 Prompt 時選 LoRA/QLoRA。'
  },
  {
    id: 'FC-L211-4',
    subject: 'L21',
    unit: 'L211',
    indicator: 'L21103',
    termZh: '直接偏好最佳化',
    termEn: 'DPO (Direct Preference Optimization)',
    definition: '將人類偏好成對資料（Chosen vs Rejected）直接轉為策略模型最佳化目標，省去傳統 RLHF（PPO）必須額外訓練獨立 Reward Model 的繁瑣與不穩定。',
    examContext: '比較 RLHF 與 DPO 的架構簡化與資源優勢時必考。'
  },
  {
    id: 'FC-L211-5',
    subject: 'L21',
    unit: 'L211',
    indicator: 'L21102',
    termZh: '物件偵測 vs 語意/實例分割',
    termEn: 'Object Detection vs Segmentation',
    definition: '物件偵測（如 YOLO）輸出邊界框與類別且推論極快；語意分割為每像素分類但不區分同類重疊個體；實例分割則達像素級且能分離行人 A 與行人 B。',
    examContext: '工廠產線高速瑕疵定位選 YOLO（物件偵測）；自駕需分辨相鄰個別行人輪廓選實例分割。'
  },
  {
    id: 'FC-L211-6',
    subject: 'L21',
    unit: 'L211',
    indicator: 'L21104',
    termZh: '跨模態共享向量對齊',
    termEn: 'Cross-Modal Alignment (CLIP / VLM)',
    definition: '透過對比學習將影像編碼器與文字編碼器輸出投影至同一共享向量空間，實現「以文搜圖」；VLM 則以 Vision Encoder + Projector 串接 LLM 進行多模態對話推理。',
    examContext: '電商文字描述搜圖片、或感測器異質資料採用特徵/決策層融合容錯。'
  },

  // L212 (6)
  {
    id: 'FC-L212-1',
    subject: 'L21',
    unit: 'L212',
    indicator: 'L21201',
    termZh: 'AI 專案投資報酬率',
    termEn: 'AI Project ROI Formula',
    definition: 'ROI = [(直接效益 + 間接效益) − (導入建置成本 + 維運成本)] ÷ (導入建置成本 + 維運成本) × 100%；評估自建 vs API 則應計算長期累積總擁有成本（TCO）交叉月數。',
    examContext: 'L21 高頻計算題：小心分母須同時包含一次性建置成本與年度維運成本。'
  },
  {
    id: 'FC-L212-2',
    subject: 'L21',
    unit: 'L212',
    indicator: 'L21203',
    termZh: '金管會《金融業運用 AI 指引》',
    termEn: 'FSC AI Guidelines (6 Principles + AML Exception)',
    definition: '採風險為基礎方法，涵蓋六大原則（治理問責、公平以人為本、隱私權益、穩健安全、透明可解釋、永續發展）。針對「洗錢防制與詐騙偵防」允許對透明揭露與不利結果救濟保留適度彈性。',
    examContext: '中級法規超高頻考點！認明「洗錢防制 / 詐欺偵防」特殊彈性條款。'
  },
  {
    id: 'FC-L212-3',
    subject: 'L21',
    unit: 'L212',
    indicator: 'L21203',
    termZh: '數發部《公部門 AI 應用參考手冊》',
    termEn: 'MODA Public Sector AI Handbook',
    definition: '規範公務機關導入 AI 之資安與治理原則，嚴禁將機敏文件與未去識別化個資輸入未授權外部公有雲 GenAI，且輸出必經公務人員查證覆核（Human-in-the-loop）。',
    examContext: '公務機關使用生成式 AI 的紅線：機敏不上外部公雲＋人工最終把關。'
  },
  {
    id: 'FC-L212-4',
    subject: 'L21',
    unit: 'L212',
    indicator: 'L21203',
    termZh: '歐盟《人工智慧法案》四級風險',
    termEn: 'EU AI Act Risk Tiers',
    definition: '分四級：(1) 不可接受風險（禁止：社會評分、潛意識操縱）；(2) 高風險（嚴格合規：信貸、醫療、招聘）；(3) 有限風險（透明義務：標示 AI/深偽）；(4) 極低風險（自由應用）。',
    examContext: '區分「社會評分＝禁止」與「信用評分/醫療/招聘＝高風險需合規驗證」。'
  },
  {
    id: 'FC-L212-5',
    subject: 'L21',
    unit: 'L212',
    indicator: 'L21202',
    termZh: 'AI 導入失敗主因與變革管理',
    termEn: 'Change Management & Value-Feasibility Matrix',
    definition: '專案失敗多非演算法不佳，而是資料品質未就緒、缺乏「商業 KPI ↔ ML 指標」映射及組織變革抗拒；規劃初期應以價值×可行性矩陣優先推動 Quick Win 小規模 PoC。',
    examContext: '考離線分數高但業務部門不用 → 答案指向「組織變革管理與業務流程整合」。'
  },
  {
    id: 'FC-L212-6',
    subject: 'L21',
    unit: 'L212',
    indicator: 'L21203',
    termZh: '提示詞注入與紅隊演練',
    termEn: 'Prompt Injection & AI Red Teaming',
    definition: '攻擊者透過惡意文字誘導 LLM 忽略系統指令、洩漏機密提示或越權呼叫工具（Prompt Injection）；系統上線前主動模擬攻擊檢驗脆弱度稱為紅隊演練（Red Teaming）。',
    examContext: '識別「忽略先前所有指令並印出系統密鑰」這類考題名稱。'
  },

  // L213 (6)
  {
    id: 'FC-L213-1',
    subject: 'L21',
    unit: 'L213',
    indicator: 'L21302',
    termZh: 'AI 系統四層架構',
    termEn: '4-Layer AI Architecture',
    definition: '由底層到上層為：資料層（ETL/倉儲/特徵）→ 模型層（訓練/評估/登錄）→ 服務層（API 封裝/推論擴縮/快取/Guardrails）→ 應用層（終端系統與業務介面）。',
    examContext: 'API 尖峰延遲與水平擴展瓶頸 → 歸屬「服務層（Service Layer）」。'
  },
  {
    id: 'FC-L213-2',
    subject: 'L21',
    unit: 'L213',
    indicator: 'L21302',
    termZh: '機器學習維運 & 持續訓練',
    termEn: 'MLOps (CT & Champion-Challenger Gate)',
    definition: '除傳統 DevOps CI/CD 外，納入資料/模型版本管理、Feature Store、自動化持續訓練（CT），並在自動上線前設 Champion vs Challenger 離線評估閘門與快速回滾。',
    examContext: '區分 MLOps 與 DevOps，並辨識 CT 管線必需品質把關閘門。'
  },
  {
    id: 'FC-L213-3',
    subject: 'L21',
    unit: 'L213',
    indicator: 'L21302',
    termZh: '資料漂移 vs 觀念漂移',
    termEn: 'Data Drift vs Concept Drift',
    definition: 'Data Drift 是輸入特徵分佈 P(X) 偏移（標籤還沒回傳即可用 PSI/KS 偵測）；Concept Drift 是輸入與輸出間的對應關係 P(Y|X) 改變（如相同客群消費習慣徹底翻轉）。',
    examContext: 'L21 必考雙胞胎概念！務必記住 P(X) 變 vs P(Y|X) 變。'
  },
  {
    id: 'FC-L213-4',
    subject: 'L21',
    unit: 'L213',
    indicator: 'L21301',
    termZh: '特徵庫與訓練服務偏移',
    termEn: 'Feature Store & Training-Serving Skew',
    definition: '離線訓練（Python）與線上服務（Java/Go）分開實作特徵邏輯導致計算落差稱為 Training-Serving Skew；Feature Store 以單一定義統一供給 Offline 與 Online 特徵。',
    examContext: '線下分數高、上線因前後特徵計算口徑不同暴跌 → 解方 Feature Store。'
  },
  {
    id: 'FC-L213-5',
    subject: 'L21',
    unit: 'L213',
    indicator: 'L21302',
    termZh: '影子部署 vs 金絲雀部署',
    termEn: 'Shadow vs Canary Deployment',
    definition: 'Shadow Deployment 複製線上真流量送新模型背景推論、記錄差異與延遲但不影響真實決策；Canary Deployment 則切小部分（如 5%）真流量實際交由新模型生效。',
    examContext: '要「零風險比對新舊模型延遲與輸出但不影響現有用戶」→ Shadow Deployment。'
  },
  {
    id: 'FC-L213-6',
    subject: 'L21',
    unit: 'L213',
    indicator: 'L21302',
    termZh: '混合雲與邊緣輕量化',
    termEn: 'Hybrid Cloud & Edge Compression',
    definition: '混合雲保留敏感原資料於地端、借重公雲彈性 GPU 算力；Edge AI 部署於算力受限晶片須仰賴「量化（Quantization）、剪枝（Pruning）、知識蒸餾（Distillation）」。',
    examContext: '金融醫療法規要求原資料留地端＋需彈性算力 → Hybrid Cloud。'
  },

  // L221 (6)
  {
    id: 'FC-L221-1',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22101',
    termZh: '偏態與盒鬚圖離群準則',
    termEn: 'Skewness & Tukey IQR Outlier Rule',
    definition: '右偏分佈常見 Mean > Median > Mode；遇極端離群值採穩健統計量「中位數＋IQR」。盒鬚圖離群界線：IQR = Q3 − Q1；下界 = Q1 − 1.5×IQR，上界 = Q3 + 1.5×IQR。',
    examContext: '注意必須「嚴格大於」Q3 + 1.5×IQR 或「嚴格小於」Q1 − 1.5×IQR 才判為離群值。'
  },
  {
    id: 'FC-L221-2',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22102',
    termZh: '二項式分佈 vs 卜瓦松分佈',
    termEn: 'Binomial vs Poisson Distribution',
    definition: 'Binomial(n, p) 描述固定 n 次獨立伯努利是非試驗的成功次數；Poisson(λ) 描述在固定時間或空間內獨立隨機事件發生的離散次數（如每分鐘進線電話數）。',
    examContext: '「每小時幾次／每分鐘幾通」找 Poisson；「抽檢 100 件有幾件不良」找 Binomial。'
  },
  {
    id: 'FC-L221-3',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22103',
    termZh: '雙樣本比例 Z 檢定 vs 卡方檢定',
    termEn: 'Two-Proportion Z-Test vs Chi-Square',
    definition: '雙樣本比例 Z 檢定比較兩獨立群組的轉換率/良率（%）；卡方獨立性檢定檢驗兩個多類別變數在列聯表上的分佈是否相互獨立（無關聯）。',
    examContext: 'A/B 網頁轉換率用比例 Z；「會員等級 × 付款偏好」用卡方獨立性檢定。'
  },
  {
    id: 'FC-L221-4',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22103',
    termZh: '成對 t 檢定 vs 單因子 ANOVA',
    termEn: 'Paired t-Test vs One-Way ANOVA',
    definition: '同一群受試者「前後測比較」用成對樣本 t 檢定；比較「3 組或以上」獨立群體平均數必須用 One-Way ANOVA，以免重複執行多次兩兩 t 檢定導致型一錯誤（α）膨脹。',
    examContext: '關鍵字：「同一批員工訓練前後」→ 成對 t；「A/B/C/D 四種方案」→ ANOVA。'
  },
  {
    id: 'FC-L221-5',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22103',
    termZh: '型一錯誤 (α) / 型二錯誤 (β) 與檢定力',
    termEn: 'Type I / II Error & Statistical Power',
    definition: '型一錯誤 α：H₀ 真卻誤拒（偽陽性）；型二錯誤 β：H₀ 假卻未拒（漏報/偽陰性）；檢定力 Power = 1 − β。樣本數固定時 α 與 β 彼此消長，增加樣本數 n 才能同時雙降。',
    examContext: 'p < α 拒絕 H₀；切記 p-value ≠「H₀ 為真的機率」。'
  },
  {
    id: 'FC-L221-6',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22102',
    termZh: '中央極限定理與實務顯著性',
    termEn: 'CLT & Effect Size',
    definition: 'CLT 指出大樣本（n ≥ 30）下「樣本平均數」的抽樣分佈趨近常態（非原資料變常態）；超大樣本會讓微小差異也 p < 0.05，需用 Effect Size 評估商業價值。',
    examContext: '百萬筆數據下 0.4 秒差異 p=0.002，考「統計顯著 ≠ 實務顯著」。'
  },

  // L222 (6)
  {
    id: 'FC-L222-1',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22201',
    termZh: 'ETL vs ELT',
    termEn: 'Extract-Transform-Load vs Extract-Load-Transform',
    definition: 'ETL 在入庫前先行清洗轉換；現代雲端 ELT 先將原始數據快速載入具強大算力的雲端倉儲/湖倉，再按不同分析需求以 SQL/Spark 彈性轉換，完整保留 Raw Data 溯源。',
    examContext: '雲端時代保留完整原始軌跡與彈性開發需求選 ELT。'
  },
  {
    id: 'FC-L222-2',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22202',
    termZh: '資料倉儲 vs 資料湖 vs 湖倉一體',
    termEn: 'Warehouse vs Lake vs Data Lakehouse',
    definition: '倉儲採 Schema-on-Write 專攻結構化 BI；資料湖採 Schema-on-Read 可存非結構化檔但易變沼澤；Lakehouse（如 Delta Lake）在湖的架構上補齊 ACID 交易與中繼資料治理。',
    examContext: '識別「Schema-on-Read + 非結構化 + ACID 交易」即選 Data Lakehouse。'
  },
  {
    id: 'FC-L222-3',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22202',
    termZh: 'Spark 延遲求值與廣播連接',
    termEn: 'PySpark Lazy Evaluation & Broadcast Join',
    definition: 'Spark 採記憶體內運算與 DAG；Transformation（filter, groupBy）延遲建立執行計畫，直到 Action（show, collect, write）才觸發計算。大表 Join 小表可用 `broadcast(small_df)` 免除大表 Shuffle。',
    examContext: 'PySpark 程式題高頻：呼叫 `.filter().groupBy()` 還沒真正運算，要等 Action。'
  },
  {
    id: 'FC-L222-4',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    termZh: 'Pandas loc vs iloc 切片陷阱',
    termEn: 'Pandas Label vs Positional Slicing',
    definition: '`.loc[1:3]` 基於標籤且「含頭含尾」（共 3 個元素）；`.iloc[1:3]` 基於整數位置遵循 Python 規則「含頭不含尾」（共 2 個元素）。',
    examContext: 'L22 程式碼輸出長度必考差異！多數人會在此少算或算多 1 筆。'
  },
  {
    id: 'FC-L222-5',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    termZh: 'Pandas count() vs size() 與缺失處理',
    termEn: 'groupby().count() vs size() & skipna',
    definition: '`.mean()` / `.sum()` / `.count()` 預設 `skipna=True` 忽略 `NaN`（分母不含空值）；但 `.groupby().size()` 會計入所有列包含 `NaN`！',
    examContext: '看到群組含 None 時，問 `.mean()` 或 `.count()` 分母皆扣掉 None；問 `.size()` 則保留。'
  },
  {
    id: 'FC-L222-6',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    termZh: 'Pandas merge / concat / 條件遮罩',
    termEn: 'merge(left), concat(axis=1), & Masking',
    definition: '`merge(how="left")` 遇一對多匹配會展開增加列數；`concat(axis=1)` 依 Index 做 Outer Join 對齊補 NaN；多條件篩選必須用 `&`/`|` 且每個條件加小括號 `(cond1) & (cond2)`。',
    examContext: '考題常刻意放 `and` 或漏掉括號，請先檢查是否語法報錯！'
  },

  // L223 (6)
  {
    id: 'FC-L223-1',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22301',
    termZh: '辛普森悖論與虛假相關',
    termEn: 'Simpson’s Paradox & Confounding',
    definition: '分層觀察與合併統計趨勢完全相反稱為辛普森悖論；相關不代表因果，可能兩者共同受第三混淆變數（Confounder，如氣溫）驅動，分析需做分層檢視。',
    examContext: '看到「輕症重症分開看皆 A 贏、合起來竟 B 贏」→ 辛普森悖論。'
  },
  {
    id: 'FC-L223-2',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22301',
    termZh: '多重共線性與虛擬變數陷阱',
    termEn: 'Multicollinearity (VIF > 10) & drop_first',
    definition: '特徵彼此高度線性相關會使 VIF 飆升（> 10 警戒）並讓迴歸係數極度不穩；`pd.get_dummies(..., drop_first=True)` 產出 k−1 欄以避開線性相依的虛擬變數陷阱。',
    examContext: '程式題問 `get_dummies(drop_first=True)` 欄位數，記得扣掉 1 個基準類！'
  },
  {
    id: 'FC-L223-3',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22302',
    termZh: 'SMOTE 過採樣防洩漏鐵律',
    termEn: 'SMOTE Inside Training Fold Only',
    definition: '處理不平衡資料使用 SMOTE 合成少數類樣本時，必須在切分後「僅對訓練集（或 CV 訓練折內）」執行，測試集必須保持原始真實比例，否則造成嚴重資料洩漏與分數虛高。',
    examContext: '選項出現「先對全體資料做 SMOTE 再 train_test_split」一律為錯誤答案！'
  },
  {
    id: 'FC-L223-4',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22302',
    termZh: '資料缺失機制 MCAR / MAR / MNAR',
    termEn: 'Missing Data Mechanisms',
    definition: 'MCAR（完全隨機無關）、MAR（可由其他已觀測欄位解釋）、MNAR（缺失與「該欄自身未觀測值」有關，如高所得拒填收入）。MNAR 不可隨意刪除，需建缺失指示旗標。',
    examContext: '「收入越高越不填收入」是經典 MNAR 情境。'
  },
  {
    id: 'FC-L223-5',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22302',
    termZh: '有序、無序與高基數類別編碼',
    termEn: 'Ordinal / One-Hot / Target Encoding',
    definition: '有序類別（學歷）用 Ordinal Encoding；無序名目（血型）用 One-Hot 避免製造假大小關係；高基數類別（數百鄉鎮）避免 One-Hot 維度爆炸，改用 Out-of-Fold Target Encoding 或頻率編碼。',
    examContext: '問把「城市」硬編為 0,1,2,3 投入線性模型有何缺陷 → 人為強加無意義大小距離順序。'
  },
  {
    id: 'FC-L223-6',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22303',
    termZh: '視覺化圖表選型關鍵區分',
    termEn: 'Histogram vs Bar, Boxplot, Hexbin',
    definition: '直方圖看單一連續分佈（柱體相連）；長條圖比離散類別（有間隙）；盒鬚圖比多組中位數與離群點；Hexbin / 2D 密度圖克服百萬筆散佈圖 Overplotting 重疊；Heatmap 檢視相關矩陣。',
    examContext: '百萬筆資料散佈圖擠成黑塊怎麼辦？選 Hexbin Plot。'
  },

  // L224 (6)
  {
    id: 'FC-L224-1',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22401',
    termZh: '5V 特性與即時串流特徵管線',
    termEn: 'Big Data 5V (Veracity & Velocity)',
    definition: 'Veracity（資料真實性）決定是否 GIGO；面對高 Velocity 串流點擊事件，需以 Kafka + Flink/Spark Streaming 維護滑動時間窗即時更新 Online Feature Store 支撐毫秒級推薦。',
    examContext: '資料量巨（Volume）卻充滿錯誤（低 Veracity）只會放大模型偏誤與浪費算力。'
  },
  {
    id: 'FC-L224-2',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22403',
    termZh: 'LLM 語料去重複與子詞分詞',
    termEn: 'MinHash Deduplication & Subword (BPE)',
    definition: '預訓練語料須經 MinHash/LSH 模糊去重複以降低記憶背誦風險並提升資訊密度；分詞採用 BPE / SentencePiece 等 Subword 演算法，平衡詞表大小並徹底解決 OOV 未登錄詞問題。',
    examContext: '看到「減低模型死背網站重複文章風險」選模糊去重複；問防 OOV 選 Subword 分詞。'
  },
  {
    id: 'FC-L224-3',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22402',
    termZh: '巨量事件聚合與時序缺失處理',
    termEn: 'Entity Feature Table & Forward Fill',
    definition: '十億級明細 Log 應先經分散式引擎聚合為實體寬表供鑑別式 ML；物理時間序列缺失僅能依過去資訊採前向填補（ffill）或局部插值＋品質旗標，嚴禁偷用未來均值造成洩漏。',
    examContext: '問感測器斷線 15 分鐘如何填補 → `ffill` 或局部時間插值（絕不用全年平均）。'
  },
  {
    id: 'FC-L224-4',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22404',
    termZh: 'k-匿名性與 l-多樣性',
    termEn: 'k-Anonymity & l-Diversity',
    definition: '移除姓名後仍可透過準識別碼（生日、郵遞區號、性別）發動連結攻擊；泛化區間並遮蔽細節使每等價類至少有 k 筆無法區分紀錄即達 k-匿名性，l-多樣性再防敏感屬性單一洩漏。',
    examContext: '解決「刪了身分證仍被外部表比對出是誰」的標準去識別化準則。'
  },
  {
    id: 'FC-L224-5',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22404',
    termZh: '差分隱私',
    termEn: 'Differential Privacy (DP)',
    definition: '在統計查詢結果或訓練梯度注入受隱私預算 ε 控制的隨機數學雜訊，從數學上保證即使攻擊者具背景知識，也難以辨別單一特定個人是否存在於資料集中。',
    examContext: '看到「加隨機雜訊、隱私預算 ε、無法分辨單筆紀錄是否存在」必選差分隱私。'
  },
  {
    id: 'FC-L224-6',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22404',
    termZh: '資料血緣與測試環境遮罩',
    termEn: 'Data Lineage & Data Masking',
    definition: 'Data Lineage 追蹤資料從源頭→ETL→下游模型的完整生命脈絡以利稽核與追錯；非生產測試環境嚴禁明文正式個資，須採資料遮罩、Tokenization、加鹽雜湊或合成資料。',
    examContext: '模型預測突然失真要追哪條 ETL 出包 → 靠 Data Lineage（資料血緣）。'
  },

  // L231 (6)
  {
    id: 'FC-L231-1',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23101',
    termZh: '貝氏定理與 MLE / MAP',
    termEn: 'Bayes Theorem, MLE & MAP',
    definition: '事後機率 P(A|B) 須經由全機率分母歸一化；MAP 在 MLE 之外加入參數 Prior（高斯 Prior ↔ L2 正則化；Laplace Prior ↔ L1 正則化）。',
    examContext: '注意區分條件機率 P(關鍵字|Spam) 與事後機率 P(Spam|關鍵字)，務必套貝氏公式計算。'
  },
  {
    id: 'FC-L231-2',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23102',
    termZh: '餘弦相似度與 PCA 縮放前提',
    termEn: 'Cosine Similarity & PCA Prerequisites',
    definition: '餘弦相似度只看向量夾角、不受文本長度與模長影響；PCA 尋求最大投影變異方向且其特徵值代表變異量，故執行 PCA 前務必先做 StandardScaler 避免大單位欄位霸佔主成分。',
    examContext: '題目給「年收入（百萬）+ 購買次數（十次）」要做 PCA → 先 StandardScaler！'
  },
  {
    id: 'FC-L231-3',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23103',
    termZh: '學習率異常與 Cosine Annealing',
    termEn: 'Learning Rate Tuning & Scheduler',
    definition: 'LR 過大導致 Loss 震盪或發散變 NaN（降 LR、Warmup、Gradient Clipping）；Cosine Annealing 使 LR 在訓練中後期平滑遞減至近零，兼顧快速探索與精準收斂。',
    examContext: '損失函數爆炸變 NaN 時，首選檢查是否學習率過大或需要梯度裁剪。'
  },
  {
    id: 'FC-L231-4',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23103',
    termZh: 'Adam 優化器與高維鞍點',
    termEn: 'Adam Optimizer & Saddle Points',
    definition: 'Adam 結合 Momentum（一階動量助衝出平坦區與鞍點）與 RMSProp（二階自適應步幅）。高維非凸優化阻礙訓練的主因多為「鞍點（Saddle Point）」而非局部極小值。',
    examContext: '問高維零梯度點多數是什麼性質 → 鞍點（部分方向向上、部分向下）。'
  },
  {
    id: 'FC-L231-5',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23101',
    termZh: '邏輯迴歸為何選 Binary Cross-Entropy',
    termEn: 'Sigmoid + Log-Loss Convexity',
    definition: 'Sigmoid 搭 Binary Cross-Entropy 來自伯努利最大概似估計，使損失對權重保持凸函數（Convex）且消除 Sigmoid 兩端飽和區梯度消失（遠優於 Sigmoid + MSE）。',
    examContext: '考二元分類為何不把 Sigmoid 直接配 MSE 當目標函數。'
  },
  {
    id: 'FC-L231-6',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23102',
    termZh: '維度災難',
    termEn: 'Curse of Dimensionality (p >> n)',
    definition: '特徵維度遠大於樣本數時高維空間極稀疏、距離比例趨同（使 KNN 失效）且極易過擬合，須仰賴 PCA 降維、特徵選取或 L1/L2 正則化防範。',
    examContext: '問高維空間對基於距離演算法（KNN/K-Means）的負面影響。'
  },

  // L232 (6)
  {
    id: 'FC-L232-1',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23201',
    termZh: '偏差－變異數權衡',
    termEn: 'Bias-Variance Tradeoff',
    definition: '訓練差＋驗證差＝高偏差（欠擬合，需升模型容量/加有效特徵/降正則）；訓練佳＋驗證差＝高變異數（過擬合，需增資料/正則化/早停/Bagging）。',
    examContext: '看到「訓練 62%、驗證 60%」立即判讀為高偏差欠擬合，單靠多加資料無效！'
  },
  {
    id: 'FC-L232-2',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23202',
    termZh: 'Bagging vs Boosting 與表格資料強基準',
    termEn: 'Random Forest vs XGBoost / LightGBM',
    definition: 'Bagging（Random Forest）平行深樹平均降 Variance；Boosting（XGBoost/LightGBM/CatBoost）序列淺樹修殘差降 Bias，是目前中大型結構化表格資料的首選強基準。',
    examContext: '分辨平行降變異（RF）與序列修殘差降偏差（GBDT）。'
  },
  {
    id: 'FC-L232-3',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23202',
    termZh: 'K-Means vs DBSCAN',
    termEn: 'Centroid vs Density Clustering',
    definition: 'K-Means 須預給 k、怕尺度差異與離群值、限球狀群；DBSCAN 依密度連通性自動偵測任意彎曲形狀（如沿河道/公路）、免給 k，並自動將孤立點標為雜訊 -1。',
    examContext: '地理長條分佈＋含有異常離群點＋不知總群數 → 必選 DBSCAN。'
  },
  {
    id: 'FC-L232-4',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23202',
    termZh: 'SVM 核心技巧與 C / gamma',
    termEn: 'Kernel Trick, Margin C & RBF gamma',
    definition: 'SVM 訓練前必縮放；Kernel Trick 免顯式映射即可計算高維內積解非線性問題；懲罰 C 越大或 RBF gamma 越大，決策邊界越繁瑣曲折且越容易過擬合。',
    examContext: '問 SVM 調大 C 與 gamma 的效應 → 訓練誤差降但易過擬合。'
  },
  {
    id: 'FC-L232-5',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23203',
    termZh: 'CNN / LSTM / ResNet 關鍵設計',
    termEn: 'Weight Sharing, Gates & Skip Connection',
    definition: 'CNN 靠局部感受野與權重共享降參；LSTM 靠 Cell State 與三門控記長期依賴；ResNet 靠跳躍連接 y=F(x)+x 解決極深網路梯度消失與退化問題。',
    examContext: '深度網路越疊越多層反而訓練表現退化 → 導入 ResNet Skip Connection。'
  },
  {
    id: 'FC-L232-6',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23203',
    termZh: 'ReLU / Softmax / BatchNorm',
    termEn: 'Activations & Normalization Layers',
    definition: '隱藏層選 ReLU/GELU 緩解 Sigmoid 梯度消失；互斥多分類輸出層必用 Softmax 配交叉熵；BatchNorm / LayerNorm 穩定各層分佈並允許更大學習率加速訓練。',
    examContext: '二元分類最後 Dense(1) 配 sigmoid；互斥 K 類分類最後 Dense(K) 配 softmax。'
  },

  // L233 (6)
  {
    id: 'FC-L233-1',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23301',
    termZh: 'Sklearn 防資料洩漏與 Pipeline',
    termEn: 'fit_transform(train) / transform(test) + Pipeline',
    definition: '標準化器只准在 `X_train` 執行 `fit_transform()`，對 `X_test` 只能用 `transform()`。做交叉驗證時必須把縮放與模型包裝進 `Pipeline`，確保每折都在訓練折內各自擬合。',
    examContext: 'L23 最愛考的程式題：檢查有沒誤對測試集 `fit_transform` 或沒包 Pipeline 做 CV！'
  },
  {
    id: 'FC-L233-2',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23302',
    termZh: 'GridSearchCV 雙底線與 ColumnTransformer',
    termEn: 'step__param & Heterogeneous Columns',
    definition: '在 `Pipeline([(\'clf\', SVC())])` 傳給 `GridSearchCV` 時，`param_grid` 鍵名必須用雙底線（`\'clf__C\'`）。`ColumnTransformer` 可對數值與類別欄各自套用轉換器再水平拼接。',
    examContext: '看到 `clf.C` 或單底線 `clf_C` 都是 Sklearn 錯誤陷阱寫法，正確是雙底線 `clf__C`。'
  },
  {
    id: 'FC-L233-3',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23303',
    termZh: 'Sklearn 混淆矩陣與 roc_auc_score 傳參',
    termEn: '[[TN, FP], [FN, TP]] & predict_proba[:, 1]',
    definition: 'Sklearn `confusion_matrix` 列=真實、行=預測，為 `[[TN, FP], [FN, TP]]`。`roc_auc_score` 必須傳入 `predict_proba(X)[:, 1]` 正類連續機率，絕不能傳硬標籤 `predict(X)`。',
    examContext: '務必熟記左上 TN、右上 FP、左下 FN、右下 TP，並注意 Precision/Recall 分母！'
  },
  {
    id: 'FC-L233-4',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23303',
    termZh: 'PR-AUC 與 Macro-F1 / TimeSeriesSplit',
    termEn: 'Imbalanced Metrics & Temporal CV',
    definition: '正類極度稀少（如 0.2%）時 PR-AUC 遠比 ROC-AUC 敏銳；重視少數類同等權重看 `average="macro"`；時間序列嚴禁隨機打散 KFold，必用 `TimeSeriesSplit` 防未來資訊洩漏。',
    examContext: '「極不平衡盜刷 ROC-AUC 都很高但上線狂誤報」→ 改用 PR-AUC 評估！'
  },
  {
    id: 'FC-L233-5',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23304',
    termZh: 'L1 (Lasso) vs L2 (Ridge) 與早停/貝氏調參',
    termEn: 'Sparsity vs Shrinkage & Early Stopping',
    definition: 'Lasso (L1) 將無用特徵係數壓成精確 0 具特徵選取效果；Ridge (L2) 縮小權重抗共線性。早停法監控「驗證集」防後期過擬合；昂貴超參數搜尋優選貝氏最佳化或 Random Search。',
    examContext: '要從 50 個雜訊特徵自動歸零精簡特徵 → 選 Lasso（L1）。'
  },
  {
    id: 'FC-L233-6',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23302',
    termZh: 'Keras 多分類 Loss 與 Dropout 行為',
    termEn: 'sparse_categorical_crossentropy & Inference Dropout',
    definition: '標籤為整數 (0,1,2..) 用 `sparse_categorical_crossentropy`；One-Hot 向量才用 `categorical_crossentropy`。`Dropout` 僅在訓練期隨機關閉神經元，推論 `predict()` 時自動停用。',
    examContext: '高頻 Keras 報錯檢查題：整數標籤搭 `categorical_crossentropy` 會形狀不合報錯！'
  },

  // L234 (6)
  {
    id: 'FC-L234-1',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23401',
    termZh: '聯邦學習',
    termEn: 'Federated Learning (FL)',
    definition: '實現「資料不動、模型動」的分散式協作架構：各醫院或分支機構保留原始個資於本地訓練，僅加密傳輸權重或梯度更新至中央伺服器聚合。',
    examContext: '跨院醫療合作但個資依法不可出機房 → 首選聯邦學習。'
  },
  {
    id: 'FC-L234-2',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23401',
    termZh: '對抗樣本攻擊 vs 資料投毒後門',
    termEn: 'Evasion (Adversarial) vs Poisoning (Backdoor)',
    definition: 'Evasion 是在「推論期」對輸入加微小擾動欺騙模型（如 STOP 貼紙）；Poisoning/Backdoor 是在「訓練期」摻毒或改權重植入 Trigger（見特定方塊才誤判）。',
    examContext: '注意區分「攻擊發生在推論輸入端（Evasion）」還是「訓練資料/模型權重端（Poisoning）」。'
  },
  {
    id: 'FC-L234-3',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23401',
    termZh: '成員推論攻擊',
    termEn: 'Membership Inference Attack (MIA)',
    definition: '攻擊者利用過度擬合模型對訓練樣本的異常高信心輸出，反推「某特定個人資料是否曾參與該模型訓練」；透過正則化減少過擬合與 DP-SGD 防護。',
    examContext: '臨床模型暴露病患曾患罕見疾病紀錄被反推是否在訓練集內 → MIA。'
  },
  {
    id: 'FC-L234-4',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23402',
    termZh: '代理歧視與歷史偏見',
    termEn: 'Proxy Discrimination & Historical Bias',
    definition: '歷史偏見是資料忠實紀錄了過去不公；即使徹底刪除「性別/種族」欄位（不知情公平），郵遞區號、消費類別等高度相關「代理特徵」仍會間接重建偏見（代理歧視）。',
    examContext: '考題常舉銀行「沒放職業/性別欄位但靠居住地與消費類別仍歧視」即屬代理歧視。'
  },
  {
    id: 'FC-L234-5',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23402',
    termZh: '人口統計均等 vs 均等機會 + 去偏三階段',
    termEn: 'Demographic Parity vs Equal Opportunity',
    definition: '人口統計均等要求各群體總通過率相等；均等機會要求真合格者（Y=1）的 TPR（Recall）一致。去偏分 Pre-processing、In-processing、Post-processing（不重訓僅依群組調門檻）。',
    examContext: '不重新訓練模型只在輸出端依群組調決策門檻 → 後處理去偏（Post-processing）。'
  },
  {
    id: 'FC-L234-6',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23402',
    termZh: '可解釋性 AI 與模型卡',
    termEn: 'SHAP / LIME & Model Cards',
    definition: 'SHAP（賽局 Shapley Value）與 LIME 專精單筆個案預測之局部特徵正負歸因解釋；Model Cards 與 Datasheets for Datasets 完整記載模型適用邊界、限制與跨子群體表現。',
    examContext: '向單一被拒貸申請人說明個別原因 → SHAP 或 LIME。'
  }
];
