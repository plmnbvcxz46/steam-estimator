// 叠在原镜头空处的代码面板：画面照旧，旁边放出这一步在仓库里对应的 numpy、pandas、matplotlib 代码。
// 镜 2–3 画散点图（matplotlib），镜 4–5 分档算百分位（numpy），镜 6 剔除个位数评测（numpy 布尔索引），
// 镜 15–17 三种方法（numpy、pandas、scikit-learn）（镜 21 分折的代码是那一镜画面的一部分，在 4_tree_model.js），
// 镜 27 打乱各组后的成绩图（matplotlib），镜 35 按年龄分档求平均再画折线（pandas 的 cut、groupby，matplotlib），镜 36 八成区间（numpy 的 quantile）。
// 每镜把原有元素挪一挪给代码让出位置，代码排进版面里，不另外贴一块底板。
// 每块面板在镜头开头之后进、在下一个插入镜冻结前一镜之前退完，相邻镜头的衔接不受影响。
// 第三段右栏放不下时用面板的滚动（visible + scroll），不缩小字号。变量都带 O 结尾。

// 面板都不画底板（flat），直接排进版面，左边缘和这一镜原有的元素对齐：
// 第一段右栏：公式、数字下面接着排代码，和公式下面那道线一样宽（镜 2、4–6）
const COLUMN1_O = { x: COL, y: 345, w: 700, maxSize: 22, flat: true };
// 第三段右栏：公式下面、柱子上面（镜 15–17）
const COLUMN2_O = { x: COL, y: 205, w: 700, maxSize: 22, flat: true };
// 镜 27：两栏成绩上面，从行名左边排到右栏的右端
const ABOVE_SCORES_O = { x: CH4.nameX, y: 40, w: CH4.hitF - CH4.nameX, maxSize: 22, flat: true };
// 镜 35：折线图和柱子上面，从折线图左边排到柱子的参照线右端
const ABOVE_AGE_O = { x: AGE6.x0, y: 50, w: BAR6.refX1 - AGE6.x0, maxSize: 22, flat: true };
// 镜 36：两行点上面，和下面的横轴一样宽
const ABOVE_RATIO_O = { x: RATIO6.x0, y: 60, w: RATIO6.x1 - RATIO6.x0, maxSize: 22, flat: true };

let PAGES_O = null;

function shotEndO(n) {
  return shot(n).start + shot(n).secs;
}
// 退场不晚于这一镜结尾前 0.8 秒：插入镜和下一段会冻结这一镜的最后一帧
function exitBeforeO(n, at) {
  return Math.min(at, shotEndO(n) - 0.8);
}

function buildPagesO() {
  const speakEnd = (n) => shot(n).times[shot(n).times.length - 1];
  return [
    {
      // 镜 2：散点图怎么画出来的
      ...COLUMN1_O, file: "viz/reviews_vs_players.py",
      lines: [
        "fig, ax = plt.subplots(figsize=(8, 6))",
        "ax.scatter(",
        "    reviews[in_training], players[in_training],",
        '    s=6, alpha=0.25, color="#2a6fb0", linewidths=0,',
        "…",
        'ax.set_xscale("log")',
        'ax.set_yscale("log")',
        "…",
        "multiplier = np.exp(ln_k.mean())",
        "…",
        "estimate = multiplier * line_x",
        "ax.plot(",
        '    line_x, estimate, color="#c0561b", linewidth=1.2,',
      ],
      enter: word(2, "已知"),
      exit: shot(3).start + 0.3,
      marks: [
        { at: word(2, "已知") + 0.6, lines: [1, 2, 3] },
        { at: word(2, "双对数"), lines: [5, 6] },
        { at: word(2, "四十五度"), lines: [8, 10, 11, 12] },
      ],
    },
    {
      // 镜 4：分档、每档算百分位（numpy）
      ...COLUMN1_O, file: "viz/k_by_reviews.py",
      lines: [
        "k_by_bin = [[] for _ in BIN_STARTS]",
        "for _, reviews, players in points:",
        "    …",
        "    k_by_bin[index].append(players / reviews)",
        "…",
        "for index, k_values in enumerate(k_by_bin):",
        "    low, median, high = np.percentile(k_values, [10, 50, 90])",
      ],
      enter: shot(4).start + 0.5,
      exit: shot(5).start + 0.1,
      marks: [
        { at: word(4, "分档"), lines: [0, 3] },
        { at: word(4, "百分位"), lines: [6] },
      ],
    },
    {
      // 镜 5：同一个文件往下翻到画图（matplotlib）：中位数圆点、倍数标注、对数纵轴
      ...COLUMN1_O, file: "viz/k_by_reviews.py",
      lines: [
        "for x, s in zip(positions, summaries):",
        "    …",
        '    ax_k.plot(x, s["median"], "o", color=color, markersize=7)',
        "    ax_k.annotate(",
        "        f\"{s['high'] / s['low']:.0f} 倍\",",
        '        (x, s["high"]),',
        "…",
        'ax_k.set_yscale("log")',
      ],
      enter: shot(5).start + 0.5,
      exit: shot(6).start + 0.1,
      marks: [
        { at: word(5, "相差"), lines: [3, 4, 5] },
        { at: word(5, "评测越多"), lines: [2, 7] },
      ],
    },
    {
      // 镜 6：评测 1–9 条的游戏用布尔索引挑出来，不进训练
      ...COLUMN1_O, file: "analysis/evaluation.py · viz/reviews_vs_players.py",
      lines: [
        "DEFAULT_MIN_REVIEWS = 10",
        "…",
        "in_training = reviews >= DEFAULT_MIN_REVIEWS",
        "ax.scatter(",
        "    reviews[~in_training], players[~in_training],",
        '    s=6, alpha=0.25, color="#999999", linewidths=0,',
      ],
      enter: shot(6).start + 0.5,
      exit: exitBeforeO(6, speakEnd(6) + 0.3),
      marks: [
        { at: word(6, "个位数"), lines: [2, 4] },
        { at: word(6, "剔除"), lines: [0, 2] },
      ],
    },
    {
      // 镜 15：固定 k，numpy 布尔索引取其余四折的平均
      ...COLUMN2_O, file: "analysis/baselines.py",
      lines: [
        "predicted = np.empty(len(ln_k))",
        "for fold in range(N_FOLDS):",
        "    is_test = folds == fold",
        "    train_mean = ln_k[~is_test].mean()",
        "    predicted[is_test] = train_mean",
      ],
      enter: shot(15).start + 1.0,
      exit: shot(16).start + 0.1,
      marks: [{ at: word(15, "固定 k"), lines: [3, 4] }],
    },
    {
      // 镜 16：线性回归，pandas 取对数、去列、按中位数补缺
      ...COLUMN2_O, visible: 6, file: "analysis/baselines.py",
      lines: [
        "linear = inputs.copy()",
        "for column in LOG_COLUMNS:",
        "    linear[column] = np.log(linear[column])",
        'return linear.drop(columns=["lang_english"])',
        "…",
        "medians = train_inputs.median()",
        "train_inputs = train_inputs.fillna(medians)",
        "test_inputs = test_inputs.fillna(medians)",
        "…",
        "model.fit(train_inputs, ln_k[~is_test])",
      ],
      enter: shot(16).start + 0.5,
      exit: shot(17).start + 0.1,
      marks: [
        { at: word(16, "线性回归"), lines: [2, 3] },
        { at: word(16, "直接相加"), lines: [5, 6, 9] },
      ],
      scroll: [{ at: word(16, "直接相加") - 0.3, top: 4 }],
    },
    {
      // 镜 17：树模型，和三根柱子怎么画
      ...COLUMN2_O, file: "analysis/signal_a.py · viz/method_comparison.py",
      lines: [
        "model = HistGradientBoostingRegressor(**params)",
        "model.fit(inputs[~is_test], ln_k[~is_test])",
        "predicted[is_test] = model.predict(inputs[is_test])",
        "…",
        "bars = ax.bar(names, values, color=colors, width=0.6)",
      ],
      enter: shot(17).start + 0.5,
      exit: exitBeforeO(17, speakEnd(17) + 0.3),
      marks: [
        { at: word(17, "树模型"), lines: [0, 1] },
        { at: word(17, "估对比例"), lines: [4] },
      ],
    },
    {
      // 镜 27：打乱各组后的成绩图怎么画的（matplotlib）：基准竖线、横线段、圆点，和画面一一对应
      ...ABOVE_SCORES_O, file: "viz/feature_importance.py",
      lines: [
        'ax.axvline(baseline, color=BASELINE_COLOR, linewidth=2, label="全部特征原样")',
        "…",
        "ax.hlines(positions, baseline, means, color=BAR_COLOR, linewidth=6, alpha=0.35)",
        'ax.plot(means, positions, "o", color=BAR_COLOR, markersize=9, label="打乱该组后：5 种分折的平均值")',
      ],
      enter: shot(27).start + 1.0,
      exit: exitBeforeO(27, speakEnd(27) + 0.3),
      marks: [
        { at: shot(27).start + 1.4, lines: [0] },
        { at: word(27, "误差均增大"), lines: [2, 3] },
      ],
    },
    {
      // 镜 35：按年龄分 5 档，每档 ln k 求平均（pandas），再逐条画折线（matplotlib）
      ...ABOVE_AGE_O, file: "viz/calibration_age.py",
      lines: [
        'train_bins = pd.cut(train["game_age_years"], AGE_EDGES, include_lowest=True)',
        'points = {"train_truth": train.groupby(train_bins, observed=True)["ln_k"].mean().to_numpy()}',
        "…",
        'ax.plot(positions, np.exp(points[variant]), marker="o", color=color, linewidth=2, label=name)',
      ],
      enter: word(35, "越老") - 0.8,  // 和左边的折线图一起出来
      exit: shot(36).start + 0.1,
      marks: [
        { at: word(35, "越老"), lines: [0, 1] },
        { at: word(35, "不再成立"), lines: [3] },
      ],
    },
    {
      // 镜 36：留一法误差两头各去 10%，剩下的最小、最大就是八成区间（numpy）
      ...ABOVE_RATIO_O, file: "analysis/calibration.py",
      lines: [
        "tail = (1 - INTERVAL_LEVEL) / 2",
        "ratios = np.exp(true_ln_k - fused)",
        "…",
        "for group in (True, False):",
        "    low, high = np.quantile(ratios[has_b == group], [tail, 1 - tail])",
      ],
      enter: shot(36).start + 0.9,
      exit: exitBeforeO(36, speakEnd(36) + 0.3),
      marks: [
        { at: word(36, "八成把握"), lines: [0, 4] },
        { at: word(36, "两路估计"), lines: [3] },
      ],
    },
  ];
}

function drawOverlaysO(ctx, t) {
  if (!PAGES_O) PAGES_O = buildPagesO();
  for (const page of PAGES_O) drawCodePanel(ctx, page, t);
}

OVERLAYS.push(drawOverlaysO);
