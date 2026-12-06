import type { Question } from '../types/ipas';

export const L23_QUESTIONS: Question[] = [
  // ================= L231 機器學習基礎數學 (12 Qs) =================
  {
    id: 'L23-001',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23101',
    source: 'official-style',
    questionType: 'calculation',
    difficulty: 'intermediate',
    stem: '某電子郵件安全系統中，已知全部進信有 20% 為垃圾郵件（P(Spam)=0.2）。垃圾郵件出現「限時免費領取」字樣的機率為 80%，正常郵件出現該字樣的機率為 5%。若收到一封郵件確實包含「限時免費領取」，依貝氏定理計算該郵件為垃圾郵件的事後機率（Posterior）最接近何者？',
    options: [
      '約 40.0%',
      '約 65.0%',
      '約 80.0%',
      '約 94.1%'
    ],
    answerIndex: 2,
    explanation: '依貝氏定理：P(Spam | 關鍵字) = P(關鍵字|Spam)×P(Spam) / [P(關鍵字|Spam)×P(Spam) + P(關鍵字|Normal)×P(Normal)] = (0.8 × 0.2) / (0.8 × 0.2 + 0.05 × 0.8) = 0.16 / (0.16 + 0.04) = 0.16 / 0.20 = 0.80（80.0%）。',
    keyTakeaway: '貝氏定理核心：事後機率須同時考慮事前機率（Prior）與似然率（Likelihood）分母總機率。'
  },
  {
    id: 'L23-002',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23102',
    source: 'official-style',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在資訊檢索與大型語言模型向量資料庫（RAG）比對兩段文本嵌入向量（Embedding）的語意相似度時，為何實務上最常選用「餘弦相似度（Cosine Similarity）」而非「歐幾里得距離（Euclidean Distance）」？',
    options: [
      '餘弦相似度只衡量兩個向量之間的方向夾角，不受文件字數多寡或向量模長（Magnitude）尺度縮放的強烈干擾',
      '歐幾里得距離無法計算超過三個維度的向量',
      '餘弦相似度永遠只會輸出正整數',
      '餘弦相似度完全不依賴向量的任何元素數值'
    ],
    answerIndex: 0,
    explanation: '餘弦相似度計算兩向量夾角餘弦值 cos(θ) = (A·B)/(||A|| ||B||)，介於 -1 到 1（同向為 1）。在文本詞頻或高維嵌入空間中，長文本與短文本雖長度不同但主題方向一致時，夾角仍小；而歐氏距離會被向量長度差距放大。若向量已先經過 L2 正規化（Unit Norm），兩者排序等價。',
    keyTakeaway: '餘弦相似度看「方向夾角」抗向量長度差異；L2 正規化後，餘弦相似度與負歐氏平方距離排序等價。'
  },
  {
    id: 'L23-003',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23102',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '工程師準備對一份包含「年收入（單位：元，數值 300,000～5,000,000）」與「購買次數（單位：次，數值 1～30）」的顧客特徵表執行主成分分析（PCA）降維。在呼叫 `PCA()` 之前，最關鍵的前置步驟為何？',
    options: [
      '必須先執行特徵標準化（Standardization，如 StandardScaler），否則變異數遠較大的「年收入」欄位會幾乎完全主導第一主成分',
      '必須先將所有數值取絕對值再乘以 1000',
      '必須先把購買次數轉換成隨機英文字串',
      'PCA 屬於完全尺度不變演算法，永遠不需做任何縮放'
    ],
    answerIndex: 0,
    explanation: 'PCA 的數學目標是尋找「投影後變異數最大」的正交軸。由於變異數與特徵量綱平方成正比，未縮放時單位較大的「年收入」變異數動輒數十億，會直接霸佔主成分方向；因此執行 PCA 前必須先零均值化並標準化（除非所有特徵本來就同單位）。',
    keyTakeaway: 'PCA 尋求最大變異方向 → 極度受特徵尺度影響 → 執行前幾乎必先 StandardScaler！'
  },
  {
    id: 'L23-004',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23103',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'basic',
    stem: '在訓練深度神經網路使用梯度下降法（Gradient Descent）更新權重時，若損失曲線在訓練過程中劇烈震盪甚至發散（變成 `NaN`），最常見的直接調校方向為何？',
    options: [
      '調降學習率（Learning Rate），或加入梯度裁剪（Gradient Clipping）與學習率預熱（Warmup）',
      '把學習率瞬間放大 100 倍以加速跨過發散區',
      '將所有啟動函數移除只保留線性乘法',
      '將所有訓練樣本標籤全部改為相同常數'
    ],
    answerIndex: 0,
    explanation: '學習率過大時，每次沿負梯度方向的跨步幅度會越過損失函數谷底並彈跳到更高處，導致損失劇烈震盪或發散溢位（NaN）。調小學習率、採用學習率排程（Scheduler）或梯度裁剪（Gradient Clipping）是標準排解手段。',
    keyTakeaway: 'Loss 震盪或變 NaN → 學習率（Learning Rate）過大或梯度爆炸，應調小 LR 或加 Gradient Clipping。'
  },
  {
    id: 'L23-005',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23103',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在比較隨機梯度下降（SGD）、動量法（Momentum）與 Adam 優化器時，下列敘述何者正確？',
    options: [
      'Adam 結合了「動量（梯度的一階矩估計）」與「自適應學習率（梯度平方的二階矩估計）」，能針對不同參數自動調整更新步幅並加速平坦區收斂',
      'Batch Gradient Descent 每次參數更新只需要看 1 筆樣本，因此最節省單步計算時間',
      'Momentum 法完全不使用歷史梯度資訊，只看當前這一步的梯度正負號',
      '非凸（Non-convex）損失函數必定只有唯一一個全域最小值且沒有鞍點'
    ],
    answerIndex: 0,
    explanation: 'Batch GD 每步看全部樣本、運算重；SGD 每步看 1 筆（Mini-batch 看小批次）；Momentum 累積過去梯度指數移動平均以抑制高曲率方向震盪並衝出平坦/局部極小區；Adam 進一步結合 RMSProp 的梯度二階矩（自適應各維度學習率），是目前深度學習最泛用的預設優化器。',
    keyTakeaway: 'Adam = Momentum（一階動量）＋ RMSProp（二階自適應學習率）。'
  },
  {
    id: 'L23-006',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23102',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在主成分分析（PCA）或推薦系統矩陣分解（SVD）中，線性代數的「特徵值（Eigenvalues）」或「奇異值（Singular Values）」在實務降維決策上扮演什麼角色？',
    options: [
      '對應主成分方向所捕捉的資料變異量（解釋變異比例）大小，藉此決定保留前 k 個主成分以兼顧資訊保留率（如 95%）與維度壓縮',
      '代表訓練集與測試集的樣本筆數比值',
      '用於計算分類任務中偽陽性的罰款金額',
      '只能用於計算二維平面圓周率'
    ],
    answerIndex: 0,
    explanation: 'PCA 對共變異數矩陣執行特徵分解，每個特徵向量代表正交投影方向，而對應的特徵值 λᵢ 剛好等於投影到該軸上的樣本變異數。將特徵值由大到小排序，累積解釋變異比例達到目標（如 95%）即可決定保留維度 k。',
    keyTakeaway: 'PCA 特徵值大小＝該主成分保留的資料變異量，用來計算累積解釋變異比例決定 k 值。'
  },
  {
    id: 'L23-007',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23101',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '為何二元分類的邏輯迴歸（Logistic Regression）通常使用「二元交叉熵（Binary Cross-Entropy / Log-Loss）」而非「均方誤差（MSE）」作為損失函數？',
    options: [
      '搭配 Sigmoid 輸出機率時，交叉熵損失函數相對於權重為凸函數（Convex），能保證全域最佳解並避免 Sigmoid 飽和區導致梯度消失緩慢學習',
      '因為 MSE 永遠無法計算兩個數字的減法',
      '因為交叉熵只能用於回歸連續房價預測',
      '因為 MSE 不包含任何平方運算'
    ],
    answerIndex: 0,
    explanation: '若將非線性的 Sigmoid 函數輸出直接代入 MSE，損失曲面會變成非凸且在 Sigmoid 兩端飽和區導數極小（梯度消失）；而從最大概似估計（MLE）伯努利分佈推導出的 Binary Cross-Entropy 剛好消除了 Sigmoid 導數分母，保持凸優化特性且對高自信誤判給予強大梯度懲罰。',
    keyTakeaway: 'Sigmoid + Binary Cross-Entropy 源自最大概似估計，保持凸函數特性並免除飽和區梯度消失。'
  },
  {
    id: 'L23-008',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23103',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在高維度深度神經網路的參數空間中，當優化演算法遇到梯度幾乎為零（∇L = 0）的臨界點時，近代優化理論研究指出阻礙訓練的臨界點絕大多數其實不是局部極小值（Local Minimum），而是下列何者？',
    options: [
      '鞍點（Saddle Point）：在部分維度方向上是極小值（向上彎曲），在另一些維度方向上卻是極大值（向下彎曲）',
      '全域最大值且所有維度曲率皆為零',
      '單調遞增直線',
      '矩陣不可逆奇異點'
    ],
    answerIndex: 0,
    explanation: '在數百萬維的高維空間中，要讓 Hessian 矩陣所有百萬個特徵值同時為正（嚴格 Local Minimum）機率極低，反而大部分零梯度點在某些維度向上、某些維度向下，即「鞍點（Saddle Point）」。動量法（Momentum）與隨機小批次梯度雜訊能有效幫助逃離鞍點。',
    keyTakeaway: '高維非凸優化主要卡關點多為「鞍點（Saddle Point）」，Mini-batch 雜訊與 Momentum 有助脫困。'
  },
  {
    id: 'L23-009',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23102',
    source: 'extended',
    questionType: 'calculation',
    difficulty: 'basic',
    stem: '已知兩個二維向量 A = (3, 4) 與 B = (6, 8)，請問兩向量的點積（Dot Product）與餘弦相似度（Cosine Similarity）分別為何？',
    options: [
      '點積 = 50；餘弦相似度 = 1.0',
      '點積 = 25；餘弦相似度 = 0.5',
      '點積 = 50；餘弦相似度 = 0.0',
      '點積 = 14；餘弦相似度 = -1.0'
    ],
    answerIndex: 0,
    explanation: '點積 A·B = 3×6 + 4×8 = 18 + 32 = 50。向量長度 ||A|| = √(3²+4²) = 5；||B|| = √(6²+8²) = 10。餘弦相似度 = 50 / (5 × 10) = 1.0（因為 B = 2A，兩向量方向完全一致）。',
    keyTakeaway: '同方向但長度不同的向量，其餘弦相似度永遠為 1.0。'
  },
  {
    id: 'L23-010',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23101',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在機率統計建模中，最大概似估計（Maximum Likelihood Estimation, MLE）與最大後驗估計（Maximum A Posteriori, MAP）最核心的差異為何？',
    options: [
      'MAP 在最大化資料似然度之外，還乘上了對模型參數的「事前分佈（Prior）」，相當於在目標函數中加入正則化懲罰項（如高斯 Prior 對應 L2、拉普拉斯 Prior 對應 L1）',
      'MLE 不需要任何樣本資料就能估計參數',
      'MAP 完全無視訓練資料，只依賴預設常數',
      'MLE 只能用於非監督式分群'
    ],
    answerIndex: 0,
    explanation: 'MLE 只尋找讓觀測資料出現機率最大化的參數；MAP 依據貝氏法則納入參數的事前機率分佈 P(θ)。對數化後，高斯 Prior 等價於 L2 正則化（Ridge）、Laplace Prior 等價於 L1 正則化（Lasso），當資料量少時 MAP 能透過 Prior 抑制過擬合。',
    keyTakeaway: 'MAP = MLE + Prior（正則化直覺來源：高斯 Prior ↔ L2；Laplace Prior ↔ L1）。'
  },
  {
    id: 'L23-011',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23103',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在訓練模型時使用「學習率餘弦退火（Cosine Annealing）」排程策略的主要目的為何？',
    options: [
      '在訓練前期維持較大學習率加速探索並跳出淺層區域極小值，中後期隨訓練步數平滑降至趨近零，使權重更穩定精準收斂於損失谷底',
      '讓學習率隨著訓練進行指數級暴衝至無限大',
      '強迫模型只使用餘弦相似度作為損失函數',
      '省略反向傳播（Backpropagation）步驟'
    ],
    answerIndex: 0,
    explanation: '固定學習率常面臨「設太大學習後期在谷底震盪、設太小前期爬太慢」的兩難。Cosine Annealing（常搭配前期線性 Warmup）使學習率平滑下降，兼顧前期快速探索與後期精細收斂。',
    keyTakeaway: 'Learning Rate Schedule（Warmup + Cosine Annealing）：前期穩健啟動、後期精細收斂。'
  },
  {
    id: 'L23-012',
    subject: 'L23',
    unit: 'L231',
    indicator: 'L23102',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '某圖像分類模型的特徵向量維度高達 20,000 維，但訓練樣本僅有 500 筆（p >> n 問題），發生所謂的「維度災難（Curse of Dimensionality）」。此情境最直接造成的數學與建模困擾為何？',
    options: [
      '高維空間極度稀疏，樣本點彼此距離趨於等距，使基於距離的模型（如 KNN）失效，且高容量模型極易死背雜訊導致嚴重過擬合',
      '資料維度越高，樣本點會越密集擠在一起',
      '訓練資料集所佔記憶體會自動縮小為零',
      '模型一定會欠擬合且無法擬合訓練集'
    ],
    answerIndex: 0,
    explanation: '隨著維度 d 增加，空間體積呈指數膨脹，有限樣本在高維空間顯得極度稀疏，最近鄰與最遠鄰距離比趨近 1（距離失去鑑別力），同時模型自由度過多極易過擬合。解方為降維（PCA）、特徵篩選或強正則化（L1/L2）。',
    keyTakeaway: '維度災難（p >> n）：高維稀疏、距離失真、極易過擬合 → 需特徵選擇、PCA 降維或正則化。'
  },

  // ================= L232 機器學習與深度學習 (16 Qs) =================
  {
    id: 'L23-013',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23201',
    source: 'official-style',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在機器學習「偏差－變異數權衡（Bias-Variance Tradeoff）」診斷中，若一個模型在「訓練集準確率僅 62%」且「驗證集準確率也僅 60%」（兩者皆表現不佳且差距極小），此模型最主要處於何種狀態？應採取什麼改善方針？',
    options: [
      '高偏差（High Bias / 欠擬合 Underfitting）；應增加模型複雜度、挖掘更具判別力的特徵或減少過強的正則化',
      '高變異數（High Variance / 過擬合 Overfitting）；應立即大幅增加正則化懲罰並刪減特徵',
      '資料洩漏過嚴重；應將學習率歸零',
      '代表模型已達貝氏最優誤差（Bayes Optimal Error），無需任何特徵工程'
    ],
    answerIndex: 0,
    explanation: '訓練集與驗證集表現雙雙不理想（距離人類或合理基準線很遠），代表模型容量不足或特徵不夠有效，未能捕捉資料規律，即「高偏差／欠擬合（Underfitting）」。解方是提升模型表達能力、增加特徵或放鬆正則化限制（單純再多蒐集同質資料通常對高偏差幫助有限）。',
    keyTakeaway: '訓練差＋驗證也差 → 高偏差（欠擬合）→ 增模型複雜度/加有效特徵/降正則化。'
  },
  {
    id: 'L23-014',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23202',
    source: 'official-style',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '比較集成學習（Ensemble Learning）中兩大經典家族：Bagging（如 Random Forest）與 Boosting（如 XGBoost / LightGBM），下列敘述何者最正確？',
    options: [
      'Bagging 透過自助抽樣平行訓練多棵獨立深樹並投票平均，主要用於「降低變異數（Variance）」；Boosting 則序列化訓練弱學習器讓後續模型專注修正前期殘差或錯分樣本，主要用於「降低偏差（Bias）」',
      'Random Forest 必須嚴格依序一棵接著一棵訓練，無法平行化',
      'XGBoost 完全不會過擬合，無論把樹深度調到多少都不需要早停或正則化',
      'Bagging 主要用於降低偏差，Boosting 只負責增加資料筆數'
    ],
    answerIndex: 0,
    explanation: 'Bagging（Bootstrap Aggregating，代表：Random Forest）採平行多棵深樹平均，擅長消除單棵樹的高變異數（抗過擬合）；Boosting（代表：AdaBoost、GBDT、XGBoost、LightGBM）為序列加法模型，每棵淺樹不斷擬合前輪殘差，強項在於壓低偏差達到極高擬合精度，但若未設 max_depth/learning_rate/early_stopping 可能過擬合。',
    keyTakeaway: 'Bagging（平行多棵深樹平均）降 Variance；Boosting（序列修殘差淺樹相加）降 Bias。'
  },
  {
    id: 'L23-015',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23202',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '地理空間分析師想針對城市外送訂單座標進行熱區分群，訂單散佈形狀沿著蜿蜒河流與公路呈現「非球狀長條彎曲形」，同時資料中夾雜許多偏遠異常雜訊點，且事前並不知道確切熱區總數。相較於 K-Means，下列哪一種分群演算法最為合適？',
    options: [
      'DBSCAN（基於密度的空間聚類，可發現任意形狀群集並將稀疏孤立點自動標記為雜訊 -1，無需預設群數 k）',
      'K-Means（強制設定 k=3）',
      '線性迴歸（Linear Regression）',
      '單層感知器'
    ],
    answerIndex: 0,
    explanation: 'K-Means 假設群集為凸球形（對長條/環狀分佈失效）、必須事先指定 k 且每個離群點都會被強行分進某群拉偏質心。DBSCAN 依據密度連通性（`eps` 半徑與 `min_samples`），能自動識別任意彎曲形狀群集、無需指定群數 k，並把低密度異常點標為雜訊 `-1`。',
    keyTakeaway: '非球狀任意形狀分群＋需自動過濾雜訊點（-1）＋免預先給群數 k → 首選 DBSCAN。'
  },
  {
    id: 'L23-016',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23202',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在支持向量機（SVM）中，核心技巧（Kernel Trick，例如 RBF 高斯核）與超參數 C、gamma 的敘述，下列何者正確？',
    options: [
      'Kernel Trick 能在不顯式計算高維映射座標的情況下直接計算高維內積以處理非線性邊界；若將懲罰係數 C 或 RBF 的 gamma 調得過大，決策邊界會變得過度曲折複雜而容易過擬合',
      'RBF 核函數只適用於線性完全可分的二維平面',
      '懲罰係數 C 越小代表對訓練誤差零容忍，越容易過擬合',
      'SVM 訓練前完全不需要對特徵做標準化縮放'
    ],
    answerIndex: 0,
    explanation: 'SVM 是基於距離與內積的最大邊界分類器，訓練前必做特徵縮放。C 越大代表對誤分類懲罰越重（邊界窄、易過擬合）；RBF 核的 gamma 越大代表單一支持向量影響半徑越小（決策邊界呈細碎島嶼狀、極易過擬合）。',
    keyTakeaway: 'SVM：訓練必縮放；C 越大、RBF gamma 越大 → 邊界越複雜、越容易過擬合。'
  },
  {
    id: 'L23-017',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23202',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'basic',
    stem: '在決策樹（Decision Tree，如 CART / ID3）進行節點特徵分裂時，常用的「吉尼不純度（Gini Impurity）」或「資訊熵（Entropy）」主要用來衡量什麼？',
    options: [
      '衡量分裂後子節點內目標類別標籤的混亂（不純）程度，優先挑選能讓不純度下降最多（資訊增益最大）的特徵與切分點',
      '衡量數值型特徵彼此之間的線性相關係數',
      '衡量記憶體佔用位元組大小',
      '用來決定神經網路的 Dropout 比例'
    ],
    answerIndex: 0,
    explanation: '當節點內所有樣本皆屬同一類別時，Gini = 0、Entropy = 0（最純）；類別各佔一半時不純度最高。決策樹貪婪選擇能使子節點加權不純度降幅最大（資訊增益 / Gini Gain 最大）的切分條件。',
    keyTakeaway: '決策樹分裂目標：最小化子節點不純度（Gini / Entropy），純度＝0 時最純。'
  },
  {
    id: 'L23-018',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23203',
    source: 'official-style',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在深度神經網路架構演進中，殘差網路（ResNet）引入「跳躍連接（Skip Connection / Residual Connection，即 y = F(x) + x）」最主要是為了解決深層卷積網路的哪項關鍵退化問題？',
    options: [
      '緩解深層網路反向傳播時的梯度消失（Vanishing Gradient）與網路退化（Degradation）現象，讓數十至上百層網路得以順利訓練',
      '完全免除卷積核運算並把影像轉成表格',
      '讓網路權重數量減少為 0',
      '限制神經網路只能有 2 層深度'
    ],
    answerIndex: 0,
    explanation: '當一般深層網路不斷疊高層數時，不只沒更準反而訓練誤差反升（Degradation）且梯度難以回傳至淺層。ResNet 讓層級改學「殘差 F(x) = H(x) - x」，並透過捷徑 `x` 直接將梯度無損往回傳遞，成為現代深度網路（含 Transformer Residual Block）標配。',
    keyTakeaway: 'ResNet 跳躍連接（y = F(x) + x）：緩解深層梯度消失與退化問題，讓極深網路順利訓練。'
  },
  {
    id: 'L23-019',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23203',
    source: 'official-style',
    questionType: 'concept',
    difficulty: 'basic',
    stem: '相較於傳統 Sigmoid 啟動函數，現代深層神經網路隱藏層最常預設選用 ReLU（f(x) = max(0, x)）及其變體（LeakyReLU / GELU）的主要原因為何？',
    options: [
      'ReLU 在正區間導數恆為 1，計算極為簡便且能有效緩解深層網路的梯度消失問題，同時帶來神經元稀疏激活特性',
      'ReLU 會把所有正數強制壓縮到 0 到 1 之間以表示機率分佈',
      'ReLU 在負數區間會輸出無窮大',
      'Sigmoid 的運算速度比 ReLU 快一百倍'
    ],
    answerIndex: 0,
    explanation: 'Sigmoid 導數最大值僅 0.25，多層連乘後梯度迅速趨近於 0（梯度消失）；ReLU 對 x > 0 導數固定為 1、不需指數計算，大幅加快收斂。但注意若大量神經元落入 x < 0 區間可能出現「Dead ReLU」問題，此時可改用 LeakyReLU 或 GELU。',
    keyTakeaway: '隱藏層首選 ReLU/GELU：正區間導數為 1 緩解梯度消失；多分類最後輸出層再用 Softmax。'
  },
  {
    id: 'L23-020',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23203',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '卷積神經網路（CNN）能高效處理高解析度影像而不至於像全連接網路（MLP）產生參數爆炸，最關鍵的兩大結構特性為何？',
    options: [
      '局部感受野（Local Receptive Fields）與權重共享（Weight Sharing），搭配池化層賦予特徵一定的平移不變性',
      '每個像素各自擁有獨立不共享的百萬個權重',
      '將二維影像像素順序完全隨機打亂進行訓練',
      '必須把所有影像轉成單一維度一萬個元素的文字檔'
    ],
    answerIndex: 0,
    explanation: '若 1000×1000 RGB 影像直接接 1000 神經元全連接層就需要 30 億個參數且破壞空間結構；CNN 利用小尺度捲積核掃描局部鄰域（捕捉邊緣與紋理），並讓同一個捲積核在全圖共享權重，大幅壓低參數量並保留空間平移等變性。',
    keyTakeaway: 'CNN 兩大核心設計：局部感受野（保留空間結構）＋ 權重共享（大幅減參）。'
  },
  {
    id: 'L23-021',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23203',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在處理較長的時間序列或文字序列任務時，LSTM（長短期記憶網路）相較於基礎傳統 RNN（Vanilla RNN）最主要的改進為何？',
    options: [
      '引入細胞狀態（Cell State）與遺忘門、輸入門、輸出門三種門控機制，形成記憶高速公路以緩解長期依賴的梯度消失/爆炸',
      '完全移除序列時間順序概念，強制一次只看最後一個字',
      '僅能處理固定 3 個時間步長內的輸入',
      '將迴圈結構完全替換為 K-Means 分群'
    ],
    answerIndex: 0,
    explanation: '標準 RNN 靠連乘隱藏狀態權重矩陣傳遞資訊，長序列容易發生梯度指數級衰減（無法記住前面關鍵詞）；LSTM 透過加法更新的 Cell State 與可學習的 Gates（遺忘門/輸入門/輸出門）選擇性保留長期記憶與篩濾雜訊。',
    keyTakeaway: 'LSTM 靠「Cell State + 門控機制（Forget/Input/Output Gates）」解決 Vanilla RNN 長序列遺忘問題。'
  },
  {
    id: 'L23-022',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23202',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '某金融風控資料集為純表格型結構化數據（包含 50 萬筆客戶與 60 個數值及類別混合欄位），要求準確率高、訓練快速且較容易整合特徵重要度解釋。目前業界與競賽實務中，處理這類中大型表格資料通常優先選用哪類模型家族作為強基準（Strong Baseline）？',
    options: [
      '梯度提升決策樹家族（GBDT，如 XGBoost、LightGBM、CatBoost）',
      '無預訓練的 20 層卷積神經網路（CNN）',
      '單層樸素線性感知器',
      '純圖神經網路（GNN）'
    ],
    answerIndex: 0,
    explanation: '大量實證研究顯示，對於結構化表格（Tabular Data）資料，GBDT 系列（XGBoost / LightGBM / CatBoost）在處理異質特徵交互作用、缺失值容忍、訓練速度與泛化表現上依然常常優於或媲美深層 MLP，是表格資料首選強基準。',
    keyTakeaway: '結構化表格資料（Tabular Data）首選最強基準家族：GBDT（XGBoost / LightGBM / CatBoost）。'
  },
  {
    id: 'L23-023',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23201',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'basic',
    stem: '在決定採用哪種機器學習學習範式時，若企業擁有「大量未經標註的歷史正常設備感測資料，以及數百筆已確認故障原因的標註紀錄」，且希望同時利用大量未標註資料提升分類邊界品質，最適合選用何種學習範式？',
    options: [
      '半監督式學習（Semi-supervised Learning）或自監督預訓練＋監督式微調',
      '純監督式學習並直接丟棄全部未標註資料',
      '完全不使用任何已標註資料的隨機猜測',
      '純規則式人工寫死門檻'
    ],
    answerIndex: 0,
    explanation: '當「標註樣本稀少昂貴，但未標註樣本極為豐富」時，半監督式學習（如 Pseudo-Labeling、Consistency Regularization）或先以大量未標註資料執行自監督表徵學習再以少量標籤微調，能最大化利用資料價值。',
    keyTakeaway: '少量有標註＋大量無標註資料 → 半監督式學習或自監督預訓練＋微調。'
  },
  {
    id: 'L23-024',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23202',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '執行 K-Means 分群演算法前，若忘記先將「年齡（18～80）」與「年所得（300,000～8,000,000）」這兩個特徵進行標準化，並且資料中又混入兩筆年所得 10 億元的異常紀錄，將發生什麼現象？',
    options: [
      '群集分群結果幾乎完全只看「年所得」而忽略「年齡」影響，且 10 億元離群值會將群心嚴重拉偏（因為 K-Means 最小化平方歐氏距離）',
      'K-Means 會自動將兩個特徵轉換為餘弦相似度並免疫離群值',
      '演算法會自動剔除那兩筆異常紀錄',
      '群心數量 k 會自動增加為 100'
    ],
    answerIndex: 0,
    explanation: 'K-Means 透過最小化群內平方距離和（Inertia / WCSS）尋找群心（平均值），因此：(1) 尺度大的特徵主導距離計算；(2) 群心（質心）對極端離群值極度敏感。使用前務必做縮放並處理離群值（或改用抗離群值的 K-Medoids / DBSCAN）。',
    keyTakeaway: 'K-Means 兩大死穴：不抗尺度差異（必縮放）＋ 不抗極端離群值（因群心採算術平均）。'
  },
  {
    id: 'L23-025',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23203',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在多類別分類（例如 10 個互斥的手寫數字類別 0～9）的神經網路輸出層，通常配置何種啟動函數與損失函數的組合最為標準？',
    options: [
      '輸出層使用 Softmax（確保 10 個類別輸出機率和為 1），搭配 Categorical / Sparse Categorical Cross-Entropy 損失函數',
      '輸出層使用 10 個獨立 ReLU 搭配 Mean Absolute Error',
      '輸出層使用單一線性恆等函數搭配 Hinged Loss',
      '輸出層不設任何神經元'
    ],
    answerIndex: 0,
    explanation: '單標籤互斥多分類任務中，Softmax 將 logits 轉為總和為 1 的機率分佈；若目標標籤為 One-Hot 向量則搭 `categorical_crossentropy`，若目標標籤為整數類別索引（0, 1, ..., 9）則搭 `sparse_categorical_crossentropy`。',
    keyTakeaway: '互斥多分類輸出層：Softmax ＋ (Sparse) Categorical Cross-Entropy；多標籤非互斥才用 Sigmoid + BCE。'
  },
  {
    id: 'L23-026',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23202',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '實務上「單純的樸素貝氏分類器（Naive Bayes）」為何在垃圾郵件過濾或超高維稀疏文本基準測試中依然極受青睞？其核心假設限制為何？',
    options: [
      '假設所有輸入特徵在給定類別條件下「彼此條件獨立」；雖然實務上詞彙間常有相依性，但簡化後參數極少、訓練推論極快且在文本高維稀疏情境表現驚人穩健',
      '假設所有輸入特徵與預測類別完全無關',
      '必須訓練至少數千層 Transformer 才能運作',
      '只能處理兩維度以內的數值特徵'
    ],
    answerIndex: 0,
    explanation: 'Naive Bayes 的「樸素（Naive）」即指條件獨立假設 P(x₁,x₂|y) = P(x₁|y)P(x₂|y)。這大幅減少了聯合機率的估計參數數量，使其計算複雜度極低、極耐小樣本與高維稀疏文本，雖然機率校準值可能偏極端，但分類排序仍常很準。',
    keyTakeaway: 'Naive Bayes 核心假設：給定類別 Y 下，各特徵 Xᵢ 彼此條件獨立；極快且耐高維稀疏。'
  },
  {
    id: 'L23-027',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23201',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在討論「非參數模型（Non-parametric Models，如 KNN、未限深決策樹）」與「參數模型（Parametric Models，如線性迴歸、邏輯迴歸）」之差異時，下列敘述何者正確？',
    options: [
      '參數模型對函數形式預先假設固定數量的參數（如權重向量 w 與截距 b），推論極快但可能因假設太強而高偏差；非參數模型不預先限定固定函數形態，模型複雜度可隨訓練資料量成長而彈性的擴張',
      '非參數模型代表程式碼中絕對不可以設定任何超參數（Hyperparameters）',
      '參數模型不需要任何訓練資料，非參數模型只需要一個參數',
      'KNN 屬於典型的線性參數模型'
    ],
    answerIndex: 0,
    explanation: '名詞澄清陷阱：「非參數模型」並不是沒有參數或超參數（如 KNN 有超參數 k），而是指「模型的結構與有效自由度不固定在預先寫死的有限個權重內，而是隨資料量成長彈性調整」。KNN 推論需比對大量樣本，因此資料量大時推論比線性參數模型慢許多。',
    keyTakeaway: '「非參數模型」≠ 沒超參數！指函數形狀不預先固定、容量可隨訓練資料規模動態擴張（如 KNN、決策樹）。'
  },
  {
    id: 'L23-028',
    subject: 'L23',
    unit: 'L232',
    indicator: 'L23203',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'hard',
    stem: '某團隊在設計多層深層神經網路分類模型時，發現模型雖然在訓練集收斂到極高準確率，但隨著批次資料分佈微幅變化（Internal Covariate Shift）訓練過程需要把學習率調得很低且極度依賴權重初始化。加入下列哪一種網路層最能穩定每層輸入分佈並允許使用較大學習率加速訓練？',
    options: [
      '批次正規化（Batch Normalization）或層正規化（Layer Normalization）',
      '在每一層後面移除所有非線性啟動函數',
      '將所有權重強制鎖死為常數 0',
      '改用單一個神經元處理所有任務'
    ],
    answerIndex: 0,
    explanation: 'Batch Normalization（CNN 常用）與 Layer Normalization（Transformer / NLP / 小 Batch 常用）在網路層之間動態將啟用值正規化並加上可學習的縮放平移參數（γ, β），能平滑損失地形（Loss Landscape），大幅提升梯度穩定性與訓練速度。',
    keyTakeaway: 'BatchNorm（視覺/大 Batch）與 LayerNorm（Transformer/序列）可穩定中間層分佈並加速收斂。'
  },

  // ================= L233 機器學習建模與參數調校 (17 Qs, 含大量 Scikit-learn / Keras 程式碼閱讀) =================
  {
    id: 'L23-029',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23301',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '在使用 Scikit-learn 進行監督式學習與特徵標準化時，為了嚴格避免測試資料統計量污染訓練過程（Data Leakage），下列哪一段程式碼的寫法是**唯一正確**的？',
    codeSnippet: `from sklearn.preprocessing import StandardScaler
scaler = StandardScaler()`,
    options: [
      `X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)`,
      `X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.fit_transform(X_test)`,
      `X_train_scaled = scaler.transform(X_train)
X_test_scaled = scaler.transform(X_test)`,
      `scaler.fit(np.vstack([X_train, X_test]))
X_train_scaled = scaler.transform(X_train)`
    ],
    answerIndex: 0,
    explanation: '對 `X_train` 呼叫 `fit_transform()` 會計算訓練集的 μ 與 σ 並轉換；對 `X_test` 只能呼叫 `transform()` 直接套用「訓練集學到的 μ 與 σ」。若對測試集再次 `fit_transform()`，或先合併兩者再 `fit`，都屬於資料洩漏與尺度錯亂。',
    keyTakeaway: 'Sklearn 防資料洩漏鐵律：訓練集 `fit_transform()`，驗證/測試集只能 `transform()`！'
  },
  {
    id: 'L23-030',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23301',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'basic',
    stem: '在處理類別比例為 90% 負類、10% 正類的不平衡二元分類資料（共 1,000 筆）時，執行下列 `train_test_split` 程式碼後，測試集 `y_test` 中約會有幾筆「正類（標籤 1）」樣本？',
    codeSnippet: `from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)`,
    options: [
      '精確維持約 20 筆（佔測試集 200 筆的 10%）',
      '必定為 100 筆（測試集正負類強制 1:1）',
      '必定為 0 筆',
      'random_state=42 會把測試集比例固定變成 42%'
    ],
    answerIndex: 0,
    explanation: '`test_size=0.2` 將 1,000 筆切出 200 筆測試集。設定 `stratify=y`（分層抽樣）會確保切分後的訓練集與測試集完全保持原資料集 `y` 的類別比例（正類 10%、負類 90%），因此 200 × 10% = 20 筆正類。`random_state=42` 僅用於固定亂數種子確保結果可重現。',
    keyTakeaway: '不平衡分類切分必加 `stratify=y` 維持各集合類別比例一致；`random_state` 確保實驗可重現。'
  },
  {
    id: 'L23-031',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23302',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '為何在 Scikit-learn 執行交叉驗證（`cross_val_score`）前，工程師習慣使用 `make_pipeline` 將 `StandardScaler()` 與 `SVC()` 封裝在一起（如程式碼 A），而非先對整個 `X` 呼叫 `StandardScaler().fit_transform(X)` 再丟進 `cross_val_score`（寫法 B）？',
    codeSnippet: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.model_selection import cross_val_score

pipe = make_pipeline(StandardScaler(), SVC(C=1.0))
scores = cross_val_score(pipe, X, y, cv=5)`,
    options: [
      '寫法 A 的 Pipeline 會在每一折（Fold）內部獨立針對該折訓練資料重新 fit 標準化參數並 transform 該折驗證集，徹底杜絕跨折驗證集的資料洩漏；寫法 B 則會提前洩漏驗證折統計量',
      '因為寫法 B 無法在 Python 中使用陣列運算',
      '因為 `make_pipeline` 會自動把 5 折交叉驗證變成 1 次隨機分割',
      '因為 `SVC` 在 Pipeline 中會自動變成決策樹'
    ],
    answerIndex: 0,
    explanation: '若在 `cross_val_score` 之前就全局做完縮放或特徵選擇，每一折的驗證資料其實早已參與了均值與標準差計算，導致交叉驗證分數虛高（Preprocessing Leakage）。`Pipeline` 確保前處理步驟嚴格在每個 CV 訓練折內擬合，是標準且安全的建模實務。',
    keyTakeaway: 'Pipeline + cross_val_score 確保每折前處理僅在訓練折 fit，徹底杜絕交叉驗證資料洩漏！'
  },
  {
    id: 'L23-032',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23304',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '請檢查下列使用 `Pipeline` 與 `GridSearchCV` 調整超參數的 Scikit-learn 程式碼，若模型在 `Pipeline` 中預設命名步驟名稱為 `\'clf\'`，請問 `param_grid` 字典鍵值的正確命名方式為何？',
    codeSnippet: `from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV

pipe = Pipeline([
    ('scaler', StandardScaler()),
    ('clf', LogisticRegression())
])
param_grid = { ??? : [0.01, 0.1, 1, 10] }
gs = GridSearchCV(pipe, param_grid, cv=5)`,
    options: [
      "'clf__C'（步驟名稱 ＋ 兩個底線 ＋ 參數名稱）",
      "'clf.C'",
      "'C'",
      "'StandardScaler_C'"
    ],
    answerIndex: 0,
    explanation: '在 Scikit-learn 的 `Pipeline` 中，要透過 `GridSearchCV` 或 `RandomizedSearchCV` 指定某個步驟底下的超參數，必須使用「步驟名稱 + 雙底線 `__` + 參數名」，本例即為 `\'clf__C\'`（單底線或點號都會拋出 ValueError）。',
    keyTakeaway: 'Pipeline 搭配 GridSearchCV 調參語法：`步驟名稱__超參數名稱`（注意是雙底線 `__`）。'
  },
  {
    id: 'L23-033',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23303',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '在 Scikit-learn 中計算二元分類混淆矩陣 `cm = confusion_matrix(y_true, y_pred)`，假設標籤 `0` 為負類、`1` 為正類，執行後印出矩陣 `[[85, 5], [10, 20]]`。請問該模型的 Precision（精確率）與 Recall（召回率）分別為何？',
    codeSnippet: `from sklearn.metrics import confusion_matrix
cm = confusion_matrix(y_true, y_pred)
print(cm)
# 輸出:
# [[85  5]
#  [10 20]]`,
    options: [
      'Precision = 20 / 25 = 0.80；Recall = 20 / 30 ≈ 0.67',
      'Precision = 20 / 30 ≈ 0.67；Recall = 20 / 25 = 0.80',
      'Precision = 85 / 95 ≈ 0.89；Recall = 85 / 90 ≈ 0.94',
      'Precision = 105 / 120 = 0.875；Recall = 5 / 25 = 0.20'
    ],
    answerIndex: 0,
    explanation: 'Scikit-learn 的 `confusion_matrix` 列（Row）代表真實標籤、行（Column）代表預測標籤，升冪排列 [0, 1]：第 0 列 [TN=85, FP=5]，第 1 列 [FN=10, TP=20]。故 Precision = TP/(TP+FP) = 20/(20+5) = 0.80；Recall = TP/(TP+FN) = 20/(20+10) ≈ 0.67。',
    keyTakeaway: 'Sklearn confusion_matrix 格局：[[TN, FP], [FN, TP]]；Precision = TP/(TP+FP)，Recall = TP/(TP+FN)。'
  },
  {
    id: 'L23-034',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23303',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '工程師要使用 Scikit-learn 計算二元分類模型的 ROC-AUC 分數，下列哪一段呼叫方式才能正確計算出真實的 ROC 曲線下面積？',
    codeSnippet: `from sklearn.metrics import roc_auc_score
# model 已訓練完成，y_test 為真實 0/1 標籤`,
    options: [
      `y_prob = model.predict_proba(X_test)[:, 1]
auc = roc_auc_score(y_test, y_prob)`,
      `y_pred = model.predict(X_test)
auc = roc_auc_score(y_test, y_pred)`,
      `auc = roc_auc_score(X_test, y_test)`,
      `y_prob = model.predict_proba(X_test)[:, 0]
auc = roc_auc_score(y_test, y_prob)`
    ],
    answerIndex: 0,
    explanation: 'ROC 曲線需要掃描不同分類門檻（Threshold）下的 TPR 與 FPR，因此 `roc_auc_score` 第二個參數必須傳入連續的「正類預測機率或決策分數」（如 `predict_proba(X_test)[:, 1]`）。若誤傳離散 0/1 的 `predict()` 只會畫出單一折點；若誤取第 0 欄（負類機率）會算出 `1 - AUC` 顛倒結果。',
    keyTakeaway: 'roc_auc_score 須傳入「正類連續機率 `predict_proba(X)[:, 1]`」，不可傳 hard labels `predict(X)`！'
  },
  {
    id: 'L23-035',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23302',
    source: 'extended',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '閱讀下列 Scikit-learn 特徵工程管線 `ColumnTransformer` 程式碼，若 `X` 共有 3 個數值欄 (`num_cols`) 與 1 個含 4 個相異城市的類別欄 (`cat_cols`)，經轉換後的輸出矩陣總共有幾個欄位？',
    codeSnippet: `from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder

ct = ColumnTransformer([
    ('num', StandardScaler(), ['age', 'income', 'tenure']),
    ('cat', OneHotEncoder(sparse_output=False), ['city'])
], remainder='drop')
X_trans = ct.fit_transform(X)`,
    options: [
      '7 個欄位（3 個標準化數值欄 + 4 個 One-Hot 城市欄）',
      '4 個欄位',
      '3 個欄位',
      '12 個欄位'
    ],
    answerIndex: 0,
    explanation: '`ColumnTransformer` 分別對 3 個數值欄位做標準化（仍為 3 欄），並對有 4 個相異城市的類別欄做無 `drop` 參數的 `OneHotEncoder`（產生 4 個二元指標欄），其餘未列出欄位依 `remainder=\'drop\'` 捨棄，故合併輸出 3 + 4 = 7 欄。',
    keyTakeaway: 'ColumnTransformer 可針對數值與類別異質欄位平行套用不同轉換器後自動水平拼接，與 Pipeline 整合防洩漏。'
  },
  {
    id: 'L23-036',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23304',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '閱讀下列 Scikit-learn 正則化迴歸程式碼，若輸入資料共有 50 個特徵且其中 40 個實際上是與目標無關的純雜訊特徵，比較 `model_a`（Ridge）與 `model_b`（Lasso）訓練後的權重係數 `.coef_`，下列現象何者最常發生？',
    codeSnippet: `from sklearn.linear_model import Ridge, Lasso

model_a = Ridge(alpha=1.0).fit(X_train, y_train)
model_b = Lasso(alpha=0.1).fit(X_train, y_train)`,
    options: [
      '`model_b`（Lasso / L1 正則化）傾向將多數無關雜訊特徵的係數精確壓縮為 0，產生具備特徵選擇效果的稀疏模型；`model_a`（Ridge / L2）則將係數縮小接近 0 但極少精確等於 0',
      '`model_a`（Ridge）會把所有係數精確變成 0',
      '`model_b`（Lasso）會把 alpha 越調越大讓過擬合更嚴重',
      '兩者在任何情況下產生的係數皆保證完全相等'
    ],
    answerIndex: 0,
    explanation: 'L1 正則化（Lasso）在原點有尖角（菱形約束域），解容易落在座標軸上使部分權重精確等於 `0.0`，兼具稀疏化與自動特徵選擇功能；L2 正則化（Ridge）為圓形平滑約束，會均勻縮減共線性與大權重但通常保留非零小數值。',
    keyTakeaway: 'L1 (Lasso) 權重歸零變稀疏（可做特徵選取）；L2 (Ridge) 權重縮小不歸零（抗共線性）。'
  },
  {
    id: 'L23-037',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23303',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '某團隊建置「明日工廠用電量預測」時間序列迴歸模型。請問在程式碼中應該使用下列哪一種驗證分割器，才能防止模型偷窺未來數天的趨勢導致評估指標過度樂觀？',
    codeSnippet: `from sklearn.model_selection import KFold, StratifiedKFold, TimeSeriesSplit
# X 依照日期時間由舊到新排序`,
    options: [
      '使用 `TimeSeriesSplit`，確保每一折驗證集的時間點嚴格晚於該折訓練集（擴張或滾動視窗驗證）',
      '使用 `KFold(shuffle=True)` 隨機打散所有日期',
      '使用 `StratifiedKFold(shuffle=True)`',
      '完全不做切分，直接回報訓練集 R²'
    ],
    answerIndex: 0,
    explanation: '時間序列具前後時間相依性與趨勢性。若使用隨機打散的 `KFold(shuffle=True)`，模型會用「週五與週日的資料去預測週六（Look-ahead Bias / 未來資訊洩漏）」，現實上根本不可能拿後天資料預測明天。`TimeSeriesSplit` 嚴格保持訓練集在過去、驗證集在未來。',
    keyTakeaway: '時間序列驗證嚴禁隨機 Shuffle K-Fold，必須用 `TimeSeriesSplit`（滾動/擴張時間視窗）。'
  },
  {
    id: 'L23-038',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23302',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '閱讀下列 TensorFlow / Keras 深度學習二元分類模型建置程式碼，哪一個細節設定符合該架構？',
    codeSnippet: `from tensorflow.keras import Sequential
from tensorflow.keras.layers import Dense, Dropout

model = Sequential([
    Dense(64, activation='relu', input_shape=(20,)),
    Dropout(0.3),
    Dense(1, activation='sigmoid')
])
model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])`,
    options: [
      '輸入特徵為 20 維、隱藏層含 Dropout 正則化（隨機丟棄 30% 神經元防過擬合）、輸出 1 個介於 0~1 的機率值並搭配對應二元交叉熵損失函數，設定完全正確',
      '二元分類最後一層的 Dense(1) 應該改用 `softmax` 才會輸出介於 0~1 的機率',
      '`Dropout(0.3)` 在推論預測（`model.predict`）階段依然會繼續隨機關閉 30% 神經元',
      '此模型共接收 64 維原始輸入特徵'
    ],
    answerIndex: 0,
    explanation: '程式碼各項匹配完全正確：20 維特徵入 `Dense(64, relu)` → 訓練時隨機丟棄 30% 防共適應過擬合（推論階段 Dropout 自動關閉並按比例縮放）→ 二元輸出 `Dense(1, sigmoid)` 搭 `binary_crossentropy`。注意：單一神經元若套 `softmax` 輸出永遠恆為 1.0！',
    keyTakeaway: 'Keras 二元分類標配：`Dense(1, sigmoid)` + `binary_crossentropy`；推論階段 Dropout 會自動停用。'
  },
  {
    id: 'L23-039',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23302',
    source: 'extended',
    questionType: 'code',
    difficulty: 'hard',
    stem: '團隊使用 Keras 建立「商品 5 大類分類模型」，標籤 `y_train` 為整數陣列 `array([0, 2, 4, 1, ...])`（未經 One-Hot 編碼）。若編譯模型如下列所示，將會發生什麼狀況？',
    codeSnippet: `model = Sequential([
    Dense(32, activation='relu', input_shape=(16,)),
    Dense(5, activation='softmax')
])
model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])
model.fit(X_train, y_train, epochs=10)`,
    options: [
      '訓練時因形狀不匹配而拋出錯誤（`categorical_crossentropy` 期望 One-Hot 形狀 `(N, 5)`，而整數標籤 `(N,)` 應改用 `sparse_categorical_crossentropy`）',
      '執行完全正常且自動辨識整數標籤',
      '模型會自動將 5 個輸出類別縮減為 2 類',
      '應改用 `mean_squared_error` 損失函數即可'
    ],
    answerIndex: 0,
    explanation: 'Keras 高頻程式題：`categorical_crossentropy` 要求標籤為 One-Hot 二維矩陣 `(batch_size, num_classes)`；若標籤是整數類別索引 `[0, 1, 2, 3, 4]`，必須使用 `sparse_categorical_crossentropy`（或先以 `to_categorical(y_train)` 轉為 One-Hot）。',
    keyTakeaway: '標籤為整數索引 (0,1,2..) → `sparse_categorical_crossentropy`；標籤為 One-Hot 向量 → `categorical_crossentropy`。'
  },
  {
    id: 'L23-040',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23303',
    source: 'extended',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '在評估極度不平衡的多類別分類問題（A 類 900 筆、B 類 50 筆、C 類 50 筆）時，工程師希望三個類別「無論樣本數多寡，在最終總分裡享有完全同等的話語權」，以免少數類表現爛被大類別掩蓋。在 `f1_score` 函式中應該傳入哪一個 `average` 參數？',
    codeSnippet: `from sklearn.metrics import f1_score
score = f1_score(y_true, y_pred, average=???)`,
    options: [
      "`average='macro'`（先算出 A、B、C 三類各自 F1 再取簡單算術平均）",
      "`average='weighted'`（依各類別樣本數佔比加權平均）",
      "`average='micro'`（全域總 TP/FP/FN 直接合併計算，多分類單標籤下等價於整體 Accuracy）",
      "`average='binary'`"
    ],
    answerIndex: 0,
    explanation: '`macro` 平均將每一類別視為同等重要（(F1_A + F1_B + F1_C)/3），若少數類 B、C 表現極差會立即拉低 Macro-F1；而 `weighted` 與 `micro` 皆受 900 筆的大類別 A 主導。',
    keyTakeaway: '看重少數類公平表現 → `average="macro"`；依樣本比例反映總體貢獻 → `weighted` / `micro`。'
  },
  {
    id: 'L23-041',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23304',
    source: 'extended',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '閱讀下列 Scikit-learn 主成分分析（PCA）程式碼，其中參數 `n_components=0.95`（介於 0 與 1 之間的浮點數）代表什麼意義？',
    codeSnippet: `from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

X_scaled = StandardScaler().fit_transform(X_train)
pca = PCA(n_components=0.95)
X_reduced = pca.fit_transform(X_scaled)`,
    options: [
      '自動保留足夠多的主成分數量，使其「累積解釋變異比例（Explained Variance Ratio）」至少達到 95%',
      '固定只保留 95 個主成分維度',
      '隨機丟棄訓練集中 95% 的樣本列數',
      '強制讓特徵彼此的相關係數等於 0.95'
    ],
    answerIndex: 0,
    explanation: '在 Scikit-learn 的 `PCA` 中，當 `n_components` 傳入大於 1 的整數（如 10）表示指定保留維度數；當傳入 `(0, 1)` 浮點數（如 `0.95`）時，代表自動選擇能解釋至少 95% 總變異量的最小主成分個數。',
    keyTakeaway: 'PCA(n_components=0.95) 浮點數語法：自動取能涵蓋 ≥ 95% 累積解釋變異量的最小維度數。'
  },
  {
    id: 'L23-042',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23303',
    source: 'extended',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '某團隊在訓練 XGBoost 梯度提升樹模型時加入如下列之早停（Early Stopping）設定，主要作用為何？',
    codeSnippet: `model.fit(
    X_train, y_train,
    eval_set=[(X_val, y_val)],
    early_stopping_rounds=20,
    verbose=False
)`,
    options: [
      '若驗證集 `X_val` 的評估損失連續 20 輪迭代都沒有進一步改善，即自動提早終止訓練以防止模型在後期過度擬合訓練集',
      '強制模型至少訓練 20,000 棵樹才准停止',
      '訓練開始後第 20 秒強制切斷電源',
      '用來在訓練過程中刪除 20% 的測試集樣本'
    ],
    answerIndex: 0,
    explanation: '早停法（Early Stopping）是一種高效且實用的正則化策略：持續監控獨立驗證集（不可用測試集！）的誤差，一旦驗證指標在連續 patience 輪內不降反升（開始過擬合），便停下並回滾至最佳輪次的權重。',
    keyTakeaway: 'Early Stopping：監控「驗證集」若連續 N 輪無改善即止步，防止後期過擬合並省時。'
  },
  {
    id: 'L23-043',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23303',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '面對正類極少（僅佔 0.2%）的極度不平衡信用卡盜刷偵測資料集時，某工程師評估兩個候選模型：兩者都算出高達 0.985 的 ROC-AUC，但上線時模型甲卻製造出大量誤報警（False Positives），模型乙精準度遠勝模型甲。針對極度不平衡資料集，應改用哪一個指標更能顯著區分「少數正類抓對抓錯」的差距？',
    options: [
      'PR-AUC（Precision-Recall 曲線下面積）',
      '整體 Accuracy（準確率）',
      'True Negative Rate（特異度 Specificity）',
      '訓練時間長短'
    ],
    answerIndex: 0,
    explanation: 'ROC 曲線橫軸是 FPR = FP / (FP + TN)。當負類（TN）高達 99.8% 時，即使出現數千筆誤報（FP），龐大的分母仍讓 FPR 看起來微不足道，使 ROC-AUC 顯得過度樂觀。PR-AUC 的縱軸為 Precision = TP / (TP + FP)，不依賴龐大的 TN，能極為敏銳地揭露少數正類上的誤報差異。',
    keyTakeaway: '極度不平衡（正類極稀少且關注正類品質）：PR-AUC 遠比 ROC-AUC 與 Accuracy 更具鑑別度！'
  },
  {
    id: 'L23-044',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23303',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '在房價預測迴歸任務中，業務部門特別在意「不能出現把一棟實際 5,000 萬豪宅錯估成 1,000 萬的巨大離群誤差」，但同時希望評估指標單位能保持跟房價相同的「萬元」，而非平方後的「萬元²」。下列哪一個迴歸評估指標最符合業務要求？',
    options: [
      'RMSE（均方根誤差，Root Mean Squared Error）',
      'MAE（平均絕對誤差）',
      '決定係數 R²（Coefficient of Determination）',
      'Log-Loss'
    ],
    answerIndex: 0,
    explanation: 'MSE 雖放大懲罰大誤差，但單位是目標值的平方；RMSE 對 MSE 開根號後，既保留了「對大誤差敏感懲罰（平方放大）」的特性，又將單位還原回與原始目標一致的「萬元」。相對地，MAE 對所有誤差採線性一次方懲罰，對極端大誤差沒那麼敏感。',
    keyTakeaway: '需重罰大誤差且保留原始單位 → RMSE；需抗離群值穩健衡量平均偏差 → MAE。'
  },
  {
    id: 'L23-045',
    subject: 'L23',
    unit: 'L233',
    indicator: 'L23304',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '當深度學習或 GBDT 模型有多達 8 個超參數需要調校且每次訓練需花費 30 分鐘時，比較網格搜尋（Grid Search）、隨機搜尋（Random Search）與貝氏最佳化（Bayesian Optimization），下列實務建議何者正確？',
    options: [
      '網格搜尋會隨維度呈指數爆炸且大量浪費預算在無關超參數組合上；隨機搜尋或貝氏最佳化（利用歷史評估先驗動態挑選下一組最有潛力點）在有限運算預算下效率遠高於網格搜尋',
      '網格搜尋永遠在任何維度下都比貝氏最佳化快十倍',
      '貝氏最佳化會將所有超參數強制設為完全相同的數字',
      '超參數應該直接透過檢查測試集表現反覆手動調整直到測試集 100% 正確'
    ],
    answerIndex: 0,
    explanation: 'Grid Search 受維度災難限制，且當只有少數超參數真正重要時會重複測試無意義的組合；Bergstra & Bengio 研究證明 Random Search 相同次數下能探索更廣的有效超參數空間；Bayesian Optimization（如 Optuna/Hyperopt TPE）進一步依據過去試驗結果建構代理模型聰明採樣，最省昂貴訓練算力。注意：調參必須看驗證集而非測試集！',
    keyTakeaway: '多超參數昂貴模型調參首選：貝氏最佳化（Optuna）或 Random Search，優於窮舉 Grid Search。'
  },

  // ================= L234 機器學習治理 (10 Qs) =================
  {
    id: 'L23-046',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23401',
    source: 'official-style',
    questionType: 'governance',
    difficulty: 'intermediate',
    stem: '某區域醫院聯盟希望共同訓練一個高準確率的罕見疾病影像辨識模型，但受限於個資保護法規，各家醫院的病患原始 X 光影像與病歷資料「絕對不能離開自家機房集中彙整」。下列哪一種機器學習架構最能符合此隱私合規需求？',
    options: [
      '聯邦學習（Federated Learning），各醫院在本地端各自訓練並只加密上傳模型權重或梯度更新至中央伺服器聚合，原始病歷影像完全不離院',
      '將所有病患影像打包放在公開雲端硬碟共享連結',
      '要求每家醫院將病患影像列印寄給中央機構集中掃描',
      '放棄使用任何機器學習，只靠猜測'
    ],
    answerIndex: 0,
    explanation: '聯邦學習（Federated Learning，如 FedAvg）實現「資料不動、模型動」的分散式協作範式：各參與端僅用本地私密資料更新模型參數，只交換參數/梯度（實務常結合安全聚合 Secure Aggregation 與差分隱私防止從梯度反推原圖），滿足跨機構合作與資料主權雙重需求。',
    keyTakeaway: '原始資料不出機房卻要跨機構聯合建模 → 聯邦學習（Federated Learning）。'
  },
  {
    id: 'L23-047',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23401',
    source: 'official-style',
    questionType: 'governance',
    difficulty: 'hard',
    stem: '某自動駕駛廠商對外提供路牌辨識推論 API，研究人員發現只要在實體「STOP 停止標誌」上貼上幾張經過精密計算、人類肉眼看起來幾乎像無害塗鴉的微小貼紙，模型就會以 99% 高信心度將該標誌誤判為「限速 80 公里」。這種在推論階段蓄意擾動輸入以欺騙模型的攻擊手法稱為何者？',
    options: [
      '對抗性樣本攻擊 / 逃避攻擊（Adversarial Example / Evasion Attack）',
      '資料投毒攻擊（Data Poisoning Attack）',
      '梯度爆炸',
      '模型過度正則化'
    ],
    answerIndex: 0,
    explanation: 'ML 安全攻擊三大類別：(1) 逃避攻擊 / 對抗樣本（Evasion / Adversarial Attack）：在「推論階段」對輸入加入微小特定擾動欺騙模型（常見防禦為對抗訓練 Adversarial Training）；(2) 資料投毒（Data Poisoning）：在「訓練階段」污染訓練集植入後門；(3) 隱私竊取（Membership Inference / Model Inversion）：反推訓練成員或機密特徵。',
    keyTakeaway: '推論階段微擾輸入欺騙模型 → Evasion / Adversarial Attack；訓練階段下毒植入後門 → Data Poisoning。'
  },
  {
    id: 'L23-048',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23401',
    source: 'extended',
    questionType: 'governance',
    difficulty: 'hard',
    stem: '當一個臨床預測模型在過度擬合的狀態下被開放給外部查詢機率信心度時，攻擊者反覆輸入病患資料並根據模型輸出的異常高信心分數，成功判斷出「某位特定名人曾經被納入該模型的訓練資料集中（進而暴露該名人曾確診敏感疾病）」。此種隱私攻擊屬於何者？',
    options: [
      '成員推論攻擊（Membership Inference Attack, MIA）',
      '對抗貼紙物理攻擊',
      '硬體側通道功耗攻擊',
      '交叉驗證資料切分'
    ],
    answerIndex: 0,
    explanation: '成員推論攻擊（Membership Inference Attack）目標是判斷某筆特定資料點是否曾出現於模型的訓練集中。過擬合（模型在訓練樣本上信心遠高於未見過樣本）是 MIA 最大溫床；防禦手段包含降低過擬合（正則化/早停）以及套用差分隱私隨機梯度下降（DP-SGD）。',
    keyTakeaway: '判斷「某人是否在訓練集中」→ 成員推論攻擊（MIA）；過擬合會放大風險，可用正則化與 DP-SGD 防護。'
  },
  {
    id: 'L23-049',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23402',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '某銀行開發 AI 信用貸款審核模型時，為了遵循法規已明確將「性別」與「種族」等受保護敏感欄位從訓練特徵中徹底刪除，但上線稽核後卻發現模型核貸通過率依然對特定族群產生系統性不合理差異。導致此現象的最常見技術原因為何？',
    options: [
      '存在「代理歧視（Proxy Discrimination）」：保留的其他欄位（如郵遞區號、消費商店類別、就讀學校或特定活動紀錄）與被刪除的敏感屬性高度相關，使模型間接重建了偏見',
      '因為模型在沒有性別欄位時會隨機生成錯誤性別',
      '因為使用了 StandardScaler 縮放收入特徵',
      '因為測試集佔比設為 20%'
    ],
    answerIndex: 0,
    explanation: '單純採取「不知情公平（Fairness Through Unawareness，僅刪除敏感欄位）」在實務上往往無效，因為其他看似中立的特徵（如居住地區/郵遞區號、特定社團/消費偏好）可能作為敏感屬性的代理變數（Proxy）。必須主動測量群體公平性指標並搭配前處理/中處理/後處理去偏（Debiasing）機制。',
    keyTakeaway: '只刪敏感欄位（Fairness Through Unawareness）不夠！須防高度相關特徵造成的「代理歧視（Proxy Discrimination）」。'
  },
  {
    id: 'L23-050',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23402',
    source: 'official-style',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '某金融機構希望向被 AI 模型拒絕房貸的「單一特定申貸客戶」清楚說明：「為何系統本次拒絕您的申請？（例如：負債所得比過高貢獻 -0.35 分、近期聯徵查詢次數過多貢獻 -0.18 分）」。在可解釋性 AI（XAI）工具中，下列何者最適合提供具理論公平保證的「單筆預測局部歸因解釋（Local Explanation）」？',
    options: [
      'SHAP（Shapley Additive exPlanations）或 LIME（局部可解釋模型無關解釋）',
      '僅輸出整個模型在訓練集上的全體平均準確率（Global Accuracy）',
      'K-Means 群集數目手肘圖',
      '模型權重檔的 SHA-256 雜湊碼'
    ],
    answerIndex: 0,
    explanation: '全域特徵重要度只能回答「整個模型平均最看重哪幾個欄位」，無法向特定拒絕戶解釋「他個人這次被拒的各特徵正負推力貢獻」。SHAP 源自賽局理論 Shapley Value，具備局部準確與一致性數學保證，可精準拆解單筆預測中每個特徵把機率往核准或拒絕推了多少；LIME 則透過在該樣本鄰域擬合簡單線性代理模型提供局部解釋。',
    keyTakeaway: '單筆個案決策解釋（Local XAI）首選 SHAP（賽局 Shapley 值）或 LIME（局部代理模型）。'
  },
  {
    id: 'L23-051',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23402',
    source: 'extended',
    questionType: 'governance',
    difficulty: 'hard',
    stem: '某科技公司直接拿過去 10 年內部高階工程師晉升歷史資料訓練人資履歷篩選模型，結果模型學會「自動扣減女性與曾參加女子學院社團應徵者分數」，主因在於過去十年間公司高階職位原本就由男性佔 90%。這顯示演算法偏見最常見的來源之一為何？',
    options: [
      '歷史偏見（Historical Bias）：訓練資料真實反映了社會或組織過往的不平等現象，模型忠實學習並自動化複製甚至放大了歷史歧視',
      '硬體浮點數四捨五入誤差',
      '資料集筆數太少導致常態分佈變成卜瓦松分佈',
      '模型過度使用交叉驗證'
    ],
    answerIndex: 0,
    explanation: '資料本身即使客觀真實紀錄了過去人事結果，若歷史決策本身存在性別或族群結構性不平等（Historical Bias），未經介入調整就直接訓練模型，AI 會將「過去的偏見」包裝成看似客觀的「演算法分數」持續延續。',
    keyTakeaway: '歷史偏見（Historical Bias）：即使資料真實無誤，若過去決策本身不公，模型仍會學會並複製歧視。'
  },
  {
    id: 'L23-052',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23402',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'hard',
    stem: '在模型公平性衡量指標中，關於「人口統計均等（Demographic Parity）」與「均等機會（Equal Opportunity）」的比較，下列敘述何者正確？',
    options: [
      '人口統計均等要求不同群體獲得正預測（如錄取或核貸）的整體比率相同；均等機會則要求在「實際符合資格（真實 Y=1）」的前提下，不同群體被正確核准的真陽性率（TPR / Recall）一致',
      '人口統計均等與均等機會在任何基礎比率不相等的情況下都能 100% 同時滿足',
      '均等機會只檢查負類被誤判的比例，完全不管真陽性率',
      '模型公平性指標只適用於無監督分群，不能用於二元分類'
    ],
    answerIndex: 0,
    explanation: '公平性有不同數學定義且彼此常存在不可能三角權衡（Chouldechova / Kleinberg 定理）：Demographic Parity 看重 P(Ŷ=1 | A=0) = P(Ŷ=1 | A=1)（不論資格總通過率一致）；Equal Opportunity 看重 P(Ŷ=1 | Y=1, A=0) = P(Ŷ=1 | Y=1, A=1)（同樣真正優秀的人獲得相等通過率）。',
    keyTakeaway: '人口統計均等＝整體正預測率相同；均等機會＝真合格者（Y=1）的 Recall（TPR）在各群體相同。'
  },
  {
    id: 'L23-053',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23401',
    source: 'extended',
    questionType: 'governance',
    difficulty: 'intermediate',
    stem: '某研究人員從開源社群下載了一個不知來源的預訓練影像模型權重檔，結果該模型在一般影像辨識上正常，但只要畫面右下角出現特定一塊 5×5 像素黃色方塊（觸發器 Trigger），就會無條件把「禁止進入」識別為「歡迎通行」。這類於模型訓練階段預埋特定隱藏觸發機制的資安威脅稱為何者？',
    options: [
      '後門攻擊 / 木馬模型攻擊（Backdoor / Trojan Attack via Data/Model Poisoning）',
      '貝氏最佳化收斂',
      '資料漂移監控',
      '特徵標準化溢位'
    ],
    answerIndex: 0,
    explanation: '攻擊者透過在訓練資料摻入帶特定觸發圖案並改標目標類別的投毒樣本，或直接篡改發布的預訓練模型權重，使模型在正常樣本表現無異、但遇到特定 Trigger 時立刻執行惡意錯誤分類，稱為後門攻擊（Backdoor Attack）。來源不明模型權重與序列化格式（如 Pickle 反序列化風險）亦須納入 AI 供應鏈安全檢查（如改用 Safetensors）。',
    keyTakeaway: '特定觸發圖案才發作的隱藏錯誤決策 → Backdoor / Poisoning 攻擊；應重視模型供應鏈安全與格式（如 Safetensors）。'
  },
  {
    id: 'L23-054',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23402',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '在改善演算法偏見（Bias Mitigation）的工程流程中，若模型已經訓練完成且因商業系統限制無法重新修改模型架構重訓，工程師仍能在最終輸出階段為不同弱勢與優勢群體分別校準決策門檻（Threshold Adjustment），以達成較公平的真陽性率或通過率。此做法屬於哪一類去偏技術？',
    options: [
      '後處理去偏（Post-processing Mitigation）',
      '前處理去偏（Pre-processing Mitigation）',
      '訓練中約束優化（In-processing Mitigation）',
      '隨機刪除測試集資料'
    ],
    answerIndex: 0,
    explanation: '去偏策略依生命週期階段分為三類：(1) Pre-processing：重取樣或調整樣本權重改善資料分佈；(2) In-processing：將公平性懲罰項直接加入訓練損失函數（Adversarial Debiasing）；(3) Post-processing：不重訓模型，針對預測機率分數進行群組差異門檻校準（如 Reject Option / Equalized Odds Post-processing）。',
    keyTakeaway: '不改模型權重，僅於推論輸出端依群體調整決策門檻 → 後處理去偏（Post-processing）。'
  },
  {
    id: 'L23-055',
    subject: 'L23',
    unit: 'L234',
    indicator: 'L23401',
    source: 'extended',
    questionType: 'governance',
    difficulty: 'basic',
    stem: '為了落實負責任的機器學習治理與透明溝通，Google 與產業界廣泛提倡隨每個正式發布模型附上一份結構化文件，完整記載該模型的適用範圍、訓練資料來源、各人口統計子群體（Subgroup）的誤差表現、已知限制與倫理考量。該份標準模型文件稱為何者？',
    options: [
      '模型卡（Model Cards，常搭配資料集表單 Datasheets for Datasets）',
      '資料庫關聯圖（ER Diagram）',
      '軟體使用者最終授權協議（EULA）',
      '硬體保固卡'
    ],
    answerIndex: 0,
    explanation: 'Model Cards（模型卡，Mitchell et al. 提出）是 ML 治理與透明度實務核心規範，記錄模型架構、預期使用場景、不建議使用場景（Out-of-scope）、訓練/評估資料特性與跨子群體（年齡/性別/光線條件）之分層效能表現，防止模型被誤用在高風險不適配情境。',
    keyTakeaway: 'Model Cards（模型卡）＋ Datasheets for Datasets（資料集說明書）是記錄模型適用範圍與跨族群效能標準文件。'
  }
];
