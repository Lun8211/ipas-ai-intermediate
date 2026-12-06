import type { QuestStage } from '../types/ipas';

export const QUEST_STAGES: QuestStage[] = [
  {
    id: 'STAGE-1',
    stageNumber: 1,
    title: '第一關：GenAI 與電腦視覺選型營',
    subtitle: 'L211 企業架構師的第一道試煉：RAG、LoRA、DPO 與影像粒度對照',
    subjectScope: 'L211',
    xpReward: 150,
    badgeName: '架構選型新星',
    cheatsheet: [
      '知識頻繁更新＋要追溯條文來源 → 首選 RAG；若精確料號漏檢 → 改 Hybrid Search（BM25+向量）＋ Reranker。',
      '顯存有限又要調整模型語氣/JSON輸出格式 → LoRA / QLoRA；省去 Reward Model 與 PPO 的對齊技術 → DPO。',
      '產線定位異常框且要即時 → 物件偵測 YOLO；區分同類重疊個體像素 → 實例分割。'
    ],
    challenges: [
      {
        id: 'Q1-1',
        kind: 'match',
        prompt: '請將左側企業 AI 應用需求與右側最適技術方案正確配對：',
        pairs: [
          { left: '法規條文每週異動且回覆須附頁碼來源', right: 'RAG（檢索增強生成）' },
          { left: '單張 24GB GPU 教會 7B 模型固定病歷格式', right: 'QLoRA（4-bit PEFT 微調）' },
          { left: '輸入「米色寬褲」文字跨模態搜尋商品照', right: 'CLIP 雙編碼器共享空間' },
          { left: '免另訓 Reward Model 直接用偏好對齊模型', right: 'DPO 直接偏好最佳化' }
        ],
        explanation: 'RAG 解決動態知識與溯源；QLoRA 在有限顯存下調校格式風格；CLIP 實現圖文跨模態檢索；DPO 直接以偏好對最佳化策略模型。'
      },
      {
        id: 'Q1-2',
        kind: 'order',
        prompt: '請依正確順序排列企業智慧文件（Document AI）處理歪斜發票掃描檔的處理管線：',
        steps: [
          '1. 影像幾何校正與去噪前處理',
          '2. OCR 偵測與辨識文字與座標框',
          '3. 結合版面分析或 LLM 擷取結構化 JSON 欄位',
          '4. 執行商務規則檢核（如明細加總＝總金額）'
        ],
        explanation: '標準 Document AI 流程必先校正影像品質，接著 OCR 抽字，再結構化映射，最後進行數值邏輯驗算防錯。'
      },
      {
        id: 'Q1-3',
        kind: 'mcq',
        prompt: '某製造企業導出 RAG 系統後，長合約文件正中央的重要違約條款卻常被模型漏讀（Lost in the Middle），最有效的架構調整為何？',
        options: [
          '無上限把 50 頁整份合同直接塞進同一個 Prompt',
          '優化 Chunking 切分、加入 Cross-Encoder Reranker 精排 Top-K，並把核心依據置於上下文首尾兩端',
          '將 Temperature 調高到 2.0 讓模型自由發揮',
          '只讀取合約最後一句話'
        ],
        answerIndex: 1,
        explanation: '對抗 Lost in the Middle 應精煉檢索片段數量，利用 Reranker 把最相關片段排在 LLM 最敏感的開頭與結尾位置。'
      }
    ]
  },
  {
    id: 'STAGE-2',
    stageNumber: 2,
    title: '第二關：AI 導入評估與台灣指引試煉',
    subtitle: 'L212 / L213 ROI 核算、政府三大指引、EU AI Act 與 MLOps 漂移監控',
    subjectScope: 'L212 · L213',
    xpReward: 180,
    badgeName: 'AI 治理專員',
    cheatsheet: [
      '金管會金融 AI 指引六大原則中，針對「洗錢防制（AML）與防詐」給予透明性與不利救濟適度彈性。',
      '數發部公部門手冊：機敏資料不可上外部公有雲 GenAI，輸出必經人工覆核（Human-in-the-loop）。',
      'Data Drift 變的是輸入 P(X)；Concept Drift 變的是輸入與輸出規律 P(Y|X)。'
    ],
    challenges: [
      {
        id: 'Q2-1',
        kind: 'mcq',
        prompt: '依金管會《金融業運用 AI 指引》，銀行將 AI 用於「洗錢防制與交易詐欺偵防」時，在透明度揭露與不利結果救濟方面的監管立場為何？',
        options: [
          '必須向涉嫌人公開所有特徵權重與風控門檻規則',
          '基於防弊與公共利益，允許針對透明度揭露與申訴救濟機制保留適度彈性',
          '完全禁止使用機器學習進行詐欺偵測',
          '準確率低於 100% 即撤銷銀行執照'
        ],
        answerIndex: 1,
        explanation: '防弊場景若完全揭露模型規則反而助長不法分子規避偵測，因此金管會指引明訂此類場景得享透明與救濟彈性。'
      },
      {
        id: 'Q2-2',
        kind: 'order',
        prompt: '請排列 MLOps 持續訓練（CT）遇見線上模型衰退時的安全自動化更新流程：',
        steps: [
          '1. 監控系統偵測 Data/Concept Drift 或指標下滑觸發告警',
          '2. 拉取 Feature Store 與最新標註資料啟動自動再訓練（CT）',
          '3. 於獨立 Holdout/公平性驗證集執行 Champion vs Challenger 閘門比對',
          '4. 透過 Shadow 或 Canary 灰度部署上線並維持一鍵回滾能力'
        ],
        explanation: '成熟 MLOps 必須先監控告警 → 由 Feature Store 取一致特徵重訓 → 過評估閘門 → 灰度上線與可回滾。'
      },
      {
        id: 'Q2-3',
        kind: 'match',
        prompt: '請將左側部署或風險情境與右側對應概念配對：',
        pairs: [
          { left: '複製真流量背景跑新模型但不影響現有用戶決策', right: 'Shadow Deployment（影子部署）' },
          { left: '輸入特徵 X 本身分佈偏移，標籤尚未回流即預警', right: 'Data Drift（資料漂移）' },
          { left: '離線與線上分開寫特徵計算導致推論準確率暴跌', right: 'Training-Serving Skew' },
          { left: 'EU AI Act 對民眾實施全面社會評分系統', right: '不可接受風險（禁止）' }
        ],
        explanation: '掌握 Shadow 不影響真實用戶、Data Drift 看 P(X) 偏移、Feature Store 解 Skew、社會評分於 EU AI Act 屬禁止。'
      }
    ]
  },
  {
    id: 'STAGE-3',
    stageNumber: 3,
    title: '第三關：假設檢定與統計陷阱破關',
    subtitle: 'L221 / L223 統計檢定精準選型、IQR 異常值、辛普森悖論與不平衡策略',
    subjectScope: 'L221 · L223',
    xpReward: 180,
    badgeName: '統計推論達人',
    cheatsheet: [
      '比較 3 組以上平均數不可連做多次 t 檢定（防型一錯誤膨脹），必須改用 One-Way ANOVA。',
      '同一群員工受訓前後測比較 → 成對樣本 t 檢定；兩獨立組轉換率 → 雙樣本比例 Z 檢定；類別 × 類別 → 卡方檢定。',
      '處理不平衡資料用 SMOTE 只能在切分後的「訓練集 / 訓練折內部」進行，測試集絕對禁止 SMOTE！'
    ],
    challenges: [
      {
        id: 'Q3-1',
        kind: 'match',
        prompt: '請為左側商業實驗問題配對右側最適當的統計檢定方法：',
        pairs: [
          { left: '比較新版與舊版 App 結帳轉換率（%）差異', right: '雙樣本比例 Z 檢定' },
          { left: '同一批業務員 AI 培訓前後一個月業績差', right: '成對樣本 t 檢定' },
          { left: '比較 A/B/C/D 四種優惠券對客單價之差異', right: '單因子變異數分析（ANOVA）' },
          { left: '探討會員等級與偏愛付款方式是否相關', right: '卡方獨立性檢定' }
        ],
        explanation: '精準依「目標變數尺度（比例 vs 連續 vs 類別）」與「組數／相依性」決定統計方法。'
      },
      {
        id: 'Q3-2',
        kind: 'mcq',
        prompt: '某群組測驗分數呈右偏（長尾在右），且資料集中包含少數幾筆極端離群大數值。下列哪組描述最正確？',
        options: [
          '平均數受極大值右拉（Mean > Median）；應採中位數搭配 IQR 描述中心與離散程度',
          '平均數必小於眾數；應採平均數搭配全距描述',
          '標準差必為負數',
          '直接用算術平均數最不受離群值影響'
        ],
        answerIndex: 0,
        explanation: '右偏時極大值把算術平均往右拉（Mean > Median），因此穩健統計配對為中位數與四分位距（IQR）。'
      },
      {
        id: 'Q3-3',
        kind: 'mcq',
        prompt: '在診斷某醫療研究「輕症與重症組都顯示 A 藥勝過 B 藥，但把兩組合併統計總康復率卻變成 B 藥更高」時，最先應該檢查什麼統計陷阱？',
        options: [
          '辛普森悖論（忽略各分層樣本比例懸殊的混淆變數，應維持分層比較）',
          '維度災難',
          '梯度消失',
          '虛擬變數陷阱'
        ],
        answerIndex: 0,
        explanation: '辛普森悖論典型表現為分層趨勢一致但總表反轉，背後多因重症較難治癒的病患不成比例集中於 A 藥所致。'
      }
    ]
  },
  {
    id: 'STAGE-4',
    stageNumber: 4,
    title: '第四關：Pandas & PySpark 程式碼除錯坊',
    subtitle: 'L222 破解 iPAS 中級 25% Python 數據程式閱讀必殺考點',
    subjectScope: 'L222 · L224',
    xpReward: 200,
    badgeName: '數據管線工程師',
    cheatsheet: [
      '`.loc[1:3]` 含頭含尾（取 1,2,3 共 3 筆）；`.iloc[1:3]` 含頭不含尾（取 1,2 共 2 筆）。',
      '`.groupby().mean()` / `.count()` 自動跳過 NaN；`.groupby().size()` 會算進包含 NaN 的列。',
      'PySpark 採用 Lazy Evaluation（filter/groupBy 等轉換不運算，直到 show/collect/write Action 才觸發）。'
    ],
    challenges: [
      {
        id: 'Q4-1',
        kind: 'code',
        prompt: '閱讀以下 Pandas 程式碼，請問輸出結果分別為何？',
        codeSnippet: `df = pd.DataFrame({'grp': ['A', 'A', 'A'], 'val': [10, None, 20]})
print(df.groupby('grp')['val'].mean()['A'], df.groupby('grp')['val'].count()['A'], df.groupby('grp').size()['A'])`,
        options: [
          '15.0, 2, 3',
          '10.0, 3, 3',
          '15.0, 3, 3',
          'NaN, 2, 2'
        ],
        answerIndex: 0,
        explanation: '`.mean()` 略過 None 為 (10+20)/2 = 15.0；`.count()` 計非空值為 2；`.size()` 計總列數為 3。'
      },
      {
        id: 'Q4-2',
        kind: 'code',
        prompt: '請判斷下列哪一段 Pandas 篩選條件能正確執行並篩出「分數 >= 80 或 城市為 Taipei」的列？',
        codeSnippet: `# df 包含數值欄 'score' 與字串欄 'city'`,
        options: [
          "df[(df['score'] >= 80) | (df['city'] == 'Taipei')]",
          "df[df['score'] >= 80 or df['city'] == 'Taipei']",
          "df[df['score'] >= 80 | df['city'] == 'Taipei']",
          "df.filter(score >= 80 || city == 'Taipei')"
        ],
        answerIndex: 0,
        explanation: 'Pandas 布林運算子必須使用 `|`（或）與 `&`（且），且由於位元運算子優先權高於比較運算，每個條件都必須加小括號。'
      },
      {
        id: 'Q4-3',
        kind: 'mcq',
        prompt: '在保護釋出醫療大數據免於「透過生日＋郵遞區號＋性別連結外部表單重識別特定病患」時，最精確對應的準則組合為何？',
        options: [
          'k-匿名性（泛化/遮蔽準識別碼確保每組至少 k 筆相同）搭配 l-多樣性',
          '僅將檔案改成唯讀 CSV',
          '使用 loc 取代 iloc',
          '改用 Pie Chart 視覺化'
        ],
        answerIndex: 0,
        explanation: '移除姓名身分證仍可透過準識別碼連結攻擊，需以 k-匿名性與 l-多樣性泛化等價類防範重識別。'
      }
    ]
  },
  {
    id: 'STAGE-5',
    stageNumber: 5,
    title: '第五關：ML 演算法與 Scikit-learn 實戰殿',
    subtitle: 'L231 / L232 / L233 防資料洩漏鐵律、Pipeline、DBSCAN 與 PR-AUC',
    subjectScope: 'L231 · L232 · L233',
    xpReward: 220,
    badgeName: '機器學習架構師',
    cheatsheet: [
      '對 X_train 呼叫 `fit_transform()`，對 X_test 只准呼叫 `transform()`；做交叉驗證必須把縮放包進 `Pipeline`！',
      'GridSearchCV 調校 Pipeline 參數鍵值用雙底線（如 `clf__C`）；時間序列驗證必用 `TimeSeriesSplit`。',
      '極度不平衡（如 0.2% 盜刷）評估勿迷信 ROC-AUC 與 Accuracy，改看 `PR-AUC` 與 `Macro-F1`。'
    ],
    challenges: [
      {
        id: 'Q5-1',
        kind: 'order',
        prompt: '請依正確順序排列建立「嚴格防資料洩漏」的 Scikit-learn 監督式建模標準流程：',
        steps: [
          '1. 先切分訓練集與最終保留測試集（分類不平衡時加 stratify=y）',
          '2. 建置包含 StandardScaler / ColumnTransformer 與分類器的 Pipeline',
          '3. 在訓練集上以 Pipeline 執行交叉驗證與 GridSearchCV 超參數調校',
          '4. 使用最佳管線對從未參與擬合的保留測試集執行最終一次預測評估'
        ],
        explanation: '務必先切分 Holdout 測試集再做任何統計前處理，並在 CV 中用 Pipeline 封裝確保每折乾淨無洩漏。'
      },
      {
        id: 'Q5-2',
        kind: 'code',
        prompt: '觀察以下混淆矩陣 `[[90, 10], [5, 15]]`（第 0 類負類、第 1 類正類），請問 Recall（召回率）為何？',
        codeSnippet: `from sklearn.metrics import confusion_matrix
# [[TN, FP],
#  [FN, TP]] = [[90, 10], [5, 15]]`,
        options: [
          '15 / (15 + 5) = 0.75',
          '15 / (15 + 10) = 0.60',
          '90 / (90 + 10) = 0.90',
          '105 / 120 = 0.875'
        ],
        answerIndex: 0,
        explanation: 'Recall = TP / (TP + FN) = 15 / (15 + 5) = 0.75；Precision 才是 TP / (TP + FP) = 15 / (15 + 10) = 0.60。'
      },
      {
        id: 'Q5-3',
        kind: 'match',
        prompt: '請配對下列機器學習模型診斷或情境與最適演算法/策略：',
        pairs: [
          { left: '訓練集 60% 且驗證集 58%（高偏差）', right: '增加模型複雜度與有效特徵' },
          { left: '沿海岸線彎曲分佈且含雜訊點的空間分群', right: 'DBSCAN 密度聚類' },
          { left: '50 個特徵中有 40 個純雜訊欲自動歸零篩選', right: 'Lasso（L1 正則化）' },
          { left: '極深層捲積網路疊層後訓練表現反而退化', right: 'ResNet 跳躍連接（Skip Connection）' }
        ],
        explanation: '高偏差升容量、任意彎曲含雜訊分群選 DBSCAN、特徵稀疏歸零用 Lasso、極深網路退化找 ResNet。'
      }
    ]
  },
  {
    id: 'STAGE-6',
    stageNumber: 6,
    title: '第六關：ML 治理、攻防與 XAI 可解釋殿堂',
    subtitle: 'L234 聯邦學習、代理歧視、對抗/投毒/MIA 防禦與 SHAP 解釋',
    subjectScope: 'L234',
    xpReward: 220,
    badgeName: '可信任 AI 守護者',
    cheatsheet: [
      '資料不出各自機構卻共同訓練模型 → 聯邦學習（Federated Learning）。',
      '刪掉性別/種族欄仍有偏見 → 代理歧視（Proxy Discrimination，因郵遞區號/消費偏好間接關聯）。',
      '推論微擾騙模型＝Evasion/對抗樣本；訓練下毒見圖案觸發＝Poisoning/Backdoor；反推某人是否在訓練集＝MIA。'
    ],
    challenges: [
      {
        id: 'Q6-1',
        kind: 'match',
        prompt: '請將左側 AI 安全或隱私威脅事件與右側專有名詞正確配對：',
        pairs: [
          { left: '推論時對 STOP 路牌貼微小對抗貼紙導致誤判', right: '逃避攻擊（Evasion / Adversarial）' },
          { left: '訓練時摻入右下角黃色方塊樣本預埋觸發誤判', right: '後門投毒攻擊（Backdoor Poisoning）' },
          { left: '利用過擬合高信心輸出反推某病患曾入訓練集', right: '成員推論攻擊（MIA）' },
          { left: '移除性別特徵後仍透過居住郵遞區號對特定族群偏誤', right: '代理歧視（Proxy Discrimination）' }
        ],
        explanation: '清楚區分推論端（Evasion）、訓練端（Poisoning）、隱私成員反推（MIA）與關聯代理偏誤（Proxy Discrimination）。'
      },
      {
        id: 'Q6-2',
        kind: 'mcq',
        prompt: '某銀行無法重訓既有核貸評分模型，但希望改善不同族群在真實合格者（Y=1）上的通過率落差（Equal Opportunity），可直接在模型輸出端為不同族群調整通過門檻分數。這屬於何種去偏手段？',
        options: [
          '後處理去偏（Post-processing Mitigation）',
          '前處理重採樣（Pre-processing）',
          '訓練中損失懲罰（In-processing）',
          '成員推論攻擊'
        ],
        answerIndex: 0,
        explanation: '不改模型本身權重、僅於推論輸出端校準決策門檻屬於 Post-processing 去偏。'
      }
    ]
  },
  {
    id: 'STAGE-7',
    stageNumber: 7,
    title: '終極 BOSS 關：iPAS 中級雙科統帥戰',
    subtitle: '跨科目（L21 + L22 + L23）綜合實戰考驗 · 取得最高稱號「中級 AI 規劃統帥」',
    subjectScope: 'L21 · L22 · L23',
    isBoss: true,
    xpReward: 350,
    badgeName: 'iPAS 中級破關勇者',
    cheatsheet: [
      '中級核心制度：L21 必考 + (L22 或 L23 擇一)，沒有平均 70 制，報考兩科必須各自獨立達 70 分；單科及格可保留 3 年！',
      'L22 程式碼重點：Pandas skipna=True、loc vs iloc、PySpark Lazy Action；L23 重點：Pipeline 防洩漏、roc_auc_score 傳機率、Keras sparse loss。',
      '企業落地必兼顧：商業 KPI 對齊、ROI/TCO 算盤、MLOps 雙漂移監控與政府合規紅線。'
    ],
    challenges: [
      {
        id: 'Q7-1',
        kind: 'mcq',
        prompt: '【中級制度關鍵題】某考生同時報考 iPAS AI 應用規劃師中級「科目一 (L21)」與「科目三 (L23)」，成績公告為 L21 考取 84 分、L23 考取 64 分（兩科平均為 74 分）。依據經濟部簡章規定，下列判定何者正確？',
        options: [
          '未達發證標準（中級無兩科平均及格制，須每科各自 ≥ 70 分）；但已及格的 L21（84 分）成績可保留 3 年，後續僅需補考通過 L23 即可領證',
          '因為兩科平均 74 分 ≥ 70 且單科 ≥ 60，已立即取得機器學習中級證書',
          '兩科皆作廢，下次必須連 L21 一起重考',
          '自動改發數據分析（L22）證書'
        ],
        answerIndex: 0,
        explanation: '切記初級與中級最大制度差異：初級同梯考兩科平均 ≥ 70 且皆 ≥ 60 即及格；中級「無平均制」，每科必須獨立 ≥ 70 分，但單科 ≥ 70 分可保留 3 個年度！'
      },
      {
        id: 'Q7-2',
        kind: 'code',
        prompt: '【程式防錯壓軸題】閱讀以下 Keras 多分類程式碼（`y_train` 為整數類別 `[0, 1, 2]`），以下哪項修改能讓模型正確編譯訓練，且計算正確 ROC-AUC 的呼叫為何？',
        codeSnippet: `# y_train 為一維整數陣列 (值為 0, 1, 2)
model.compile(optimizer='adam', loss='categorical_crossentropy')`,
        options: [
          "將 loss 改為 `'sparse_categorical_crossentropy'`；若計算二元 ROC-AUC 時應傳入正類連續機率 `predict_proba(X)[:, 1]`",
          "將輸出層改為 `Dense(1, activation='sigmoid')` 即可做三分類",
          '保留 `categorical_crossentropy` 不變，直接把 `predict()` 傳進 `roc_auc_score`',
          '將學習率改為 100.0'
        ],
        answerIndex: 0,
        explanation: '整數標籤多分類需配 `sparse_categorical_crossentropy`；ROC-AUC 則務必傳入連續機率分數而非 0/1 離散預測。'
      },
      {
        id: 'Q7-3',
        kind: 'mcq',
        prompt: '【全棧規劃綜合題】某台灣大型商業銀行欲建置「信用卡即時防詐 AI 系統」，若要求：(1) 原始交易個資留存地端合規、(2) 上線後能監控消費模式劇變、(3) 符合金管會指引與向特定疑慮案件解釋關鍵因素，下列哪組技術架構組合最完美？',
        options: [
          '混合雲或地端架構 ＋ Kafka 即時串流特徵與 Feature Store ＋ 結合 PR-AUC 評估之不平衡模型 ＋ Data/Concept Drift 監控 ＋ SHAP 局部歸因與金管會 AML/防詐合規治理',
          '直接將全部客戶卡號上傳免費公有雲聊天機器人並用 Accuracy 當唯一驗收指標',
          '使用無特徵縮放的 K-Means 搭配全局先 SMOTE 再切分測試集',
          '把整個系統做成一年才跑一次的 Batch Excel'
        ],
        answerIndex: 0,
        explanation: '此題串聯 L21（混合雲、Feature Store、雙漂移監控、金管會指引）、L22（Kafka 即時串流與正統訓練切分）、L23（PR-AUC 評估極不平衡盜刷與 SHAP 解釋）三大科目核心知識。'
      }
    ]
  }
];
