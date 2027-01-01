{
// ===== ここを かえると あそびかたが かわる =====
const SPEED = 2.3;          // ベルトの 速さ（1秒に 何マス）
const TURBO = 5;            // 爆速の ときは 何倍か
const GAP = .75;            // 材料が 出てくる 間かく（秒）
const MAXMIX = 4;           // いくつまで まぜられるか（こえると 爆発）
const BOSS = 18;            // 何人目の あとに 大王が 来るか
// 注文を 1つ こなすごとに、この 順番で 材料と 機械が ふえる
const OPEN = ['tako', 'ashi', 'banana', 'deka', 'oji', 'ke', 'toire', 'hane', 'pen', 'niji', 'oni', 'biyon', 'roke', 'kusai', 'dai', 'copy', 'sabo'];
const START = ['ushi', 'purin', 'unchi', 'me', 'maze'];
const SAY = ['これこれ！', '意味わからん！最高！', 'なにこれ！あはは！', '家宝にします！', '100個ちょうだい！', '変だ！変すぎる！'];

const C = 11, L = 7, HOLES = [0, 2, 4, 6];          // 床の 横と たての マス、材料の 穴が ある 段
const $ = id => document.getElementById(id), stage = $('stage'), cv = $('cv'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const { sin, cos, PI, abs, min, max, floor, hypot } = Math, rnd = Math.random, clamp = (v, a, b) => max(a, min(b, v)), rr = (a, b) => a + rnd() * (b - a), pick = a => a[floor(rnd() * a.length)];
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];       // 向き 0=右 1=下 2=左 3=上
const MATS = Object.keys(MAT).filter(k => k !== 'koge'), MACS = Object.keys(MAC), FX = MACS.filter(k => MAC[k] && k !== 'maze' && k !== 'copy');
const PRE = ['kusai', 'niji', 'ke', 'deka', 'biyon', 'hane', 'ashi', 'me'], WORD = { kusai: ['激クサ'], niji: ['虹色'], ke: ['もじゃもじゃ'], deka: ['巨大', '超巨大', '宇宙一でかい'], biyon: ['びよーん', 'びよびよーん'], hane: ['空飛ぶ'], ashi: ['走る'], me: ['目玉', '目玉だらけ', '目玉まみれ'] };
const copyIt = it => ({ m: [...it.m], f: { ...it.f } });
const baseName = it => it.m.length === 1 ? MAT[it.m[0]].n : it.m.slice(0, -1).map(k => MAT[k].a).join('') + MAT[it.m[it.m.length - 1]].b;
const words = it => [...PRE.filter(k => it.f[k]).map(k => WORD[k][it.f[k] - 1]), baseName(it)];
const nameOf = it => words(it).join('');

// ================= 記録（この ブラウザの 中だけ） =================
const KEY = 'iori-henteko-koujou'; let save = { done: 0, out: 0, pair: {}, kinds: {}, map: [null, null], holes: [['purin', 'ushi', 'unchi', 'ushi'], ['ushi', 'purin', 'tako', 'oji']] };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.pair) save = { ...save, ...s }; } catch (e) {}
const keep = () => { if (scene === 'play') save.map[mode] = grid.map(c => c && [c.d, c.m || 0]); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

// ================= 音 =================
let ac, out, noise, mute = false, line = [], talking = null, beat = 0, beatT = 0; const clips = {};
function audioOn() {
  try {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // 消音モードでも 鳴るように
    out = ac.createGain(); out.gain.value = .7; const cp = ac.createDynamicsCompressor(); out.connect(cp); cp.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
    if (typeof VOICE !== 'undefined') for (const k in VOICE) ac.decodeAudioData(Uint8Array.from(atob(VOICE[k]), c => c.charCodeAt(0)).buffer, a => clips[k] = a, () => {});
  } catch (e) { ac = null; }
}
function tone(type, f0, f1, len, vol, wait = 0) { if (!ac || mute) return; const t = ac.currentTime + wait, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v); v.connect(out); o.start(t); o.stop(t + len); }
function hiss(type, f, len, vol, wait = 0) { if (!ac || mute) return; const t = ac.currentTime + wait, s = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; q.type = type; q.frequency.value = f; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(q); q.connect(v); v.connect(out); s.start(t, rnd() * .5); s.stop(t + len); }
// 声は じゅんばんに しゃべる。now なら 今の 声を 止めて すぐ
function speak(keys, now) { if (!ac || mute || scene !== 'play') return; if (now) { line = []; const t = talking; talking = null; if (t) try { t.stop(); } catch (e) {} } else if (talking || line.length) return; line.push(...keys.filter(k => clips[k])); next(); }
function next() { if (talking || !line.length) return; const k = line.shift(), s = ac.createBufferSource(), v = ac.createGain(); s.buffer = clips[k]; v.gain.value = 1.3; s.connect(v); v.connect(out); s.onended = () => { if (talking === s) { talking = null; next(); } }; talking = s; s.start(); }
const sayName = it => [...PRE.filter(k => it.f[k]).slice(0, 3).map(k => 'm_' + k), ...(it.m.length === 1 ? ['a_' + it.m[0], ...(MAT[it.m[0]].a === MAT[it.m[0]].b ? [] : ['b_' + it.m[0]])] : [...it.m.slice(0, -1).map(k => 'a_' + k), 'b_' + it.m[it.m.length - 1]])];
let sT = 0; const soft = f => { if (real - sT < .07) return; sT = real; f(); };
const SND = {
  belt() { tone('square', 300, 380, .05, .1); }, put() { tone('sine', 150, 60, .18, .7); hiss('highpass', 2500, .07, .25); }, off() { tone('triangle', 400, 150, .12, .3); },
  mac: { maze() { soft(() => { tone('square', 120, 70, .12, .3); tone('square', 210, 90, .16, .3, .09); hiss('bandpass', 1800, .12, .4, .09); }); }, me() { soft(() => tone('sine', 700, 1300, .1, .25)); }, ashi() { soft(() => { tone('sine', 200, 420, .1, .3); tone('sine', 220, 460, .1, .3, .08); }); }, deka() { soft(() => tone('sawtooth', 90, 260, .28, .2)); }, ke() { soft(() => hiss('bandpass', 3200, .2, .35)); }, hane() { soft(() => { hiss('lowpass', 900, .08, .5); hiss('lowpass', 900, .08, .5, .1); }); }, biyon() { soft(() => { tone('triangle', 180, 720, .2, .4); tone('triangle', 700, 300, .15, .2, .18); }); }, niji() { soft(() => [660, 880, 1100, 1320].forEach((f, i) => tone('sine', f, f, .12, .16, i * .04))); }, kusai() { soft(() => tone('sawtooth', 105, 62, .3, .35)); }, copy() { soft(() => { tone('square', 620, 620, .06, .16); tone('square', 620, 620, .06, .16, .1); }); } },
  ship() { soft(() => tone('triangle', 880, 1180, .1, .16)); }, ok() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, .3, .35, i * .07)); }, neu() { [784, 1175].forEach((f, i) => tone('sine', f, f, .2, .25, i * .08)); },
  boom() { tone('sine', 140, 28, .9, 1); hiss('lowpass', 700, .8, 1.2); }, drop() { soft(() => tone('sine', 600, 140, .25, .22)); }, fan() { [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => { tone('triangle', f, f, .35, .35, i * .12); tone('square', f / 2, f / 2, .15, .08, i * .12); }); },
};
// ガッタン ゴットン。工場の リズム
function rhythm(dt) { if (!ac || mute || scene !== 'play' || paused()) return; if ((beatT -= dt) > 0) return; beatT = turbo() ? .1 : .21; const b = beat++ % 16; if (b % 4 === 0) tone('sine', 110, 45, .14, .28); if (b % 4 === 2) hiss('highpass', 5000, .04, .09); if (b % 8 === 4) hiss('bandpass', 1500, .08, .13); const n = [98, 0, 0, 98, 0, 117, 131, 0, 98, 0, 0, 147, 0, 131, 117, 0][b]; if (n) tone('triangle', n, n, .15, .15); }

// ================= いまの ようす =================
let scene = 'title', mode = 0, real = 0, time = 0, phase = 0, W = 1, H = 1, DPR = 1, c = 50, X0 = 0, Y0 = 0, PX = 0, tall = false, topH = 60, palH = 118;
let grid = Array(C * L).fill(null), items = [], fx = [], bits = [], undo = [], orders = [], latest = [], tool = '', shake = 0, turboKey = false, turboBtn = false, show = null, showQ = [], tipT = 0;
const holeT = [0, 0, 0, 0], hopK = [0, 0, 0, 0], mouse = { x: -99, y: -99, in: false };
const at = (x, y) => x < 0 || y < 0 || x >= C || y >= L ? null : grid[y * C + x];
const turbo = () => turboKey || turboBtn, paused = () => !$('help').hidden || !$('book').hidden || !$('end').hidden;
const has = k => scene === 'title' || mode === 1 || START.includes(k) || OPEN.indexOf(k) >= 0 && OPEN.indexOf(k) < save.done;
const ban = s => { const b = $('ban'); b.classList.remove('on'); void b.offsetWidth; b.textContent = s; b.classList.add('on'); };
const holes = () => scene === 'title' ? demoHoles : save.holes[mode]; let demoHoles = ['ushi', 'purin', 'oji', 'toire'];

// ================= 工場を 動かす =================
function merge(a, b) { const f = {}; for (const k of FX) { const v = min(MAC[k].lv || 1, (a.f[k] | 0) + (b.f[k] | 0)); if (v) f[k] = v; } const m = [...a.m, ...b.m]; return m.length > MAXMIX || m.includes('koge') ? null : { m, f }; }
// この マスに 材料が 流れてくるか（上流を たどる）
function flows(x, y) { const q = [[x, y]], seen = new Set(); while (q.length) { const [a, b] = q.pop(), k = b * C + a; if (seen.has(k)) continue; seen.add(k); const s = at(a, b); if (!s) continue; if (s.i) return true; if (a === 0 && HOLES.includes(b) && s.d !== 2) return true; for (let d = 0; d < 4; d++) { const n = at(a - DX[d], b - DY[d]); if (n && n.d === d) q.push([a - DX[d], b - DY[d]]); } } return false; }
// まぜる機は、同じ 向きから 2つ 続けて 食べない（ほかの 入口が あるとき）
function canEnter(s, x, y, dir) { if (s.i) return false; if (s.m === 'maze' && s.hold && s.hold.dir === dir) { for (let d = 0; d < 4; d++) { if (d === dir || d === (s.d + 2) % 4) continue; const n = at(x - DX[d], y - DY[d]); if (n && n.d === d && flows(x - DX[d], y - DY[d])) return false; } if (dir !== 0 && x === 0 && HOLES.includes(y)) return false; } return true; }
const center = (x, y) => [X0 + (x + .5) * c, Y0 + (y + .5) * c];
const where = p => { const s = at(p.x, p.y), d = s ? s.d : p.dir, [a, b] = center(p.x, p.y), t = p.t - .5, k = t < 0 ? p.dir : d; return [a + DX[k] * t * c, b + DY[k] * t * c + c * .3]; };
function confetti(x, y, n, cols = RAIN, v = 420) { for (let i = 0; i < n; i++) bits.push({ x, y, vx: rr(-v, v), vy: rr(-v * 1.3, v * .3), t: rr(.5, 1.2), r: rr(4, 9), c: pick(cols), a: rnd() * 6 }); }
function falls(p) { const [x, y] = where(p); SND.drop(); fx.push({ k: 'fall', it: p.it, x, y, vx: DX[p.dir2 ?? p.dir] * 150 + rr(-40, 40), vy: -260, y0: y + c * .5, a: 0, t: 0 }); }
function work(p, s) {          // 機械の まん中に 来たとき。 false = なくなった
  const [x, y] = center(p.x, p.y), vis = scene === 'play'; s.chew = 1; if (vis) SND.mac[s.m](); const k = s.m, it = p.it;
  if (k === 'maze') {
    if (!s.hold) { s.hold = { it, dir: p.dir }; s.i = null; return false; }
    const a = s.hold.it; s.hold = null; const n = merge(a, it); p.it = n || { m: ['koge'], f: {} }; confetti(x, y - c * .3, 7);
    if (!n && !(a.m.includes('koge') || it.m.includes('koge'))) { shake = 22; if (vis) { SND.boom(); speak(['boom'], true); ban('まぜすぎ大爆発！'); } confetti(x, y, 50, ['#3d3540', '#ff9a2e', '#ffe14a', '#8a8090'], 650); }
  } else if (k === 'copy') s.extra = copyIt(it);
  else { const v = (it.f[k] | 0) + 1; if (k === 'deka' && v > 3) { confetti(x, y, 60); shake = 16; if (vis) { SND.boom(); speak(['pan'], true); ban('でかすぎて割れた！'); } s.i = null; return false; } p.it = copyIt(it); p.it.f[k] = min(v, MAC[k].lv || 1); }
  return true;
}
function step(v) {
  HOLES.forEach((y, i) => { holeT[i] -= v / SPEED; hopK[i] = max(0, hopK[i] - v * 1.5); const s = at(0, y); if (holeT[i] > 0 || !s || s.d === 2 || !canEnter(s, 0, y, 0)) return; holeT[i] = GAP; hopK[i] = 1; const p = { x: 0, y, dir: 0, t: 0, it: { m: [holes()[i]], f: {} } }; s.i = p; items.push(p); });
  for (const s of grid) if (s && s.chew) s.chew = max(0, s.chew - v * 1.6);
  for (const p of items) {
    const s = at(p.x, p.y); if (!s || s.i !== p) { p.gone = 1; if (!p.eaten) falls(p); continue; }
    if (p.wait > 0) { p.wait -= v; continue; }
    const t0 = p.t; p.t = min(1, p.t + v);
    if (t0 < .5 && p.t >= .5 && s.m) { p.t = .5; p.wait = .25; if (!work(p, s)) { p.gone = p.eaten = 1; continue; } p.t = .501; }
    if (p.t < 1) continue;
    const d = s.d, nx = p.x + DX[d], ny = p.y + DY[d], n = at(nx, ny);
    const leave = () => { s.i = null; if (s.extra) { const q = { x: p.x, y: p.y, dir: p.dir, t: .501, it: s.extra }; s.extra = null; s.i = q; s.chew = 1; born.push(q); } };
    if (nx >= C) { ship(p); p.gone = p.eaten = 1; leave(); }
    else if (!n || n.d === (d + 2) % 4) { p.dir2 = d; falls(p); p.gone = p.eaten = 1; leave(); }
    else if (canEnter(n, nx, ny, d)) { leave(); p.x = nx; p.y = ny; p.dir = d; p.t = 0; n.i = p; }
  }
  items = items.filter(p => !p.gone).concat(born); born.length = 0;
}
const born = [];
const fits = (it, o) => { const m = [...it.m]; for (const k of o.m) { const i = m.indexOf(k); if (i < 0) return false; m.splice(i, 1); } return Object.keys(o.f).every(k => (it.f[k] | 0) >= o.f[k]); };
function ship(p) {
  const it = p.it, [x, y] = where(p); if (scene !== 'play') { fx.push({ k: 'fly', it, x, y, x0: x, y0: y, x1: W + 100, y1: y, t: 0, l: .7 }); return; }
  save.out++; const pk = it.m.length < 3 ? (it.m[0] + '-' + (it.m[1] || it.m[0])) : '', key = it.m.join('-') + '/' + PRE.filter(k => it.f[k]).map(k => k + it.f[k]).join('.'), fresh = !save.kinds[key];
  if (fresh) { save.kinds[key] = 1; if (pk) save.pair[pk] = 1; if (it.m.length > 1 || key.slice(-1) !== '/') showQ.push(it); while (showQ.length > 2) showQ.shift(); }
  const o = mode === 0 && orders.find(o => o.st === 1 && fits(it, o));
  if (o) { o.st = 2; o.got = it; const b = cardOf(o); fx.push({ k: 'fly', it, x, y, x0: x, y0: y, x1: b.x + b.w * .6, y1: b.y + b.h * .5, t: 0, l: .32, o }); }
  else { SND.ship(); fx.push({ k: 'fly', it, x, y, x0: x, y0: y, x1: x + c * .7, y1: y, t: 0, l: .3, small: 1 }); if (mode === 1 && (fresh || !latest.some(l => nameOf(l) === nameOf(it)))) { latest.unshift(copyIt(it)); latest.length = min(latest.length, 3); } }
  nums();
}

// ================= 注文 =================
const seats = () => save.done < 2 ? 1 : save.done < 5 ? 2 : 3;
function newOrder(slot) {
  const n = save.done, boss = n % (BOSS + 1) === BOSS, ms = MATS.filter(has), fs = FX.filter(has), o = { slot, m: [], f: {}, st: 0, t: 0, who: 0 }, newest = n > 0 && n <= OPEN.length ? OPEN[n - 1] : '';
  const more = k => { for (let i = 0; i < 20 && o.m.length < k; i++) { const q = pick(ms); if (!o.m.includes(q)) o.m.push(q); } }, fxs = k => { for (let i = 0; i < 20 && Object.keys(o.f).length < k; i++) o.f[pick(fs)] = 1; };
  if (boss) { more(4); o.f = { deka: 1, ke: 1, niji: 1 }; o.boss = 1; o.who = 6; return o; }
  if (n === 0) o.m = ['purin']; else if (n === 1) { o.m = ['ushi']; o.f.me = 1; } else if (n === 2 && !orders.length) o.m = ['ushi', 'purin']; else if (n === 2) { o.m = ['unchi']; o.f.me = 1; }
  else {
    if (MAT[newest] && !orders.some(q => q.m.includes(newest))) o.m.push(newest); if (fs.includes(newest) && !orders.some(q => q.f[newest])) o.f[newest] = 1;
    const e = rnd(); if (n < 7) { if (e < .5) more(2); else { more(1); fxs(1); } } else if (n < 12) { more(e < .6 ? 2 : 1); fxs(o.m.length === 2 ? 1 : 2); } else { more(e < .35 ? 3 : 2); fxs(e < .35 ? 1 : 2); } if (e > .8 && o.f.me && n > 6) o.f.me = 2;
  }
  do o.who = floor(rnd() * 6); while (orders.some(q => q.who === o.who)); return o;
}
function seat() { if (mode !== 0 || orders.some(o => o.boss && o.st > 1)) return; const n = save.done, boss = n % (BOSS + 1) === BOSS; if (boss) { if (!orders.some(o => o.boss)) { orders = orders.filter(o => o.st > 1); if (!orders.length) { orders = [newOrder(0)]; ban('へんてこ大王が来た！'); speak(['king'], true); } } return; }
  for (let s = 0; s < seats(); s++) if (!orders.some(o => o.slot === s)) orders.push(newOrder(s)); }
function happy(o) {
  const b = cardOf(o); SND.ok(); confetti(b.x + b.w / 2, b.y + b.h / 2, o.boss ? 120 : 36); o.st = 3; o.t = 0; o.say = o.boss ? 'へんてこすぎるー！' : SAY[o.who]; speak([o.boss ? 'kingok' : 'ok' + o.who], true);
  const before = save.done; save.done++; keep(); nums(); const k = OPEN[before];
  if (k) setTimeout(() => { if (scene !== 'play') return; SND.neu(); ban('新しい' + (MAT[k] ? '材料' : '機械') + '！ ' + (MAT[k] || MAC[k]).n); palette(k); }, 900);
  if (o.boss) setTimeout(() => { if (scene !== 'play') return; SND.fan(); const e = $('endC').getContext('2d'); e.clearRect(0, 0, 560, 280); fitItem(e, o.got, 190, 6, 230, 268, 1); drawWho(e, 6, 90, 272, 130, .13, 1); drawWho(e, 4, 480, 272, 110, .13, 1); $('endS').textContent = `お客さん ${save.done}人、作った物 ${Object.keys(save.kinds).length}種類！`; $('end').hidden = false; }, 1900);
}
function tips() {
  let s = ''; if (scene === 'play' && mode === 0) { const n = save.done, run = HOLES.some(y => at(0, y)); s = n === 0 ? (run ? '右のはしまでつなごう！' : 'プリンの穴から右のはしまで、ドラッグ！') : n === 1 ? (grid.some(q => q && q.m === 'me') ? 'ウシを目玉機に通そう！' : '目玉機をベルトの上に置こう！') : n === 2 ? (grid.some(q => q && q.m === 'maze') ? '2本のベルトをまぜる機につなごう！' : 'まぜる機で、ウシとプリンを合体！') : ''; }
  if (tool === 'x') s = '消したい所をクリック'; else if (MAC[tool]) s = MAC[tool].n + 'を置く所をクリック'; if ($('tip').textContent !== s) $('tip').textContent = s;
  for (const b of $('pal').children) b.classList.toggle('hey', scene === 'play' && mode === 0 && !tool && (save.done === 1 && b.dataset.k === 'me' && !grid.some(q => q && q.m === 'me') || save.done === 2 && b.dataset.k === 'maze' && !grid.some(q => q && q.m === 'maze')));
}

// ================= 画面の 大きさ =================
const bg = document.createElement('canvas');
function size() {
  W = stage.clientWidth; H = stage.clientHeight; DPR = min(2, devicePixelRatio || 1); cv.width = W * DPR; cv.height = H * DPR; tall = W < 760 && H > W * .95; const title = scene === 'title';
  const tb = $('top').getBoundingClientRect(), pb = $('pal').getBoundingClientRect(); topH = title ? 30 : (tb.height || 44) + 18; palH = title ? 20 : (pb.height || 100) + 24; const oh = tall ? 150 : 0, pw = title || tall ? 0 : clamp(W * .2, 150, 300);
  c = min((W - pw - 26) / 13, (H - topH - palH - oh - 8) / (L + .35)); const used = c * 13 + pw + 14; X0 = max(4, (W - used) / 2) + c * 1.35; PX = X0 + C * c + c * .7 + 16; if (!tall) PX = min(PX, W - pw); Y0 = topH + oh + c * .2 + max(0, (H - topH - palH - oh - c * 7.35) / 2);
  bg.width = W * DPR; bg.height = H * DPR; const b = bg.getContext('2d'); b.scale(DPR, DPR); b.lineJoin = 'round';
  b.fillStyle = '#e8432e'; b.fillRect(0, 0, W, H); b.fillStyle = '#c93320'; for (let x = -40; x < W; x += 96) b.fillRect(x, 0, 48, H);
  const fx0 = X0 - c * 1.2, fw = c * (C + 1.9); b.fillStyle = INK; b.beginPath(); b.roundRect(fx0 - 5, Y0 - 9, fw + 10, c * L + 18, 16); b.fill();
  b.save(); b.beginPath(); b.roundRect(fx0, Y0 - 4, fw, c * L + 8, 12); b.clip(); b.fillStyle = '#ffd76b'; b.fillRect(0, 0, W, H); for (let y = -1; y <= L; y++) for (let x = -2; x < C + 2; x++) if ((x + y) & 1) { b.fillStyle = '#ffe49a'; b.fillRect(X0 + x * c, Y0 + y * c, c + .5, c + .5); }
  b.fillStyle = '#f0bd45'; for (let y = 0; y <= L; y++) for (let x = 0; x <= C; x++) { b.beginPath(); b.arc(X0 + x * c, Y0 + y * c, c * .035, 0, 7); b.fill(); }
  // 出荷口
  const gx = X0 + C * c; b.fillStyle = '#4a3a68'; b.fillRect(gx, Y0 - 4, c * .8, c * L + 8); for (let y = -4, i = 0; y < c * L + 8; y += c * .25, i++) { b.fillStyle = i & 1 ? INK : '#ffd23e'; b.fillRect(gx, Y0 + y, c * .14, c * .25); }
  b.fillStyle = '#fff'; b.font = `${c * .36}px ${FONTS}`; b.textAlign = 'center'; b.textBaseline = 'middle'; [...'出荷口'].forEach((s, i) => b.fillText(s, gx + c * .42, Y0 + c * (L / 2 - .5 + i * .5))); b.restore();
}
const cardOf = o => { const b = card(o.slot); if (o.boss) { if (tall) b.w *= 2; else b.h *= 2; } return b; };   // 大王の 注文は 大きい
const card = i => tall ? { x: 4 + i * (W - 8) / 3, y: topH, w: (W - 8) / 3 - 4, h: 144 } : { x: PX, y: Y0 - 4 + i * (c * L + 8) / 3, w: min(300, W - PX - 8), h: (c * L + 8) / 3 - 7 };

// ================= 絵を 描く =================
function drawBelts() {
  const path = (s, x, y) => { const [a, b] = center(x, y); let n = 0; g.beginPath(); for (let d = 0; d < 4; d++) { const q = at(x - DX[d], y - DY[d]); if (d !== (s.d + 2) % 4 && (q && q.d === d || d === 0 && x === 0 && HOLES.includes(y))) { g.moveTo(a - DX[d] * c / 2, b - DY[d] * c / 2); g.lineTo(a, b); n++; } } if (!n) { g.moveTo(a - DX[s.d] * c * .32, b - DY[s.d] * c * .32); } g.lineTo(a, b); g.lineTo(a + DX[s.d] * c / 2, b + DY[s.d] * c / 2); };
  g.lineJoin = 'round'; g.lineCap = 'butt';
  for (const [w, col] of [[.86, INK], [.76, '#8d9bb8'], [.62, '#4a3f6e']]) { g.lineWidth = c * w; g.strokeStyle = col; grid.forEach((s, i) => { if (s) { path(s, i % C, floor(i / C)); g.stroke(); } }); }
  g.strokeStyle = '#8f7fd0'; g.lineWidth = c * .07; g.lineCap = 'round'; const u = phase % .5;
  grid.forEach((s, i) => { if (!s) return; const x = i % C, y = floor(i / C); let f = s.d, got = false; for (let d = 0; d < 4; d++) { const q = at(x - DX[d], y - DY[d]); if (q && q.d === d && d !== (s.d + 2) % 4 && (!got || d === s.d)) { f = d; got = true; } } const [a, b] = center(x, y);
    for (let t = u; t < 1; t += .5) { const d = t < .5 ? f : s.d, px = a + DX[d] * (t - .5) * c, py = b + DY[d] * (t - .5) * c, ux = DX[d], uy = DY[d], r = c * .13; g.beginPath(); g.moveTo(px - ux * r - uy * r * 1.3, py - uy * r + ux * r * 1.3); g.lineTo(px + ux * r * .4, py + uy * r * .4); g.lineTo(px - ux * r + uy * r * 1.3, py - uy * r - ux * r * 1.3); g.stroke(); } });
}
function drawHoles() {
  HOLES.forEach((y, i) => { const [a, b] = center(-1, y), x = a + c * .16, k = hopK[i], s = c / 100; g.save(); g.translate(x, b); g.scale(s * (1 + sin(k * PI) * .08), s * (1 - sin(k * PI) * .06)); g.lineJoin = 'round';
    pa(g, '#3a2350', 'M30 -30H44V34H30Z'); pa(g, '#2fa7d8', 'M-62 -62H32V62H-62Z'); pa(g, '#7fd6f7', 'M-54 -54H24V-46H-54Z', 0); el(g, '#fff', -15, -2, 40, 42); g.restore(); fitItem(g, { m: [holes()[i]], f: {} }, x - c * .46, b - c * .36, c * .62, c * .68); 
    if (scene === 'play') { g.save(); g.translate(x + c * .2, b + c * .48); el(g, '#ffd23e', 0, 0, c * .15, c * .15, 3); g.beginPath(); g.moveTo(-c * .07, -c * .03); g.lineTo(0, c * .05); g.lineTo(c * .07, -c * .03); g.lineWidth = max(2, c * .04); g.strokeStyle = INK; g.stroke(); g.restore(); } });
}
// 文字を はばに 合わせて 1〜2行で 描く
function label(ws, x, y, w, fs, lh = 1.15) { let ls = [ws.join('')]; g.font = `${fs}px ${FONTS}`; if (g.measureText(ls[0]).width > w && ws.length > 1) { let best = 1, bw = 1e9; for (let i = 1; i < ws.length; i++) { const v = max(g.measureText(ws.slice(0, i).join('')).width, g.measureText(ws.slice(i).join('')).width); if (v < bw) { bw = v; best = i; } } ls = [ws.slice(0, best).join(''), ws.slice(best).join('')]; } const mw = max(...ls.map(l => g.measureText(l).width)); if (mw > w) { fs *= w / mw; g.font = `${fs}px ${FONTS}`; } g.lineWidth = fs * .3; g.strokeStyle = '#fff'; g.lineJoin = 'round'; ls.forEach((l, i) => { const Y = y + (i - (ls.length - 1) / 2) * fs * lh; g.strokeText(l, x, Y); }); ls.forEach((l, i) => g.fillText(l, x, y + (i - (ls.length - 1) / 2) * fs * lh)); }
function drawCards() {
  if (scene !== 'play') return; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (mode === 1) { for (let i = 0; i < 3; i++) { const b = card(i), it = latest[i]; panel(b, i ? '#fff' : '#fff3c4'); if (it) { fitItem(g, it, b.x + 8, b.y + 8, b.w - 16, b.h * .64 - 8, time); g.fillStyle = INK; label(words(it), b.x + b.w / 2, b.y + b.h * .85, b.w - 18, min(22, b.w * .09)); } else { g.fillStyle = '#b6a9c2'; label(['できた物が', 'ここに出る'], b.x + b.w / 2, b.y + b.h / 2, b.w - 24, min(18, b.w * .085)); } } return; }
  for (const o of orders) {
    const b = cardOf(o); const off = o.st === 0 ? (1 - min(1, o.t / .25)) ** 2 : o.st === 3 && o.t > .95 ? ((o.t - .95) / .25) ** 2 : 0; g.save(); if (!calm) g.translate(tall ? 0 : off * (b.w + 40), tall ? -off * 200 : 0); else g.globalAlpha = 1 - min(1, off);
    panel(b, o.st === 3 ? '#ffe14a' : '#fff'); const it = o.st === 3 ? o.got : o, icon = min(b.h * .2, 34, b.w / 7.2), ws = min(b.w * .34, b.h * .4);
    if (o.st === 3) { fitItem(g, it, b.x + b.w * .42, b.y + 8, b.w * .55, b.h * .64, time); drawWho(g, o.who, b.x + b.w * .22, b.y + b.h * .7, ws, time, 1); g.fillStyle = INK; label([o.say], b.x + b.w / 2, b.y + b.h * .85, b.w - 16, min(24, b.w * .1)); }
    else {
      fitItem(g, it, b.x + b.w * .4, b.y + 6, b.w * .57, b.h * .54, time); drawWho(g, o.who, b.x + b.w * .21, b.y + b.h * .58, ws, time); g.fillStyle = INK; label(words(o), b.x + b.w / 2, b.y + b.h * .69, b.w - 14, min(21, b.w * .088, b.h * .115));
      const list = [...o.m, ...Object.keys(o.f).flatMap(k => Array(o.f[k]).fill(k))]; let x = b.x + b.w / 2 - (list.length - 1) * icon * .58, y = b.y + b.h * .88; list.forEach((k, i) => { if (MAT[k]) { el(g, '#ffe9a8', x, y, icon * .5, icon * .5, 2); fitItem(g, { m: [k], f: {} }, x - icon * .4, y - icon * .4, icon * .8, icon * .8); } else drawMachine(g, k, x, y + icon * .15, icon * .74, time); x += icon * 1.16; });
    } g.restore();
  }
}
function panel(b, col) { g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 16); g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
const cellAt = (x, y) => [floor((x - X0) / c), floor((y - Y0) / c)];
function draw() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.drawImage(bg, 0, 0, W, H); g.save(); if (shake > .5 && !calm) g.translate(rr(-shake, shake) * .5, rr(-shake, shake) * .5);
  const [hx, hy] = cellAt(mouse.x, mouse.y), inG = scene === 'play' && mouse.in && hx >= 0 && hy >= 0 && hx < C && hy < L;
  if (inG) { g.fillStyle = tool === 'x' ? '#ff3f4f66' : '#ffffff99'; g.fillRect(X0 + hx * c, Y0 + hy * c, c, c); }
  drawBelts();
  if (scene === 'play' && mode === 0 && save.done === 0 && !at(0, 0) && !drag) { const u = (time * .45) % 1.15, [a, b] = center(0, 0), x = a + min(1, u) * c * (C - .8); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = c * .16; g.setLineDash([c * .02, c * .32]); g.beginPath(); g.moveTo(a, b); g.lineTo(x, b); g.stroke(); g.setLineDash([]); g.save(); g.translate(x, b); g.scale(c / 60, c / 60); pa(g, '#fff', 'M-5 30L-16 12Q-16 5 -8 9L-4 13V-8Q0 -14 5 -8V6L18 10Q22 13 20 22L16 32Z', 3.5); g.restore(); }
  const list = items.filter(p => { const s = at(p.x, p.y); return !(s && s.m && p.t > .2 && p.t < .72); }).map(p => [...where(p), p]).sort((a, b) => a[1] - b[1]); for (const [x, y, p] of list) drawItem(g, p.it, x, y, c * .66, time + p.x * .3, sin(time * 9 + p.y) * .025);
  grid.forEach((s, i) => { if (!s || !s.m) return; const [x, y] = center(i % C, floor(i / C)); drawMachine(g, s.m, x, y - c * .06, c * .98, time + i * .37, s.chew); if (s.hold) { el(g, '#fff', x + c * .3, y - c * .72, c * .25, c * .25, 3); fitItem(g, s.hold.it, x + c * .1, y - c * .92, c * .4, c * .4, time); } });
  drawHoles();
  if (inG && MAC[tool]) { g.globalAlpha = .75; drawMachine(g, tool, mouse.x, mouse.y, c, time); g.globalAlpha = 1; }
  drawCards();
  for (const f of fx) { if (f.k === 'fly') { const u = min(1, f.t / f.l), x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u - (f.small ? 0 : sin(u * PI) * c * .8); g.globalAlpha = f.small ? 1 - u : 1; drawItem(g, f.it, x, y, c * .66, time); g.globalAlpha = 1; } else { g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.globalAlpha = clamp((1.3 - f.t) * 4, 0, 1); drawItem(g, f.it, 0, c * .2, c * .6, time); g.restore(); } }
  for (const b of bits) { g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.globalAlpha = min(1, b.t * 3); g.fillStyle = b.c; g.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); g.restore(); }
  if (show) { const u = show.t, k = calm ? 1 : u < .15 ? u / .15 : u > 1.25 ? max(0, (1.5 - u) / .25) : 1, w = min(c * 4.4, 360), h = c * 2.5, x = X0 + C * c / 2 - w / 2, y = Y0 + 4 - (1 - k) * (h + 90); panel({ x, y, w, h }, '#fff'); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 16); g.clip(); g.translate(x + w / 2, y + h * .4); g.rotate(calm ? 0 : time * .5); g.fillStyle = '#ffe14a'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, w, i * PI / 6, i * PI / 6 + PI / 12); g.fill(); } g.restore(); fitItem(g, show.it, x + 20, y + h * .14, w - 40, h * .58, time); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8432e'; g.font = `${c * .26}px ${FONTS}`; g.textAlign = 'left'; g.fillText('新発見！', x + 12, y + c * .22); g.textAlign = 'center'; g.fillStyle = INK; g.strokeStyle = '#fff'; label(words(show.it), x + w / 2, y + h * .85, w - 20, c * .33, 1); }
  g.restore();
}

// ================= 時間 =================
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = min(.05, (now - last) / 1000 || 0); last = now; real += dt; if (paused()) return; time += dt; rhythm(dt);
  let v = SPEED * dt * (scene === 'play' && turbo() ? TURBO : scene === 'title' ? 1.2 : 1); phase += v; while (v > 0) { step(min(v, .2)); v -= .2; }
  shake *= Math.exp(-dt * 7);
  for (const f of fx) { f.t += dt; if (f.k === 'fall') { f.vy += 1100 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += 5 * dt; if (f.y > f.y0 && f.vy > 0) { f.y = f.y0; f.vy *= -.5; f.vx *= .7; } if (f.t > 1.3) f.end = 1; } else if (f.t >= f.l) { f.end = 1; if (f.o) happy(f.o); } } fx = fx.filter(f => !f.end); if (fx.length > 40) fx.splice(0, fx.length - 40);
  for (const b of bits) { b.t -= dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += 6 * dt; } bits = bits.filter(b => b.t > 0); if (bits.length > 300) bits.splice(0, bits.length - 300);
  if (scene === 'play') { for (const o of orders) { o.t += dt; if (o.st === 0 && o.t > .25) { o.st = 1; o.t = 0; } if (o.st === 3 && o.t > 1.2) o.end = 1; } orders = orders.filter(o => !o.end); seat(); if (show && (show.t += dt) > 1.5) show = null; if (!show && showQ.length && !orders.some(o => o.st === 3)) { show = { it: showQ.shift(), t: 0 }; SND.neu(); speak(['new', ...sayName(show.it)]); } if ((tipT -= dt) < 0) { tipT = .2; tips(); } }
  draw();
}

// ================= 置く・消す =================
const shot = () => { undo.push(JSON.stringify(grid.map(s => s && [s.d, s.m || 0]))); if (undo.length > 60) undo.shift(); };
const load = a => { items.forEach(p => p.eaten = p.gone = 1); items = []; grid = Array.from({ length: C * L }, (_, i) => a && a[i] ? { d: a[i][0], m: a[i][1] || '' } : null); };
function back() { if (!undo.length) return; load(JSON.parse(undo.pop())); SND.off(); keep(); }
const setTool = k => { tool = k; for (const b of $('pal').children) b.classList.toggle('on', !!k && b.dataset.k === k); cv.style.cursor = k ? 'pointer' : 'crosshair'; };
function guess(x, y) { for (let d = 0; d < 4; d++) { const n = at(x - DX[d], y - DY[d]); if (n && n.d === d) return d; } return 0; }
function putMac(k, x, y) { if (x < 0 || y < 0 || x >= C || y >= L) return false; shot(); const s = at(x, y); if (s) { s.m = k; s.hold = s.extra = null; } else grid[y * C + x] = { d: guess(x, y), m: k }; SND.put(); confetti(...center(x, y), 8, ['#fff', '#ffd23e']); keep(); return true; }
function wipe(x, y) { const s = at(x, y); if (!s) return; if (s.m) { s.m = ''; s.hold = s.extra = null; } else grid[y * C + x] = null; SND.off(); }
let drag = null;
// ベルトを 1マス 進める。前の マスを 新しい マスの ほうへ 向ける
function lay(x, y) { const p = drag.path, l = p[p.length - 1]; if (l) { const d = DX.findIndex((v, i) => l[0] + v === x && l[1] + DY[i] === y); if (d < 0) return; if (p.length > 1 && p[p.length - 2][0] === x && p[p.length - 2][1] === y) { if (!l[2]) grid[l[1] * C + l[0]] = null; p.pop(); return; } at(l[0], l[1]).d = d; drag.moved = true; if (x >= C) return; const s = at(x, y); p.push([x, y, !!s]); if (!s) grid[y * C + x] = { d, m: '' }; SND.belt(); } else { const s = at(x, y); p.push([x, y, !!s]); if (!s) { grid[y * C + x] = { d: guess(x, y), m: '' }; SND.belt(); } } }
function moveTo(px, py) {
  let [x, y] = cellAt(px, py); if (drag.k === 'hole') { if (hypot(px - drag.px, py - drag.py) > 8) drag.moved = true; if (x < 0) return; drag.k = 'belt'; drag.path = []; shot(); lay(0, HOLES[drag.i]); }
  if (drag.k === 'wipe') { const key = x + ',' + y; if (key !== drag.key) { drag.key = key; wipe(x, y); } return; }
  x = clamp(x, 0, C); y = clamp(y, 0, L - 1); for (let n = 0; n < 40; n++) { const l = drag.path[drag.path.length - 1], dx = x - l[0], dy = y - l[1]; if (!dx && !dy) break; if (abs(dx) >= abs(dy)) { if (l[0] + Math.sign(dx) >= C) { if (!dy) { at(l[0], l[1]).d = 0; drag.moved = true; break; } lay(l[0], l[1] + Math.sign(dy)); } else lay(l[0] + Math.sign(dx), l[1]); } else lay(l[0], l[1] + Math.sign(dy)); }
}
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  if (scene !== 'play') return; audioOn(); if (!$('pick').hidden) { $('pick').hidden = true; return; } mouse.x = e.clientX; mouse.y = e.clientY; mouse.in = true; const [x, y] = cellAt(e.clientX, e.clientY); if (e.button === 1) return; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  if (e.button === 2 && tool) { setTool(''); return; }
  if (e.button === 2 || tool === 'x') { shot(); drag = { k: 'wipe', key: '' }; moveTo(e.clientX, e.clientY); return; }
  const i = HOLES.indexOf(y); if (x < 0 && x >= -2 && i >= 0) { drag = { k: 'hole', i, px: e.clientX, py: e.clientY }; return; }
  if (mode === 0) for (const o of orders) { const b = cardOf(o); if (e.clientX > b.x && e.clientX < b.x + b.w && e.clientY > b.y && e.clientY < b.y + b.h && o.st === 1) { o.m.forEach((k, j) => holes()[j] = k); hopK.fill(1); SND.neu(); keep(); return; } }
  if (x < 0 || y < 0 || x >= C || y >= L) return;
  if (MAC[tool]) { const k = tool; if (putMac(k, x, y) && !e.shiftKey) setTool(''); return; }
  shot(); drag = { k: 'belt', path: [], had: !!at(x, y) }; lay(x, y);
});
cv.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.in = true; if (drag) moveTo(e.clientX, e.clientY); });
cv.addEventListener('pointerleave', () => mouse.in = false);
const endDrag = () => { if (!drag) return; const d = drag; drag = null; if (d.k === 'hole') { if (!d.moved) picker(d.i); return; } if (d.k === 'belt' && !d.moved && d.had) { const [x, y] = d.path[0], s = at(x, y); s.d = (s.d + 1) % 4; SND.belt(); } keep(); };
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);

// ---------- 下の 機械えらび ----------
const TOOLS = ['me', 'maze', 'ashi', 'deka', 'ke', 'hane', 'niji', 'biyon', 'kusai', 'copy'];
function palette(neu) {
  $('pal').replaceChildren(...[...TOOLS, 'x', 'turbo'].map((k, i) => {
    const b = document.createElement('button'), ok = !MAC[k] || has(k); b.type = 'button'; b.dataset.k = k; if (!ok) b.className = 'lock';
    if (k === 'turbo') { b.className = 'turbo'; b.innerHTML = '<b>爆速</b>スペース'; b.addEventListener('pointerdown', () => { audioOn(); turboBtn = true; }); return b; }
    const q = document.createElement('canvas'); q.width = 136; q.height = 144; const G = q.getContext('2d'); G.lineJoin = 'round'; G.lineCap = 'round';
    if (k === 'x') { G.translate(68, 78); G.rotate(-.5); pa(G, '#ff8ad1', 'M-46 -22H46V22H-46Z', 6); pa(G, '#fff', 'M-46 -22H-14V22H-46Z', 6); } else drawMachine(G, k, 68, 88, 96, .8);
    const n = document.createElement('i'); n.textContent = k === 'x' ? 'X' : (i + 1) % 10; const t = document.createElement('span'); t.textContent = k === 'x' ? '消す' : ok ? MAC[k].n : '？？？'; b.append(q, n, t); b.setAttribute('aria-label', t.textContent); b.disabled = !ok; if (k === neu) b.animate && b.animate([{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], { duration: 400, iterations: 3 });
    b.addEventListener('pointerdown', e => { if (e.button) return; audioOn(); const on = tool === k; setTool(on ? '' : k); SND.belt(); try { b.releasePointerCapture(e.pointerId); } catch (_) {}
      if (!on && k !== 'x') { const mv = e => { const r = b.getBoundingClientRect(); mouse.x = e.clientX; mouse.y = e.clientY; mouse.in = e.clientY < r.top; }, up = e => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); const [x, y] = cellAt(e.clientX, e.clientY); if (e.type === 'pointerup' && e.clientY < b.getBoundingClientRect().top && tool === k && putMac(k, x, y)) setTool(''); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); } });
    b.addEventListener('click', e => { if (e.detail === 0) setTool(tool === k ? '' : k); }); return b;
  })); if (tool) setTool(tool);
}
addEventListener('pointerup', () => turboBtn = false); addEventListener('pointercancel', () => turboBtn = false); addEventListener('blur', () => turboBtn = turboKey = false);
// ---------- 材料えらび ----------
function picker(i) {
  const p = $('pick'); p.replaceChildren(...MATS.map(k => { const b = document.createElement('button'), ok = has(k), q = document.createElement('canvas'); q.width = 116; q.height = 120; fitItem(q.getContext('2d'), { m: [k], f: {} }, 4, 8, 108, 108); b.type = 'button'; b.append(q, ok ? MAT[k].n : '？'); b.className = ok ? holes()[i] === k ? 'on' : '' : 'lock'; b.disabled = !ok; b.onclick = () => { holes()[i] = k; hopK[i] = 1; p.hidden = true; SND.put(); keep(); }; return b; }));
  p.hidden = false; const r = p.getBoundingClientRect(); p.style.left = min(X0 + 6, W - r.width - 6) + 'px'; p.style.top = clamp(Y0 + (HOLES[i] + .5) * c - r.height / 2, 6, max(6, H - r.height - 6)) + 'px';
}
// ---------- おまかせ工場：毎回 ちがう 工場が できる ----------
function auto(fill = MATS.filter(has)) {
  const a = Array(C * L).fill(null), put = (x, y, d, m = 0) => a[y * C + x] = [d, m], fs = FX.filter(has).sort(() => rnd() - .5), hs = [...fill].sort(() => rnd() - .5).slice(0, 4);
  for (const [r, o] of [[1, 0], [5, 2]]) { for (const [y, d] of [[r - 1, 1], [r + 1, 3]]) { put(0, y, 0); put(1, y, 0); put(2, y, d); } put(2, r, 0, 'maze'); for (let x = 3; x < C; x++) put(x, r, 0); [4, 6, 8].forEach((x, i) => { const k = fs[(o * 2 + i) % fs.length]; if (k) a[r * C + x][1] = k; }); }
  return [a, hs];
}

// ================= 画面の 切りかえ =================
function nums() { $('num').textContent = mode === 0 ? `お客さん ${save.done}人` : `出荷 ${save.out}個`; $('bBook').textContent = `図鑑 ${Object.keys(save.pair).length}`; }
function play(m) { audioOn(); mode = m; scene = 'play'; stage.dataset.scene = 'play'; items = []; fx = []; bits = []; undo = []; orders = []; latest = []; showQ = []; show = null; line = []; setTool(''); load(save.map[m]); $('auto').hidden = m === 0; palette(); nums(); size(); tips(); if (m === 1 && !save.map[1]) omakase(); }
function omakase() { shot(); const [a, h] = auto(); load(a); save.holes[1] = h; SND.put(); keep(); }
function home() { if (scene === 'play') keep(); scene = 'title'; stage.dataset.scene = 'title'; line = []; items = []; fx = []; bits = []; shake = 0; $('ban').classList.remove('on'); $('pick').hidden = true; const [a, h] = auto(MATS); load(a); demoHoles = h; $('reset').hidden = !save.done; size(); for (let i = 0; i < 60; i++) step(.18); fx = []; bits = []; }
const open = id => { audioOn(); if (id === 'help') helpPage(); else bookPage(); $(id).hidden = false; $(id).scrollTop = 0; turboKey = false; $('pick').hidden = true; };
const shut = () => { let n = 0; for (const i of ['help', 'book', 'end']) if (!$(i).hidden) { $(i).hidden = true; n = 1; } return n; };
$('mOrder').onclick = () => play(0); $('mFree').onclick = () => play(1); $('home').onclick = home; $('bHelp').onclick = $('bHelp0').onclick = () => open('help'); $('bBook').onclick = $('bBook0').onclick = () => open('book');
$('goOn').onclick = shut; $('auto').onclick = omakase; $('clear').onclick = () => { shot(); load(null); SND.off(); keep(); }; $('mute').onclick = () => { mute = !mute; $('mute').setAttribute('aria-pressed', mute); if (mute && talking) { line = []; try { talking.stop(); } catch (e) {} } };
$('reset').onclick = () => { save.done = 0; save.map[0] = null; save.holes[0] = ['purin', 'ushi', 'unchi', 'ushi']; keep(); play(0); };
document.querySelectorAll('.sheet .close').forEach(b => (b.querySelector('button') || b).onclick = shut);
addEventListener('click', () => { if (document.activeElement && document.activeElement !== document.body && scene === 'play') document.activeElement.blur(); });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!shut()) { setTool(''); $('pick').hidden = true; } return; } if (e.altKey || e.metaKey) return; const k = e.key.toLowerCase(); if (e.ctrlKey && k !== 'z') return;
  if (k === 'h' && !e.repeat) { if (!$('help').hidden) shut(); else if (!paused()) open('help'); return; } if (paused()) return;
  if (scene === 'title') { if (k === '1') play(0); if (k === '2') play(1); return; }
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) audioOn(); turboKey = true; return; } if (e.repeat) return; if (k === 'z') { e.preventDefault(); back(); } if (k === 'x') setTool(tool === 'x' ? '' : 'x'); if (k === 'b') setTool(''); if (k === 'm') $('mute').click();
  if (/^[0-9]$/.test(k)) { const t = TOOLS[(+k + 9) % 10]; if (has(t)) { audioOn(); setTool(tool === t ? '' : t); SND.belt(); } }
});
addEventListener('keyup', e => { if (e.code === 'Space') { turboKey = false; if (scene === 'play' && !paused()) e.preventDefault(); } });

// ================= 説明書 =================
function helpPage() {
  const box = $('helpIn'); box.innerHTML = `<h2>へんてこ工場の説明書</h2><div class="two quad"><div><canvas data-p="0"></canvas>材料の穴から、右の出荷口までドラッグ。ベルトがつながる。</div><div><canvas data-p="1"></canvas>下の機械をえらんで、ベルトの上に置く。通った物が変身する。</div><div><canvas data-p="2"></canvas>2本のベルトを「まぜる機」に入れると合体。先に入ったほうが上半分になる。</div><div><canvas data-p="3"></canvas>注文とおなじ物を出荷すると、お客さんが大よろこび。新しい材料や機械がもらえる。</div></div>
  <h2>機械</h2><div class="two" id="hm"></div>
  <h2>操作</h2><div class="keys"><span><kbd>ドラッグ</kbd>ベルトを引く</span><span><kbd>クリック</kbd>ベルトの向きを変える</span><span><kbd>右クリック</kbd>消す</span><span><kbd>1</kbd>〜<kbd>0</kbd>機械をえらぶ</span><span><kbd>スペース</kbd>長押しで爆速</span><span><kbd>Z</kbd>1つもどす</span><span><kbd>X</kbd>消しゴム</span><span><kbd>H</kbd>説明書</span><span><kbd>M</kbd>音を消す</span></div>
  <h2>こまったときは</h2><div class="two quad"><div>材料を変えたいときは、左の穴をクリック。</div><div>注文をクリックすると、穴から注文の材料が出てくる。</div><div>注文より余計な物がついていても合格。順番もちがっていい。</div><div>ひみつ：5つまぜるとどうなる？ 巨大機に4回通すとどうなる？</div></div>`;
  $('hm').append(...TOOLS.map(k => { const d = document.createElement('div'), q = document.createElement('canvas'); d.append(q, MAC[k].n + '：' + MAC[k].ex); pic(q, G => { const a = { m: ['ushi'], f: {} }, b = { m: k === 'maze' ? ['ushi', 'purin'] : ['ushi'], f: k === 'maze' || k === 'copy' ? {} : { [k]: 1 } }; if (k === 'maze') { fitItem(G, a, 4, 4, 62, 62); fitItem(G, { m: ['purin'], f: {} }, 4, 66, 62, 62); } else fitItem(G, a, 2, 40, 66, 74); arrow(G, 74, 76); drawMachine(G, k, 138, 84, 78, 1); arrow(G, 188, 76); if (k === 'copy') { fitItem(G, a, 206, 44, 44, 70); fitItem(G, a, 246, 44, 44, 70); } else if (k === 'deka') fitItem(G, b, 200, 8, 92, 118); else fitItem(G, b, 206, 16, 84, 106, .1); }); return d; }));
  box.querySelectorAll('[data-p]').forEach(q => pic(q, G => { const p = +q.dataset.p, belt = (pts) => { G.lineJoin = 'round'; for (const [w, s] of [[44, INK], [38, '#8d9bb8'], [30, '#4a3f6e']]) { G.lineWidth = w; G.strokeStyle = s; G.beginPath(); pts.forEach(a => G.lineTo(...a)); G.stroke(); } };
    if (p === 0) { belt([[60, 76], [270, 76]]); pa(G, '#2fa7d8', 'M6 34H66V118H6Z'); el(G, '#fff', 36, 76, 25, 30); fitItem(G, { m: ['purin'], f: {} }, 14, 50, 44, 50); for (const x of [110, 165]) fitItem(G, { m: ['purin'], f: {} }, x, 44, 40, 44); pa(G, '#ffd23e', 'M262 20H290V126H262Z'); G.save(); G.translate(226, 92); pa(G, '#fff', 'M-5 30L-16 12Q-16 5 -8 9L-4 13V-8Q0 -14 5 -8V6L18 10Q22 13 20 22L16 32Z'); G.restore(); }
    if (p === 1) { belt([[0, 90], [296, 90]]); fitItem(G, { m: ['ushi'], f: {} }, 30, 52, 50, 54); drawMachine(G, 'me', 148, 82, 84, 1); fitItem(G, { m: ['ushi'], f: { me: 1 } }, 214, 46, 56, 60); }
    if (p === 2) { belt([[0, 32], [148, 32], [148, 90]]); belt([[0, 112], [148, 112], [148, 84]]); belt([[148, 76], [296, 76]]); fitItem(G, { m: ['oji'], f: {} }, 40, 0, 46, 48); fitItem(G, { m: ['toire'], f: {} }, 40, 80, 46, 48); drawMachine(G, 'maze', 148, 76, 80, 1); fitItem(G, { m: ['oji', 'toire'], f: {} }, 212, 28, 62, 66); }
    if (p === 3) { drawWho(G, 4, 84, 126, 104, .14, 1); fitItem(G, { m: ['pen', 'dai'], f: { ashi: 1 } }, 160, 8, 100, 118, .1); } }));
}
function pic(q, f) { q.width = 592; q.height = 264; q.style.width = '296px'; const G = q.getContext('2d'); G.scale(2, 2); G.lineJoin = G.lineCap = 'round'; f(G); }
const arrow = (G, x, y) => pa(G, '#ff4f5e', `M${x - 4} ${y - 5}H${x + 7}V${y - 13}L${x + 21} ${y}L${x + 7} ${y + 13}V${y + 5}H${x - 4}Z`, 3);
// ================= 図鑑（よこ＝上半分、たて＝下半分） =================
let S = 64;
function bookPage() {
  const q = $('bookC'), G = q.getContext('2d'), n = MATS.length, avail = min(stage.clientWidth - 32, 1040); S = clamp(min(avail / (n + 1), (stage.clientHeight - 90) / (n + 1)), 44, 80); const w = S * (n + 1); q.width = w * 2; q.height = w * 2; q.style.width = q.style.height = w + 'px'; G.scale(2, 2); G.textAlign = 'center'; G.textBaseline = 'middle';
  MATS.forEach((a, i) => { for (const [x, y, t] of [[i + 1, 0, MAT[a].a], [0, i + 1, MAT[a].b]]) { G.fillStyle = INK; G.beginPath(); G.roundRect(x * S + 2, y * S + 2, S - 4, S - 4, 9); G.fill(); G.fillStyle = '#fff'; G.font = `${S * .29}px ${FONTS}`; G.fillText(t, (x + .5) * S, (y + .5) * S, S - 10); }
    MATS.forEach((b, j) => { const ok = save.pair[a + '-' + b], x = (i + 1) * S, y = (j + 1) * S; G.fillStyle = ok ? '#fff' : '#f0bd45'; G.beginPath(); G.roundRect(x + 2, y + 2, S - 4, S - 4, 9); G.fill(); if (ok) fitItem(G, { m: a === b ? [a] : [a, b], f: {} }, x + 4, y + 4, S - 8, S - 8); else { G.fillStyle = '#c98f1e'; G.font = `${S * .36}px ${FONTS}`; G.fillText('？', x + S / 2, y + S / 2); } }); });
  $('bookN').textContent = `${Object.keys(save.pair).filter(k => MATS.includes(k.split('-')[0])).length} / ${n * n}`; $('bookT').textContent = `ぜんぶで${Object.keys(save.kinds).length}種類作った`;
}
$('bookC').addEventListener('click', e => { const r = $('bookC').getBoundingClientRect(), a = MATS[floor((e.clientX - r.left) / S) - 1], b = MATS[floor((e.clientY - r.top) / S) - 1]; if (!a || !b) return; const it = { m: a === b ? [a] : [a, b], f: {} }; if (save.pair[a + '-' + b]) { $('bookT').textContent = nameOf(it); const s = scene; scene = 'play'; speak(sayName(it), true); scene = s; } else $('bookT').textContent = `上が${MAT[a].n}、下が${MAT[b].n}`; });

new ResizeObserver(() => size()).observe(stage); if (document.fonts && document.fonts.ready) { document.fonts.load('20px "Mochiy Pop One"', '出荷口').catch(() => {}); document.fonts.ready.then(() => size()); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => size()); }
home(); requestAnimationFrame(frame);
}
