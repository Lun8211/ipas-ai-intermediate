import type { Question } from '../types/ipas';

export const L22_QUESTIONS: Question[] = [
  // ================= L221 機率統計基礎 (15 Qs) =================
  {
    id: 'L22-001',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22101',
    source: 'official-style',
    questionType: 'concept',
    difficulty: 'basic',
    stem: '某電商網站統計單筆訂單金額分佈時，發現大多數訂單集中在 500～1,500 元之間，但有極少數企業大宗採購金額高達數十萬元，呈現明顯「右偏分佈（正偏態，Right-skewed）」。關於此資料集之集中趨勢指標關係，下列何者通常成立？',
    options: [
      '平均數（Mean）< 中位數（Median）< 眾數（Mode）',
      '平均數（Mean）> 中位數（Median）> 眾數（Mode）',
      '平均數、中位數與眾數必然完全相等',
      '標準差必定為負值'
    ],
    answerIndex: 1,
    explanation: '在典型單峰右偏（正偏態）分佈中，少數極大離群值會將「平均數」往右（較大方向）拉扯，而眾數位於最高峰最左側、中位數居於中間，故常見大小關係為：平均數 > 中位數 > 眾數。此時以「中位數」與「IQR」描述典型消費水準較不易受極端大單扭曲。',
    keyTakeaway: '右偏（長尾在右）：Mean > Median > Mode；偏態資料宜優先看中位數與 IQR。'
  },
  {
    id: 'L22-002',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22101',
    source: 'official-style',
    questionType: 'calculation',
    difficulty: 'intermediate',
    stem: '分析某工廠每日機台溫度紀錄時，計算出第一四分位數 Q1 = 60°C，第三四分位數 Q3 = 72°C。依盒鬚圖（Box Plot）常見的 Tukey 四分位距準則，下列哪一個溫度讀數會被判定為上界極端離群值（Outlier）？',
    options: [
      '84°C',
      '88°C',
      '90°C',
      '95°C'
    ],
    answerIndex: 3,
    explanation: '四分位距 IQR = Q3 - Q1 = 72 - 60 = 12°C。上界異常值門檻 = Q3 + 1.5 × IQR = 72 + 1.5 × 12 = 72 + 18 = 90°C。嚴格大於上界 90°C 者（本題選項中僅 95°C > 90°C）會被標記為極端離群值；90°C 本身剛好落在邊界上。',
    keyTakeaway: '盒鬚圖離群值界線：IQR = Q3 - Q1；下界 = Q1 - 1.5×IQR，上界 = Q3 + 1.5×IQR。'
  },
  {
    id: 'L22-003',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22101',
    source: 'extended',
    questionType: 'calculation',
    difficulty: 'basic',
    stem: '某次全體員工資訊素養測驗分數呈常態分佈，母體平均數為 70 分、標準差為 10 分。若員工小陳考取 85 分，請問小陳該次測驗的 Z-score（標準化分數）為何？',
    options: [
      '-1.5',
      '1.0',
      '1.5',
      '2.0'
    ],
    answerIndex: 2,
    explanation: 'Z-score 定義為 (觀察值 - 平均數) / 標準差 = (85 - 70) / 10 = 15 / 10 = +1.5，表示小陳的分數高於平均數 1.5 個標準差。',
    keyTakeaway: 'Z = (X - μ) / σ，衡量樣本距離平均值幾個標準差，可用於跨尺度特徵比較。'
  },
  {
    id: 'L22-004',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22102',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '某客服中心觀察到電話進線事件彼此獨立，平均每分鐘穩定湧入 4 通來電。若資料科學家欲建模計算「下一分鐘恰好湧入 6 通來電」的發生機率，下列哪一種機率分佈模型最為適用？',
    options: [
      '卜瓦松分佈（Poisson Distribution）',
      '均勻分佈（Uniform Distribution）',
      '卡方分佈（Chi-Square Distribution）',
      'F 分佈（F-Distribution）'
    ],
    answerIndex: 0,
    explanation: '卜瓦松分佈專門描述「在固定時間區間或空間範圍內，獨立稀有/隨機事件發生次數（離散計數 0, 1, 2, ...）」的機率分佈，其唯一關鍵參數為平均發生率 λ（本例 λ = 4 通/分鐘）。',
    keyTakeaway: '固定時間/空間內的獨立計數事件次數（來電數、網站錯誤數）→ 卜瓦松分佈（Poisson）。'
  },
  {
    id: 'L22-005',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22102',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'basic',
    stem: '在生產品質抽檢時，每次抽樣產品僅有「合格」或「不合格」兩種互斥結果，且各次抽樣彼此獨立、不良率固定為 p。若總共獨立抽檢 100 件樣本，欲描述「其中恰好出現 k 件不良品」的機率分佈，應採用下列何者？',
    options: [
      '二項式分佈（Binomial Distribution）',
      '指數分佈（Exponential Distribution）',
      '對數常態分佈（Log-Normal Distribution）',
      '學生 t 分佈（Student’s t-Distribution）'
    ],
    answerIndex: 0,
    explanation: '固定次數 n 次獨立伯努利試驗（每次僅有成功/失敗兩種結果且機率 p 固定），計算成功次數 X 的分佈即為二項式分佈 Binomial(n, p)。指數分佈則常用於連續時間的「等待下一事件間隔」。',
    keyTakeaway: 'n 次獨立是非題的成功次數 → 二項式分佈；兩事件之間連續等待時間 → 指數分佈。'
  },
  {
    id: 'L22-006',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22103',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '某電子商務平台進行首頁改版 A/B 測試，欲檢定「新版藍色按鈕的購買轉換率（%）是否顯著高於舊版橘色按鈕」，將進站訪客隨機分派為兩組（每組各 5,000 人）並記錄各自是否完成下單。請問最適合使用下列哪一種統計假設檢定方法？',
    options: [
      '雙樣本比例 Z 檢定（Two-Proportion Z-Test）',
      '成對樣本 t 檢定（Paired t-Test）',
      '單因子變異數分析（One-Way ANOVA）',
      '線性迴歸斜率 Durbin-Watson 檢定'
    ],
    answerIndex: 0,
    explanation: '比較兩個獨立群組的「比例 / 比率（例如點擊率 CTR、轉換率 CVR、良率）」是否具顯著差異且樣本數夠大時，標準統計工具為雙樣本比例 Z 檢定（或等效之 2×2 卡方獨立性檢定）。',
    keyTakeaway: '兩獨立群體比較「轉換率/良率等比例指標」→ 雙樣本比例 Z 檢定。'
  },
  {
    id: 'L22-007',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22103',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '行銷部門想同時比較「A、B、C、D 四種不同促銷方案」對平均客單價的影響。若分析師直接針對這四組進行兩兩配對的 6 次獨立雙樣本 t 檢定（每次顯著水準設 α = 0.05），而不採用變異數分析（ANOVA），最主要會引發下列哪項統計問題？',
    options: [
      '會導致「型一錯誤（Type I Error，偽陽性）」的整體家族累積機率大幅膨脹',
      '會使樣本平均數變成負值',
      '會自動將所有極端值轉成零',
      '會讓檢定統計量永遠等於 1'
    ],
    answerIndex: 0,
    explanation: '對 4 組資料重複進行 C(4,2) = 6 次獨立 α=0.05 檢定，整體至少發生一次誤判拒絕虛無假設（型一錯誤）的機率會膨脹至約 1 - (0.95)^6 ≈ 26.5%。因此比較 3 組或以上平均數時應先使用 One-Way ANOVA 進行整體檢定，顯著後再做多重比較校正（如 Tukey HSD）。',
    keyTakeaway: '3 組以上平均數比較不可猛做多次 t 檢定（會膨脹 Type I Error），應改用 ANOVA。'
  },
  {
    id: 'L22-008',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22103',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '人資部門挑選同一批 40 位業務員參加「AI 輔助銷售培訓營」，並分別記錄每位業務員「受訓前一個月」與「受訓後一個月」的個人業績。若想檢定該培訓是否顯著提升業務員平均業績，最適合選用哪種檢定？',
    options: [
      '成對樣本 t 檢定（Paired Sample t-Test）',
      '卡方適合度檢定（Chi-Square Goodness-of-Fit Test）',
      '獨立雙樣本 Z 檢定',
      '主成分分析（PCA）'
    ],
    answerIndex: 0,
    explanation: '受測對象為「同一群人」在兩種時間點或處理條件下（受訓前 vs 受訓後）的連續數值量測，兩組觀測值具有相依配對關係，應採用成對樣本 t 檢定（檢定每位學員「前後差值」的平均是否異於 0）。',
    keyTakeaway: '同一批對象的「前後測 / 左右比較」連續指標 → 成對樣本 t 檢定（Paired t-Test）。'
  },
  {
    id: 'L22-009',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22103',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '分析師欲探討客戶「會員等級（金卡 / 銀卡 / 普卡）」與「最偏好的付款方式（信用卡 / 行動支付 / 貨到付款）」這兩個類別變數之間是否相互獨立（有無關聯），應選用下列哪項統計檢定？',
    options: [
      '卡方獨立性檢定（Chi-Square Test of Independence）',
      '皮爾森積差相關係數（Pearson Correlation）',
      '成對樣本 t 檢定',
      '歐氏距離聚類檢定'
    ],
    answerIndex: 0,
    explanation: '當兩個變數皆為離散的「類別型變數（Categorical Variables）」並整理成列聯表（Contingency Table）時，用來檢定兩類別分佈是否獨立的標準非母數檢定即為「卡方獨立性檢定」。',
    keyTakeaway: '兩個「類別變數」列聯表判斷是否相關/獨立 → 卡方獨立性檢定（Chi-Square）。'
  },
  {
    id: 'L22-010',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22103',
    source: 'official-style',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在統計假設檢定中，當顯著水準設定為 α = 0.05，而分析師計算出的檢定 p-value = 0.018 時，下列推論何者正確？',
    options: [
      '由於 p-value < α，因此拒絕虛無假設（H₀），支持研究結果具統計顯著性',
      '表示對立假設為真的機率必定高達 98.2%',
      '由於 p-value < 0.05，應該接受虛無假設（H₀），認定兩者無任何差異',
      '代表型二錯誤機率 β 必定為 0.018'
    ],
    answerIndex: 0,
    explanation: 'p-value 的嚴謹定義是在「虛無假設 H₀ 為真」的前提下，觀察到目前樣本或更極端結果的機率。當 p-value (0.018) < α (0.05) 時，代表若 H₀ 為真此結果極難發生，故有充分證據「拒絕 H₀」。注意 p-value 並不是「H₀ 為真的機率」或「H₁ 為真的機率」。',
    keyTakeaway: 'p < α → 拒絕 H₀（具統計顯著）；p-value 是在 H₀ 為真條件下出現極端樣本的機率。'
  },
  {
    id: 'L22-011',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22103',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'hard',
    stem: '關於統計檢定中的「型一錯誤（Type I Error, α）」與「型二錯誤（Type II Error, β）」，下列敘述何者正確？',
    options: [
      '型一錯誤是指「H₀ 實際為真卻錯誤地拒絕 H₀」（偽陽性）；若固定樣本數不變，一味調小 α 通常會導致 β 上升（檢定力 1-β 下降）',
      '型二錯誤是指「H₀ 實際為真卻拒絕 H₀」',
      '提高顯著水準 α 到 0.0001 可以同時讓型二錯誤 β 也自動變小',
      '檢定力（Statistical Power）定義為 α + β'
    ],
    answerIndex: 0,
    explanation: 'Type I Error（α）：H₀ 為真卻誤拒（抓錯好人 / 偽陽性）；Type II Error（β）：H₀ 為假卻未拒絕（放過壞人 / 漏報 / 偽陰性）。檢定力 Power = 1 - β。在樣本數 n 固定時，α 與 β 呈消長權衡；要同時壓低 α 與 β，最根本方法是「增加有效樣本數 n」。',
    keyTakeaway: 'Power = 1 - β；樣本數固定時 α 與 β 彼此權衡，增加樣本數才能雙降誤差。'
  },
  {
    id: 'L22-012',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22102',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '根據統計學中的中央極限定理（Central Limit Theorem, CLT），無論原始母體分佈呈現偏態或均勻分佈（只要母體變異數有限），當獨立隨機抽樣的樣本數 n 足夠大（實務常取 n ≥ 30）時，下列哪一個統計量的抽樣分佈會近似於常態分佈？',
    options: [
      '原始母體內每一筆個別資料點本身的分佈',
      '樣本平均數（Sample Mean）的抽樣分佈',
      '樣本中的單一最大值（Max）',
      '所有類別欄位的文字長度分佈'
    ],
    answerIndex: 1,
    explanation: '中央極限定理保證的是「多次重複抽樣所得之樣本平均數（x̄）」會隨著 n 變大而收斂至常態分佈 N(μ, σ²/n)，並不會改變原始母體資料自身的偏態形狀。這也是為何大樣本下許多平均數檢定能穩健運作的基礎。',
    keyTakeaway: '中央極限定理說的是「樣本平均數的抽樣分佈」趨近常態，而非原始資料本身變常態。'
  },
  {
    id: 'L22-013',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22101',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在進行探索性資料分析（EDA）時，分析師發現一組房屋價格資料同時存在 3 筆價值超過 5 億元的極端豪宅離群值。為了避免統計量受到這 3 筆離群值劇烈扭曲，應優先採用哪一組「中心位置 ＋ 離散程度」指標搭配描述？',
    options: [
      '算術平均數（Mean）搭配變異數（Variance）',
      '中位數（Median）搭配四分位距（IQR）',
      '幾何平均數搭配全距（Range = Max - Min）',
      '眾數搭配最大值'
    ],
    answerIndex: 1,
    explanation: '平均數、標準差、變異數與全距（Max - Min）皆對極端離群值極度敏感；中位數（50% 分位）與四分位距（IQR = Q3 - Q1）皆屬於基於排名的穩健統計量（Robust Statistics），不受極端長尾豪宅數值拉扯。',
    keyTakeaway: '抗離群值穩健統計配對：中位數（Median）＋ 四分位距（IQR）。'
  },
  {
    id: 'L22-014',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22103',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '某 A/B 測試報告指出，新版網頁按鈕使平均停留時間比舊版多出 0.4 秒，p-value = 0.002，主要原因是該測試累積了 200 萬筆超大樣本。從企業商業決策觀點解讀此結果時，最應提醒團隊注意何事？',
    options: [
      '「統計顯著性（Statistical Significance）」不等於「實務/商業顯著性（Practical Significance）」，需搭配效應量（Effect Size）與改版成本評估 0.4 秒是否值得上線',
      '只要 p-value 小於 0.01，商業營收就必然翻倍成長',
      '樣本數越大 p-value 越不準確，應該手動刪除 99.9% 的資料再重新計算',
      '代表存在嚴重的多重共線性問題'
    ],
    answerIndex: 0,
    explanation: '在大數據情境下，當樣本數 n 極大（如百萬筆）時，極微小的實際差異也能產生極低的 p-value（統計顯著），但實務上可能毫無商業價值。因此大數據分析應搭配 Effect Size（如 Cohen’s d）與預期營收貢獻評估實務意義。',
    keyTakeaway: '大數據陷阱：超大樣本會讓微小差異都 p < 0.05，須區分「統計顯著」與「商業實務顯著（Effect Size）」。'
  },
  {
    id: 'L22-015',
    subject: 'L22',
    unit: 'L221',
    indicator: 'L22102',
    source: 'extended',
    questionType: 'calculation',
    difficulty: 'intermediate',
    stem: '已知某工廠生產的精密螺栓直徑服從平均數 10.0 mm、標準差 0.2 mm 的常態分佈。依據常態分佈「68-95-99.7 經驗法則」，直徑落在 9.6 mm 至 10.4 mm 區間內的螺栓比例約佔多少？',
    options: [
      '約 68%',
      '約 95%',
      '約 99.7%',
      '約 50%'
    ],
    answerIndex: 1,
    explanation: '9.6 mm = 10.0 - 2 × 0.2；10.4 mm = 10.0 + 2 × 0.2。即距離平均數 ±2 個標準差（μ ± 2σ）的區間，根據常態分佈經驗法則，涵蓋約 95%（精確為 95.45%）的觀測值。',
    keyTakeaway: '常態經驗法則：±1σ ≈ 68%，±2σ ≈ 95%，±3σ ≈ 99.7%。'
  },

  // ================= L222 大數據處理技術 (16 Qs, 含多題 Python/Pandas/PySpark 程式碼閱讀) =================
  {
    id: 'L22-016',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'basic',
    stem: '執行下列 Python Pandas 程式碼後，變數 `result` 的輸出結果為何？',
    codeSnippet: `import pandas as pd

data = {
    'Name': ['Alice', 'Bob', 'Charlie', 'David'],
    'Score': [85, None, 90, 70],
    'Class': ['A', 'A', 'B', 'B']
}
df = pd.DataFrame(data)
result = df.groupby('Class')['Score'].mean()
print(result.to_dict())`,
    options: [
      "{'A': 85.0, 'B': 80.0}",
      "{'A': 42.5, 'B': 80.0}",
      "{'A': NaN, 'B': 80.0}",
      '程式因 Score 欄位含有 None 而拋出 TypeError'
    ],
    answerIndex: 0,
    explanation: 'Pandas 的聚合運算（如 .mean()、.sum()、.count()）預設參數 skipna=True，會自動略過缺失值 NaN/None（不將其計入分子也不計入分母）。因此 Class A 的平均僅計 Alice 的 85 → 85.0；Class B 計 Charlie (90) 與 David (70) → 80.0。',
    keyTakeaway: 'Pandas .mean() / .sum() / .count() 預設 skipna=True，自動略過 NaN 不計入分母。'
  },
  {
    id: 'L22-017',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '請閱讀下列 Pandas 程式碼，請問執行後列印出的 `merged` DataFrame 總共有幾列（Rows），以及 C003 的 `amount` 欄位值為何？',
    codeSnippet: `import pandas as pd

users = pd.DataFrame({'uid': ['C001', 'C002', 'C003'], 'tier': ['Gold', 'Silver', 'Bronze']})
orders = pd.DataFrame({'uid': ['C001', 'C001', 'C002'], 'amount': [500, 300, 200]})

merged = pd.merge(users, orders, on='uid', how='left')
print(len(merged), merged.loc[merged['uid'] == 'C003', 'amount'].values[0])`,
    options: [
      '3 列；0',
      '4 列；NaN',
      '2 列；NaN',
      '3 列；NaN'
    ],
    answerIndex: 1,
    explanation: 'left join 以左表 `users` 為主：C001 在右表 `orders` 匹配到 2 筆訂單，會展開為 2 列；C002 匹配到 1 筆展開為 1 列；C003 在右表無對應訂單仍會保留 1 列，其 `amount` 補為 NaN。總列數 = 2 + 1 + 1 = 4 列，C003 的 amount 為 NaN。',
    keyTakeaway: 'pd.merge(how="left") 若右表有多筆一對多匹配，總列數會展開增加；無匹配右表欄位補 NaN。'
  },
  {
    id: 'L22-018',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '在 Pandas 中，`loc` 與 `iloc` 的切片（Slicing）規則常為考題陷阱。執行下列程式碼後，`a` 與 `b` 分別會印出幾個元素？',
    codeSnippet: `import pandas as pd

s = pd.Series([10, 20, 30, 40, 50], index=[0, 1, 2, 3, 4])
a = s.loc[1:3]
b = s.iloc[1:3]
print(len(a), len(b))`,
    options: [
      '3, 2',
      '2, 2',
      '3, 3',
      '2, 3'
    ],
    answerIndex: 0,
    explanation: 'Pandas 的標籤索引 `.loc[start:end]` 切片是「包含頭也包含尾（Closed interval）」的，故 `s.loc[1:3]` 包含標籤 1, 2, 3 共 3 個元素；而整數位置索引 `.iloc[start:end]` 遵循標準 Python 切片規則「含頭不含尾（Half-open）」，故 `s.iloc[1:3]` 只取位置 1, 2 共 2 個元素。',
    keyTakeaway: 'Pandas 黃金陷阱：loc[1:3] 含頭含尾（取 1,2,3）；iloc[1:3] 含頭不含尾（取 1,2）。'
  },
  {
    id: 'L22-019',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    source: 'extended',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: "請問執行下列 Pandas 程式碼後，`res_count` 與 `res_size` 對群組 'X' 的統計結果分別為何？",
    codeSnippet: `import pandas as pd

df = pd.DataFrame({
    'grp': ['X', 'X', 'X', 'Y'],
    'val': [10, None, 30, 40]
})
res_count = df.groupby('grp')['val'].count()['X']
res_size = df.groupby('grp').size()['X']
print(res_count, res_size)`,
    options: [
      '2, 3',
      '3, 3',
      '2, 2',
      '3, 2'
    ],
    answerIndex: 0,
    explanation: '`.groupby().count()` 計算每個群組中「非缺失值（non-NaN）」的筆數，群組 X 的 val 有 10、None、30，有效值僅 2 筆；而 `.groupby().size()` 計算每個群組的「總列數（包含 NaN）」，故群組 X 為 3。',
    keyTakeaway: 'groupby.count() 不計 NaN；groupby.size() 連同 NaN 總列數一起算！'
  },
  {
    id: 'L22-020',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    source: 'extended',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '分析師想用 Pandas 篩選出「部門為 AI 且年資大於等於 3 年」的員工，下列哪一段條件篩選語法能正確執行而不報錯？',
    codeSnippet: `# df 包含欄位 'dept' (字串) 與 'years' (整數)`,
    options: [
      "df[df['dept'] == 'AI' and df['years'] >= 3]",
      "df[(df['dept'] == 'AI') & (df['years'] >= 3)]",
      "df[df['dept'] == 'AI' & df['years'] >= 3]",
      "df.where('dept == AI && years >= 3')"
    ],
    answerIndex: 1,
    explanation: '在 Pandas 進行多條件布林遮罩篩選時，必須使用位元運算子 `&`（且）、`|`（或），不能用 Python 關鍵字 `and` / `or`（否則觸發 Series 真值歧義 ValueError）；且 `&` 優先權高於 `==` / `>=`，每個條件必須各自加上小括號 `(...)`。',
    keyTakeaway: 'Pandas 多條件篩選：用 `&` / `|` 且每個條件必須加小括號 `(cond1) & (cond2)`。'
  },
  {
    id: 'L22-021',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    source: 'extended',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '閱讀下列 Pandas 資料清理程式碼，執行後 `df_clean` 中總共還剩下幾列資料？',
    codeSnippet: `import pandas as pd

df = pd.DataFrame({
    'id': [1, 2, 3, 4],
    'age': [25, None, 30, 28],
    'note': [None, 'vip', 'new', None]
})
df_clean = df.dropna(subset=['age'])
print(len(df_clean))`,
    options: [
      '1',
      '2',
      '3',
      '4'
    ],
    answerIndex: 2,
    explanation: '若直接呼叫 `df.dropna()` 不帶任何參數，只要任何一欄有缺值整列就會被刪除（只剩 id=3）；但這裡指定了 `subset=[\'age\']`，因此僅檢查 `age` 欄位是否缺失，只有 id=2 的 age 為 None 被刪除，id=1、3、4 皆保留，共 3 列。',
    keyTakeaway: 'dropna(subset=[col]) 僅針對指定關鍵欄位檢查空值，避免次要欄位空值誤刪大量資料。'
  },
  {
    id: 'L22-022',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    source: 'extended',
    questionType: 'code',
    difficulty: 'hard',
    stem: '請推導下列 Pandas 程式碼執行後，`df_filled[\'price\']` 的第三筆數值（index=2，原本為 None）會被填補成多少？',
    codeSnippet: `import pandas as pd

df = pd.DataFrame({
    'category': ['Book', 'Tech', 'Book', 'Tech'],
    'price': [200.0, 1000.0, None, 1200.0]
})
df['price'] = df['price'].fillna(
    df.groupby('category')['price'].transform('mean')
)
print(df.loc[2, 'price'])`,
    options: [
      '200.0',
      '800.0',
      '1100.0',
      'NaN'
    ],
    answerIndex: 0,
    explanation: '`groupby(\'category\')[\'price\'].transform(\'mean\')` 會計算每個類別各自的平均數並廣播對齊回原 DataFrame 每一列。index=2 的類別是 `Book`，該類別只有 index=0 的價格 200.0，故該群組平均為 200.0，None 即被填補為 200.0（不會混入 Tech 類的高價）。',
    keyTakeaway: '分群均值填補（Group-wise Imputation）標準寫法：`fillna(df.groupby(col)[target].transform("mean"))`。'
  },
  {
    id: 'L22-023',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '閱讀下列 Pandas 去重複程式碼，若同一位用戶有多筆登入紀錄，最終保留下來的 `U1` 對應 `ts` 數值為何？',
    codeSnippet: `import pandas as pd

logs = pd.DataFrame({
    'user': ['U1', 'U2', 'U1', 'U1'],
    'ts': [100, 150, 200, 350]
})
latest = logs.drop_duplicates(subset=['user'], keep='last')
print(latest.loc[latest['user'] == 'U1', 'ts'].values[0])`,
    options: [
      '100',
      '150',
      '200',
      '350'
    ],
    answerIndex: 3,
    explanation: '`drop_duplicates(subset=[\'user\'], keep=\'last\')` 針對重複的 `user` 僅保留最後一筆出現的紀錄（預設 `keep=\'first\'` 則是保留第一筆）。`U1` 最後一筆 `ts` 為 350，因此結果為 350。',
    keyTakeaway: 'drop_duplicates(subset=[...], keep="last") 可依序保留每位使用者最後一筆紀錄。'
  },
  {
    id: 'L22-024',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    source: 'extended',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '執行下列 Pandas `concat` 程式碼時，請問產生出的 `out` 形狀（rows × columns）與缺值情況為何？',
    codeSnippet: `import pandas as pd

d1 = pd.DataFrame({'A': [1, 2]}, index=[0, 1])
d2 = pd.DataFrame({'B': [3, 4]}, index=[1, 2])
out = pd.concat([d1, d2], axis=1)
print(out.shape, out.isna().sum().sum())`,
    options: [
      '(2, 2), 總共 0 個 NaN',
      '(3, 2), 總共 2 個 NaN',
      '(4, 2), 總共 4 個 NaN',
      '(2, 1), 總共 0 個 NaN'
    ],
    answerIndex: 1,
    explanation: '當 `pd.concat(..., axis=1)` 沿欄位方向水平合併時，Pandas 會依據列索引（Index）自動外連接（Outer Join）對齊！d1 索引為 [0, 1]、d2 索引為 [1, 2]，聯集後共有 3 列（0, 1, 2）與 2 欄（A, B）；其中 index=0 的 B 為 NaN、index=2 的 A 為 NaN，共 2 個 NaN。',
    keyTakeaway: 'pd.concat(axis=1) 依 Index 對齊做 Outer Join；若不需依原索引對齊須先 reset_index(drop=True)。'
  },
  {
    id: 'L22-025',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '閱讀下列 PySpark DataFrame 處理程式碼，關於其執行機制與輸出結果的敘述，何者正確？',
    codeSnippet: `from pyspark.sql import functions as F

high_sales = (
    df.filter(F.col("amount") >= 1000)
      .groupBy("region")
      .agg(F.sum("amount").alias("total_amount"))
)
# 此時尚未呼叫 .show() 或 .collect()`,
    options: [
      '執行完上述指派後，Spark 已立即在叢集完成全部資料運算並將結果載入 Driver 記憶體',
      '由於 PySpark 採用延遲求值（Lazy Evaluation），`.filter()` 與 `.groupBy()` 僅建構邏輯執行計畫（DAG），直到呼叫 Action（如 `.show()` 或 `.write`）才會真正觸發計算',
      '`.filter()` 屬於 Action 操作，`.agg()` 屬於不可平行化的單機操作',
      'PySpark 無法在 `groupBy` 後使用 `F.sum()` 進行聚合'
    ],
    answerIndex: 1,
    explanation: 'Apache Spark 的核心執行模型區分 Transformation（如 filter、select、groupBy、join）與 Action（如 show、count、collect、write）。Transformation 皆為 Lazy（延遲求值），會先交由 Catalyst 優化器最佳化 DAG，直到遇見 Action 才正式執行運算。',
    keyTakeaway: 'Spark 核心特性：Transformation（filter/groupBy）延遲求值；遇到 Action（show/collect/write）才觸發。'
  },
  {
    id: 'L22-026',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    source: 'extended',
    questionType: 'code',
    difficulty: 'hard',
    stem: '下列 Pandas 程式碼使用 `pivot_table` 建立交叉報表，執行後儲存格 `[East, Phone]` 的數值為何？',
    codeSnippet: `import pandas as pd

sales = pd.DataFrame({
    'region': ['East', 'East', 'West'],
    'product': ['Phone', 'Phone', 'Laptop'],
    'qty': [2, 3, 5]
})
pt = pd.pivot_table(sales, values='qty', index='region', columns='product', aggfunc='sum', fill_value=0)
print(pt.loc['East', 'Phone'], pt.loc['East', 'Laptop'])`,
    options: [
      '5 和 0',
      '2.5 和 NaN',
      '2 和 5',
      '5 和 NaN'
    ],
    answerIndex: 0,
    explanation: '`pivot_table` 指定 `aggfunc=\'sum\'`，將同為 East + Phone 的 qty 加總（2 + 3 = 5）；而 East + Laptop 沒有對應銷售紀錄，因為設定了 `fill_value=0`，所以補為 0 而非 NaN。',
    keyTakeaway: 'pivot_table 預設 aggfunc 為 mean；可依需求改 sum 並設 fill_value=0 補零。'
  },
  {
    id: 'L22-027',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22201',
    source: 'official-style',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在比較現代雲端大數據資料管線「ETL（Extract-Transform-Load）」與「ELT（Extract-Load-Transform）」兩種架構時，ELT 近年能在雲端資料倉儲普及的核心原因為何？',
    options: [
      'ELT 先將原始資料直接載入具強大平行算力的雲端資料倉儲/湖倉，再利用倉儲內部的 SQL/運算引擎依不同分析需求彈性轉換，保留完整原始數據溯源',
      'ELT 完全不需要做任何資料清理或格式轉換就能直接進行模型訓練',
      'ETL 不能讀取關聯式資料庫的資料',
      'ELT 只能處理小於 10 MB 的本機 CSV 檔案'
    ],
    answerIndex: 0,
    explanation: '傳統 ETL 在進入昂貴稀缺的舊式倉儲前必須先在外部中介伺服器完成清洗轉換；而現代雲端架構儲存便宜且運算彈性分離（如 BigQuery、Snowflake、Lakehouse），ELT 先把原始資料快速 Load 進雲端儲存，再針對不同下游任務按需 Transform，兼顧開發敏捷度與保留 Raw Data 追溯性。',
    keyTakeaway: 'ELT 先載入原始資料再於強算力湖倉內彈性轉換，能保留 Raw Data 供多下游重用。'
  },
  {
    id: 'L22-028',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22202',
    source: 'official-style',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '關於「資料倉儲（Data Warehouse）」、「資料湖（Data Lake）」與「資料湖倉一體（Data Lakehouse）」之關鍵差異，下列敘述何者最正確？',
    options: [
      '資料倉儲採寫入前定義結構（Schema-on-Write）適合 BI 結構化分析；資料湖採讀取時定義結構（Schema-on-Read）可存各類非結構化原檔；資料湖倉一體（如 Delta Lake）則在資料湖上補齊 ACID 交易與中繼資料治理',
      '資料湖只能存放已經完全正規化的關聯式資料表，不能存圖片或 JSON 日誌',
      '資料倉儲專精即時影音串流，完全不支援 SQL 查詢',
      'Data Lakehouse 只能單機運行且不支援任何事務一致性'
    ],
    answerIndex: 0,
    explanation: 'Data Warehouse：結構化、Schema-on-Write、高查詢效能、支援 ACID；Data Lake（如 S3/HDFS）：低成本存放結構化/半結構化/非結構化原始檔、Schema-on-Read，但傳統容易淪為缺乏管理的「資料沼澤（Data Swamp）」；Data Lakehouse（Delta Lake / Apache Iceberg）結合低成本物件儲存與 ACID 交易、Schema Enforcement 及時間旅行（Time Travel）。',
    keyTakeaway: '倉儲＝Schema-on-Write 結構化 BI；湖＝Schema-on-Read 原始多模態；湖倉一體＝湖＋ACID 交易。'
  },
  {
    id: 'L22-029',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22202',
    source: 'official-style',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '比較分散式運算框架 Apache Spark 與傳統 Hadoop MapReduce，Spark 能夠在迭代式機器學習與互動查詢上快出數十倍最主要的架構原因為何？',
    options: [
      'Spark 透過記憶體內運算（In-Memory Computing）與有向無環圖（DAG）執行排程，大幅減少中間結果反覆寫入與讀取磁碟 HDFS 的 I/O 開銷',
      'Spark 將所有資料壓縮成單一執行緒在單核心 CPU 依序計算',
      'MapReduce 支援記憶體快取而 Spark 強制每一步驟都必須寫入硬碟',
      'Spark 不支援任何資料分區（Partition）概念'
    ],
    answerIndex: 0,
    explanation: '傳統 Hadoop MapReduce 在每個 Map-Reduce 階段結束後都必須將中間結果寫回硬碟（HDFS）並從硬碟讀出，對需要數十次迭代的 ML 訓練極度緩慢；Spark 利用 RDD/DataFrame 將工作集快取於記憶體中並以 DAG 合併最佳化運算階段，大大消除磁碟 I/O 瓶頸。',
    keyTakeaway: 'Spark 比 MapReduce 快的核心：記憶體內運算（In-Memory）＋ DAG 執行引擎減少磁碟 I/O。'
  },
  {
    id: 'L22-030',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22201',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '在即時大數據串流管線中使用 Apache Kafka 作為事件骨幹時，為確保同一位會員的所有點擊事件嚴格按照發生先後順序送入下游處理，且同時能讓多個消費者平行擴展吞吐量，架構上應如何設計？',
    options: [
      '以 `user_id` 作為訊息 Key，確保同一會員的訊息被雜湊路由至同一個 Topic Partition 內（分區內保證嚴格順序），並由同一 Consumer Group 內的多個 Consumer 分擔不同 Partitions',
      '只建立一個 Partition 並同時啟用 100 個屬於同一群組的 Consumer 搶讀同一份 Partition',
      '完全不使用 Key 並強制隨機輪詢所有訊息到不同主題',
      '將 Kafka 關閉，每週人工匯出一次 CSV 檔案以保持順序'
    ],
    answerIndex: 0,
    explanation: 'Kafka 僅在「單一 Partition 內部」保證嚴格的先進先出順序，且同一 Consumer Group 內最多只能有一個 Consumer 消費同一個 Partition。因此設定 `user_id` 為 Partition Key，可同時實現「單一用戶事件嚴格有序」與「多用戶跨多個 Partitions 平行水平擴展」。',
    keyTakeaway: 'Kafka 順序與擴展原則：設 Key 確保同實體進同一 Partition（保證局部有序）＋ Consumer 數 ≤ Partition 數。'
  },
  {
    id: 'L22-031',
    subject: 'L22',
    unit: 'L222',
    indicator: 'L22203',
    source: 'extended',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '在 PySpark 中將一張「10 億列的交易事實表」與一張「僅 500 列的門市維度表」進行 `join` 合併時，為了避免龐大跨節點網路資料洗牌（Shuffle）造成效能瓶頸，最常採用下列哪一種最佳化函式？',
    codeSnippet: `from pyspark.sql.functions import broadcast
joined_df = big_transactions.join(broadcast(small_stores), on="store_id", how="left")`,
    options: [
      '廣播連接（Broadcast Hash Join），將小型維度表複製發送至每個 Executor 節點記憶體，免除大表的網路 Shuffle',
      '將兩張表全部收集回 Driver 單機記憶體再逐筆迴圈比對',
      '強制把 10 億列大表廣播給所有節點重複複製 100 次',
      '先呼叫 `.repartition(1)` 把所有大表資料擠進單一節點'
    ],
    answerIndex: 0,
    explanation: '大表 Join 小表時，傳統 Sort-Merge Join 會讓 10 億列大表依 join key 進行昂貴的全叢集網路 Shuffle；使用 `broadcast(small_df)` 會將僅數 MB 的小表廣播到所有計算節點，大表無需移動即可在本地端完成高速 Hash Join。',
    keyTakeaway: 'PySpark 大表 Join 小表調校必殺技：`broadcast(small_df)` 消除大表跨節點 Shuffle。'
  },

  // ================= L223 大數據分析方法與工具 (12 Qs) =================
  {
    id: 'L22-032',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22301',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '某醫院分析兩款療法 A 與 B 的康復率時，驚訝地發現：「不論是在輕症組還是重症組中，療法 A 的康復率都高於療法 B；然而當把輕症與重症患者全部合併統計總康復率時，療法 B 的總康復率卻反而高於療法 A！」此種因忽略潛在混淆變數（病情輕重分配比例懸殊）而導致分組與合併趨勢反轉的現象稱為何者？',
    options: [
      '辛普森悖論（Simpson’s Paradox）',
      '維度災難（Curse of Dimensionality）',
      '過擬合效應（Overfitting）',
      '莫爾定律（Moore’s Law）'
    ],
    answerIndex: 0,
    explanation: '辛普森悖論指在分層/分組資料中呈現一致的趨勢，在忽略分層權重（Confounding Variable 混淆因子，例如較難治癒的重症患者大多被分配給療法 A）而直接加總合併後，結論卻完全反轉。實務數據分析必須執行分層分析（Stratified Analysis）。',
    keyTakeaway: '分組趨勢一致、合併後趨勢卻反轉 → 辛普森悖論（因混淆因子與各組樣本比例不均所致）。'
  },
  {
    id: 'L22-033',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22302',
    source: 'official-style',
    questionType: 'code',
    difficulty: 'intermediate',
    stem: '閱讀下列使用 `pandas.get_dummies` 執行類別特徵編碼的程式碼，關於參數 `drop_first=True` 的主要作用與最終新增欄位數目，下列何者正確？',
    codeSnippet: `import pandas as pd

df = pd.DataFrame({
    'city': ['Taipei', 'Taichung', 'Kaohsiung', 'Taipei'],
    'age': [25, 32, 40, 29]
})
encoded = pd.get_dummies(df, columns=['city'], drop_first=True)
print(encoded.shape[1])`,
    options: [
      '避免線性模型中的「虛擬變數陷阱（Dummy Variable Trap / 多重共線性）」，輸出共 3 欄（age 與 2 個 city 指標欄）',
      '會把 city 欄位的所有資料通通刪除，輸出只剩 1 欄 age',
      '會保留全部 3 個 city 指標欄加上 age，共輸出 4 欄',
      '只能用於數值連續型變數，對文字欄位會報錯'
    ],
    answerIndex: 0,
    explanation: '`city` 有 3 個相異類別（Kaohsiung, Taichung, Taipei）。若產生全部 3 個 One-Hot 欄位，三者相加恆等於 1，造成完全多重共線性（Dummy Variable Trap），導致線性/邏輯迴歸係數不穩定。設定 `drop_first=True` 會省略基準類別，產生 k - 1 = 2 個虛擬欄位，加上 `age` 共 3 欄。',
    keyTakeaway: 'get_dummies(..., drop_first=True) 產出 k-1 欄，消除線性模型完全多重共線性（虛擬變數陷阱）。'
  },
  {
    id: 'L22-034',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22302',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '針對具有高度類別不平衡的金融詐欺交易資料集（詐欺樣本僅佔 0.5%），資料分析師打算使用過採樣技術 SMOTE（Synthetic Minority Over-sampling Technique）擴增少數類樣本。在整合進模型驗證流程時，**唯一正確**的操作時機為何？',
    options: [
      '在切分訓練集與測試集「之前」，對整份原始資料先做 SMOTE 再切分',
      '先切分出訓練集與測試集（或每折交叉驗證內部），並「僅對訓練集」套用 SMOTE，測試集必須保持原始真實不平衡分佈',
      '只對測試集做 SMOTE，訓練集維持不變',
      '把多數類與少數類全部複製十倍'
    ],
    answerIndex: 1,
    explanation: '若在切分資料集之前就對全體資料使用 SMOTE，合成出的新樣本會同時吸取未來測試集鄰居的資訊（Data Leakage），且讓測試集失去真實世界 0.5% 的分佈代表性，導致驗證分數嚴重虛高。SMOTE 必須嚴格限制「只在訓練折內部」執行。',
    keyTakeaway: 'SMOTE / 過採樣絕不可先做再切分！必須僅在「訓練集（或 CV 訓練折內部）」執行，測試集維持真實比例。'
  },
  {
    id: 'L22-035',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22302',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在分析資料缺失機制（Missing Data Mechanisms）時，某健康調查問卷顯示「月收入越高的人越不願意填寫年收入欄位」，即該欄位的缺失機率取決於「該欄位本身的真實數值大小」。此缺失機制屬於下列何者？',
    options: [
      '完全隨機缺失（MCAR, Missing Completely At Random）',
      '非隨機缺失（MNAR, Missing Not At Random）',
      '單純字元編碼錯誤',
      '均勻分佈抽樣'
    ],
    answerIndex: 1,
    explanation: '缺失機制三類：(1) MCAR：缺失與任何已觀察或未觀察數值無關（如儀器偶發斷電）；(2) MAR：缺失機率可由其他「已觀測欄位」解釋（如年輕族群較常漏填某欄位）；(3) MNAR：缺失機率取決於「缺失欄位本身未觀察到的值」（如高收入者拒填收入），此時單純刪除或均值填補會造成嚴重偏誤，通常需額外建立「是否缺失指示旗標」。',
    keyTakeaway: '缺失取決於自身未觀測值 → MNAR（非隨機缺失），不可隨意直接整列刪除。'
  },
  {
    id: 'L22-036',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22303',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'basic',
    stem: '分析師希望同時在單一張統計圖表中向高階主管展示「北、中、南、東四個分區門市單筆訂單金額的中位數、四分位距（IQR）分佈寬度，以及各區的極端離群值」。最適合選用下列哪一種圖表？',
    options: [
      '圓餅圖（Pie Chart）',
      '盒鬚圖 / 箱型圖（Box Plot）或結合小提琴圖（Violin Plot）',
      '堆疊面積圖（Stacked Area Chart）',
      '詞雲圖（Word Cloud）'
    ],
    answerIndex: 1,
    explanation: '盒鬚圖（Box Plot）專精於跨類別比較連續數值分佈，能精準呈現中位數（Q2）、四分位數盒身（Q1~Q3, IQR）、鬚線範圍與異常離群點（Outliers）；若需同時看見多峰密度形狀可搭配 Violin Plot。',
    keyTakeaway: '比較多組連續數值的中位數、四分位距與離群值 → 盒鬚圖（Box Plot）。'
  },
  {
    id: 'L22-037',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22303',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '當資料集包含 500 萬筆客戶的「年收入」與「消費總額」資料點，若直接繪製傳統散佈圖（Scatter Plot），所有資料點會重疊擠成一大片黑塊（Overplotting），完全看不出高密度聚集區在哪裡。下列哪種視覺化圖表最能解決超大量資料點的散佈重疊問題？',
    options: [
      '六邊形箱圖（Hexbin Plot）或 2D 密度熱圖（2D Density / Contour Plot）',
      '包含 500 萬片扇形的圓餅圖',
      '3D 立體折線圖',
      '雷達圖（Radar Chart）'
    ],
    answerIndex: 0,
    explanation: '面對數十萬至數百萬筆雙連續變數資料，傳統散佈圖會因點與點重疊（Overplotting）失去判讀價值。Hexbin Plot 將二維空間切成六邊形網格並以顏色深淺表示該網格內的點數密度，清晰呈現聚集分佈與長尾趨勢。',
    keyTakeaway: '百萬筆雙連續變數克服重疊（Overplotting）→ Hexbin Plot 或 2D 密度熱圖。'
  },
  {
    id: 'L22-038',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22301',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '分析師在檢視「每日氣溫」與「每日冰品銷量」以及「每日溺水件數」的數據時，計算出冰品銷量與溺水件數呈現高度正相關（r = 0.88）。針對這項統計結果，下列解讀何者最為嚴謹正確？',
    options: [
      '吃冰淇淋會直接導致人們溺水，應立即禁止販售冰品',
      '相關性不等於因果關係（Correlation ≠ Causation），兩者高相關極可能是共同受到第三個混淆變數「氣溫升高（夏季）」影響所產生的虛假相關',
      '皮爾森相關係數 r = 0.88 表示兩組數值完全相等',
      '只要把圖表改成對數座標就會證明兩者有因果關係'
    ],
    answerIndex: 1,
    explanation: '「相關不等於因果」是數據分析核心觀念：兩個變數同時隨共同原因（Confounder，如氣溫）變動時會表現出極高相關性，但彼此並無因果推論依據。要驗證因果需透過隨機對照實驗（RCT / A/B Test）或準實驗因果推論方法。',
    keyTakeaway: '高相關（r 接近 ±1）≠ 因果關係；須警惕共同背後混淆因子導致的虛假相關（Spurious Correlation）。'
  },
  {
    id: 'L22-039',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22302',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在處理高基數類別特徵（High-Cardinality Categorical Feature，例如全台灣 368 個鄉鎮市區或數萬個商品編號）時，若直接全面套用 One-Hot Encoding，最容易導致下列哪項問題？',
    options: [
      '產生數千至數萬個極度稀疏的維度（維度爆炸），使記憶體暴增並對樹狀模型深度與距離計算造成干擾',
      '會自動把所有文字轉換成單一常數 1',
      '完全消除過擬合並保證線性模型準確率達 100%',
      '使訓練集資料列數減少一半'
    ],
    answerIndex: 0,
    explanation: '高基數類別特徵若使用 One-Hot Encoding 會製造巨量稀疏欄位（Curse of Dimensionality）。實務替代方案包含：頻率編碼（Frequency Encoding）、依目標統計平滑編碼（Target Encoding，須嚴防資料洩漏做 Out-of-Fold 計算）、雜湊編碼（Feature Hashing）或深度學習 Embedding 層。',
    keyTakeaway: '高基數類別欄位避用盲目 One-Hot（防維度爆炸），改用 Target Encoding（Out-of-Fold）、頻率或 Embedding。'
  },
  {
    id: 'L22-040',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22301',
    source: 'extended',
    questionType: 'calculation',
    difficulty: 'intermediate',
    stem: '某線性迴歸模型納入三個自變數，計算各自變數的變異數膨脹因子（VIF, Variance Inflation Factor）分別為：X1 的 VIF = 1.4、X2 的 VIF = 18.6、X3 的 VIF = 17.9。關於此診斷結果，下列判斷何者最正確？',
    options: [
      'X2 與 X3 存在嚴重的「多重共線性（Multicollinearity）」問題（一般實務警戒線 VIF > 5 或 > 10），會導致迴歸係數估計不穩定與正負號反常',
      'VIF 越高代表該特徵對預測 y 越準確且彼此完全正交獨立',
      'VIF = 1.4 的 X1 才是造成共線性的唯一元兇',
      'VIF 僅適用於衡量 K-Means 分群數量'
    ],
    answerIndex: 0,
    explanation: 'VIF = 1 / (1 - R_j²)，衡量第 j 個特徵被其他特徵線性解釋的程度。當兩個特徵高度相關（如同時放入「攝氏溫度」與「華氏溫度」或高度冗餘指標）時，VIF 會大幅飆高（通常 VIF > 10 即屬高度多重共線性），雖不一定降低整體預測力，但會嚴重扭曲係數解釋與顯著性檢定。',
    keyTakeaway: '多重共線性診斷指標：VIF > 10 屬於嚴重共線性，應合併/移除冗餘特徵或改用 Ridge 正則化。'
  },
  {
    id: 'L22-041',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22303',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'basic',
    stem: '若想同時檢視 15 個數值型感測器特徵彼此之間的兩兩相關係數強度矩陣，並用顏色深淺快速辨識出高度正相關或負相關的特徵群組，最適合使用哪種視覺化圖表？',
    options: [
      '相關性矩陣熱圖（Correlation Heatmap）',
      '單一長條圖（Bar Chart）',
      '圓環圖（Donut Chart）',
      '甘特圖（Gantt Chart）'
    ],
    answerIndex: 0,
    explanation: '熱圖（Heatmap）以二維網格色彩深淺編碼數值大小，在 EDA 階段將 15×15 相關係數矩陣視覺化，能一眼揪出共線性特徵群或與目標變數強相關的關鍵特徵。',
    keyTakeaway: '多特徵兩兩相關性矩陣視覺化首選：相關係數熱圖（Correlation Heatmap）。'
  },
  {
    id: 'L22-042',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22302',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '針對「學歷（國小 < 國中 < 高中 < 大學 < 碩士 < 博士）」這類具有明確順序意義的順序型類別特徵（Ordinal Variable），與「血型（A / B / O / AB）」這類無高低順序之分的名目型類別特徵（Nominal Variable），在資料編碼上應如何區別處理？',
    options: [
      '順序型學歷可用保留大小次序的 Ordinal Encoding（0, 1, 2...）；名目型血型則不宜直接映射 0, 1, 2, 3 以免誤導模型假設 AB > O > B > A，宜用 One-Hot Encoding',
      '名目型血型應該強制映射為 1, 2, 3, 4 投入線性迴歸進行大小加減',
      '順序型學歷絕對不能做任何數字編碼',
      '兩者都應該轉換成隨機雜亂的浮點數'
    ],
    answerIndex: 0,
    explanation: 'Ordinal Encoding 賦予整數大小順序關係，適合本身具階層序列的特徵；若將無順序的名目變數（城市、血型、顏色）隨意編碼為 0,1,2,3 並投入線性模型或距離模型，會人為製造虛假的數值距離與順序假設，應改用 One-Hot Encoding。',
    keyTakeaway: '有序類別（學歷/滿意度）→ Ordinal Encoding；無序名目類別（血型/城市）→ One-Hot Encoding。'
  },
  {
    id: 'L22-043',
    subject: 'L22',
    unit: 'L223',
    indicator: 'L22303',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'basic',
    stem: '在商業儀表板視覺化設計中，關於「直方圖（Histogram）」與「長條圖（Bar Chart）」的適用資料型態區別，下列敘述何者正確？',
    options: [
      '直方圖用於呈現「單一連續數值變數」的分箱頻率分佈（柱體相鄰緊貼）；長條圖用於比較「離散類別項目」之間的數值大小（柱體之間留有間距）',
      '直方圖的橫軸通常是國家名稱，柱體順序可任意對調',
      '長條圖只能繪製機率密度函數，不能用來比較各部門營收',
      '兩者定義完全相同，僅顏色不同'
    ],
    answerIndex: 0,
    explanation: 'Histogram（直方圖）將連續數值切分為連續區間（Bins），X 軸具連續尺度不可任意調換順序、柱與柱相連；Bar Chart（長條圖）X 軸為離散類別（如部門 A/B/C），柱間有間隙且通常可依數值高低重新排序以利比較。',
    keyTakeaway: '連續數值分佈看「直方圖（相連）」；離散類別比較看「長條圖（有間距）」。'
  },

  // ================= L224 大數據在人工智慧之應用 (12 Qs) =================
  {
    id: 'L22-044',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22401',
    source: 'official-style',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '大數據的 5V 特性（Volume 巨量、Velocity 高速、Variety 多樣、Veracity 真實性、Value 價值）對機器學習模型的影響甚深。若企業累積了 TB 級數據但其中夾雜大量過時欄位、感測器雜訊與重複爬蟲資料（Veracity 偏低），最可能產生下列何種結果？',
    options: [
      '只要資料量（Volume）夠大，演算法就能自動忽略所有錯誤雜訊並保證完美準確率',
      '陷入「垃圾進、垃圾出（Garbage In, Garbage Out）」效應，反而放大模型偏誤與訓練算力浪費',
      '可使訓練收斂速度加快 100 倍且不需資料清理',
      '模型會自動將非結構化雜訊轉成正確的會計憑證'
    ],
    answerIndex: 1,
    explanation: '5V 中「Veracity（資料真實性/品質）」是決定 ML 成敗的關鍵。盲目堆高 Volume 而忽略 Veracity（重複、過時、錯誤標註），不僅消耗巨額分散式運算資源，還會把系統性雜訊學進模型權重裡。',
    keyTakeaway: '資料量（Volume）不能取代資料真實性（Veracity）；低品質巨量資料只會加速 GIGO。'
  },
  {
    id: 'L22-045',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22403',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '研究與實務團隊在籌備大規模語料用於大語言模型（LLM）預訓練或持續預訓練（Continual Pre-training）時，往往會對網頁爬取語料執行「模糊去重複（Fuzzy Deduplication，如 MinHash / LSH）」。這項大數據前處理步驟最核心的意義為何？',
    options: [
      '避免模型反覆記憶完全相同或高度相似的重複文本（降低記憶化與隱私背誦風險），同時提升單位 Token 的訓練資訊密度與泛化能力',
      '刻意複製熱門文章一千遍讓模型強制背誦',
      '將所有中文文字轉換成二進位圖片檔',
      '移除文本中所有的標點符號與空白'
    ],
    answerIndex: 0,
    explanation: '大規模網路語料（如 Common Crawl）含有大量鏡像網頁、樣板頁首與重複複製文章。透過 MinHash/LSH 進行文件級與段落級去重複，能顯著減少模型「死背訓練資料（Memorization）」（降低版權與隱私洩漏風險）並用更少算力達到更佳模型表現。',
    keyTakeaway: 'LLM 大規模語料清理關鍵步驟：MinHash/LSH 模糊去重複＋品質過濾，減少死背與算力浪費。'
  },
  {
    id: 'L22-046',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22403',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '針對企業私有文件建置 RAG 知識庫時，從大數據工程角度規劃文件處理管線（Ingestion Pipeline），下列哪項考量對後續生成式 AI 回答精準度影響最深？',
    options: [
      '結合版面結構感知切分（如依章節標題與表格完整保留語意邊界之 Chunking）、設定適當重疊區間（Overlap），並為每個 Chunk 附加來源權限與時間戳記等 Metadata',
      '不分段落、跨表格粗暴每隔固定 50 個字元強制切斷字串',
      '將 PDF 中的所有財務數字表格直接刪除不建索引',
      '僅索引每一份檔案的檔名而不讀取內文'
    ],
    answerIndex: 0,
    explanation: 'RAG 檢索品質極度仰賴「文件解析與切分（Parsing & Chunking）」：保留表格與標題脈絡、適度 Chunk Overlap 防止語意斷裂、加上時間/部門/機密等級等 Metadata 以便做權限過濾（ACL Filtering）與時效篩選，是企業級大數據入庫關鍵。',
    keyTakeaway: '企業 RAG 入庫三要訣：保留語意/表格邊界切分＋適度 Overlap＋帶入權限與日期 Metadata。'
  },
  {
    id: 'L22-047',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22402',
    source: 'official-style',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '某大型電信公司每天產生數十億筆通話與基地台訊號紀錄，希望用於鑑別式 AI 預測「用戶下個月解約流失機率」。由於單台機器記憶體完全無法一次載入全部原始日誌，大數據團隊最適合如何設計訓練特徵管線？',
    options: [
      '先利用分散式引擎（如 Spark / SQL 倉儲）對數十億筆事件日誌進行聚合（如計算每位用戶近 30/90 天通話下降趨勢、客訴次數），產出每位用戶一列的濃縮特徵寬表再交由模型訓練',
      '隨機從中抽取 3 筆通話紀錄代表全台灣千萬用戶訓練深度網路',
      '把幾十億筆原始 Log 直接印成 Excel 試算表打開',
      '強制要求用戶每天自己手寫回報通話分鐘數'
    ],
    answerIndex: 0,
    explanation: '鑑別式 AI（預測流失/違約/點擊）處理巨量事件明細流時，標準工程架構是由分散式大數據引擎（Spark/BigQuery/Lakehouse）完成時間窗口特徵聚合（Feature Aggregation），將「十億級事件明細表」降維彙整為「千萬級實體特徵寬表（Entity-level Feature Table）」供 ML 訓練。',
    keyTakeaway: '巨量事件明細餵給鑑別式 AI：先經分散式引擎聚合為「實體層級特徵寬表」。'
  },
  {
    id: 'L22-048',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22404',
    source: 'official-style',
    questionType: 'governance',
    difficulty: 'intermediate',
    stem: '某醫療研究機構對外釋出病患就診大數據集時，雖然已移除「姓名」與「身分證字號」，卻保留了「出生年月日、五碼郵遞區號、性別」等準識別欄位（Quasi-identifiers），結果仍被外部研究人員透過結合公開選民名冊重新辨識出特定個人。若要防範此類重識別風險，應強化下列哪項去識別化準則？',
    options: [
      'k-匿名性（k-Anonymity，例如將出生年改為年齡區間、郵遞區號遮蔽末碼，確保每組準識別特徵組合至少對應 k 筆以上無法區分的紀錄）及 l-多樣性',
      '只要把欄位名稱「姓名」改成「Column_A」即可保證絕對匿名',
      '把所有 CSV 檔案副檔名改成 `.dat`',
      '只把出生日期從西元年改成民國年'
    ],
    answerIndex: 0,
    explanation: '單純刪除直接識別碼（姓名/身分證）仍可能透過準識別碼（性別+生日+郵遞區號）進行「連結攻擊（Linkage Attack）」。透過泛化（Generalization）與抑制達成 k-匿名性（每等價類至少 k 筆相同特徵），並搭配 l-多樣性（防止該等價類所有病患都罹患同一罕見疾病而洩密），才能有效防護重識別。',
    keyTakeaway: '防準識別碼連結攻擊：泛化/遮蔽達成 k-匿名性（k-Anonymity）＋ l-多樣性。'
  },
  {
    id: 'L22-049',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22404',
    source: 'extended',
    questionType: 'governance',
    difficulty: 'hard',
    stem: '在隱私保護數據發布與大數據查詢系統中，「差分隱私（Differential Privacy, DP）」提供嚴格數學保證的核心原理為何？',
    options: [
      '在統計查詢結果或訓練梯度中加入受控的隨機數學雜訊（如 Laplace / Gaussian 雜訊），使得攻擊者即使擁有背景知識，也難以從輸出結果反推出「任單一特定個人資料是否存在於該資料集中」',
      '將所有資料庫密碼寫在系統前端原始碼中',
      '把資料集內的數值全部無條件四捨五入為 0',
      '僅允許在深夜 12 點後執行查詢'
    ],
    answerIndex: 0,
    explanation: '差分隱私透過隱私預算參數 ε（Epsilon）控制加入的隨機雜訊量，在數學上保證「有無包含某位特定個人的資料集」所產出的查詢分佈極其接近，從而防禦針對單一個體的推論與連結攻擊（ε 越小隱私保護越強但統計精確度略降）。',
    keyTakeaway: '差分隱私（DP）：注入受控雜訊，數學上保證難以分辨「單一筆個人紀錄是否在資料集中」。'
  },
  {
    id: 'L22-050',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22404',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在企業級大數據治理平台中，建立「資料血緣（Data Lineage）」追蹤機制，對 AI 系統稽核與問題排錯最直接的貢獻為何？',
    options: [
      '完整記錄資料從原始來源系統、歷經哪些 ETL 清洗轉換、最終流向哪個特徵表與 AI 模型版本的端到端脈絡，出錯時能快速追溯根因與影響範圍',
      '用來估算機房員工的家族樹關係',
      '自動為每一張圖片生成藝術風格濾鏡',
      '取代資料庫主鍵約束以加速寫入'
    ],
    answerIndex: 0,
    explanation: 'Data Lineage（資料血緣）記錄資料的「前世今生」（來源 → 轉換腳本/表 → 下游儀表板或 AI 模型）。當上線模型預測異常或法規稽核詢問某個訓練欄位合法性時，資料血緣可迅速追蹤上游哪張源表或 ETL 任務出問題。',
    keyTakeaway: '資料血緣（Data Lineage）：追蹤資料從源頭 → 轉換 → 模型消費的完整端到端脈絡。'
  },
  {
    id: 'L22-051',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22401',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '某零售連鎖系統從原本每天結帳批次上傳一次資料（Batch），升級為每筆刷卡與 App 點擊在數秒內即時流入串流系統（Velocity 劇增），同時希望模型能依客戶「過去 5 分鐘內剛瀏覽過的品類」即時調整推薦排序。系統架構上最應引入何種特徵處理模式？',
    options: [
      '即時串流特徵管線（Streaming Feature Pipeline，如 Kafka + Flink / Spark Structured Streaming），於滑動時間窗即時更新線上特徵庫',
      '仍維持每月月底人工整理一次 Excel 後重新訓練模型',
      '完全捨棄近 5 分鐘的即時行為，只用三年前的註冊資料推薦',
      '讓使用者每次點擊商品後等待 24 小時再重新整理網頁'
    ],
    answerIndex: 0,
    explanation: '高 Velocity 串流數據要轉換為即時 AI 決策力，必須依賴串流運算引擎（Flink / Spark Streaming）維護滑動視窗（Sliding Window）即時聚合狀態，並毫秒級寫入 Online Feature Store（如 Redis）供推薦模型推論讀取。',
    keyTakeaway: '高 Velocity 即時推薦需求 → Kafka + 串流視窗計算（Flink/Spark Streaming）即時更新線上特徵。'
  },
  {
    id: 'L22-052',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22403',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '在為繁體中文領域微調或建置大語言模型詞彙處理管線時，主流斷詞演算法（如 BPE、Byte-Pair Encoding 或 SentencePiece）屬於「子詞分詞（Subword Tokenization）」。相較於傳統「以固定空白或詞典精確切詞（Word-level）」，子詞分詞的最大優點為何？',
    options: [
      '能有效平衡詞表大小與覆蓋率，遇到罕見詞、新造網路詞或跨語言混雜字元時不易發生未登錄詞（OOV, Out-of-Vocabulary）失真',
      '會將整篇文章壓縮成單一個數字 Token',
      '完全不需要任何運算記憶體',
      '會自動翻譯所有英文專有名詞為台語'
    ],
    answerIndex: 0,
    explanation: '傳統 Word-level 分詞遇到沒看過的詞彙就會退化成 `<UNK>`（OOV 遺失語意），且詞表過大；Character/Byte-level 序列又太長。Subword（如 BPE、WordPiece、Unigram/SentencePiece）將高頻詞保留為完整 Token、罕見詞拆成常見字根或 Byte 片段，徹底消除 OOV 問題並兼顧序列效率。',
    keyTakeaway: 'Subword 分詞（BPE / SentencePiece）核心價值：控制詞表大小並徹底解決未登錄詞（OOV）。'
  },
  {
    id: 'L22-053',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22402',
    source: 'extended',
    questionType: 'scenario',
    difficulty: 'intermediate',
    stem: '在處理大規模多變量時序感測資料以訓練設備壽命預測（RUL）模型時，資料管線發現部分產線機台因為網路斷線導致數值連續缺失 15 分鐘。下列哪一種填補策略比「拿全年度整條產線的平均溫度直接填補」更符合時間序列物理特性？',
    options: [
      '前向填補（Forward Fill, ffill）或時間線性插值（Time-based Interpolation），若持續斷線過久則標註設備斷線品質旗標',
      '使用整個資料集十年後才會發生的未來最大溫度來填補今天',
      '全部填補為負無窮大 -999999 並直接送入線性迴歸模型',
      '隨機從完全不同廠區的冷氣機溫度亂數填入'
    ],
    answerIndex: 0,
    explanation: '物理時間序列具高度時間局部連續性，用過去相鄰時刻平滑延續（`ffill` 或依時間戳記插值，注意不可跨越未來資訊造成洩漏）遠優於拿全局平均值破壞局部趨勢；若斷線過久應搭配缺失旗標讓模型辨識非真實量測值。',
    keyTakeaway: '時序資料缺失忌拿全局均值或未來值（防洩漏），宜採僅依過去資訊的 ffill / 局部插值＋缺失旗標。'
  },
  {
    id: 'L22-054',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22404',
    source: 'extended',
    questionType: 'governance',
    difficulty: 'intermediate',
    stem: '企業欲將客戶關係管理（CRM）資料庫內含有的信用卡號、電話與身分證號送往測試環境供開發團隊建置 AI 測試管線，下列哪種作法能兼顧欄位格式真實性（例如讓測試程式驗證 10 碼格式）又徹底避免敏感個資外洩？',
    options: [
      '使用格式保留遮罩 / 不可逆雜湊加鹽（Salted Hash）或產生擬真合成資料（Synthetic Data）替換真實敏感欄位',
      '直接把正式環境完整明文資料複製貼上到公開 GitHub 儲存庫方便開發者取用',
      '僅把文字顏色設成白色讓大家在螢幕上看不見',
      '將所有欄位內容改名為「機密」但仍保留真實卡號'
    ],
    answerIndex: 0,
    explanation: '非生產環境（開發/測試）絕不應直接接觸真實明文 PII。實務應於資料離開生產環境前執行靜態資料遮罩（Data Masking）、格式保留加密/權杖化（Tokenization）、加鹽不可逆雜湊或擬真合成資料取代。',
    keyTakeaway: '測試/開發環境嚴禁明文正式個資：應採靜態遮罩、加鹽雜湊、Tokenization 或合成資料。'
  },
  {
    id: 'L22-055',
    subject: 'L22',
    unit: 'L224',
    indicator: 'L22401',
    source: 'extended',
    questionType: 'concept',
    difficulty: 'intermediate',
    stem: '當訓練資料集規模從數萬筆急遽擴增至數億筆（Variety 與 Volume 皆暴增）時，對於「簡單線性模型」與「高容量深度學習模型」的驗證表現趨勢（Scaling Behavior），下列描述何者最符合實證規律？',
    options: [
      '資料量極大時，容量有限的線性模型往往較早出現效能瓶頸（高偏差欠擬合）；而具備高表示容量的深度學習模型能持續吸收海量多樣訊號，效能隨著資料與算力規模上升而持續提升',
      '簡單線性模型在資料超過一億筆後會自動轉化為多層捲積神經網路',
      '深度學習模型在只有 50 筆資料時必定遠勝過任何簡單線性模型或樹模型',
      '資料量越多，任何模型的訓練時間一定越短'
    ],
    answerIndex: 0,
    explanation: '這正是深度學習與大數據相輔相成的核心動機：小樣本表格資料往往是傳統統計或 GBDT 表現穩健且不易過擬合；當面臨海量（Volume）且富含非結構化多樣態（Variety：文、圖、音）數據時，傳統淺層模型容量飽和，深度神經網路與 Transformer 則展現明確的 Scaling Laws 優勢。',
    keyTakeaway: '大數據與 AI 規模律：小樣本結構化宜用傳統 ML/GBDT；海量多模態數據才能充分釋放深度學習容量優勢。'
  }
];
