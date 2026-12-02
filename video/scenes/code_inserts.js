// 插在各段中间的五个代码镜（镜 18、22、24、29、38）
// 镜 18 结果图怎么画（matplotlib）、镜 22 五折交叉验证（scikit-learn）、镜 24 打乱一组特征（numpy）、镜 29 拟合直线（numpy）、镜 38 单款查询（joblib、命令行）。
// 每镜开头把前一镜最后一帧缩小淡出，结尾把下一镜第一帧淡回来，下一镜照原样接着画，前后的镜不用重录。
// 左边代码面板（engine/code_panel.js），右边演示这几行在做什么。数字从 data.json 读。变量都带 C 结尾。

let BC = null;
let layerC = null;
let FIT_C = null;  // 镜 29 散点的坐标范围

const RXC = 1150;
const RRC = 1850;
const PANEL_C = { x: 70, y: 150, w: 1010 };
const INSERTS_C = [18, 22, 24, 29, 38];

const CODE_C = {
  18: { file: "viz/method_comparison.py", lines: [
    "fig = plt.figure(figsize=(9, 7.5))",
    "grid = fig.add_gridspec(2, 2, height_ratios=[1.6, 1])",
    "draw_distribution(fig.add_subplot(grid[0, :]), ratios, variants, n_bins)",
    "…",
    "bars = ax.bar(names, values, color=colors, width=0.6)",
    "ax.bar_label(bars, [label_format(v) for v in values], padding=3, color=INK, fontsize=10)",
    "…",
    "fig.savefig(output_path, dpi=150)",
  ] },
  22: { file: "analysis/evaluation.py · analysis/signal_a.py", lines: [
    "rng = np.random.default_rng(seed)",
    "shuffled = rng.permutation(n_samples)",
    "…",
    "for fold in range(N_FOLDS):",
    "    is_test = folds == fold",
    "    model = HistGradientBoostingRegressor(**params)",
    "    model.fit(inputs[~is_test], ln_k[~is_test])",
    "    predicted[is_test] = model.predict(inputs[is_test])",
  ] },
  24: { file: "analysis/feature_importance.py", lines: [
    "def shuffle_group(test_inputs, columns, rng):",
    "    shuffled = test_inputs.copy()",
    "    order = rng.permutation(len(test_inputs))",
    "    shuffled[columns] = test_inputs[columns].to_numpy()[order]",
    "    return shuffled",
  ] },
  29: { file: "analysis/signal_b.py", lines: [
    "def fit_line(x, y):",
    "    b, a = np.polyfit(x, y, 1)",
    "    return a, b",
    "…",
    "a, b = fit_line(ln_t[~is_test], ln_h[~is_test])",
    "guessed_ln_h = a + b * ln_t[is_test]",
    "ln_players = np.log(total_hours[is_test]) - guessed_ln_h",
  ] },
  38: { file: "query/__main__.py", lines: [
    'ln_tree = frozen["tree"].predict(build_inputs(sample, frozen["tag_list"]))[0]',
    "…",
    "signal_a = alpha * ln_tree + beta * ln_age + gamma",
    "…",
    'a_share = frozen["a_share_by_bin"][np.digitize(reviews, REVIEW_BIN_STARTS[1:])]',
    "ln_k = a_share * signal_a + (1 - a_share) * signal_b",
    "units = reviews * np.exp(ln_k)",
    'low, high = frozen["interval_ratios"][has_b]',
  ] },
};

function preparePartC(data) {
  layerC = document.createElement("canvas");
  layerC.width = W;
  layerC.height = H;
  BC = buildBeatsC();
  const pts = data.fusion.fit.points;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  FIT_C = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

function buildBeatsC() {
  const b = {};
  for (const n of INSERTS_C) {
    const s = shot(n);
    b["s" + n] = s.start;
    b["end" + n] = s.start + s.secs;
    b["speakEnd" + n] = s.times[s.times.length - 1];
  }
  // 镜 18
  b.mplC = word(18, "matplotlib");
  b.gridC = word(18, "划分");
  b.barsC = word(18, "柱子");
  b.labelC = word(18, "标注");
  b.saveC = word(18, "存为");
  // 镜 22
  b.seedC = word(22, "固定随机种子");
  b.gbdtC = word(22, "梯度提升树");
  b.boolC = word(22, "布尔索引");
  // 镜 24
  b.permC = word(24, "随机置换");
  b.stripC = word(24, "剥离行索引");
  b.alignC = word(24, "自动对齐");
  // 镜 29
  b.lsqC = word(29, "最小二乘");
  b.subC = word(29, "对数相减");
  // 镜 38
  b.frozenC = word(38, "冻结保存");
  b.cliC = word(38, "命令行");
  b.readC = word(38, "直接读取");
  b.weightC = word(38, "分档权重");
  return b;
}

// 一镜内容进出的时刻：开头的淡出走完再进，旁白念完 0.45 秒后退
function windowC(n) {
  return { enter: BC["s" + n] + 0.45, exit: BC["speakEnd" + n] + 0.45 };
}
function fadeC(t, n) {
  const w = windowC(n);
  return 1 - ease.inCubic(ramp(t, w.exit, w.exit + 0.35));
}
// 镜 38 的代码最长 80 个字符，放左半边字太小，改成横跨整个画面上方，终端放到下面
const PANEL_WIDE_C = { x: 70, y: 110, w: 1780 };
// 镜 18 的代码有一行 88 个字符，面板放宽一点；右边留给图，面板上下居中对着图
const PANEL_PLOT_C = { x: 70, y: 300, w: 1080 };
function panelC(ctx, n, t, marks) {
  const w = windowC(n);
  const place = n === 38 ? PANEL_WIDE_C : n === 18 ? PANEL_PLOT_C : PANEL_C;
  drawCodePanel(ctx, { ...place, ...CODE_C[n], enter: w.enter, exit: w.exit, marks }, t);
}
function tagC(ctx, text, x, y, t, at, color = COLOR.dim, size = 22, align = "left") {
  riseSegs(ctx, [cjk(text, size, color, 500)], x, y, ramp(t, at, at + 0.35), 0, align);
}

// ---------- 镜 18：结果图是 matplotlib 画的 ----------

// 仓库里 viz/method_comparison.py 存下的真图（1350 × 1125 像素）。按代码的顺序一块块露出来：
// 画布 → 划分子图（三块细框）→ 上面的分布曲线 → 下面两张图的柱子 → 柱顶数值 → 存成文件
const FIGURE_C = "figures/method_comparison.png";
IMAGES[FIGURE_C] = null;
const FIG_C = { x: 1200, y: 200, w: 650 };  // 图在画面上的位置和宽度，高度按原图比例
// 原图里的几块（原图像素）：上面一张图连总标题、下面左右两张
const FIG_TOP_C = { x: 0, y: 0, w: 1350, h: 695 };
const FIG_BOTTOM_C = [{ x: 0, y: 700, w: 675, h: 425 }, { x: 675, y: 700, w: 675, h: 425 }];
const FIG_BASE_C = 1068;  // 下面两张图柱子的底线（原图像素）
// 柱顶的 6 个数值（原图像素的框），念到“标注”之前先用白底盖住
const FIG_LABELS_C = [[148, 876, 76, 30], [353, 816, 76, 30], [556, 755, 76, 30], [802, 755, 64, 30], [1007, 810, 64, 30], [1209, 844, 64, 30]];

function drawPlotC(ctx, t) {
  panelC(ctx, 18, t, [
    { at: BC.mplC, lines: [0] },
    { at: BC.gridC, lines: [1, 2] },
    { at: BC.barsC, lines: [4] },
    { at: BC.labelC, lines: [5] },
    { at: BC.saveC, lines: [7] },
  ]);
  const img = IMAGES[FIGURE_C];
  const k = FIG_C.w / img.width;
  const h = img.height * k;
  const fade = fadeC(t, 18);
  if (fade <= 0) return;
  ctx.save();
  ctx.globalAlpha *= fade;
  // 保存时整张图顶一下
  const s = 1 + 0.025 * kick(t, BC.saveC + 0.1);
  ctx.translate(FIG_C.x + FIG_C.w / 2, FIG_C.y + h / 2);
  ctx.scale(s, s);
  ctx.translate(-FIG_C.w / 2, -h / 2);

  // 画布：白底从上往下展开，边框一笔画出
  const canvasIn = ease.outQuint(ramp(t, BC.mplC, BC.mplC + 0.5));
  if (canvasIn <= 0) { ctx.restore(); return; }
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, FIG_C.w, h * canvasIn);
  growLine(ctx, [[0, 0], [FIG_C.w, 0], [FIG_C.w, h], [0, h], [0, 0]], canvasIn, { color: COLOR.line, width: 2, cap: "butt" });

  // 原图的一块，只露出 [x, x + w * px] × [y + h * (1 - py), y + h] 这部分（px 从左往右，py 从下往上）
  const piece = (r, px, py) => {
    if (px <= 0 || py <= 0) return;
    const sw = r.w * px;
    const sh = r.h * py;
    const sy = r.y + r.h - sh;
    ctx.drawImage(img, r.x, sy, sw, sh, r.x * k, sy * k, sw * k, sh * k);
  };
  // 划分子图：三块的位置先用细虚框标出来
  const boxes = ease.outQuint(ramp(t, BC.gridC, BC.gridC + 0.4)) * (1 - ramp(t, BC.saveC, BC.saveC + 0.3));
  if (boxes > 0) {
    for (const r of [FIG_TOP_C, ...FIG_BOTTOM_C]) {
      const x0 = r.x * k + 6, y0 = r.y * k + 6, x1 = (r.x + r.w) * k - 6, y1 = (r.y + r.h) * k - 6;
      growLine(ctx, [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], boxes, { color: COLOR.acc, width: 1.5, cap: "butt", dash: [6, 5], alpha: 0.7 });
    }
  }
  // 上面的分布曲线：从左往右刷出来
  piece(FIG_TOP_C, ease.inOutCubic(ramp(t, BC.gridC + 0.3, BC.gridC + 1.3)), 1);
  // 下面两张：柱子从底往上长（连同坐标轴一起露出来），柱顶的数值先盖着
  const grow = ease.outQuint(ramp(t, BC.barsC, BC.barsC + 0.8));
  for (const r of FIG_BOTTOM_C) {
    // 先露出底线以下的刻度字，再往上长到整块
    const below = (r.y + r.h - FIG_BASE_C) / r.h;
    piece(r, 1, grow > 0 ? below + (1 - below) * grow : 0);
  }
  if (grow > 0) {
    FIG_LABELS_C.forEach(([x, y, w, lh], i) => {
      const at = BC.labelC + i * 0.06;
      const open = ramp(t, at, at + 0.2);
      if (open >= 1) return;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(x * k, y * k, w * k, lh * k * (1 - open));
    });
  }
  ctx.restore();

  // 存为图片：图下面弹出文件名
  const chip = ramp(t, BC.saveC + 0.15, BC.saveC + 0.45);
  if (chip > 0) {
    ctx.save();
    ctx.globalAlpha *= fade;
    const cy = FIG_C.y + h + 52;
    const sc = 0.7 + 0.3 * spring(t - BC.saveC - 0.15, 3, 0.55);
    ctx.translate(FIG_C.x + FIG_C.w / 2, cy);
    ctx.scale(sc, sc);
    const seg = [mono(FIGURE_C, 22, COLOR.acc)];
    const w = measureSegs(ctx, seg) + 40;
    ctx.fillStyle = COLOR.accFill;
    ctx.strokeStyle = COLOR.acc;
    ctx.lineWidth = 2;
    roundRect(ctx, -w / 2, -26, w, 52, 10);
    ctx.fill();
    ctx.stroke();
    drawSegs(ctx, seg, -w / 2 + 20, 8);
    ctx.restore();
  }
}

// ---------- 镜 22：五折交叉验证 ----------

function drawFoldsC(ctx, t) {
  panelC(ctx, 22, t, [{ at: BC.seedC, lines: [0, 1] }, { at: BC.gbdtC, lines: [3, 5] }, { at: BC.boolC, lines: [4, 6, 7] }]);
  const { enter } = windowC(22);
  const sizes = DATA.code.fold_sizes;
  const total = sizes.reduce((a, b) => a + b, 0);
  const gap = 6;
  const width = RRC - RXC - gap * 4;
  ctx.save();
  ctx.globalAlpha *= fadeC(t, 21);
  riseSegs(ctx, [mono("seed = 0", 28, COLOR.acc)], RXC, 330, ramp(t, BC.seedC, BC.seedC + 0.35));
  // 5 折各多少款，一段一段排开
  let x = RXC;
  const segs = sizes.map((n) => {
    const w = (n / total) * width;
    const seg = { x, w, n };
    x += w + gap;
    return seg;
  });
  // 念到“梯度提升树”起，5 折轮流当考题，到旁白念完正好轮完
  const loop0 = BC.gbdtC;
  const loop1 = BC.speakEnd22;
  const per = (loop1 - loop0) / 5;
  const current = t < loop0 ? -1 : Math.min(4, Math.floor((t - loop0) / per));
  const y = 470;
  segs.forEach((s, i) => {
    const at = enter + 0.4 + i * 0.08;
    const g = ease.outQuint(ramp(t, at, at + 0.4));
    const isTest = i === current;
    ctx.save();
    ctx.globalAlpha *= isTest ? 0.9 : 0.42;
    ctx.fillStyle = isTest ? COLOR.acc : COLOR.ink;
    ctx.fillRect(s.x, y - 24, s.w * g, 48);
    ctx.restore();
    riseSegs(ctx, [num(String(s.n), 20, COLOR.dim)], s.x + s.w / 2, y + 56, ramp(t, at + 0.1, at + 0.4), 0, "center");
  });
  // 考题那一段上面标 is_test，其余四段是 ~is_test，拿去训练
  if (current >= 0) {
    const s = segs[current];
    const into = ramp(t, loop0 + current * per, loop0 + current * per + 0.2);
    riseSegs(ctx, [mono("is_test", 22, COLOR.acc)], s.x + s.w / 2, y - 40, into, 0, "center");
    riseSegs(ctx, [mono("~is_test → model.fit", 22, COLOR.ink)], RXC, 600, ramp(t, loop0, loop0 + 0.35));
  }
  // 预测向量：每轮把考题那一段的预测填进去
  const py = 700;
  const frame = ease.outQuint(ramp(t, enter + 0.6, enter + 1.0));
  ctx.strokeStyle = COLOR.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(RXC, py - 18, (RRC - RXC) * frame, 36);
  riseSegs(ctx, [mono("predicted", 22, COLOR.dim)], RXC, py - 34, ramp(t, enter + 0.7, enter + 1.0));
  segs.forEach((s, i) => {
    const at = loop0 + i * per + per * 0.55;
    const f = ease.outQuint(ramp(t, at, at + 0.3));
    if (f <= 0) return;
    ctx.fillStyle = COLOR.acc;
    ctx.globalAlpha = 0.85 * fadeC(t, 21);
    ctx.fillRect(s.x, py - 16, s.w * f, 32);
    ctx.globalAlpha = fadeC(t, 21);
  });
  // 五折填满：右上落定树模型的成绩
  const done = loop1 - 0.1;
  const tree = DATA.methods.tree;
  if (t >= done) {
    riseSegs(ctx, [num((tree.hit_rate * 100).toFixed(1), 64, COLOR.acc), num("%", 36, COLOR.acc)], RRC, 210, ramp(t, done, done + 0.35), 0, "right");
    tagC(ctx, "估对比例", RRC, 256, t, done + 0.15, COLOR.dim, 22, "right");
  }
  ctx.restore();
}

// ---------- 镜 24：打乱一组特征 ----------

function drawShuffleC(ctx, t) {
  panelC(ctx, 24, t, [{ at: BC.permC, lines: [2] }, { at: BC.stripC, lines: [3] }]);
  const { enter } = windowC(24);
  const sh = DATA.code.shuffle;
  const heads = ["原价", "均价", "折25", "折50", "折75"];
  const rowH = 58;
  const y0 = 420;
  const idxX = RXC + 30;
  const colX = (j) => RXC + 190 + j * 128;
  ctx.save();
  ctx.globalAlpha *= fadeC(t, 23);
  tagC(ctx, "行索引", idxX, y0 - 70, t, enter + 0.3, COLOR.dim, 20, "center");
  tagC(ctx, "价格组 5 列", colX(2), y0 - 108, t, enter + 0.3, COLOR.ink, 22, "center");
  heads.forEach((h, j) => tagC(ctx, h, colX(j), y0 - 70, t, enter + 0.35 + j * 0.04, COLOR.dim, 20, "center"));
  growLine(ctx, [[RXC, y0 - 50], [RRC - 20, y0 - 50]], ease.outQuint(ramp(t, enter + 0.3, enter + 0.8)), { color: COLOR.line, width: 2, cap: "butt" });
  // 打乱：第 r 行换成原来第 order[r] 行的 5 个值，一行 5 个值一起挪
  const move = ease.inOutCubic(ramp(t, BC.permC + 0.2, BC.permC + 1.0));
  // 剥离行索引：每行值前面带着的原行号（朱红小字）淡掉
  const strip = ramp(t, BC.stripC + 0.2, BC.stripC + 0.6);
  const rowOf = new Array(sh.order.length);
  sh.order.forEach((from, r) => { rowOf[from] = r; });
  sh.values.forEach((vals, i) => {
    const at = enter + 0.5 + i * 0.07;
    const enterP = ramp(t, at, at + 0.4);
    const yFixed = y0 + i * rowH;
    // 左边固定不动的行索引
    riseSegs(ctx, [mono(String(i), 24, COLOR.dim)], idxX, yFixed + 8, enterP, 0, "center");
    // 这一行的值挪到新位置
    const y = lerp(yFixed, y0 + rowOf[i] * rowH, move) + 8;
    if (strip < 1) {
      ctx.save();
      ctx.globalAlpha *= 1 - strip;
      riseSegs(ctx, [mono(String(i), 18, COLOR.acc)], colX(0) - 70, y, enterP, 0, "center");
      ctx.restore();
    }
    vals.forEach((v, j) => {
      riseSegs(ctx, [mono(v.toFixed(2), 22, move > 0 && move < 1 ? COLOR.acc : COLOR.ink)], colX(j), y, enterP, 0, "center");
    });
  });
  codeBigNumber(ctx, "5", "列同一个顺序", RRC, 210, t, BC.permC + 1.0);
  ctx.restore();
}

// ---------- 镜 29：最小二乘拟合直线 ----------

function drawFitC(ctx, t) {
  panelC(ctx, 29, t, [{ at: BC.lsqC, lines: [0, 1, 2, 4] }, { at: BC.subC, lines: [5, 6] }]);
  const { enter } = windowC(29);
  const fit = DATA.fusion.fit;
  const bx0 = RXC + 40;
  const bx1 = RRC - 20;
  const by0 = 320;
  const by1 = 720;
  const sx = (v) => lerp(bx0, bx1, (v - FIT_C.x0) / (FIT_C.x1 - FIT_C.x0));
  const sy = (v) => lerp(by1, by0, (v - FIT_C.y0) / (FIT_C.y1 - FIT_C.y0));
  ctx.save();
  ctx.globalAlpha *= fadeC(t, 28);
  const axes = ease.outQuint(ramp(t, enter + 0.3, enter + 0.8));
  growLine(ctx, [[bx0, by0], [bx0, by1], [bx1, by1]], axes, { color: COLOR.dim, width: 2, cap: "butt" });
  riseSegs(ctx, [mono("ln t", 22, COLOR.dim)], bx1, by1 + 36, ramp(t, enter + 0.5, enter + 0.8), 0, "right");
  riseSegs(ctx, [mono("ln h", 22, COLOR.dim)], bx0 - 12, by0 + 8, ramp(t, enter + 0.5, enter + 0.8), 0, "right");
  // 3722 个点从左往右扫进来
  const sweep = ramp(t, enter + 0.5, enter + 1.3);
  ctx.fillStyle = COLOR.ink;
  ctx.globalAlpha = 0.2 * fadeC(t, 28);
  for (const [x, y] of fit.points) {
    if ((x - FIT_C.x0) / (FIT_C.x1 - FIT_C.x0) > sweep) continue;
    ctx.fillRect(sx(x) - 1.5, sy(y) - 1.5, 3, 3);
  }
  ctx.globalAlpha = fadeC(t, 28);
  // 念到“最小二乘”：朱红直线一笔画出 ln h = a + b × ln t
  const line = ease.outQuint(ramp(t, BC.lsqC, BC.lsqC + 0.7));
  const lx0 = FIT_C.x0;
  const lx1 = FIT_C.x1;
  growLine(ctx, [[sx(lx0), sy(fit.a + fit.b * lx0)], [sx(lx1), sy(fit.a + fit.b * lx1)]], line, { color: COLOR.acc, width: 5, head: 7 });
  riseSegs(ctx, [mono("a = " + fit.a.toFixed(3), 26, COLOR.acc)], bx0 + 30, by0 + 30, ramp(t, BC.lsqC + 0.6, BC.lsqC + 0.9));
  riseSegs(ctx, [mono("b = " + fit.b.toFixed(3), 26, COLOR.acc)], bx0 + 30, by0 + 70, ramp(t, BC.lsqC + 0.75, BC.lsqC + 1.05));
  // 念到“对数相减”：下面升起玩家数怎么算
  riseSegs(ctx, [cjk("ln 玩家数 = ln 总小时 − ln 人均小时", 28, COLOR.ink, 600)], (RXC + RRC) / 2, 812, ramp(t, BC.subC, BC.subC + 0.4), 0, "center");
  codeBigNumber(ctx, String(DATA.fusion.n_with_b), "款", RRC, 210, t, enter + 1.2);
  ctx.restore();
}

// ---------- 镜 38：单款查询 ----------

function drawQueryC(ctx, t) {
  panelC(ctx, 38, t, [{ at: BC.frozenC, lines: [0, 2] }, { at: BC.weightC, lines: [4, 5, 6, 7] }]);
  const q = DATA.calibration.query;
  const code = DATA.code;
  ctx.save();
  ctx.globalAlpha *= fadeC(t, 37);
  // 终端窗口
  const tx0 = 70;
  const tx1 = 1250;
  const ty0 = 600;
  const ty1 = 930;
  const open = ease.outQuint(ramp(t, BC.cliC - 0.3, BC.cliC + 0.2));
  if (open > 0) {
    ctx.fillStyle = "rgba(28,27,25,0.92)";
    roundRect(ctx, tx0, ty0, (tx1 - tx0), (ty1 - ty0) * open, 12);
    ctx.fill();
  }
  const light = "#F6F2EA";
  const typed = "$ python -m query " + code.query_appid;
  const nChars = Math.floor(typed.length * ramp(t, BC.cliC, BC.cliC + 0.9));
  if (open >= 1) {
    drawSegs(ctx, [mono(typed.slice(0, nChars), 24, light)], tx0 + 30, ty0 + 60);
  }
  // 冻结文件：一个小方块，念到“直接读取”时滑进终端、同时淡掉（画在终端上面，不留暗影）
  const chipIn = spring(t - BC.frozenC, 2.4, 0.6);
  const slide = ease.inOutCubic(ramp(t, BC.readC, BC.readC + 0.5));
  if (t > BC.frozenC) {
    const cx = lerp(1560, 1080, slide);
    const cy = lerp(720, 700, slide);
    ctx.save();
    ctx.globalAlpha *= 1 - slide;
    ctx.translate(cx, cy);
    ctx.scale(chipIn, chipIn);
    ctx.fillStyle = COLOR.accFill;
    ctx.strokeStyle = COLOR.acc;
    ctx.lineWidth = 2;
    roundRect(ctx, -150, -28, 300, 56, 10);
    ctx.fill();
    ctx.stroke();
    drawSegs(ctx, [mono("frozen.joblib", 24, COLOR.acc)], -98, 9);
    ctx.restore();
  }
  // 输出四行：和 query/__main__.py 打印的格式一样
  const fmt = (v) => Math.round(v).toLocaleString("en-US");
  const lines = [
    [cjk(`${q.name}（${code.query_appid}）  截止 ${code.query_cutoff}，评测 ${q.reviews} 条`, 22, light, 500)],
    [cjk("估计销量：约 ", 24, light, 500), mono(fmt(q.units), 24, "#F08A73"), cjk(" 份", 24, light, 500)],
    [cjk("80% 区间：", 22, light, 500), mono(`${fmt(q.low)} ～ ${fmt(q.high)}`, 22, light), cjk(" 份", 22, light, 500)],
    [cjk("置信标签：" + q.label, 22, light, 500)],
  ];
  lines.forEach((segs, i) => {
    const at = BC.weightC + 0.2 + i * 0.25;
    riseSegs(ctx, segs, tx0 + 30, ty0 + 120 + i * 52, ramp(t, at, at + 0.3));
  });
  ctx.restore();
}

function drawPartC(ctx, chart, t) {
  const n = currentShot(t).n;
  const s = BC["s" + n];
  const end = BC["end" + n];
  // 前一镜最后一帧缩小淡出
  drawBridgeOut(ctx, layerC, s - 1 / 120, t, s);
  if (n === 18) drawPlotC(ctx, t);
  if (n === 22) drawFoldsC(ctx, t);
  if (n === 24) drawShuffleC(ctx, t);
  if (n === 29) drawFitC(ctx, t);
  if (n === 38) drawQueryC(ctx, t);
  // 下一镜第一帧淡回来：和这一镜内容的退场交叉着来，中间不留空白
  drawBridgeIn(ctx, layerC, end, t, windowC(n).exit, end);
}

PARTS.push({ shots: INSERTS_C, prepare: preparePartC, draw: drawPartC });
