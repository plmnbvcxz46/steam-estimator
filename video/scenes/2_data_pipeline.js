// 第二段：数据采集、清洗与建模准备（镜 7–14），8 个代码镜
// 镜 7：三层数据流（不放代码），四路爬虫的请求流进原始表，右上滚出请求总数。
// 镜 8–14：左边代码面板（engine/code_panel.js），右边演示这几行代码在做什么：
//   8 限速排队、9 重试退避、10 正则解析网页、11 事务和断点续传、12 价格变动点切段、13 pandas 拼模型输入、14 numpy 取 ln k。
// 开头把镜 6 最后一帧缩小淡出；结尾把镜 15 的第一帧淡回来，镜 15 照原样接着画。
// 数字都从 data.json 的 code 读。变量都带 D 结尾。

let BD = null;
let layerD = null;

const RXD = 1150;   // 右边演示区的左边、右边
const RRD = 1850;
const PANEL_D = { x: 70, y: 150, w: 1010 };

// 各镜代码面板里的代码（原文，和分镜稿表格下面的代码块一致）
const CODE_D = {
  8: { file: "crawler/http.py", lines: [
    "with _slot_lock:",
    "    …",
    "    else:",
    "        my_slot = max(now, last_slot + min_interval)",
    "    _next_slot[host] = my_slot",
    "wait = my_slot - now",
    "if wait > 0:",
    "    time.sleep(wait)",
  ] },
  9: { file: "crawler/http.py", lines: [
    "for attempt in range(MAX_RETRIES + 1):",
    "    …",
    "    elif resp.status_code == 429 or resp.status_code >= 500:",
    "        status = resp.status_code",
    "    else:",
    "        raise CrawlError(resp.status_code, …)",
    "    …",
    "    delay = BACKOFF_BASE ** (attempt + 1)",
  ] },
  10: { file: "crawler/sources/steamcharts.py", lines: [
    'bodies = re.findall(r"<tbody>(.*?)</tbody>", page, re.S)',
    "if len(bodies) != 1:",
    "    raise ValueError(…)",
    'for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", bodies[0], re.S):',
    '    cells = [re.sub(r"<[^>]+>", "", td).strip()',
    '             for td in re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)]',
    "    …",
    '    month = f"{int(year)}-{MONTHS[month_name]:02d}"',
  ] },
  11: { file: "crawler/sources/steamcharts.py", lines: [
    "done = crawl_log.done_keys(conn, SOURCE)",
    "todo = [appid for appid in appids if str(appid) not in done]",
    "…",
    "with conn:",
    '    conn.execute("DELETE FROM raw_charts_monthly WHERE appid = ?", (appid,))',
    "    conn.executemany(INSERT_SQL, rows)",
    "    crawl_log.record(conn, SOURCE, appid, 200 if rows else crawl_log.EMPTY)",
  ] },
  12: { file: "pipeline/prices.py", lines: [
    "times = sorted({row[1] for row in rows})",
    "end_of = {}",
    "for i, time in enumerate(times):",
    "    if i + 1 < len(times):",
    "        end_of[time] = times[i + 1]",
    "    else:",
    "        end_of[time] = fetched_at",
  ] },
  13: { file: "analysis/model_inputs.py", lines: [
    'game_tags = set(tag_string.split("|"))',
    "rows.append([1 if tag in game_tags else 0 for tag in tag_list])",
    "…",
    "def build_inputs(samples, tag_list):",
    "    numeric = samples[NUMERIC_COLUMNS]",
    "    languages = merge_languages(samples)",
    '    tag_columns = expand_tags(samples["tags"], tag_list)',
    "    return pd.concat([numeric, languages, tag_columns], axis=1)",
  ] },
  14: { file: "analysis/evaluation.py", lines: [
    'samples["ln_k"] = np.log(samples["truth_value"] / samples["total_reviews"])',
  ] },
};

function preparePartD(data) {
  layerD = document.createElement("canvas");
  layerD.width = W;
  layerD.height = H;
  BD = buildBeatsD();
}

function buildBeatsD() {
  const b = {};
  for (let n = 7; n <= 15; n++) b["s" + n] = shot(n).start;
  b.end14 = shot(14).start + shot(14).secs;
  // 镜 7
  b.rawD = word(7, "原始");
  b.cleanD = word(7, "清洗");
  b.sampleD = word(7, "样本");
  b.layersD = word(7, "三层流转");
  b.fourD = word(7, "四路");
  b.logD = word(7, "采集日志");
  // 镜 8
  b.poolD = word(8, "线程池");
  b.lockD = word(8, "加锁");
  b.sleepD = word(8, "锁外休眠");
  b.rateD = word(8, "总速率");
  // 镜 9
  b.timeoutD = word(9, "超时");
  b.backoffD = word(9, "指数退避");
  b.clientD = word(9, "客户端错误");
  b.giveUpD = word(9, "直接放弃");
  // 镜 10
  b.regexD = word(10, "正则表达式");
  b.monthD = word(10, "规范月份");
  b.errorD = word(10, "报错");
  // 镜 11
  b.txD = word(11, "同一事务");
  b.rerunD = word(11, "重跑");
  b.skipD = word(11, "跳过");
  b.resumeD = word(11, "断点续传");
  // 镜 12
  b.pointsD = word(12, "变动点");
  b.segmentsD = word(12, "时间段");
  b.discountD = word(12, "折扣时长");
  // 镜 13
  b.pandasD = word(13, "pandas");
  b.tagsD = word(13, "标签展开");
  b.langD = word(13, "语言归组");
  b.concatD = word(13, "横向拼接");
  // 镜 14
  b.logLnD = word(14, "自然对数");
  b.skewD = word(14, "右偏");
  b.symD = word(14, "对称");
  b.ratioD = word(14, "倍数");
  b.speakEnd14 = shot(14).times[shot(14).times.length - 1];
  return b;
}

// 一镜的内容什么时候进、什么时候退：进在这一镜开头 0.25 秒后（等上一镜退完），退在下一镜开头
function windowD(n) {
  return { enter: BD["s" + n] + 0.25, exit: n < 14 ? BD["s" + (n + 1)] : BD.speakEnd14 + 0.5 };
}
// 右边演示区整体的透明度：退场时 0.35 秒淡掉
function fadeD(t, n) {
  return 1 - ease.inCubic(ramp(t, windowD(n).exit, windowD(n).exit + 0.35));
}

function panelD(ctx, n, t, marks) {
  const w = windowD(n);
  drawCodePanel(ctx, { ...PANEL_D, ...CODE_D[n], enter: w.enter, exit: w.exit, marks }, t);
}

// 一个小叉：请求失败
function crossD(ctx, x, y, r, p, color = COLOR.acc) {
  if (p <= 0) return;
  const s = r * ease.outQuint(p);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s);
  ctx.stroke();
  ctx.restore();
}

// 标注小字：一两个字，描一圈底色的边
function tagD(ctx, text, x, y, t, at, color = COLOR.dim, size = 22, align = "left") {
  riseSegs(ctx, [cjk(text, size, color, 500)], x, y, ramp(t, at, at + 0.35), 0, align);
}

// ---------- 镜 7：三层数据流 ----------

const BOXES_D = [
  { key: "rawD", name: "原始表", tag: "raw_", x0: 560, x1: 860 },
  { key: "cleanD", name: "清洗表", tag: "cleaned_", x0: 1000, x1: 1300 },
  { key: "sampleD", name: "样本表", tag: "cleaned_samples", x0: 1440, x1: 1760, acc: true },
];
const BOX_Y0D = 320;
const BOX_Y1D = 660;

function drawFlowD(ctx, t) {
  const code = DATA.code;
  const src = code.by_source;
  // 四路请求：商店、评测（计数 + 抽样）、价格（找编号 + 取历史）、在线人数
  const flows = [
    ["商店", src.store_items],
    ["评测", src.review_counts + src.reviews],
    ["价格", src.itad_ids + src.itad_history],
    ["在线", src.steamcharts],
  ];
  const most = Math.max(...flows.map((f) => f[1]));
  const midY = (BOX_Y0D + BOX_Y1D) / 2;

  ctx.save();
  ctx.globalAlpha *= fadeD(t, 7);
  flows.forEach(([name, n], i) => {
    const y = 380 + i * 75;
    const at = BD.fourD + i * 0.12;
    tagD(ctx, name, 330, y + 10, t, at, COLOR.ink, 30, "right");
    // 粗细按请求次数的平方根：评测一路有 26.8 万次，按原比例画其余三路就细得看不见
    const width = 4 + 26 * Math.sqrt(n / most);
    const pts = smoothThrough([[350, y], [455, y], [545, lerp(y, midY, 0.6)], [560, lerp(y, midY, 0.7)]], 10);
    growLine(ctx, pts, ease.outQuint(ramp(t, at + 0.1, at + 0.7)), { color: COLOR.ink, width, alpha: 0.35, cap: "butt" });
  });

  BOXES_D.forEach((b, i) => {
    const at = BD[b.key];
    const grow = ease.outQuint(ramp(t, at, at + 0.5));
    if (grow <= 0) return;
    const pop = kick(t, BD.layersD + i * 0.15);
    const color = b.acc ? COLOR.acc : COLOR.ink;
    ctx.save();
    ctx.translate((b.x0 + b.x1) / 2, midY);
    ctx.scale(1 + 0.04 * pop, 1 + 0.04 * pop);
    ctx.translate(-(b.x0 + b.x1) / 2, -midY);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.fillStyle = b.acc ? COLOR.accFill : "rgba(255,252,245,0.5)";
    const h = (BOX_Y1D - BOX_Y0D) * grow;
    ctx.fillRect(b.x0, BOX_Y1D - h, b.x1 - b.x0, h);
    ctx.strokeRect(b.x0, BOX_Y1D - h, b.x1 - b.x0, h);
    // 表里几道横线，像一张表
    for (let r = 1; r < 6; r++) {
      const y = BOX_Y0D + 90 + r * 38;
      if (y < BOX_Y1D - h) continue;
      ctx.fillStyle = COLOR.line;
      ctx.fillRect(b.x0 + 18, y, b.x1 - b.x0 - 36, 2);
    }
    ctx.restore();
    riseSegs(ctx, [disp(b.name, 34, color)], (b.x0 + b.x1) / 2, BOX_Y0D + 52, ramp(t, at + 0.2, at + 0.55), 0, "center");
    riseSegs(ctx, [mono(b.tag, 22, COLOR.dim)], (b.x0 + b.x1) / 2, BOX_Y0D + 88, ramp(t, at + 0.3, at + 0.65), 0, "center");
    // 上一层流到这一层的箭头
    if (i > 0) {
      const prev = BOXES_D[i - 1];
      growLine(ctx, [[prev.x1 + 12, midY], [b.x0 - 12, midY]], ease.outQuint(ramp(t, at - 0.1, at + 0.35)), { color: COLOR.dim, width: 5, head: 7 });
    }
  });

  // 底下一道灰线：三层都在同一个 SQLite 数据库里
  const sq = ramp(t, BD.layersD, BD.layersD + 0.6);
  growLine(ctx, [[560, 720], [1760, 720]], ease.outQuint(sq), { color: COLOR.dim, width: 2, cap: "butt" });
  riseSegs(ctx, [mono("SQLite · data/steam.db", 24, COLOR.dim)], 1160, 762, ramp(t, BD.layersD + 0.2, BD.layersD + 0.6), 0, "center");

  // 右上：请求总数，念到“采集日志”时滚出来
  if (t >= BD.logD) {
    const text = rollText(code.crawl_total, t, BD.logD, 1.1);
    const segs = [num(text, 64, COLOR.acc), disp(" 次", 32, COLOR.acc)];
    const s = 1 + 0.12 * kick(t, BD.logD + 1.1);
    ctx.save();
    ctx.translate(RRD - 90, 200);
    ctx.scale(s, s);
    riseSegs(ctx, segs, 90, 20, ramp(t, BD.logD, BD.logD + 0.3), 0, "right");
    ctx.restore();
    riseSegs(ctx, [cjk("采集日志里的请求", 24, COLOR.dim)], RRD, 250, ramp(t, BD.logD + 0.2, BD.logD + 0.5), 0, "right");
  }
  ctx.restore();
}

// ---------- 镜 8：限速排队 ----------

function drawQueueD(ctx, t) {
  panelD(ctx, 8, t, [{ at: BD.lockD, lines: [0, 3] }, { at: BD.sleepD, lines: [5, 6, 7] }]);
  const { enter } = windowD(8);
  ctx.save();
  ctx.globalAlpha *= fadeD(t, 8);
  const lanes = [380, 470, 560, 650];
  const gateX = 1330;
  const slot0 = 1440;
  const step = 95;  // 0.25 秒画多宽
  // 4 路线程的横轨
  lanes.forEach((y, i) => {
    tagD(ctx, `线程 ${i + 1}`, RXD, y + 8, t, enter + 0.2 + i * 0.06);
    growLine(ctx, [[RXD + 100, y], [RRD, y]], ease.outQuint(ramp(t, enter + 0.2, enter + 0.8)), { color: COLOR.line, width: 2, cap: "butt" });
  });
  // 锁：一道竖线
  const gate = ease.outQuint(ramp(t, BD.lockD - 0.2, BD.lockD + 0.3));
  growLine(ctx, [[gateX, 330], [gateX, 700]], gate, { color: COLOR.acc, width: 4, cap: "butt" });
  riseSegs(ctx, [disp("锁", 30, COLOR.acc)], gateX, 315, ramp(t, BD.lockD, BD.lockD + 0.35), 0, "center");
  // 底下的时间轴：每个号隔 0.25 秒
  growLine(ctx, [[gateX, 750], [RRD, 750]], ease.outQuint(ramp(t, BD.lockD, BD.lockD + 0.6)), { color: COLOR.dim, width: 2, cap: "butt" });

  lanes.forEach((y, i) => {
    // 请求块：念到“线程池”时同时出现在轨道起点；念到“加锁”后一个一个领号
    const appear = BD.poolD + 0.05 * i;
    if (t < appear) return;
    const take = BD.lockD + 0.35 + i * 0.3;
    const slotX = slot0 + i * step;
    const reach = ease.inOutCubic(ramp(t, take, take + 0.3));
    const x = lerp(RXD + 120, gateX - 18, reach);
    // 领到号：灰条从锁长到自己的发出时刻（等待），时间轴上落一个刻度
    const wait = ease.outQuint(ramp(t, take + 0.3, take + 0.6));
    if (wait > 0) {
      ctx.save();
      ctx.globalAlpha *= 0.55;
      ctx.fillStyle = COLOR.dim;
      ctx.fillRect(gateX + 4, y - 7, (slotX - gateX - 4) * wait, 14);
      ctx.restore();
      growLine(ctx, [[slotX, 742], [slotX, 758]], wait, { color: COLOR.dim, width: 2, cap: "butt" });
    }
    // 发出：到点落一道朱红竖线（念到“锁外休眠”后依次发出）
    const fire = BD.sleepD + 0.2 + i * 0.25;
    const f = ease.outQuint(ramp(t, fire, fire + 0.2));
    if (f > 0) growLine(ctx, [[slotX, y - 26], [slotX, y + 26]], f, { color: COLOR.acc, width: 5, cap: "butt" });
    const s = spring(t - appear, 2.6, 0.55);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = f > 0 ? COLOR.dim : COLOR.ink;
    roundRect(ctx, -14, -14, 28, 28, 5);
    ctx.fill();
    ctx.restore();
  });
  tagD(ctx, "等待", 1370, lanes[3] + 44, t, BD.lockD + 1.6);
  tagD(ctx, "发出", slot0 + 3 * step + 12, lanes[3] + 44, t, BD.sleepD + 1.0, COLOR.acc);
  // 两个刻度之间标“0.25 秒”
  riseSegs(ctx, [num("0.25", 22, COLOR.dim), cjk(" 秒", 20, COLOR.dim)], slot0 + step / 2, 790, ramp(t, BD.lockD + 1.0, BD.lockD + 1.4), 0, "center");
  codeBigNumber(ctx, "0.25", "秒", RRD, 210, t, BD.rateD);
  tagD(ctx, "SteamCharts 每个请求间隔", RRD, 256, t, BD.rateD + 0.2, COLOR.dim, 22, "right");
  ctx.restore();
}

// ---------- 镜 9：重试与退避 ----------

function drawRetryD(ctx, t) {
  panelD(ctx, 9, t, [{ at: BD.timeoutD, lines: [2, 3] }, { at: BD.backoffD, lines: [2, 3, 7] }, { at: BD.clientD, lines: [4, 5] }]);
  const { enter } = windowD(9);
  ctx.save();
  ctx.globalAlpha *= fadeD(t, 9);
  // 上一条：429 / 5xx，失败了等 2、4、8、16 秒再试
  const y = 430;
  riseSegs(ctx, [mono("429 / 5xx", 24, COLOR.ink)], RXD, y - 52, ramp(t, BD.timeoutD, BD.timeoutD + 0.35));
  const perSec = 17;
  let x = RXD + 14;
  crossD(ctx, x, y, 12, ramp(t, BD.timeoutD + 0.1, BD.timeoutD + 0.4));
  [2, 4, 8, 16].forEach((secs, i) => {
    const at = BD.backoffD + i * 0.32;
    const len = secs * perSec;
    const p = ease.outQuint(ramp(t, at, at + 0.3));
    if (p > 0) {
      ctx.save();
      ctx.globalAlpha *= 0.6;
      ctx.fillStyle = COLOR.dim;
      ctx.fillRect(x + 20, y - 8, (len - 8) * p, 16);
      ctx.restore();
      riseSegs(ctx, [num(String(secs), 24, COLOR.dim)], x + 20 + len / 2, y + 44, ramp(t, at + 0.1, at + 0.4), 0, "center");
    }
    x += len + 30;
    if (i < 3) crossD(ctx, x, y, 12, ramp(t, at + 0.3, at + 0.5));
  });
  // 最后一次重试：朱红圆点
  const last = BD.backoffD + 4 * 0.32;
  const s = spring(t - last, 2.6, 0.5);
  if (t > last) {
    ctx.save();
    ctx.fillStyle = COLOR.acc;
    ctx.beginPath();
    ctx.arc(x, y, 13 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  tagD(ctx, "秒", x - 10, y + 44, t, last, COLOR.dim, 22);

  // 下一条：404，请求本身错了，直接放弃
  const y2 = 640;
  riseSegs(ctx, [mono("404", 24, COLOR.ink)], RXD, y2 - 52, ramp(t, BD.clientD, BD.clientD + 0.35));
  crossD(ctx, RXD + 14, y2, 12, ramp(t, BD.clientD + 0.1, BD.clientD + 0.4));
  const stop = ease.outQuint(ramp(t, BD.giveUpD, BD.giveUpD + 0.25));
  growLine(ctx, [[RXD + 70, y2 - 34], [RXD + 70, y2 + 34]], stop, { color: COLOR.acc, width: 7, cap: "butt" });
  tagD(ctx, "放弃", RXD + 96, y2 + 10, t, BD.giveUpD + 0.1, COLOR.acc, 26);

  codeBigNumber(ctx, "2 → 16", "秒", RRD, 210, t, BD.backoffD + 1.2);
  ctx.restore();
}

// ---------- 镜 10：正则解析网页 ----------

function drawParseD(ctx, t) {
  panelD(ctx, 10, t, [{ at: BD.regexD, lines: [0, 3, 4, 5] }, { at: BD.monthD, lines: [7] }, { at: BD.errorD, lines: [1, 2] }]);
  const { enter } = windowD(10);
  const row = DATA.code.charts_row;
  ctx.save();
  ctx.globalAlpha *= fadeD(t, 10);
  tagD(ctx, "Stardew Valley 的网页源码", RXD, 300, t, enter + 0.2);
  const size = 24;
  const x0 = RXD;
  const strip = ease.inOutCubic(ramp(t, BD.regexD + 0.2, BD.regexD + 0.8));  // 标签被剥掉的进度
  // 第一行：最近 30 天，不是整月，跳过
  const y30 = 360;
  riseSegs(ctx, [mono("<td>Last 30 Days</td> …", size, COLOR.dim)], x0, y30, ramp(t, enter + 0.4, enter + 0.8));
  const strike = ease.outQuint(ramp(t, BD.regexD + 0.9, BD.regexD + 1.3));
  growLine(ctx, [[x0 - 4, y30 - 8], [x0 + 400, y30 - 8]], strike, { color: COLOR.dim, width: 3, cap: "butt" });

  // 2018 年 6 月这一行的 5 格：月份、平均在线、比上月增减、增减百分比、峰值
  const cells = [
    { text: row.month, keep: true },
    { text: row.avg.toFixed(2), keep: true },
    { text: row.gain.toFixed(2), keep: false },
    { text: (row.pct * 100).toFixed(2) + "%", keep: false },
    { text: String(row.peak), keep: true },
  ];
  const adv = size * MONO_ADVANCE;
  riseSegs(ctx, [mono("<tr>", size, COLOR.dim)], x0, 420, ramp(t, enter + 0.5, enter + 0.9) * (1 - strip));
  cells.forEach((c, i) => {
    const y = 466 + i * 46;
    const at = enter + 0.6 + i * 0.07;
    const enterP = ramp(t, at, at + 0.4);
    // 标签在剥掉的过程中淡出，值往左挪到行首
    const tagAlpha = 1 - strip;
    const valueX = lerp(x0 + adv * 6, x0 + 30, strip);
    if (tagAlpha > 0) {
      ctx.save();
      ctx.globalAlpha *= tagAlpha;
      riseSegs(ctx, [mono("  <td>", size, COLOR.dim)], x0, y, enterP);
      riseSegs(ctx, [mono("</td>", size, COLOR.dim)], valueX + adv * c.text.length, y, enterP);
      ctx.restore();
    }
    // 不存的两格（增减）剥掉后压成浅色
    let color = c.keep ? COLOR.ink : mixHex(COLOR.ink, COLOR.line, strip);
    let text = c.text;
    if (i === 0) {
      // 念到“规范月份”时，June 2018 换成朱红的 2018-06
      const m = ramp(t, BD.monthD, BD.monthD + 0.35);
      if (m >= 0.5) { text = "2018-06"; color = COLOR.acc; }
      const s = 1 + 0.15 * kick(t, BD.monthD + 0.18);
      ctx.save();
      ctx.translate(valueX, y);
      ctx.scale(s, s);
      ctx.globalAlpha *= m < 0.5 ? 1 - m * 2 : (m - 0.5) * 2;
      riseSegs(ctx, [mono(text, size, color)], 0, 0, enterP);
      ctx.restore();
    } else {
      riseSegs(ctx, [mono(text, size, color)], valueX, y, enterP);
    }
  });
  riseSegs(ctx, [mono("</tr>", size, COLOR.dim)], x0, 466 + 5 * 46, ramp(t, enter + 1.0, enter + 1.4) * (1 - strip));
  // 留下的三格标名字
  [["月份", 0], ["平均在线", 1], ["峰值", 4]].forEach(([name, i], j) => {
    tagD(ctx, name, RRD, 466 + i * 46, t, BD.regexD + 0.9 + j * 0.08, COLOR.dim, 22, "right");
  });
  if (t >= BD.monthD + 0.5) {
    const text = rollText(DATA.code.raw.charts, t, BD.monthD + 0.5, 1.0);
    riseSegs(ctx, [num(text, 64, COLOR.acc), disp(" 行", 32, COLOR.acc)], RRD, 210, ramp(t, BD.monthD + 0.5, BD.monthD + 0.8), 0, "right");
    tagD(ctx, "月度在线人数", RRD, 256, t, BD.monthD + 0.7, COLOR.dim, 22, "right");
  }
  ctx.restore();
}

// ---------- 镜 11：事务和断点续传 ----------

function drawResumeD(ctx, t) {
  panelD(ctx, 11, t, [{ at: BD.txD, lines: [3, 4, 5, 6] }, { at: BD.skipD, lines: [0, 1] }]);
  const { enter } = windowD(11);
  const st = DATA.code.crawl_status;
  ctx.save();
  ctx.globalAlpha *= fadeD(t, 11);
  // 上面：数据、日志两块，念到“同一事务”时被一道朱红框合在一起
  const blocks = [["数据", 1220], ["日志", 1470]];
  blocks.forEach(([name, x], i) => {
    const at = enter + 0.3 + i * 0.1;
    const s = spring(t - at, 2.6, 0.6);
    if (t < at) return;
    ctx.save();
    ctx.translate(x + 90, 380);
    ctx.scale(s, s);
    ctx.strokeStyle = COLOR.ink;
    ctx.lineWidth = 3;
    ctx.fillStyle = "rgba(255,252,245,0.6)";
    roundRect(ctx, -90, -40, 180, 80, 10);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    riseSegs(ctx, [disp(name, 30)], x + 90, 392, ramp(t, at + 0.1, at + 0.4), 0, "center");
  });
  const tx = ease.outQuint(ramp(t, BD.txD, BD.txD + 0.45));
  if (tx > 0) {
    const pts = [[1190, 320], [1690, 320], [1690, 440], [1190, 440], [1190, 320]];
    growLine(ctx, pts, tx, { color: COLOR.acc, width: 3, cap: "butt" });
    riseSegs(ctx, [disp("事务", 28, COLOR.acc)], 1700, 392, ramp(t, BD.txD + 0.3, BD.txD + 0.6));
  }

  // 下面：采集日志里每种结局占多少（按比例的一条），解析失败太少，给个最小宽度
  const total = st.ok + st.not_found + st.empty + st.parse_error;
  const barX = RXD;
  const barW = RRD - RXD;
  const y = 600;
  const parts = [
    { name: "成功", n: st.ok, done: true },
    { name: "未收录", n: st.not_found, done: true },
    { name: "空结果", n: st.empty, done: true },
    { name: "解析失败", n: st.parse_error, done: false },
  ];
  const grow = ease.outQuint(ramp(t, BD.rerunD - 0.3, BD.rerunD + 0.4));
  const gray = ramp(t, BD.skipD, BD.skipD + 0.4);
  let x = barX;
  parts.forEach((p, i) => {
    const w = Math.max(8, (p.n / total) * (barW - 24));
    ctx.save();
    ctx.globalAlpha *= p.done ? lerp(i === 0 ? 0.75 : 0.45, 0.22, gray) : 1;
    ctx.fillStyle = p.done ? COLOR.ink : COLOR.acc;
    ctx.fillRect(x, y - 22, w * grow, 44);
    ctx.restore();
    p.x = x;
    p.w = w;
    x += w + 2;
  });
  // 数字标在条下面
  const label = (p, lx, ly, color, align) => riseSegs(ctx, [cjk(p.name + " ", 21, color), num(p.n.toLocaleString("en-US"), 21, color)], lx, ly, ramp(t, BD.rerunD + 0.2, BD.rerunD + 0.5), 0, align);
  label(parts[0], barX, y + 58, COLOR.ink, "left");
  label(parts[1], RRD - 60, y + 58, COLOR.dim, "right");
  label(parts[2], RRD - 60, y + 92, COLOR.dim, "right");
  label(parts[3], RRD, y - 46, COLOR.acc, "right");
  // 念到“跳过”：前三种上面一道括线标“跳过”，解析失败标“重跑”
  const sk = ease.outQuint(ramp(t, BD.skipD, BD.skipD + 0.4));
  const right = parts[2].x + parts[2].w;
  growLine(ctx, [[barX, y + 120], [barX, y + 132], [right, y + 132], [right, y + 120]], sk, { color: COLOR.dim, width: 2, cap: "butt" });
  tagD(ctx, "跳过", (barX + right) / 2, y + 168, t, BD.skipD + 0.15, COLOR.dim, 24, "center");
  tagD(ctx, "重跑", RRD, y - 80, t, BD.skipD + 0.3, COLOR.acc, 24, "right");

  codeBigNumber(ctx, (st.ok + st.not_found + st.empty).toLocaleString("en-US"), "次跳过", RRD, 210, t, BD.resumeD);
  ctx.restore();
}

// ---------- 镜 12：价格变动点切成时间段 ----------

function dayNumberD(date) {
  return Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)) / 86400000;
}

function drawSegmentsD(ctx, t) {
  panelD(ctx, 12, t, [{ at: BD.pointsD, lines: [0] }, { at: BD.segmentsD, lines: [2, 3, 4, 5, 6] }]);
  const { enter } = windowD(12);
  const pts = DATA.code.price_points;
  const endDate = DATA.code.price_end;
  const d0 = dayNumberD(pts[0][0]);
  const d1 = dayNumberD(endDate);
  const x0 = RXD + 90;
  const x1 = RRD - 10;
  const px = (date) => lerp(x0, x1, (dayNumberD(date) - d0) / (d1 - d0));
  const py = (price) => lerp(680, 420, (price - 9) / (15.5 - 9));
  ctx.save();
  ctx.globalAlpha *= fadeD(t, 12);
  tagD(ctx, "Stardew Valley 美区售价", RXD, 330, t, enter + 0.2);
  // 坐标：底线、两头的日期、左边两档价格
  growLine(ctx, [[x0, 720], [x1, 720]], ease.outQuint(ramp(t, enter + 0.3, enter + 0.8)), { color: COLOR.dim, width: 2, cap: "butt" });
  riseSegs(ctx, [mono(pts[0][0].slice(0, 7), 20, COLOR.dim)], x0, 756, ramp(t, enter + 0.5, enter + 0.8), 0, "center");
  riseSegs(ctx, [mono(endDate.slice(0, 7), 20, COLOR.dim)], x1, 756, ramp(t, enter + 0.5, enter + 0.8), 0, "center");
  for (const price of [14.99, 9.99]) {
    riseSegs(ctx, [num("$" + price.toFixed(2), 20, COLOR.dim)], x0 - 16, py(price) + 7, ramp(t, enter + 0.5, enter + 0.8), 0, "right");
  }
  // 变动点依次弹出
  pts.forEach(([date, price], i) => {
    const at = BD.pointsD + i * 0.07;
    const s = spring(t - at, 2.8, 0.5);
    // 念到“时间段”：每个点往右长出一条朱红横线，到下一个变动时刻为止
    const next = i + 1 < pts.length ? pts[i + 1][0] : endDate;
    const segAt = BD.segmentsD + i * 0.08;
    const g = ease.outQuint(ramp(t, segAt, segAt + 0.4));
    if (g > 0) growLine(ctx, [[px(date), py(price)], [px(next), py(price)]], g, { color: COLOR.acc, width: 6, cap: "butt" });
    if (t < at) return;
    ctx.save();
    ctx.fillStyle = g > 0 ? COLOR.acc : COLOR.ink;
    ctx.beginPath();
    ctx.arc(px(date), py(price), 8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  // 第一段标上持续几天
  const days = dayNumberD(pts[1][0]) - dayNumberD(pts[0][0]);
  riseSegs(ctx, [num(String(days), 22, COLOR.acc), cjk(" 天", 20, COLOR.acc)], (px(pts[0][0]) + px(pts[1][0])) / 2, py(pts[0][1]) - 20, ramp(t, BD.segmentsD + 0.5, BD.segmentsD + 0.8), 0, "center");
  if (t >= BD.segmentsD + 0.3) {
    const text = rollText(DATA.code.raw.price_points, t, BD.segmentsD + 0.3, 1.0);
    riseSegs(ctx, [num(text, 64, COLOR.acc), disp(" 段", 32, COLOR.acc)], RRD, 210, ramp(t, BD.segmentsD + 0.3, BD.segmentsD + 0.6), 0, "right");
    tagD(ctx, "变动点几个，切出几段", RRD, 256, t, BD.segmentsD + 0.5, COLOR.dim, 22, "right");
  }
  ctx.restore();
}

// ---------- 镜 13：pandas 拼出模型输入 ----------

// 14 列语言占比按 9 组合并（和 analysis/model_inputs.py 的 LANGUAGE_GROUPS 一样）：每组几列
const LANG_GROUP_SIZES_D = [1, 1, 2, 1, 1, 2, 1, 4, 1];

function drawInputsD(ctx, t) {
  panelD(ctx, 13, t, [{ at: BD.tagsD, lines: [0, 1, 6] }, { at: BD.langD, lines: [5] }, { at: BD.concatD, lines: [7] }]);
  const { enter } = windowD(13);
  const code = DATA.code;
  const join = ease.inOutCubic(ramp(t, BD.concatD, BD.concatD + 0.8));  // 三块并成一行的进度
  const width = RRD - RXD;
  const perCol = width / code.n_columns;
  const rowY = 700;
  ctx.save();
  ctx.globalAlpha *= fadeD(t, 13);

  // 三块各自的位置：先上下排开，拼接时滑到同一行
  const blocks = [
    { name: "数值", n: 10, y: 600, x: RXD, w: 10 * 32, at: BD.pandasD },
    { name: "语言", n: 9, y: 480, x: RXD, w: 14 * 32, at: BD.langD - 0.4 },
    { name: "标签", n: code.n_tags, y: 360, x: RXD, w: width, at: BD.tagsD },
  ];
  let rowX = RXD;
  for (const b of blocks) {
    b.rowX = rowX;
    b.rowW = b.n * perCol;
    rowX += b.rowW;
  }

  // 标签串：Stardew Valley 的前三个标签
  riseSegs(ctx, [mono('"' + code.example_tags.join("|") + '|…"', 22, COLOR.ink)], RXD, 316, ramp(t, BD.tagsD - 0.3, BD.tagsD) * (1 - join));

  blocks.forEach((b, bi) => {
    if (t < b.at) return;
    const grow = ease.outQuint(ramp(t, b.at, b.at + 0.5));
    const y = lerp(b.y, rowY, join);
    const h = 36;
    let cells;
    if (b.name === "语言") {
      // 14 格 → 9 格：同一组的几格挤到一起
      const merge = ease.inOutCubic(ramp(t, BD.langD, BD.langD + 0.6));
      cells = [];
      let k = 0;
      LANG_GROUP_SIZES_D.forEach((size, g) => {
        for (let j = 0; j < size; j++) {
          const before = RXD + k * 32;
          const after = RXD + g * 32;
          const x = lerp(before, after, merge);
          cells.push({ x, w: 28 });
          k += 1;
        }
      });
      const label = merge < 0.5 ? "语言 14" : "语言 9";
      riseSegs(ctx, [cjk(label, 22, COLOR.dim)], RXD + 14 * 32 + 20, b.y + 26, grow * (1 - join));
    } else if (b.name === "数值") {
      cells = Array.from({ length: 10 }, (_, j) => ({ x: RXD + j * 32, w: 28 }));
      riseSegs(ctx, [cjk("数值 10", 22, COLOR.dim)], RXD + 10 * 32 + 20, b.y + 26, grow * (1 - join));
    } else {
      cells = null;
      riseSegs(ctx, [cjk("标签 " + code.n_tags, 22, COLOR.dim)], RRD, b.y - 22, grow * (1 - join), 0, "right");
    }
    ctx.save();
    if (cells) {
      // 拼接时整块压成按列数比例的一段
      const sx = lerp(1, b.rowW / Math.max(...cells.map((c) => c.x + c.w - RXD)), join);
      ctx.translate(lerp(0, b.rowX - RXD, join), 0);
      for (const c of cells) {
        ctx.fillStyle = COLOR.ink;
        ctx.globalAlpha = 0.55 * grow * fadeD(t, 13);
        ctx.fillRect(RXD + (c.x - RXD) * sx, y - h / 2, c.w * sx * grow, h);
      }
    } else {
      // 192 格的 0/1 条：这款游戏有的标签是朱红的 1
      const w = lerp(width, b.rowW, join);
      const x = lerp(RXD, b.rowX, join);
      ctx.strokeStyle = COLOR.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y - h / 2, w * grow, h);
      const cell = w / code.n_tags;
      const fill = ramp(t, BD.tagsD + 0.3, BD.tagsD + 0.9);
      ctx.fillStyle = COLOR.acc;
      code.tag_ones.forEach((idx, j) => {
        if (j / code.tag_ones.length > fill) return;
        ctx.fillRect(x + idx * cell, y - h / 2, Math.max(2, cell), h);
      });
    }
    ctx.restore();
  });
  // 接缝闪一下朱红
  if (join > 0.9) {
    const flash = kick(t, BD.concatD + 0.8);
    for (const b of blocks.slice(1)) {
      growLine(ctx, [[b.rowX, rowY - 30], [b.rowX, rowY + 30]], 1, { color: COLOR.acc, width: 4, cap: "butt", alpha: 0.3 + 0.7 * flash });
    }
    riseSegs(ctx, [num("10", 20, COLOR.dim), cjk(" + ", 20, COLOR.dim), num("9", 20, COLOR.dim), cjk(" + ", 20, COLOR.dim), num(String(code.n_tags), 20, COLOR.dim)], RXD, rowY + 56, ramp(t, BD.concatD + 0.8, BD.concatD + 1.1));
  }
  codeBigNumber(ctx, String(code.n_columns), "列", RRD, 210, t, BD.concatD + 0.8);
  ctx.restore();
}

// ---------- 镜 14：numpy 取 ln k ----------

function drawLogD(ctx, t) {
  const { enter, exit } = windowD(14);
  drawCodePanel(ctx, { x: 90, y: 130, w: 1740, maxSize: 34, ...CODE_D[14], enter, exit, marks: [{ at: BD.logLnD, lines: [0] }] }, t);
  const code = DATA.code;
  ctx.save();
  ctx.globalAlpha *= 1 - ease.inCubic(ramp(t, exit, exit + 0.35));
  const base = 820;
  const height = 300;

  // 左：k 的分布，长尾拖到右边（1000 以上的并进最后一格）
  const kh = code.k_hist;
  const lx0 = 140;
  const lx1 = 880;
  const kMax = Math.max(...kh.counts);
  const kx = (k) => lerp(lx0, lx1, k / kh.max);
  const leftIn = ease.outQuint(ramp(t, enter + 0.5, enter + 1.1));
  growLine(ctx, [[lx0, base], [lx1, base]], leftIn, { color: COLOR.dim, width: 2, cap: "butt" });
  kh.counts.forEach((c, i) => {
    const h = (c / kMax) * height * ease.outQuint(ramp(t, enter + 0.6 + i * 0.004, enter + 1.2 + i * 0.004));
    ctx.fillStyle = COLOR.ink;
    ctx.globalAlpha = 0.45 * (1 - ease.inCubic(ramp(t, exit, exit + 0.35)));
    ctx.fillRect(kx(i * kh.step) + 0.5, base - h, (lx1 - lx0) / kh.counts.length - 1, h);
  });
  ctx.globalAlpha = 1 - ease.inCubic(ramp(t, exit, exit + 0.35));
  riseSegs(ctx, [mono("k", 26, COLOR.dim)], (lx0 + lx1) / 2, base + 76, leftIn, 0, "center");
  riseSegs(ctx, [num("0", 20, COLOR.dim)], lx0, base + 34, leftIn, 0, "center");
  riseSegs(ctx, [num(String(kh.max) + "+", 20, COLOR.dim)], lx1, base + 34, leftIn, 0, "right");
  // 中位数、均值两道竖线：均值被少数上千的拉到右边
  // 中位数的字写在线的左边，均值的写在右边，两条线挨得近，字不叠在一起
  const marker = (k, label, color, at, dash, align) => {
    const p = ease.outQuint(ramp(t, at, at + 0.4));
    growLine(ctx, [[kx(k), base], [kx(k), base - height - 30]], p, { color, width: 3, cap: "butt", dash });
    const x = align === "right" ? kx(k) - 10 : kx(k) + 10;
    riseSegs(ctx, [cjk(label + " ", 22, color), num(String(Math.round(k)), 22, color)], x, base - height - 40, ramp(t, at + 0.2, at + 0.5), 0, align);
  };
  marker(kh.median, "中位", COLOR.ink, BD.skewD - 0.2, null, "right");
  marker(kh.mean, "均值", COLOR.acc, BD.skewD + 0.15, [10, 8], "left");

  // 右：ln k 的分布，左右对称
  const lh = code.lnk_hist;
  const rx0 = 1040;
  const rx1 = 1780;
  const lnMax = Math.max(...lh.counts);
  const lnEnd = lh.start + lh.step * lh.counts.length;
  const lx = (v) => lerp(rx0, rx1, (v - lh.start) / (lnEnd - lh.start));
  const rightIn = ease.outQuint(ramp(t, BD.symD - 0.3, BD.symD + 0.3));
  growLine(ctx, [[rx0, base], [rx1, base]], rightIn, { color: COLOR.dim, width: 2, cap: "butt" });
  lh.counts.forEach((c, i) => {
    const at = BD.symD - 0.2 + Math.abs(i - lh.counts.length / 2) * 0.015;
    const h = (c / lnMax) * height * ease.outQuint(ramp(t, at, at + 0.5));
    ctx.fillStyle = COLOR.ink;
    ctx.globalAlpha = 0.45 * (1 - ease.inCubic(ramp(t, exit, exit + 0.35)));
    ctx.fillRect(lx(lh.start + i * lh.step) + 0.5, base - h, (rx1 - rx0) / lh.counts.length - 1.5, h);
  });
  ctx.globalAlpha = 1 - ease.inCubic(ramp(t, exit, exit + 0.35));
  riseSegs(ctx, [mono("ln k", 26, COLOR.dim)], (rx0 + rx1) / 2, base + 76, rightIn, 0, "center");
  for (const v of [1, 5, 9]) riseSegs(ctx, [num(String(v), 20, COLOR.dim)], lx(v), base + 34, rightIn, 0, "center");
  const mp = ease.outQuint(ramp(t, BD.symD + 0.4, BD.symD + 0.8));
  growLine(ctx, [[lx(lh.mean), base], [lx(lh.mean), base - height - 30]], mp, { color: COLOR.acc, width: 3, cap: "butt" });
  riseSegs(ctx, [cjk("均值 ", 22, COLOR.acc), num(lh.mean.toFixed(2), 22, COLOR.acc)], lx(lh.mean) + 8, base - height - 40, ramp(t, BD.symD + 0.6, BD.symD + 0.9));
  // 念到“倍数”：e 的 4.38 次方约等于 80，和中位数 74 接近
  riseSegs(ctx, [mono("e^" + lh.mean.toFixed(2), 30, COLOR.acc), cjk(" ≈ ", 30, COLOR.acc), num(String(Math.round(Math.exp(lh.mean))), 34, COLOR.acc)], rx1, 400, ramp(t, BD.ratioD, BD.ratioD + 0.4), 0, "right");
  ctx.restore();
}

function drawPartD(ctx, chart, t) {
  // 镜 6 → 7：第一段最后一帧缩小淡出
  drawBridgeOut(ctx, layerD, BD.s7 - 1 / 120, t, BD.s7);
  if (t < BD.s8 + 0.5) drawFlowD(ctx, t);
  if (t >= BD.s8 && t < BD.s9 + 0.5) drawQueueD(ctx, t);
  if (t >= BD.s9 && t < BD.s10 + 0.5) drawRetryD(ctx, t);
  if (t >= BD.s10 && t < BD.s11 + 0.5) drawParseD(ctx, t);
  if (t >= BD.s11 && t < BD.s12 + 0.5) drawResumeD(ctx, t);
  if (t >= BD.s12 && t < BD.s13 + 0.5) drawSegmentsD(ctx, t);
  if (t >= BD.s13 && t < BD.s14 + 0.5) drawInputsD(ctx, t);
  if (t >= BD.s14) drawLogD(ctx, t);
  // 镜 14 → 15：把镜 15 的第一帧淡回来，镜 15 照原样接着画
  drawBridgeIn(ctx, layerD, BD.s15, t, windowD(14).exit, BD.end14);
}

PARTS.push({ first: 7, last: 14, prepare: preparePartD, draw: drawPartD });
