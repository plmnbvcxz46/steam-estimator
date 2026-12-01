// 插在各段中间的四个代码镜（镜 21、23、28、37）
// 镜 21 五折交叉验证（scikit-learn）、镜 23 打乱一组特征（numpy）、镜 28 拟合直线（numpy）、镜 37 单款查询（joblib、命令行）。
// 每镜开头把前一镜最后一帧缩小淡出，结尾把下一镜第一帧淡回来，下一镜照原样接着画，前后的镜不用重录。
// 左边代码面板（engine/code_panel.js），右边演示这几行在做什么。数字从 data.json 读。变量都带 C 结尾。

let BC = null;
let layerC = null;
let FIT_C = null;  // 镜 28 散点的坐标范围

const RXC = 1150;
const RRC = 1850;
const PANEL_C = { x: 70, y: 150, w: 1010 };
const INSERTS_C = [21, 23, 28, 37];

const CODE_C = {
  21: { file: "analysis/evaluation.py · analysis/signal_a.py", lines: [
    "rng = np.random.default_rng(seed)",
    "shuffled = rng.permutation(n_samples)",
    "…",
    "for fold in range(N_FOLDS):",
    "    is_test = folds == fold",
    "    model = HistGradientBoostingRegressor(**params)",
    "    model.fit(inputs[~is_test], ln_k[~is_test])",
    "    predicted[is_test] = model.predict(inputs[is_test])",
  ] },
  23: { file: "analysis/feature_importance.py", lines: [
    "def shuffle_group(test_inputs, columns, rng):",
    "    shuffled = test_inputs.copy()",
    "    order = rng.permutation(len(test_inputs))",
    "    shuffled[columns] = test_inputs[columns].to_numpy()[order]",
    "    return shuffled",
  ] },
  28: { file: "analysis/signal_b.py", lines: [
    "def fit_line(x, y):",
    "    b, a = np.polyfit(x, y, 1)",
    "    return a, b",
    "…",
    "a, b = fit_line(ln_t[~is_test], ln_h[~is_test])",
    "guessed_ln_h = a + b * ln_t[is_test]",
    "ln_players = np.log(total_hours[is_test]) - guessed_ln_h",
  ] },
  37: { file: "query/__main__.py", lines: [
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
  // 镜 21
  b.seedC = word(21, "固定随机种子");
  b.gbdtC = word(21, "梯度提升树");
  b.boolC = word(21, "布尔索引");
  // 镜 23
  b.permC = word(23, "随机置换");
  b.stripC = word(23, "剥离行索引");
  b.alignC = word(23, "自动对齐");
  // 镜 28
  b.lsqC = word(28, "最小二乘");
  b.subC = word(28, "对数相减");
  // 镜 37
  b.frozenC = word(37, "冻结保存");
  b.cliC = word(37, "命令行");
  b.readC = word(37, "直接读取");
  b.weightC = word(37, "分档权重");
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
// 镜 37 的代码最长 80 个字符，放左半边字太小，改成横跨整个画面上方，终端放到下面
const PANEL_WIDE_C = { x: 70, y: 110, w: 1780 };
function panelC(ctx, n, t, marks) {
  const w = windowC(n);
  const place = n === 37 ? PANEL_WIDE_C : PANEL_C;
  drawCodePanel(ctx, { ...place, ...CODE_C[n], enter: w.enter, exit: w.exit, marks }, t);
}
function tagC(ctx, text, x, y, t, at, color = COLOR.dim, size = 22, align = "left") {
  riseSegs(ctx, [cjk(text, size, color, 500)], x, y, ramp(t, at, at + 0.35), 0, align);
}

// ---------- 镜 21：五折交叉验证 ----------

function drawFoldsC(ctx, t) {
  panelC(ctx, 21, t, [{ at: BC.seedC, lines: [0, 1] }, { at: BC.gbdtC, lines: [3, 5] }, { at: BC.boolC, lines: [4, 6, 7] }]);
  const { enter } = windowC(21);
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
  const loop1 = BC.speakEnd21;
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

// ---------- 镜 23：打乱一组特征 ----------

function drawShuffleC(ctx, t) {
  panelC(ctx, 23, t, [{ at: BC.permC, lines: [2] }, { at: BC.stripC, lines: [3] }]);
  const { enter } = windowC(23);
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

// ---------- 镜 28：最小二乘拟合直线 ----------

function drawFitC(ctx, t) {
  panelC(ctx, 28, t, [{ at: BC.lsqC, lines: [0, 1, 2, 4] }, { at: BC.subC, lines: [5, 6] }]);
  const { enter } = windowC(28);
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

// ---------- 镜 37：单款查询 ----------

function drawQueryC(ctx, t) {
  panelC(ctx, 37, t, [{ at: BC.frozenC, lines: [0, 2] }, { at: BC.weightC, lines: [4, 5, 6, 7] }]);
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
  if (n === 21) drawFoldsC(ctx, t);
  if (n === 23) drawShuffleC(ctx, t);
  if (n === 28) drawFitC(ctx, t);
  if (n === 37) drawQueryC(ctx, t);
  // 下一镜第一帧淡回来：和这一镜内容的退场交叉着来，中间不留空白
  drawBridgeIn(ctx, layerC, end, t, windowC(n).exit, end);
}

PARTS.push({ shots: INSERTS_C, prepare: preparePartC, draw: drawPartC });
