// ---- On-board computer (бортовий комп'ютер): the centre screen as one device with two states ----
// Compact: its place on the dashboard (approved). Expanded: the same screen, grown into a window over the paused game.
// Uses the approved painter's helpers (paint, letter, brushLine, screen, glare, rrect, ellipse, P, SCREEN) unchanged.
const origCentre = centreScreen;
const tr = (L, uk, en) => (L.lang === 'en' ? en : uk);
const MUTE = shade(P.marking, 0.72);
const lerp = (a, b, t) => a + (b - a) * t;

// ---- painted icons ----
function icon(kind, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); const L = (pts, w = s * 0.13, c = col, closed = false) => brushLine(pts, c, w, closed);
  if (kind === 'gear') { const n = 8, pts = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 6.283, r = i % 2 ? s * 0.36 : s * 0.48; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
    L(pts, s * 0.11, col, true); L(ellipse(0, 0, s * 0.15, s * 0.15, 12), s * 0.1, col, true); }
  if (kind === 'note') { paint(ellipse(-s * 0.18, s * 0.28, s * 0.17, s * 0.13, 14), col, {wob: 0.5, step: 6, line: false, dab: 3}); L([[-s * 0.03, s * 0.28], [-s * 0.03, -s * 0.42], [s * 0.3, -s * 0.25]]); }
  if (kind === 'pin') { const p = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * 0.8 + i / 20 * Math.PI * 1.4; p.push([Math.cos(a) * s * 0.3, -s * 0.12 + Math.sin(a) * s * 0.3]); } p.push([0, s * 0.45]);
    paint(p, col, {wob: 0.5, step: 6, line: false, dab: 3}); paint(ellipse(0, -s * 0.12, s * 0.1, s * 0.1, 10), SCREEN, {wob: 0.3, line: false}); }
  if (kind === 'play') paint([[-s * 0.25, -s * 0.35], [s * 0.38, 0], [-s * 0.25, s * 0.35]], col, {wob: 0.6, step: 6, line: false, dab: 3});
  if (kind === 'pause') { paint(rrect(-s * 0.3, -s * 0.35, s * 0.2, s * 0.7, 3), col, {wob: 0.4, line: false}); paint(rrect(s * 0.1, -s * 0.35, s * 0.2, s * 0.7, 3), col, {wob: 0.4, line: false}); }
  if (kind === 'restart') { const p = ellipse(0, 0, s * 0.33, s * 0.33, 20, -Math.PI * 0.35, Math.PI * 1.45); L(p); paint([[s * 0.1, -s * 0.48], [s * 0.38, -s * 0.33], [s * 0.12, -s * 0.12]], col, {wob: 0.4, line: false}); }
  if (kind === 'home') { L([[-s * 0.38, -s * 0.02], [0, -s * 0.4], [s * 0.38, -s * 0.02]]); L([[-s * 0.26, -s * 0.1], [-s * 0.26, s * 0.38], [s * 0.26, s * 0.38], [s * 0.26, -s * 0.1]]); }
  if (kind === 'down') L([[-s * 0.3, -s * 0.12], [0, s * 0.18], [s * 0.3, -s * 0.12]], s * 0.15);
  if (kind === 'speaker') { paint([[-s * 0.4, -s * 0.13], [-s * 0.2, -s * 0.13], [s * 0.05, -s * 0.38], [s * 0.05, s * 0.38], [-s * 0.2, s * 0.13], [-s * 0.4, s * 0.13]], col, {wob: 0.4, step: 6, line: false});
    for (const r of [0.22, 0.38]) L(ellipse(s * 0.08, 0, s * r, s * r, 10, -0.8, 0.8), s * 0.08); }
  if (kind === 'warn') { paint([[0, -s * 0.42], [s * 0.45, s * 0.36], [-s * 0.45, s * 0.36]], P.accent, {wob: 0.6, step: 6, lineCol: P.ink, lineW: 1.5, dab: 3}); letter('!', 0, s * 0.06, s * 0.5, P.ink); }
  if (kind === 'flag') { L([[-s * 0.3, s * 0.45], [-s * 0.3, -s * 0.42]]); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const c = (i + j) % 2 ? P.ink : P.paper;
      paint(rrect(-s * 0.28 + i * s * 0.2, -s * 0.42 + j * s * 0.2, s * 0.2, s * 0.2, 1), c, {wob: 0.3, line: false}); } }
  ctx.restore();
}

// ---- painted controls on the screen ----
function btn(x, y, w, h, label, kind = 'secondary', ico = null, o = {}) {
  ctx.save(); if (o.disabled) ctx.globalAlpha = 0.38;
  const fill = kind === 'primary' ? P.accent : kind === 'ok' ? P.ok : shade(SCREEN, 1.45), text = kind === 'primary' ? P.ink : P.paper;
  paint(rrect(x, y, w, h, h * 0.28), fill, {wob: 1.2, step: 14, lineCol: kind === 'primary' ? shade(P.accent, 0.5) : shade(P.marking, 0.6), lineW: 2.5, light: 0.22, dark: 0.2, dab: 10, dabAlpha: 0.25});
  const fs = o.fs ?? h * 0.36, tx = ico ? x + h * 0.95 : x + w / 2;
  if (ico) icon(ico, x + h * 0.5, y + h / 2, h * 0.5, text);
  letter(label, tx, y + h / 2 + 1, fs, text, {align: ico ? 'left' : undefined, weight: kind === 'primary' ? 'bold' : 'normal'});
  ctx.restore();
}
function slider(x, y, w, h, label, v, valTxt, o = {}) {
  ctx.save(); if (o.disabled) ctx.globalAlpha = 0.38;
  letter(label, x, y + h * 0.22, h * 0.26, P.paper, {align: 'left', weight: 'normal'});
  if (valTxt) letter(valTxt, x + w, y + h * 0.22, h * 0.24, o.disabled ? MUTE : P.accent, {align: 'left'});
  const ty = y + h * 0.68, kx = x + w * v, r = h * 0.2;
  brushLine([[x, ty], [x + w, ty]], shade(SCREEN, 1.8), h * 0.12, false);
  if (!o.disabled) brushLine([[x, ty], [kx, ty]], P.accent, h * 0.12, false);
  paint(ellipse(kx, ty, r, r, 18), P.paper, {wob: 0.8, lineCol: P.ink, lineW: 2, light: 0.3, dab: 5});
  ctx.restore();
}
function toggle(x, y, h, label, on, o = {}) {
  letter(label, x, y + h / 2, h * 0.42, P.paper, {align: 'left', weight: 'normal'});
  const tw = h * 1.7, tx = x + (o.at ?? 0);
  paint(rrect(tx, y + h * 0.15, tw, h * 0.7, h * 0.35), on ? P.ok : shade(SCREEN, 1.8), {wob: 0.8, step: 10, lineCol: shade(P.marking, 0.6), lineW: 2, dab: 6});
  const kx = on ? tx + tw - h * 0.35 : tx + h * 0.35; paint(ellipse(kx, y + h / 2, h * 0.27, h * 0.27, 16), P.paper, {wob: 0.6, lineCol: P.ink, lineW: 1.5, dab: 4});
}
function seg(x, y, w, h, opts, active) {
  const cw = w / opts.length; paint(rrect(x, y, w, h, h * 0.3), shade(SCREEN, 1.45), {wob: 0.8, step: 12, lineCol: shade(P.marking, 0.6), lineW: 2, dab: 6});
  opts.forEach((t, i) => { if (i === active) paint(rrect(x + i * cw + 4, y + 4, cw - 8, h - 8, h * 0.26), P.accent, {wob: 0.6, step: 10, line: false, dab: 5});
    letter(t, x + i * cw + cw / 2, y + h / 2 + 1, h * 0.42, i === active ? P.ink : P.paper, {weight: i === active ? 'bold' : 'normal'}); });
}
function heading(x, y, s, t) { letter(t, x, y, s, P.accent, {align: 'left'}); }

// ---- route map, shared by the compact and expanded navigator ----
function routeMap(mx, my, mw, mh, L, o = {}) {
  paint(rrect(mx, my, mw, mh, Math.min(16, mh * 0.12)), mix(P.ok, SCREEN, 0.35), {wob: 1, step: 16, lineCol: shade(SCREEN, 0.7), lineW: 1.5, dab: 12, dabAlpha: 0.3});
  if (o.fields) for (let i = 0; i < 14; i++) { const fx = mx + mw * (0.05 + 0.9 * rnd()), fy = my + mh * (0.1 + 0.8 * rnd());
    paint(ellipse(fx, fy, mw * 0.05, mh * 0.06, 10), mix(i % 3 ? P.wheat : P.leaf, SCREEN, 0.45), {wob: 2, line: false, dab: 5, dabAlpha: 0.2}); }
  const N = 60, pts = []; for (let i = 0; i <= N; i++) { const t = i / N; pts.push([mx + mw * (0.07 + 0.86 * t), my + mh * (0.55 + 0.22 * Math.sin(t * 5.2) + (o.wiggle ? 0.06 * Math.sin(t * 23) : 0))]); }
  const lw = o.lw ?? 7; brushLine(pts, P.marking, lw, false);
  if (o.damage) for (const [a, b, c] of o.damage) brushLine(pts.slice(Math.round(a * N), Math.round(b * N) + 1), c, lw * 0.75, false); // road quality ahead
  const at = (t) => pts[Math.round(t * N)];
  brushLine(pts.slice(0, Math.round(L.progress * N) + 1), P.accent, lw, false);
  for (const [t, name] of L.towns) { const [px, py] = at(t); paint(ellipse(px, py, lw, lw, 12), P.roof, {wob: 0.6, lineCol: P.paper, lineW: 1.5}); letter(name, px, py - mh * 0.17, Math.max(12, mh * (o.townSize ?? 0.11)), P.paper, {weight: 'normal'}); }
  const [ax, ay] = at(0), [bx, by] = at(1);
  letter('А', ax, ay - mh * 0.2, mh * 0.16, P.paper); letter('Б', bx, by - mh * 0.2, mh * 0.16, P.paper);
  if (o.ghost != null) { const [gx, gy] = at(o.ghost); ctx.save(); ctx.globalAlpha = 0.9; brushLine(ellipse(gx, gy, lw * 1.6, lw * 1.6, 14), P.accent, lw * 0.45, true); ctx.restore(); }
  const [cx, cy] = at(L.progress); paint(ellipse(cx, cy, lw * 1.9, lw * 1.9, 16), P.danger, {wob: 1, lineCol: P.paper, lineW: 3, dab: 4});
  return at;
}
const DAMAGE_AHEAD = [[0.42, 0.5, P.ok], [0.5, 0.62, P.danger], [0.62, 0.74, P.accent], [0.74, 0.86, P.danger], [0.86, 1, P.ok]];

// ---- compact navigator with the proposed additions (warning line, record ghost, reserved music strip) ----
function centrePlus(x, y, w, h, L) {
  screen(x, y, w, h, h * 0.1);
  letter(L.time, x + w * 0.2, y + h * 0.13, h * 0.17, P.paper);
  letter(tr(L, 'РЕКОРД ', 'BEST ') + L.best, x + w * 0.68, y + h * 0.13, h * 0.1, P.accent);
  icon('warn', x + w * 0.09, y + h * 0.33, h * 0.13);
  letter(tr(L, '300 м · дуже погана дорога', '300 m · very bad road'), x + w * 0.16, y + h * 0.33, h * 0.085, P.accent, {align: 'left'});
  routeMap(x + w * 0.05, y + h * 0.43, w * 0.9, h * 0.37, L, {lw: 5, damage: DAMAGE_AHEAD, ghost: L.progress + 0.05, townSize: 0.16});
  // reserved strip for the future music player
  ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = MUTE; ctx.lineWidth = 1.5; ctx.strokeRect(x + w * 0.05, y + h * 0.84, w * 0.9, h * 0.12); ctx.restore();
  icon('note', x + w * 0.1, y + h * 0.9, h * 0.09, MUTE); letter(tr(L, 'місце під магнітолу', 'room for the radio'), x + w * 0.15, y + h * 0.9, h * 0.065, MUTE, {align: 'left', weight: 'normal'});
  icon('gear', x + w * 0.9, y + h * 0.9, h * 0.1, P.paper);
  glare(x, y, w, h, h * 0.1);
}

// ---- expanded window parts ----
function topBar(x, y, w, h, title, L, o = {}) {
  letter(title, x + h * 0.4, y + h / 2, h * 0.5, P.paper, {align: 'left'});
  if (o.time !== false) { letter(L.time, x + w * 0.55, y + h / 2, h * 0.42, P.paper); letter(tr(L, 'РЕКОРД ', 'BEST ') + L.best, x + w * 0.73, y + h / 2, h * 0.32, P.accent); }
  if (o.close !== false) { const r = h * 0.38, cx = x + w - h * 0.6; paint(ellipse(cx, y + h / 2, r, r, 18), shade(SCREEN, 1.45), {wob: 0.8, lineCol: shade(P.marking, 0.6), lineW: 2, dab: 5}); icon('down', cx, y + h / 2 + 1, r * 1.1, P.paper); }
  brushLine([[x + h * 0.3, y + h], [x + w - h * 0.3, y + h]], shade(SCREEN, 1.7), 2, false);
}
function tabBar(x, y, w, h, active, L) {
  const tabs = [['pin', tr(L, 'Навігатор', 'Navigator')], ['note', tr(L, 'Музика', 'Music')], ['gear', tr(L, 'Налаштування', 'Settings')]], tw = w / 3;
  brushLine([[x + 10, y], [x + w - 10, y]], shade(SCREEN, 1.7), 2, false);
  tabs.forEach(([ic, t], i) => { const cx = x + tw * i + tw / 2, on = i === active, dis = i === 1 && !L.music, col = on ? P.accent : P.paper;
    ctx.save(); if (dis) ctx.globalAlpha = 0.4;
    if (on) paint(rrect(x + tw * i + 14, y + 10, tw - 28, h - 20, (h - 20) * 0.3), shade(SCREEN, 1.45), {wob: 0.8, step: 12, lineCol: P.accent, lineW: 2.5, dab: 6});
    icon(ic, cx - tw * 0.22, y + h / 2, h * 0.36, col); letter(t, cx - tw * 0.12, y + h / 2 + 1, h * 0.26, col, {align: 'left', weight: on ? 'bold' : 'normal'});
    if (dis) letter(tr(L, 'скоро', 'soon'), cx + tw * 0.3, y + h * 0.28, h * 0.16, P.accent, {weight: 'normal'});
    ctx.restore(); });
}
const isPhone = (L) => !!L.touch;

function startContent(x, y, w, h, L) {
  const ph = isPhone(L);
  letter(tr(L, 'Подорож Україною', 'Travel the Ukraine'), x + w / 2, y + h * 0.1, h * (ph ? 0.085 : 0.075), P.accent);
  letter(tr(L, 'Привіт! Сьогодні їдемо з Сосонки до Гаю.', 'Hi! Today we drive from Sosonka to Hai.'), x + w / 2, y + h * 0.2, h * 0.042, P.paper, {weight: 'normal'});
  // route card
  const cx = x + w * 0.04, cy = y + h * 0.29, cw = w * (ph ? 0.5 : 0.48), ch = h * (ph ? 0.4 : 0.44);
  paint(rrect(cx, cy, cw, ch, 18), shade(SCREEN, 1.25), {wob: 1, step: 14, lineCol: shade(P.marking, 0.5), lineW: 2, dab: 10, dabAlpha: 0.2});
  routeMap(cx + cw * 0.05, cy + ch * 0.07, cw * 0.9, ch * 0.6, {...L, progress: 0}, {lw: 6, fields: true, townSize: 0.09});
  letter(tr(L, 'Сосонка → Гай · 12 км', 'Sosonka → Hai · 12 km'), cx + cw * 0.05, cy + ch * 0.79, ch * 0.09, P.paper, {align: 'left'});
  letter(tr(L, 'РЕКОРД ', 'BEST ') + L.best, cx + cw * 0.05, cy + ch * 0.92, ch * 0.075, P.accent, {align: 'left'});
  letter(tr(L, 'дорога: дуже погана', 'road: very bad'), cx + cw * 0.72, cy + ch * 0.92, ch * 0.07, P.danger, {weight: 'normal'});
  // goal + controls
  const rx = x + w * (ph ? 0.58 : 0.56), rw = w * (ph ? 0.38 : 0.4);
  heading(rx, y + h * 0.33, h * 0.045, tr(L, 'Мета', 'Goal'));
  letter(tr(L, 'Доїхати якнайшвидше', 'Get there fast'), rx, y + h * 0.4, h * 0.038, P.paper, {align: 'left', weight: 'normal'});
  letter(tr(L, 'і не розбити машину.', 'without wrecking the car.'), rx, y + h * 0.45, h * 0.038, P.paper, {align: 'left', weight: 'normal'});
  if (!ph) { heading(rx, y + h * 0.53, h * 0.045, tr(L, 'Керування', 'Controls')); ctx.save(); ctx.translate(rx - 10, y + h * 0.565); ctx.scale(0.82, 0.82); keyHint(0, 0, L); ctx.restore(); }
  else { heading(rx, y + h * 0.53, h * 0.05, tr(L, 'Керування', 'Controls'));
    letter(tr(L, 'ліворуч — кермо,', 'left thumb: steer,'), rx, y + h * 0.6, h * 0.042, P.paper, {align: 'left', weight: 'normal'});
    letter(tr(L, 'праворуч — педалі', 'right thumb: pedals'), rx, y + h * 0.66, h * 0.042, P.paper, {align: 'left', weight: 'normal'}); }
  // actions
  const by = y + h * (ph ? 0.76 : 0.8), bh = h * (ph ? 0.19 : 0.14);
  btn(x + w * 0.04, by, w * (ph ? 0.5 : 0.48), bh, tr(L, 'ПОЇХАЛИ!', "LET'S GO!"), 'primary', 'play', {fs: bh * 0.42});
  seg(x + w * 0.58, by + bh * 0.08, w * 0.17, bh * 0.84, ['УКР', 'ENG'], L.lang === 'en' ? 1 : 0);
  btn(x + w * 0.77, by + bh * 0.08, bh * 0.84, bh * 0.84, '', 'secondary', 'speaker');
  btn(x + w * 0.77 + bh * 0.98, by + bh * 0.08, bh * 0.84, bh * 0.84, '', 'secondary', 'gear');
}

function settingsContent(x, y, w, h, L) {
  const ph = isPhone(L), bh = h * (ph ? 0.2 : 0.15), gap = h * 0.04;
  const lx = x + w * 0.04, lw = w * (ph ? 0.36 : 0.32);
  btn(lx, y + gap, lw, bh, tr(L, 'Продовжити', 'Resume'), 'primary', 'play', {fs: bh * 0.36});
  btn(lx, y + gap * 2 + bh, lw, bh, tr(L, 'Почати заново', 'Restart'), 'secondary', 'restart', {fs: bh * 0.32});
  btn(lx, y + gap * 3 + bh * 2, lw, bh, tr(L, 'Вийти в меню', 'Quit to menu'), 'secondary', 'home', {fs: bh * 0.32});
  if (!ph) letter(tr(L, 'Esc або P — пауза', 'Esc or P — pause'), lx + lw / 2, y + gap * 4 + bh * 3 + h * 0.02, h * 0.04, MUTE, {weight: 'normal'});
  const rx = x + w * (ph ? 0.46 : 0.42), rw = w * (ph ? 0.4 : 0.42), rh = h * (ph ? 0.2 : 0.13);
  let ry = y + gap * 0.5;
  if (!ph) {
    heading(rx, ry + h * 0.02, h * 0.045, tr(L, 'Звук', 'Sound')); ry += h * 0.06;
    slider(rx, ry, rw, rh, tr(L, 'Загальна гучність', 'Master volume'), 0.8, '80%'); ry += rh;
    slider(rx, ry, rw, rh, tr(L, 'Двигун і удари', 'Engine and hits'), 1, '100%'); ry += rh;
    slider(rx, ry, rw, rh, tr(L, 'Музика', 'Music'), 0.6, tr(L, 'скоро', 'soon'), {disabled: true}); ry += rh + h * 0.02;
    heading(rx, ry + h * 0.02, h * 0.045, tr(L, 'Керування', 'Controls')); ry += h * 0.06;
    slider(rx, ry, rw, rh, tr(L, 'Чутливість керма', 'Steering sensitivity'), 0.5, tr(L, 'середня', 'medium')); ry += rh + h * 0.01;
    toggle(rx, ry, h * 0.07, tr(L, 'Менше руху на екрані', 'Reduce motion'), false, {at: rw * 0.82}); ry += h * 0.09;
    letter(tr(L, 'Мова', 'Language'), rx, ry + h * 0.035, h * 0.034, P.paper, {align: 'left', weight: 'normal'}); seg(rx + rw * 0.55, ry, rw * 0.45, h * 0.07, ['УКР', 'ENG'], L.lang === 'en' ? 1 : 0);
  } else {
    slider(rx, ry, rw, rh, tr(L, 'Гучність', 'Volume'), 0.8, '80%'); ry += rh;
    slider(rx, ry, rw, rh, tr(L, 'Чутливість керма', 'Steering'), 0.5, tr(L, 'середня', 'medium')); ry += rh + h * 0.02;
    toggle(rx, ry, h * 0.12, tr(L, 'Менше руху', 'Reduce motion'), false, {at: rw * 0.6}); ry += h * 0.16;
    letter(tr(L, 'Мова', 'Language'), rx, ry + h * 0.06, h * 0.05, P.paper, {align: 'left', weight: 'normal'}); seg(rx + rw * 0.45, ry, rw * 0.55, h * 0.12, ['УКР', 'ENG'], L.lang === 'en' ? 1 : 0);
  }
}

function navContent(x, y, w, h, L) {
  const at = routeMap(x + w * 0.03, y + h * 0.04, w * 0.62, h * 0.9, L, {lw: 10, damage: DAMAGE_AHEAD, ghost: L.progress + 0.05, fields: true, wiggle: true, townSize: 0.05});
  const rx = x + w * 0.69, rw = w * 0.28;
  heading(rx, y + h * 0.07, h * 0.06, tr(L, 'Попереду', 'Ahead'));
  const rows = [['warn', tr(L, '300 м', '300 m'), tr(L, 'дуже погана дорога', 'very bad road')], ['pin', tr(L, '1,4 км', '1.4 km'), 'Вишневе'], ['flag', tr(L, '5,1 км', '5.1 km'), tr(L, 'фініш, Гай', 'finish, Hai')]];
  rows.forEach(([ic, d, t], i) => { const ry = y + h * (0.18 + i * 0.14); icon(ic, rx + h * 0.04, ry, h * 0.075, ic === 'pin' ? P.roof : P.paper);
    letter(d, rx + h * 0.1, ry - h * 0.02, h * 0.05, P.paper, {align: 'left'}); letter(t, rx + h * 0.1, ry + h * 0.035, h * 0.036, MUTE, {align: 'left', weight: 'normal'}); });
  heading(rx, y + h * 0.66, h * 0.05, tr(L, 'Позначки', 'Legend'));
  const lg = [[P.ok, tr(L, 'добра дорога', 'good road')], [P.accent, tr(L, 'так собі', 'so-so')], [P.danger, tr(L, 'розбита', 'broken')]];
  lg.forEach(([c, t], i) => { const ly = y + h * (0.73 + i * 0.06); brushLine([[rx, ly], [rx + h * 0.08, ly]], c, 8, false); letter(t, rx + h * 0.11, ly, h * 0.034, P.paper, {align: 'left', weight: 'normal'}); });
  const gy = y + h * 0.92; brushLine(ellipse(rx + h * 0.04, gy, h * 0.022, h * 0.022, 12), P.accent, 3, true); letter(tr(L, 'де ти був у рекордному заїзді', 'your best run at this time'), rx + h * 0.11, gy, h * 0.032, P.paper, {align: 'left', weight: 'normal'});
}

function musicContent(x, y, w, h, L) {
  ctx.save(); ctx.globalAlpha = 0.45;
  paint(rrect(x + w * 0.2, y + h * 0.1, w * 0.6, h * 0.5, 20), shade(SCREEN, 1.3), {wob: 1, step: 14, lineCol: shade(P.marking, 0.5), lineW: 2, dab: 10});
  icon('note', x + w * 0.5, y + h * 0.3, h * 0.2, P.paper);
  letter(tr(L, 'Назва пісні — Виконавець', 'Song title — Artist'), x + w * 0.5, y + h * 0.5, h * 0.045, P.paper, {weight: 'normal'});
  for (const [ic, dx] of [['restart', -0.12], ['play', 0], ['restart', 0.12]]) btn(x + w * (0.5 + dx) - h * 0.06, y + h * 0.66, h * 0.12, h * 0.12, '', 'secondary', ic);
  slider(x + w * 0.3, y + h * 0.8, w * 0.4, h * 0.13, tr(L, 'Гучність музики', 'Music volume'), 0.6, '');
  ctx.restore();
  letter(tr(L, 'Скоро тут буде магнітола', 'The car radio is coming soon'), x + w * 0.5, y + h * 0.04, h * 0.05, P.accent);
}

function resultContent(x, y, w, h, L) {
  const win = L.result === 'win';
  letter(win ? tr(L, 'Доїхали!', 'Made it!') : tr(L, 'Машина розбита', 'The car is wrecked'), x + w / 2, y + h * 0.1, h * 0.09, win ? P.accent : P.danger);
  const stats = win ? [[tr(L, 'Час', 'Time'), '02:31', P.paper], [tr(L, 'Рекорд', 'Best'), tr(L, '02:31 — новий!', '02:31 — new!'), P.accent], [tr(L, 'Стан машини', 'Car condition'), '23%', P.danger]]
    : [[tr(L, 'Проїхали', 'Distance'), '7,8 / 12 км', P.paper], [tr(L, 'Час', 'Time'), '02:02', P.paper], [tr(L, 'Найбільше болю', 'Worst hit'), tr(L, 'горб на 96 км/год', 'hump at 96 km/h'), P.accent]];
  stats.forEach(([k, v, c], i) => { const sy = y + h * (0.28 + i * 0.13); letter(k, x + w * 0.3, sy, h * 0.05, MUTE, {align: 'left', weight: 'normal'}); letter(v, x + w * 0.52, sy, h * 0.06, c, {align: 'left'}); });
  const bh = h * 0.15, by = y + h * 0.75;
  btn(x + w * 0.16, by, w * 0.32, bh, tr(L, 'Ще раз', 'Again'), 'primary', 'restart', {fs: bh * 0.38});
  btn(x + w * 0.52, by, w * 0.32, bh, tr(L, 'Меню', 'Menu'), 'secondary', 'home', {fs: bh * 0.34});
}

// ---- the expanded window: same bezel and screen as on the dashboard ----
function bkWindow(R, mode, L) {
  const r = Math.min(R.w, R.h) * 0.06; screen(R.x, R.y, R.w, R.h, r);
  const ph = isPhone(L), th = R.h * (ph ? 0.14 : 0.11), bb = mode === 'start' || mode === 'result' ? 0 : R.h * (ph ? 0.17 : 0.13);
  const titles = {start: '', settings: tr(L, 'ПАУЗА', 'PAUSED'), nav: tr(L, 'Навігатор', 'Navigator'), music: tr(L, 'Музика', 'Music'), result: ''};
  if (mode !== 'start' && mode !== 'result') topBar(R.x, R.y, R.w, th, titles[mode], L);
  const cy = mode === 'start' || mode === 'result' ? R.y + R.h * 0.03 : R.y + th + R.h * 0.02, ch = R.y + R.h - bb - cy;
  ({start: startContent, settings: settingsContent, nav: navContent, music: musicContent, result: resultContent})[mode](R.x + R.w * 0.02, cy, R.w * 0.96, ch, L);
  if (bb) tabBar(R.x, R.y + R.h - bb, R.w, bb, {nav: 0, music: 1, settings: 2}[mode], L);
  glare(R.x, R.y, R.w, R.h, r);
}

window.paintBK = async (layout) => {
  const L = layout;
  centreScreen = L.compactPlus ? centrePlus : origCentre;
  await window.paintInterior(L);
  const c = document.getElementById('c'); ctx = c.getContext('2d');
  const Rc = {x: L.radioX, y: L.screenY, w: L.screenW, h: L.screenH}, Rw = L.win;
  if (L.mode) {
    const t = L.anim ?? 1, e = 1 - Math.pow(1 - t, 3);
    ctx.fillStyle = `rgba(16,22,28,${0.5 * e})`; ctx.fillRect(0, 0, W, H);
    if (t > 0) {
      const off = document.createElement('canvas'); off.width = W; off.height = H; const main = ctx; ctx = off.getContext('2d'); rnd = seeded(11);
      bkWindow(Rw, L.mode, L); ctx = main;
      const R = {x: lerp(Rc.x, Rw.x, e), y: lerp(Rc.y, Rw.y, e), w: lerp(Rc.w, Rw.w, e), h: lerp(Rc.h, Rw.h, e)}, pad = 12;
      ctx.drawImage(off, Rw.x - pad, Rw.y - pad, Rw.w + pad * 2, Rw.h + pad * 2, R.x - pad * R.w / Rw.w, R.y - pad * R.h / Rw.h, R.w + pad * 2 * R.w / Rw.w, R.h + pad * 2 * R.h / Rw.h);
    }
  }
  return c.toDataURL('image/png');
};
