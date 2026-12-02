// 代码镜共用的代码面板：左边一块纸色底板，代码一行一行从遮罩里升起；
// 念到哪几行，哪几行变朱红，左边亮一道朱红短竖条，其余近黑。“…”是省略的行，用灰色。
// 代码只放仓库里的原文，写在各镜的 lines 里（和分镜稿表格下面的代码块一致）。

const MONO = "JetBrainsMono";
const MONO_ADVANCE = 0.6;  // 等宽字体每个字符的宽度是字号的 0.6 倍

// 两个 #RRGGBB 颜色按 p 混合
function mixHex(a, b, p) {
  const ca = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const cb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + ca.map((v, i) => Math.round(lerp(v, cb[i], p)).toString(16).padStart(2, "0")).join("");
}

// 等宽字体只有一个字重（500），朱红只换颜色不加粗
function mono(text, size, color = COLOR.ink, weight = 500) {
  return { text, family: MONO, size, weight, color };
}

// spec：{ x, y, w, file, lines, maxSize, enter, exit, marks: [{ at, lines: [行号] }], visible, scroll }
// enter 是面板开始出现的时刻，exit 是开始退场的时刻；marks 按时刻排好，同一时刻只有最近的一组是朱红。
// 代码比面板长时给 visible（面板一次露几行）和 scroll: [{ at, top }]（at 时刻滚到第 top 行在最上面）
function codePanelSize(spec) {
  const longest = Math.max(...spec.lines.map((l) => l.length));
  // flat：不画底板，代码直接排在版面上（叠在原镜头里的面板用），左右不留边，和右栏的字对齐
  const pad = spec.flat ? 0 : 34;
  const size = Math.min(spec.maxSize || 27, (spec.w - pad * 2) / (longest * MONO_ADVANCE));
  const lineH = size * 1.62;
  const headH = spec.flat ? 34 : 58;
  const top = spec.flat ? 14 : pad * 0.7;
  const bottom = spec.flat ? 6 : pad * 0.6;
  const rows = spec.visible || spec.lines.length;
  return { size, pad, lineH, headH, top, h: headH + top + rows * lineH + bottom };
}

// 现在滚到第几行（可以是小数）：每次滚动 0.6 秒，先加速后减速
function scrollTop(spec, t) {
  let top = 0;
  for (const s of spec.scroll || []) top = lerp(top, s.top, ease.inOutCubic(ramp(t, s.at, s.at + 0.6)));
  return top;
}

function drawCodePanel(ctx, spec, t) {
  if (t < spec.enter) return;
  const { size, pad, lineH, headH, top: topPad, h } = codePanelSize(spec);
  const out = spec.exit === undefined ? 0 : ramp(t, spec.exit, spec.exit + 0.35);
  if (out >= 1) return;
  const open = ease.outQuint(ramp(t, spec.enter, spec.enter + 0.45));

  // 底板：从上往下展开，退场时整块淡掉
  ctx.save();
  ctx.globalAlpha *= 1 - ease.inCubic(out);
  if (spec.flat) {
    // 没有底板：文件名一行小字，下面一道细线从左往右长出，和右栏公式下面那道线一个样子
    riseSegs(ctx, [mono(spec.file, 18, COLOR.dim, 500)], spec.x, spec.y + 20, ramp(t, spec.enter, spec.enter + 0.4));
    growLine(ctx, [[spec.x, spec.y + headH], [spec.x + spec.w, spec.y + headH]], ease.outQuint(ramp(t, spec.enter, spec.enter + 0.6)), { color: COLOR.line, width: 2, cap: "butt" });
  } else {
    ctx.fillStyle = "rgba(255,252,245,0.55)";
    ctx.strokeStyle = COLOR.line;
    ctx.lineWidth = 2;
    roundRect(ctx, spec.x, spec.y, spec.w, h * open, 14);
    ctx.fill();
    ctx.stroke();
  }
  if (!spec.flat && open > 0.6) {
    // 顶上一行：文件名，下面一道细线隔开
    riseSegs(ctx, [mono(spec.file, 20, COLOR.dim, 500)], spec.x + pad, spec.y + 38, ramp(t, spec.enter + 0.15, spec.enter + 0.5));
    growLine(ctx, [[spec.x + 2, spec.y + headH], [spec.x + spec.w - 2, spec.y + headH]], ramp(t, spec.enter + 0.15, spec.enter + 0.6), { color: COLOR.line, width: 2, cap: "butt" });
  }
  ctx.restore();

  // 现在朱红的是哪几行，以及变红的进度（变红 0.25 秒，换下一组时上一组 0.25 秒退回近黑）
  const marks = spec.marks || [];
  const heat = new Array(spec.lines.length).fill(0);
  marks.forEach((m, i) => {
    const next = i + 1 < marks.length ? marks[i + 1].at : Infinity;
    const on = ramp(t, m.at, m.at + 0.25) * (1 - ramp(t, next, next + 0.25));
    for (const li of m.lines) heat[li] = Math.max(heat[li], on);
  });

  // 会滚动的面板：代码只画在文件名下面那块里，滚出去的行被裁掉
  const scrolling = spec.visible !== undefined;
  const top = scrolling ? scrollTop(spec, t) : 0;
  if (scrolling) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(spec.x - 30, spec.y + headH + topPad * 0.3, spec.w + 60, h - headH - topPad * 0.3);
    ctx.clip();
  }
  spec.lines.forEach((line, i) => {
    const y = spec.y + headH + topPad + (i - top + 0.78) * lineH;
    if (scrolling && (y < spec.y + headH - lineH || y > spec.y + h + lineH)) return;
    // 滚出顶上的行跟着淡掉，不在文件名下面露半截
    const above = scrolling ? clamp01(1 - (top - i)) : 1;
    if (above <= 0) return;
    const at = spec.enter + 0.3 + i * 0.07;
    const enter = ramp(t, at, at + 0.4);
    const exit = ramp(t, (spec.exit ?? Infinity) + i * 0.02, (spec.exit ?? Infinity) + 0.3 + i * 0.02);
    const isGap = line.trim() === "…";
    const color = isGap ? COLOR.dim : mixHex(COLOR.ink, COLOR.acc, heat[i]);
    if (heat[i] > 0 && exit < 1) {
      ctx.save();
      ctx.globalAlpha *= heat[i] * (1 - exit);
      ctx.fillStyle = COLOR.acc;
      ctx.fillRect(spec.flat ? spec.x - 16 : spec.x + 12, y - size * 0.95, 5, size * 1.25);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha *= above;
    riseSegs(ctx, [mono(line, size, color)], spec.x + pad, y, enter, exit);
    ctx.restore();
  });
  if (scrolling) ctx.restore();
}

// 插入镜的衔接：开头把前一镜最后一帧缩小淡出，结尾把下一镜第一帧放大淡回来。
// layer 是这一段自己的画布；from、to 是冻结的时刻
function drawBridgeOut(ctx, layer, frozenT, t, start) {
  const p = ease.inOutCubic(ramp(t, start, start + 0.5));
  if (p >= 1) return;
  drawFrozen(layer, frozenT);
  ctx.save();
  ctx.globalAlpha = 1 - p;
  ctx.translate(W / 2, H / 2);
  ctx.scale(1 - 0.06 * p, 1 - 0.06 * p);
  ctx.translate(-W / 2, -H / 2 - 30 * p);
  ctx.drawImage(layer, 0, 0);
  ctx.restore();
}
function drawBridgeIn(ctx, layer, frozenT, t, start, end) {
  const p = ease.inOutCubic(ramp(t, start, end));
  if (p <= 0) return;
  drawFrozen(layer, frozenT);
  ctx.save();
  ctx.globalAlpha = p;
  ctx.translate(W / 2, H / 2);
  ctx.scale(1 - 0.06 * (1 - p), 1 - 0.06 * (1 - p));
  ctx.translate(-W / 2, -H / 2 + 30 * (1 - p));
  ctx.drawImage(layer, 0, 0);
  ctx.restore();
}

// 右边的大数字：一个数字加单位，和其余各段右栏的写法一样
function codeBigNumber(ctx, value, unit, x, y, t, at, color = COLOR.acc, size = 64) {
  const segs = [num(value, size, color)];
  if (unit) segs.push(disp(" " + unit, size * 0.5, color));
  riseSegs(ctx, segs, x, y, ramp(t, at, at + 0.4), 0, "right");
}

// 一次数字滚动：从 0 滚到 target，滚 dur 秒，先快后慢；返回带千分位的字
function rollText(target, t, at, dur, digits = 0) {
  const p = ease.outExpo(ramp(t, at, at + dur));
  const v = target * p;
  return digits ? v.toFixed(digits) : Math.round(v).toLocaleString("en-US");
}
