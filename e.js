// ===== 絵の ファイル =====
// 材料は よこ -50〜50、たて 0〜100 の 大きさで 描く。まぜると 上半分と 下半分を くっつける
const INK = '#2b1b3d';
const pa = (g, c, d, w = 4) => { const p = new Path2D(d); if (c) { g.fillStyle = c; g.fill(p); } if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(p); } };
const el = (g, c, x, y, rx, ry = rx, w = 4) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (c) { g.fillStyle = c; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } };
const both = (g, f) => { f(g); g.save(); g.scale(-1, 1); f(g); g.restore(); };                 // 左右 おなじ 形
const dots = (g, x, y, r = 3.6) => { el(g, INK, -x, y, r, r, 0); el(g, INK, x, y, r, r, 0); };   // 黒い 目

// n=名前、a=名前の前半、b=名前の後半、d=絵
const MAT = {
  ushi: { n: 'ウシ', a: 'ウシ', b: 'ウシ', d(g) {
    both(g, g => { pa(g, '#fff', 'M-28 70V97H-12V74'); pa(g, '#6b5570', 'M-28 90H-12V97H-28Z'); });
    pa(g, '#fff', 'M-34 50Q-37 84 -24 87H24Q37 84 34 50Q0 36 -34 50Z'); el(g, '#3f2f4a', 21, 62, 10, 9, 0); el(g, '#3f2f4a', -24, 72, 7, 9, 0); el(g, '#ff9fb5', 0, 84, 12, 8, 3);
    both(g, g => { pa(g, '#ffe7a8', 'M-18 14Q-36 14 -32 0Q-22 5 -10 9Z'); el(g, '#fff', -33, 25, 11, 6); });
    pa(g, '#fff', 'M-24 16Q0 4 24 16Q29 34 22 44Q0 54 -22 44Q-29 34 -24 16Z'); pa(g, '#3f2f4a', 'M4 10Q20 11 24 18Q26 30 15 34Q4 26 4 10Z', 0);
    el(g, '#fff', 11, 26, 6, 6, 0); dots(g, 10, 26); el(g, '#ff9fb5', 0, 42, 19, 10); dots(g, 7, 41, 2.6); } },
  purin: { n: 'プリン', a: 'プリ', b: 'リン', d(g) {
    el(g, '#bfe6ff', 0, 92, 46, 7); pa(g, '#ffd451', 'M-26 22H26L38 88Q0 97 -38 88Z'); pa(g, '#fff3b8', 'M-28 52L-32 80L-26 81L-23 54Z', 0);
    pa(g, '#8f421c', 'M-27 20Q0 12 27 20L31 40Q24 50 18 42Q10 55 2 44Q-8 55 -14 43Q-22 50 -31 40Z'); el(g, '#fff', 0, 18, 15, 8); el(g, '#f0304a', 0, 9, 8, 8); pa(g, null, 'M2 2Q6 -4 12 -3', 3); dots(g, 10, 64); pa(g, null, 'M-5 70Q0 76 5 70', 3); } },
  unchi: { n: 'うんち', a: 'ウン', b: 'ンチ', d(g) {
    const c = '#b0662b'; el(g, c, 0, 81, 43, 16); el(g, c, 0, 58, 33, 16); el(g, c, 0, 36, 22, 13); pa(g, c, 'M-13 30Q-12 14 6 3Q4 14 12 24Q12 34 0 36Q-13 36 -13 30Z'); pa(g, c, 'M-10 31Q0 38 10 30', 0);
    el(g, '#fff', -11, 56, 7, 8, 3); el(g, '#fff', 11, 56, 7, 8, 3); dots(g, 10, 57); pa(g, '#7a1f2b', 'M-12 76Q0 92 12 76Z', 3); } },
  tako: { n: 'タコ', a: 'タコ', b: 'タコ', d(g) {
    const c = '#ff5f4a'; both(g, g => { pa(g, c, 'M-28 52Q-48 74 -48 88Q-40 98 -33 88Q-30 74 -14 64Z'); pa(g, c, 'M-22 58Q-26 84 -24 96Q-12 102 -9 92Q-9 74 -2 62Z'); });
    pa(g, c, 'M-35 38Q-36 4 0 4Q36 4 35 38Q34 64 0 67Q-34 64 -35 38Z'); pa(g, '#fff', 'M-35 24Q0 12 35 24V33Q0 21 -35 33Z', 3); el(g, '#3f7cff', -16, 23.5, 3.5, 3.5, 0); el(g, '#3f7cff', 0, 21, 3.5, 3.5, 0); el(g, '#3f7cff', 16, 23.5, 3.5, 3.5, 0);
    el(g, '#fff', -12, 42, 7, 8, 3); el(g, '#fff', 12, 42, 7, 8, 3); dots(g, 11, 43); el(g, '#ffb09f', 0, 56, 9, 7); el(g, INK, 0, 56, 4, 3, 0); } },
  banana: { n: 'バナナ', a: 'バナ', b: 'ナナ', d(g) {
    pa(g, '#fff6cf', 'M-15 54V20Q-13 3 2 3Q15 6 15 22V54Z'); pa(g, '#ffdb2e', 'M-17 46V84Q-14 98 0 98Q14 98 17 84V46Z'); pa(g, '#7a4a1c', 'M-7 93H7V100H-7Z', 3);
    both(g, g => pa(g, '#ffdb2e', 'M-15 46Q-38 40 -46 68Q-32 64 -16 72Z')); pa(g, '#ffeb7a', 'M-13 46Q0 40 13 46Q9 64 0 72Q-9 64 -13 46Z'); dots(g, 6, 24); pa(g, null, 'M-4 31Q0 35 4 31', 3); } },
  oji: { n: 'おじさん', a: 'オジ', b: 'ジサン', d(g) {
    const s = '#ffcfa3'; both(g, g => pa(g, s, 'M-25 50Q-44 62 -40 76Q-32 82 -27 70Z')); pa(g, '#9fd0ff', 'M-29 74H29L27 92H5L0 84L-5 92H-27Z'); both(g, g => pa(g, '#8a5a34', 'M-28 91H-4V99H-32Q-32 92 -28 91Z', 3));
    pa(g, '#fff', 'M-27 49Q0 40 27 49L30 64H-30Z'); pa(g, '#d98a1f', 'M-31 62H31V77H-31Z'); both(g, g => el(g, '#4a3550', -23, 27, 7, 10)); el(g, s, 0, 25, 23, 21); pa(g, null, 'M-14 6Q0 -3 16 6M-16 9Q0 2 17 10', 2.5);
    pa(g, null, 'M-15 17L-5 19M15 17L5 19', 3.5); dots(g, 9, 24, 3); el(g, '#ff7d6b', 0, 30, 6, 5, 3); pa(g, '#4a3550', 'M0 35Q-13 33 -15 41Q-6 43 0 38Q6 43 15 41Q13 33 0 35Z', 0); } },
  toire: { n: 'トイレ', a: 'トイ', b: 'イレ', d(g) {
    pa(g, '#f4fbff', 'M-28 6H28V46H-28Z'); pa(g, '#fff', 'M-33 2H33V13H-33Z'); pa(g, '#ffc62e', 'M12 20H24V25H12Z', 3); pa(g, '#fff', 'M-37 56Q-33 82 -16 86V98H16V86Q33 82 37 56Z');
    el(g, '#ff94b8', 0, 54, 40, 14); el(g, '#7fd6f7', 0, 54, 26, 7, 3); dots(g, 11, 31); pa(g, null, 'M-4 35Q0 39 4 35', 3); pa(g, '#e3f2f8', 'M-20 92H20V99H-20Z', 3); } },
  pen: { n: 'ペンギン', a: 'ペン', b: 'ギン', d(g) {
    both(g, g => { el(g, '#ff9a2e', -14, 94, 14, 5); pa(g, '#31457a', 'M-30 42Q-50 58 -44 76Q-32 72 -28 62Z'); }); pa(g, '#31457a', 'M0 2Q30 2 32 40Q38 92 0 92Q-38 92 -32 40Q-30 2 0 2Z');
    el(g, '#fff', 0, 68, 23, 21, 0); el(g, '#fff', -10, 27, 11, 13, 0); el(g, '#fff', 10, 27, 11, 13, 0); dots(g, 9, 26, 4); pa(g, '#ff9a2e', 'M-10 33Q0 28 10 33L0 45Z', 3); pa(g, '#ff4f5e', 'M-6 52L-14 47V58ZM6 52L14 47V58Z', 3); } },
  oni: { n: 'おにぎり', a: 'オニ', b: 'ギリ', d(g) {
    pa(g, '#fff', 'M0 3Q11 3 17 16L43 76Q49 96 30 96H-30Q-49 96 -43 76L-17 16Q-11 3 0 3Z'); pa(g, '#274238', 'M-22 60H22V96H-22Z'); el(g, '#f0304a', 0, 24, 8, 7, 3); dots(g, 11, 42); pa(g, '#ff8f8f', 'M-6 48Q0 56 6 48Z', 3); } },
  roke: { n: 'ロケット', a: 'ロケ', b: 'ケット', d(g) {
    pa(g, '#ff9a2e', 'M-16 74Q-20 90 0 101Q20 90 16 74Z'); pa(g, '#fff06a', 'M-8 76Q-9 86 0 93Q9 86 8 76Z', 0); both(g, g => pa(g, '#3f8cff', 'M-20 48L-44 84L-20 78Z')); pa(g, '#f1f5ff', 'M0 0Q26 18 23 78H-23Q-26 18 0 0Z');
    pa(g, '#ff3f4f', 'M0 0Q16 10 21 30H-21Q-16 10 0 0Z'); el(g, '#7fd6f7', 0, 47, 11, 11); el(g, '#fff', -4, 43, 3, 3, 0); pa(g, '#3f8cff', 'M-5 64H5V82H-5Z', 3); } },
  dai: { n: 'ダイコン', a: 'ダイ', b: 'コン', d(g) {
    for (const d of ['M0 30Q-36 24 -34 4Q-14 4 -2 26Z', 'M0 30Q36 24 34 4Q14 4 2 26Z', 'M-4 30Q-14 8 0 -1Q14 8 4 30Z']) pa(g, '#45b455', d);
    pa(g, '#fff', 'M-24 32Q0 20 24 32Q31 60 23 72Q28 90 14 100Q3 92 0 78Q-3 92 -14 100Q-28 90 -23 72Q-31 60 -24 32Z'); pa(g, null, 'M-22 58H-12M22 68H13M-20 82H-13', 2.5); dots(g, 8, 44); el(g, '#ff9fb5', -15, 51, 4, 3, 0); el(g, '#ff9fb5', 15, 51, 4, 3, 0); el(g, '#f0304a', 0, 53, 4, 3, 2.5); } },
  sabo: { n: 'サボテン', a: 'サボ', b: 'テン', d(g) {
    const c = '#38b06a'; both(g, g => pa(g, c, 'M-14 56Q-42 58 -42 36Q-42 26 -34 26Q-26 26 -26 36Q-26 43 -14 43Z')); pa(g, c, 'M-18 72V22Q-18 5 0 5Q18 5 18 22V72Z'); pa(g, null, 'M-8 16V26M8 14V22M-9 50V58M9 48V56', 2.5); both(g, g => pa(g, '#ff6fa8', 'M0 6Q-16 6 -14 -3Q-4 -6 0 6Z', 3)); el(g, '#ffe14a', 0, 3, 4, 4, 2.5);
    dots(g, 8, 33); pa(g, '#7a1f2b', 'M-6 40Q0 48 6 40Z', 3); pa(g, '#e8703a', 'M-26 72H26L20 99H-20Z'); pa(g, '#ff9257', 'M-31 65H31V76H-31Z'); } },
  koge: { n: 'まっくろコゲ', a: 'コゲ', b: 'コゲ', d(g) {
    pa(g, '#3d3540', 'M-38 88Q-50 70 -36 58Q-42 38 -24 34Q-22 14 -2 18Q20 10 26 32Q44 38 38 58Q50 74 38 90Q20 100 0 95Q-20 100 -38 88Z'); el(g, '#fff', -13, 50, 10, 11, 3); el(g, '#fff', 13, 50, 10, 11, 3); dots(g, 12, 51, 3.5); pa(g, '#ff6b5a', 'M-10 72Q0 64 10 72Q0 80 -10 72Z', 3); pa(g, null, 'M-4 14Q-12 6 -4 -2M8 12Q16 4 8 -4', 3); } },
};

// 機械。n=名前、c=色、top=あたまの かざり、ex=説明書の 文、lv=何回まで 重ねられるか
const TAU = Math.PI * 2, RAIN = ['#ff4f5e', '#ff9a2e', '#ffe14a', '#4cc96b', '#3f9cff', '#a86bff'];
const MAC = {
  me: { n: '目玉機', c: '#f7f3ff', lv: 3, ex: '目玉がつく。何回も通すとふえる', top(g, t) { el(g, '#fff', 0, -22, 24); el(g, '#3f9cff', Math.sin(t * 1.7) * 8, -20, 11, 11, 3); el(g, INK, Math.sin(t * 1.7) * 9, -20, 5, 5, 0); } },
  maze: { n: 'まぜる機', c: '#ff5a4e', ex: '2つを合体させる。4つまで', top(g, t) { g.save(); g.translate(0, -20); g.rotate(t * 1.5); g.beginPath(); for (let i = 0; i < 32; i++) { const r = i % 4 < 2 ? 27 : 19, a = i / 32 * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#ffd23e'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); el(g, '#fff', 0, 0, 8); g.restore(); } },
  ashi: { n: '足はえ機', c: '#3fa7ff', ex: '足がはえて走り出す', top(g, t) { g.save(); g.translate(0, -8); g.rotate(Math.sin(t * 5) * .22); pa(g, '#ffcfa3', 'M-9 4V-26H7V4Z'); pa(g, '#ff3f4f', 'M-10 -14H8V-4Q26 -4 26 8H-10Z'); g.restore(); } },
  deka: { n: '巨大機', c: '#ff9a2e', lv: 3, ex: 'でっかくなる。3回まで。4回目は…？', top(g, t) { const s = 1 + Math.sin(t * 4) * .14; pa(g, '#ffd23e', 'M-5 -14H5V0H-5Z'); el(g, '#ff6fa8', 0, -30, 21 * s, 20 * s); pa(g, '#fff', 'M0 -42L9 -31H4V-20H-4V-31H-9Z', 2.5); } },
  ke: { n: '毛はえ機', c: '#c98a52', ex: '毛がもじゃもじゃはえる', top(g, t) { g.lineCap = 'round'; for (let i = -9; i < 10; i++) { g.beginPath(); g.moveTo(i * 3.6, 2); g.quadraticCurveTo(i * 4.4, -18, i * 5 + Math.sin(t * 3 + i) * 5, -28 + Math.abs(i) * 1.4); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4; g.strokeStyle = i % 2 ? '#7d4a22' : '#a0642f'; g.stroke(); } } },
  hane: { n: '羽つけ機', c: '#a5e8ff', ex: '羽がついてふわふわ飛ぶ', top(g, t) { wings(g, 0, -10, .62, t); el(g, '#ffd23e', 0, -12, 8); } },
  niji: { n: '虹色機', c: '#8f7bff', ex: 'ぜんぶ虹色になる', top(g) { RAIN.forEach((c, i) => { g.beginPath(); g.arc(0, 2, 36 - i * 5, Math.PI, 0); g.lineWidth = i ? 5.5 : 12; g.strokeStyle = i ? c : INK; g.stroke(); if (!i) { g.lineWidth = 5.5; g.strokeStyle = c; g.stroke(); } }); } },
  biyon: { n: 'びよーん機', c: '#ff8ad1', lv: 2, ex: 'たてにのびる。2回まで', top(g, t) { const h = 9 + Math.sin(t * 6) * 2.5; for (let i = 0; i < 4; i++) el(g, null, 0, -i * h, 15, 5, 4.5); el(g, '#ffd23e', 0, -4 * h, 11); } },
  kusai: { n: 'クサい機', c: '#c6dc3f', ex: 'ものすごくクサくなる', top(g, t) { pa(g, '#8d9a2a', 'M-10 2V-20H10V2Z'); for (let i = 0; i < 3; i++) { const u = (t * .6 + i / 3) % 1; g.globalAlpha = 1 - u; el(g, '#e5f27a', Math.sin(u * 6 + i) * 10, -22 - u * 34, 7 + u * 9, 7 + u * 8, 3); } g.globalAlpha = 1; } },
  copy: { n: 'ふやす機', c: '#4cd0b0', ex: '1つが2つにふえる', top(g, t) { pa(g, '#fff', 'M-27 -36H27V-4H-27Z'); g.fillStyle = INK; g.font = '26px ' + FONTS; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('×2', 0, -19 + Math.sin(t * 5) * 1.5); } },
};
const FONTS = '"Mochiy Pop One","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif';
// 機械の 絵。 chew=0〜1 で もぐもぐ
function drawMachine(g, k, x, y, s, t, chew = 0) {
  const M = MAC[k]; g.save(); g.translate(x, y); g.scale(s / 100, s / 100); const q = Math.sin(chew * Math.PI); g.translate(0, 46); g.scale(1 + q * .16, 1 - q * .2); g.translate(0, -46); g.lineJoin = 'round';
  g.save(); g.translate(0, -44); M.top(g, t); g.restore();
  pa(g, M.c, 'M-46 -30Q-46 -46 -30 -46H30Q46 -46 46 -30V46H-46Z'); g.globalAlpha = .28; pa(g, '#fff', 'M-39 -30Q-39 -40 -30 -40H30Q36 -40 37 -33H-28Q-34 -33 -34 -26V-4H-39Z', 0); g.globalAlpha = .16; pa(g, INK, 'M-44 34H44V44H-44Z', 0); g.globalAlpha = 1;
  const wink = t % 3.1 < .13 || q > .3; if (wink) pa(g, null, 'M-26 -18H-12M12 -18H26', 5); else { el(g, '#fff', -19, -18, 10, 11); el(g, '#fff', 19, -18, 10, 11); dots(g, 18, -16, 4.5); }
  const o = q > .2 ? 9 : 24; pa(g, '#3a2350', `M-28 ${16 - o / 2 + 4}Q0 ${8 - o / 2} 28 ${16 - o / 2 + 4}V${20 + o / 2}H-28Z`); pa(g, '#fff', `M-20 ${18 - o / 2}H-8V${24 - o / 2}H-20ZM8 ${18 - o / 2}H20V${24 - o / 2}H8Z`, 0);
  for (const [a, b] of [[-38, 40], [38, 40], [-38, -2], [38, -2]]) el(g, '#fff', a, b, 2.6, 2.6, 2); g.restore();
}
function wings(g, x, y, s, t) { const a = Math.sin(t * 16) * .45; for (const d of [-1, 1]) { g.save(); g.translate(x, y); g.scale(d * s, s); g.translate(18, 0); g.rotate(a); pa(g, '#fff', 'M0 6Q14 -34 54 -32Q50 -20 42 -17Q46 -8 34 -4Q34 5 22 6Q12 16 0 12Z'); g.restore(); } }

// ---------- できたもの ----------  it = { m:['ushi','purin'], f:{ ke:1, deka:2 } }
const cache = new Map(), R = 1.6, SW = 170;
function sprite(it) {
  const f = it.f, key = it.m.join() + '|' + (f.me | 0) + (f.ke | 0) + (f.niji | 0), old = cache.get(key); if (old) { cache.delete(key); cache.set(key, old); return old; }
  const n = it.m.length, h = 100 + Math.max(0, n - 2) * 36, H = h + 60, mk = () => { const c = document.createElement('canvas'); c.width = SW * R; c.height = H * R; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(R, R); g.translate(SW / 2, 34); g.lineJoin = g.lineCap = 'round'; return [c, g]; };
  let [c, g] = mk();
  if (n === 1) MAT[it.m[0]].d(g);
  else {
    let y = 0; it.m.forEach((k, i) => { const top = i === 0, end = i === n - 1, a = top ? -30 : end ? 50 : 32, b = top ? 50 : end ? 130 : 68; g.save(); g.beginPath(); g.rect(-85, top ? -30 : y, 170, b - a); g.clip(); g.translate(0, top ? 0 : y - a); MAT[k].d(g); g.restore(); y += top ? 50 : b - a; });
    for (let i = 1, j = 50; i < n; i++, j += 36) { pa(g, '#c9d3e6', `M-31 ${j - 5}Q0 ${j - 1} 31 ${j - 5}V${j + 5}Q0 ${j + 9} -31 ${j + 5}Z`); for (const x of [-22, 0, 22]) el(g, '#fff', x, j + 1.5 - Math.abs(x) / 16, 2.2, 2.2, 1.6); }   // つなぎ目の 鉄の 輪
  }
  const wipe = (fn) => { const [c2, g2] = mk(); g2.save(); g2.setTransform(1, 0, 0, 1, 0, 0); g2.drawImage(c, 0, 0); g2.restore(); fn(g2); c = c2; g = g2; };
  if (f.niji) wipe(g => { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .62; const w = h / 9; for (let i = -6; i < 16; i++) { g.fillStyle = RAIN[(i + 12) % 6]; g.beginPath(); g.moveTo(-85, i * w + 34); g.lineTo(85, i * w - 34); g.lineTo(85, i * w - 34 + w + .6); g.lineTo(-85, i * w + 34 + w + .6); g.fill(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; });
  if (f.ke) { const d = g.getImageData(0, 0, c.width, c.height).data, W = c.width, on = (x, y) => x >= 0 && y >= 0 && x < W && y < c.height && d[((y | 0) * W + (x | 0)) * 4 + 3] > 90, hair = []; let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let y = 2; y < c.height; y += 6) for (let x = 2; x < W; x += 6) { if (!on(x, y)) continue; let nx = 0, ny = 0; for (let a = 0; a < 8; a++) { const X = Math.cos(a * .7854), Y = Math.sin(a * .7854); if (!on(x + X * 8, y + Y * 8)) { nx += X; ny += Y; } } const l = Math.hypot(nx, ny); if (l > .5) hair.push([x / R - SW / 2, y / R - 34, nx / l, ny / l, 15 + rn() * 11, 1]); else if (rn() < .018) hair.push([x / R - SW / 2, y / R - 34, rn() - .5, .9, 9 + rn() * 6]); }
    const body = c; [c, g] = mk(); const strand = list => { for (const p of [0, 1]) for (const [x, y, a, b, l] of list) { g.beginPath(); g.moveTo(x - a * 4, y - b * 4); g.quadraticCurveTo(x + a * l * .6, y + b * l * .6, x + a * l + 3, y + b * l + 6); g.lineWidth = p ? 2.6 : 5.6; g.strokeStyle = p ? (f.niji ? RAIN[Math.abs(x + y | 0) % 6] : (x | 0) % 2 ? '#7d4a22' : '#b47638') : INK; g.stroke(); } }; strand(hair.filter(h => h[5])); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(body, 0, 0); g.restore(); strand(hair.filter(h => !h[5])); }
  if (f.me) { const E = [[-14, .3, 15], [15, .29, 13], [-25, .56, 10], [23, .6, 11], [1, .72, 12], [-20, .84, 8], [22, .84, 9], [0, .08, 11], [-34, .4, 8], [34, .44, 8], [0, .5, 9]].slice(0, [0, 2, 5, 11][f.me]); E.forEach(([x, y, r], i) => { el(g, '#fff', x, y * h, r); el(g, INK, x + Math.cos(i * 2.4) * r * .35, y * h + Math.sin(i * 2.4 + 1) * r * .35, r * .5, r * .5, 0); }); }
  const o = { c, h, H }; cache.set(key, o); if (cache.size > 120) cache.delete(cache.keys().next().value); return o;
}
const BIG = [1, 1.5, 2.1, 2.8], LONG = [1, 1.6, 2.3];
// x,y = 足もとの まん中、s = 100の大きさを 何ピクセルで 描くか
function drawItem(g, it, x, y, s, t = 0, sq = 0) {
  const S = sprite(it), f = it.f, b = BIG[f.deka | 0] * s / 100, l = LONG[f.biyon | 0]; g.save(); g.translate(x, y); if (f.hane) g.translate(0, -12 * b + Math.sin(t * 7) * 5 * b); g.scale(b * (1 + sq), b * (1 - sq)); g.lineJoin = g.lineCap = 'round'; let up = 0;
  if (f.hane) wings(g, 0, -S.h * l * .55 - (f.ashi ? 24 : 0), 1, t);
  if (f.ashi) { up = 24; for (const d of [0, 1]) { const a = Math.sin(t * 13 + d * Math.PI) * .6; g.save(); g.translate(d ? 11 : -11, -28); g.rotate(a); pa(g, '#ffcfa3', 'M-5 -4V18H5V-4Z'); pa(g, '#ff3f4f', 'M-6 14H6V19Q17 19 17 28H-6Z'); g.restore(); } up += Math.abs(Math.sin(t * 13)) * 4; }
  g.save(); g.translate(0, -up); g.scale(1, l); g.drawImage(S.c, -SW / 2, -S.h - 34 + 1, SW, S.H); g.restore();
  if (f.kusai) for (let i = 0; i < 4; i++) { const u = (t * .7 + i / 4) % 1, X = (i % 2 ? 1 : -1) * (26 + i * 5), Y = -up - S.h * l * .5 - u * 50; g.globalAlpha = Math.sin(u * Math.PI); g.beginPath(); g.moveTo(X, Y); g.bezierCurveTo(X + 12, Y - 8, X - 12, Y - 16, X, Y - 26); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#c6dc3f'; g.stroke(); g.globalAlpha = 1; }
  g.restore();
}
// 四角の 中に ぴったり 描く
function fitItem(g, it, x, y, w, h, t = 0) { const f = it.f, S = sprite(it), H = S.h * LONG[f.biyon | 0] + (f.ashi ? 26 : 0) + (f.ke ? 26 : 6) + (f.hane ? 16 : 0), W = f.hane ? 150 : f.ke ? 126 : 100, k = Math.min(w / W, h / H) * (f.deka ? 1 : .86) / BIG[f.deka | 0]; drawItem(g, it, x + w / 2, y + h / 2 + H * k * BIG[f.deka | 0] / 2 - (f.ke ? 8 : 0) * k, k * 100, t); }

// ---------- お客さん ----------  mood: 0=待っている 1=大よろこび
const WHO = ['#ff94b8', '#b9c7da', '#7be07f', '#d9b8ff', '#ffb347', '#6fd0ff', '#ffd23e'];
function drawWho(g, i, x, y, s, t, mood = 0) {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.lineJoin = g.lineCap = 'round'; if (mood) { g.translate(0, -Math.abs(Math.sin(t * 11)) * 16); g.rotate(Math.sin(t * 11) * .09); } else g.translate(0, Math.sin(t * 2 + i) * 1.5);
  const c = WHO[i]; if (i === 4) both(g, g => pa(g, c, 'M-34 -70L-36 -104L-10 -90Z')); if (i === 2) both(g, g => { pa(g, null, 'M-12 -90L-24 -110', 4); el(g, '#ff6fa8', -24, -112, 6); });
  if (i === 1) { pa(g, null, 'M0 -94V-108', 4); el(g, '#ff4f5e', 0, -110, 6); pa(g, c, 'M-36 0V-82Q-36 -94 -24 -94H24Q36 -94 36 -82V0Z'); } else pa(g, c, 'M-40 0Q-46 -96 0 -96Q46 -96 40 0Z');
  if (i === 3) { el(g, '#eef0f6', 0, -100, 15, 12); pa(g, '#eef0f6', 'M-40 -52Q-40 -98 0 -98Q40 -98 40 -52Q24 -78 0 -78Q-24 -78 -40 -52Z'); } if (i === 5) pa(g, '#ff4f5e', 'M-38 -70Q-32 -104 0 -104Q32 -104 38 -70L58 -66Q40 -60 -38 -66Z'); if (i === 6) pa(g, '#ffb100', 'M-32 -86L-36 -120L-16 -104L0 -126L16 -104L36 -120L32 -86Z');
  if (i === 2) { el(g, '#fff', 0, -60, 19); el(g, INK, Math.sin(t) * 6, -60, 8, 8, 0); } else if (mood) pa(g, null, 'M-24 -56L-16 -64L-8 -56M8 -56L16 -64L24 -56', 5); else { el(g, '#fff', -15, -58, 10, 11); el(g, '#fff', 15, -58, 10, 11); dots(g, 14, -57, 5); if (i === 3) { el(g, null, -15, -58, 14, 14, 3); el(g, null, 15, -58, 14, 14, 3); } }
  if (mood) pa(g, '#8d1f3a', 'M-17 -38H17Q16 -12 0 -12Q-16 -12 -17 -38Z'); else pa(g, null, 'M-9 -32Q0 -25 9 -32', 4); if (i === 6) pa(g, '#fff', 'M0 -42Q-24 -46 -30 -28Q-12 -30 0 -36Q12 -30 30 -28Q24 -46 0 -42Z'); if (i === 4) pa(g, null, 'M-26 -40H-42M-26 -34L-42 -30M26 -40H42M26 -34L42 -30', 3);
  g.restore();
}
