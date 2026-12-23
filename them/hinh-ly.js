// Hình động theo đề cho Vật lí. Mỗi dòng lấy đúng số trong đề (hoặc số suy ra trong lời giải), kiemhinh.js đối chiếu lại với đáp án.
(() => {
  /* [λ, f, MN, đơn vị]  f = 0: đề không cho tần số */
  const CHAY = {
    '8m8': [8, 25], '8m14': [4, 0, 5], '8m16': [2, 10, 0, 'm'], '8m18': [10, 50, 25], '8m19': [5, 0, 15], '8m23': [5, 40, 5], '8m31': [50, 2], '8m32': [4, 50, 0, 'm'], '8m34': [9, 1 / 1.8, 0, 'm'],
    '8m36': [2, 0, 2, 'm'], '8m37': [2, .625, 0, 'm'], '8m39': [2, .2, 0, 'm'], '8m40': [5, 10, 30], '8m41': [.5, 120, 4], '8m42': [12.5, 120, 50], '8m44': [2, 10, 0, 'm'], '8m45': [100, 2], '8m48': [2, 3, 0, 'm'], '8m49': [2, 3, 0, 'm'],
    '8m52': [2, 1, 1, 'm'], '8m53': [1, 2, .25, 'm'], '8m54': [20, 5, 5], '8m61': [2, .5, 1, 'm'], '8m62': [4, 1250, 1, 'm'], '8m63': [3, 2, .5, 'm'], '8m64': [8, 729, 1, 'm'], '8m65': [5, 80, 2.5], '8m67': [1.5, 50, 9], '8m68': [16, 25, 28],
    '8m69': [80 / 56, 56, 5], '8m70': [4, 20, 10], '8m71': [10, 40, 25], '8m72': [4, 20, 10], '8m73': [32, 12.5, 40], '9m20': [5, 20, 0, 'm'],
    '8t2': [4, 50, 10], '8t4': [10, 10, 25], '8t6': [4, 20, 16], '8t10': [8, 20], '8t11': [10, .25, 0, 'm'], '8t12': [6, 10, 3], '8t13': [10 / 3, .6, 0, 'm'], '9t12': [3, 20]
  };
  /* [λ, f, AB, d1, d2, tự lấy AB?] cm */
  const NUOC = {
    '12m13': [30, 10, 100, 10.56, 100.556], '12m14': [1.5, 16, 12, 30, 25.5, 1], '12m42': [1.5, 16, 12, 30, 25.5, 1], '12m69': [1.5, 16, 12, 30, 25.5, 1], '12m17': [.2, 50, 1.1, 0, 0, 1], '12m22': [3, 10, 14, 31, 25, 1], '12m29': [1.25, 40, 8, 0, 0, 1], '12m35': [2.5, 0, 10, 9, 14, 1],
    '12m39': [2.74, 0, 16, 0, 0, 1], '12m44': [3, 10, 20], '12m46': [3.75, 40, 20, 0, 0, 1], '12m56': [6, 0, 26, 0, 0, 1], '12m57': [3, 40, 14, 0, 0, 1], '12m58': [2, 15, 10, 25, 21, 1], '12m59': [2, 15, 10, 25, 22, 1], '12m61': [10, 0, 24, 25, 5, 1], '12m62': [2, 13, 9, 19, 22, 1],
    '12m63': [4, 20, 9, 12, 10, 1], '12m64': [4, 5, 6, 6, 7, 1], '12m65': [4, 5, 6, 7.2, 8.2, 1], '12m66': [2, 40, 18, 20.5, 33.5, 1], '12m67': [10, 30, 30, 40, 60, 1], '12m70': [1.6, 15, 10, 16, 20, 1], '12m71': [2, 20, 8, 10, 12, 2], '12m72': [2, 20, 10, 12, 17, 1], '12m73': [2.5, 9, 12, 0, 0, 1],
    '12m74': [2, 15, 8.2], '12m75': [4, 20, 13], '12m76': [1.2, 30, 8], '12m77': [2.6, 18, 10],
    '12t2': [2, 20, 24, 18, 30], '12t3': [2, 10, 12, 15, 20, 1], '12t7': [4, 20, 19, 10, 16], '12t10': [1.6, 25, 16, 20, 12], '12t17': [2, 25, 13], '12t18': [4, 20, 20, 10, 12], '12t19': [1, 0, 4.2, 5, 6.5]
  };
  /* [a mm, D m, λ μm | [λ1, λ2] | {tu, den}, x mm, bề rộng mm, tự lấy a, D?] */
  const T = (tu, den) => ({ tu, den });
  const YOUNG = {
    '12m15': [1, 1.875, .48], '12m20': [.2, 1.5, .6, 9], '12m23': [2, 4, .6, 3.6], '12m24': [1, 2, .45], '12m30': [2.5, 2, .6, 1.92], '12m31': [2, 2, .6], '12m33': [2, 1, .4], '12m34': [2, 1.2, .6, .72], '12m37': [1, 2, .6], '12m41': [.15, 1.8, .54], '12m43': [3, 1.5, .5, 1.25], '12m45': [.15, 1.5, .6],
    '12m98': [.5, 1, .5], '12m99': [1, 2, .4], '12m101': [1, 1, .45], '12m102': [2, 2, .6], '12m103': [1.2, .9, .6], '12m104': [2, 1.6, .5], '12m105': [1, 2, .4, 2.4], '12m106': [.5, 1.5, .6, 5.4], '12m107': [1, 3, .6, 6.3], '12m108': [1.2, 2.5, .6, 7.5], '12m109': [2, 2, .64, 1.92], '12m110': [2, 2, .44, 1.98], '12m111': [.8, 2, .64],
    '12m114': [.5, 2, .5, 0, 20], '12m115': [.5, 2, .5, 0, 26], '12m116': [1.25, 2.5, .45, 0, 6], '12m117': [.35, 1, .7, 0, 13.5], '12m118': [1, 2, .656, 0, 29], '12m119': [2, 3, .5, 0, 15],
    '12m128': [1, 2, [.5, .6], 12, 0, 1], '12m129': [2, 1, [.4, .6], .6], '12m130': [1, 2, [.5, .75], 3, 0, 1], '12m131': [1, 2, [.4, .6], 2.4, 0, 1], '12m132': [1, 2, [.5, .6], 6, 0, 1], '12m133': [1, 2, [.4, .6], 4.8, 0, 1], '12m134': [1.5, 2, [.5, .6], 4], '12m135': [.5, 2, [.6, .4], 4.8], '12m136': [1.5, 2, [.48, .64], 2.56], '12m137': [.8, 1.2, [.75, .45], 3.375], '12m138': [1.5, 2, [.48, .64], 2.56],
    '12m141': [.8, 1.2, [.75, .5], 0, 10], '12m142': [.5, 2, [.6, .4], 0, 10],
    '12m143': [.3, 2, T(.4, .76)], '12m146': [.5, 2, T(.4, .75)], '12m147': [2, 2, T(.38, .76)], '12m149': [2, 1.2, T(.4, .7), 1.95], '12m150': [.5, 2, T(.4, .75), 12], '12m151': [.8, 2, T(.38, .76), 3],
    '12t1': [.5, 2, .4], '12t5': [.1, 1.2, .5], '12t6': [.5, 2, .4], '12t13': [1, 1, .65], '12t14': [.15, 1.2, .5], '12t15': [1.5, 1.2, .5], '12t16': [1, 2, .6, 6], '12t26': [.8, 2.4, .42]
  };
  /* [L cm, λ cm, f Hz, đầu B tự do?] f = 0: đề không cho */
  const DUNG = {
    '13m8': [18, 8, 0, 1], '13m13': [60, 40, 0], '13m14': [80, 40, 0], '13m23': [40, 20, 600], '13m51': [40, 40, 600], '13m52': [120, 60, 0], '13m53': [80, 40, 50], '13m55': [90, 20, 200], '13m56': [100, 40, 20], '13m57': [180, 40, 100], '13m58': [50, 20, 5], '13m59': [80, 40, 50], '13m60': [60, 40, 50],
    '13m62': [80, 64 / 3, 18.75, 1], '13m64': [66, 24, 25, 1], '13m65': [100, 50, 50], '13m66': [200, 100, 10], '13m67': [120, 80, 5], '13m68': [120, 80, 12.5], '13m72': [100, 50, 40], '13m73': [21, 4, 100, 1], '13m74': [100, 40, 100], '13m76': [120, 80, 50], '13m77': [96, 16, 0], '13m78': [96, 8, 0], '13m79': [68, 16, 0, 1], '13m80': [40, 8, 0], '13m84': [160, 20, 20],
    '13m85': [200, 400 / 3, 15], '13m86': [100, 50, 0], '13m87': [200, 400, 5],
    '13t1': [100, 40, 40], '13t2': [150, 100, 20], '13t5': [60, 60, 50], '13t6': [100, 50, 50], '13t7': [180, 60, 100], '13t8': [80, 80, 50], '13t9': [120, 120, 40], '13t10': [120, 60, 10], '13t11': [120, 60, 0], '13t12': [160, 40, 20], '13t13': [90, 60, 180], '13t14': [180, 80, 90, 1], '13t15': [180, 60, 100], '13t19': [100, 25, 40], '13t20': [120, 240, 100]
  };
  // tên điểm đúng như trong đề; câu không ghi ở đây thì dùng tên mặc định
  const GOI = { '8m52': 'O M', '8m53': 'O M', '8m54': 'O M', '8t4': 'O M', '8m68': 'A M', '8m73': 'A M', '8m70': 'A B', '8m72': 'A B', '12t2': 'A B D', '12t19': 'A B C', '13m62': 'O A', '13m64': 'O A', '13m73': 'O A' };
  for (const i of ['12m29', '12m35', '12m58', '12m59', '12m74', '12m75', '12t10']) GOI[i] = 'S₁ S₂ M';
  const HAT = '9m2 9m3 9m7 9m10 9m11 9m12 9m14 9m15 9m17 9m19 9m21 9m23 9m25'.split(' ');
  const tra = {}; const nap = (b, k) => { for (const i in b) { const m = /(\d+)([mt])(\d+)/.exec(i); tra[`bai-${m[1]}-${m[2] === 'm' ? 'mcq' : 'tf'}-${m[3].padStart(3, '0')}`] = [k, b[i], (GOI[i] || { chay: 'M N', nuoc: 'A B M', dung: 'A B' }[k] || '').split(' ')] } };
  nap(CHAY, 'chay'); nap(NUOC, 'nuoc'); nap(YOUNG, 'young'); nap(DUNG, 'dung'); nap(Object.fromEntries(HAT.map(i => [i, []])), 'hat');
  if (typeof module === 'object') return module.exports = tra;

  /* ---------- phần vẽ ---------- */
  const TAU = Math.PI * 2, nhe = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const so = (x, n = 3) => { if (!isFinite(x)) return '–'; const k = +x.toPrecision(n); return (Math.abs(k) >= 1000 ? k.toLocaleString('vi-VN') : String(k).replace('.', ',')).replace('-', '−') };
  const C = { nen: '#0f2034', luoi: 'rgba(169,201,232,.16)', chu: '#a9bfd6', sang: '#eef4fa', song: '#8fc0ea', dong: '#e3bb7d', luc: '#7fd6b0', do: '#f09a92' };
  const gan = (x, n, e = .012) => Math.abs(x - n) < e;
  // bậc của vân: s = hiệu đường đi chia λ
  const bac = (s, sang, toi) => { const a = Math.abs(s), k = Math.round(a), h = Math.round(a - .5); return gan(a, k) ? (k ? `${sang} bậc ${k}` : `${sang} trung tâm`) : gan(a, h + .5) ? `${toi} thứ ${h + 1}` : `giữa ${sang} và ${toi}` };
  // màu gần đúng của ánh sáng có bước sóng l (μm)
  const mauLa = l => { l *= 1000; let r = 0, g = 0, b = 0; if (l < 440) r = (440 - l) / 60, b = 1; else if (l < 490) g = (l - 440) / 50, b = 1; else if (l < 510) g = 1, b = (510 - l) / 20; else if (l < 580) r = (l - 510) / 70, g = 1; else if (l < 645) r = 1, g = (645 - l) / 65; else r = 1; const s = l < 420 ? .45 + .55 * (l - 380) / 40 : l > 700 ? .45 + .55 * (780 - l) / 80 : 1; return [r, g, b].map(v => 255 * Math.pow(Math.max(0, v * s), .8)) };

  const KIEU = {
    chay([l0, f0, d0, dv = 'cm'], [m1, n1]) {
      const v = l0 * (f0 || 1), d = d0 || l0, rong = Math.max(d * 1.3, l0 * 2.6);
      return {
        cao: 196, ten: `Sóng truyền từ ${m1} tới ${n1}`,
        truot: [f0 ? ['f', 'Tần số f', f0 * .5, f0 * 2, f0, 'Hz'] : ['l', 'Bước sóng λ', l0 * .5, l0 * 2, l0, dv], ['d', 'Khoảng cách ' + m1 + n1, 0, rong * .86, d, dv]],
        loi: f0 ? 'Kéo f: môi trường không đổi nên v giữ nguyên, λ co hoặc giãn theo.' : 'Kéo từng thanh để xem hai điểm lệch pha ra sao.',
        ve(g, w, h, t, p) {
          const l = p.l || v / p.f, s = w / rong, y0 = h * .5, A = h * .24, om = TAU * .45 * (l0 / l), x0 = w * .07, xn = x0 + p.d * s, u = x => A * Math.cos(om * t - TAU * (x - x0) / s / l);
          g.strokeStyle = C.luoi; g.beginPath(); g.moveTo(0, y0); g.lineTo(w, y0); g.stroke();
          g.strokeStyle = C.song; g.lineWidth = 2.6; g.beginPath(); for (let x = 0; x <= w; x += 2) g.lineTo(x, y0 - u(x)); g.stroke(); g.lineWidth = 1;
          for (const [x, m, n] of [[x0, C.dong, m1], [xn, C.luc, n1]]) { g.strokeStyle = m + '66'; g.beginPath(); g.moveTo(x, y0 - A); g.lineTo(x, y0 + A); g.stroke(); g.fillStyle = m; g.beginPath(); g.arc(x, y0 - u(x), 6.5, 0, TAU); g.fill(); chu(g, n, x, y0 - A - 10, m, 'center', 700) }
          if (p.an) return; // đang xem từng bước thì buoc.js tự vẽ thước và vòng pha
          // thước một bước sóng, đi theo ngọn sóng
          const dinh = x0 + (((om * t / TAU) % 1) + (((om * t / TAU) % 1) * l * s < 0 ? 1 : 0)) * l * s, yb = h - 24; g.strokeStyle = C.chu; g.beginPath(); g.moveTo(dinh, yb - 4); g.lineTo(dinh, yb + 4); g.moveTo(dinh, yb); g.lineTo(dinh + l * s, yb); g.moveTo(dinh + l * s, yb - 4); g.lineTo(dinh + l * s, yb + 4); g.stroke(); chu(g, 'λ', dinh + l * s / 2, yb + 15, C.chu, 'center');
          // đồng hồ pha
          const r = 19, cx = w - r - 12, cy = r + 12; g.fillStyle = C.nen; g.beginPath(); g.arc(cx, cy, r + 5, 0, TAU); g.fill(); g.strokeStyle = C.luoi.replace('.16', '.5'); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); g.lineWidth = 2.4;
          for (const [a, m] of [[om * t, C.dong], [om * t - TAU * p.d / l, C.luc]]) { g.strokeStyle = m; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + r * Math.sin(a), cy - r * Math.cos(a)); g.stroke() } g.lineWidth = 1;
        },
        doc(p) { const l = p.l || v / p.f, q = p.d / l, du = q % 1, ten = gan(du, 0, .02) || gan(du, 1, .02) ? 'cùng pha' : gan(du, .5, .02) ? 'ngược pha' : gan(du, .25, .02) || gan(du, .75, .02) ? 'vuông pha' : 'lệch pha'; return [['λ', so(l) + ' ' + dv], f0 ? ['v', so(v) + ' ' + dv + '/s'] : null, [m1 + n1, so(q) + 'λ'], ['Lệch pha', (Math.abs(2 * q - 1) < .005 ? '' : so(2 * q)) + (q < .0025 ? ', ' : 'π, ') + ten]] }
      }
    },
    nuoc([l0, f0, ab0, d1, d2, tu], [a1, b1, m1]) {
      const v = l0 * (f0 || 1), coM = !!d1; let M = coM ? [(d1 * d1 - d2 * d2) / (2 * ab0), 0] : [0, ab0 * .55]; if (coM) M[1] = Math.sqrt(Math.max(0, d1 * d1 - (M[0] + ab0 / 2) ** 2));
      const N = 128; let anh, nho, khoa, xem;
      return {
        cao: w => Math.min(340, w * .84), ten: 'Nhìn mặt nước từ trên xuống', M, xem: () => xem,
        truot: [f0 ? ['f', 'Tần số f', f0 * .5, f0 * 1.6, f0, 'Hz'] : ['l', 'Bước sóng λ', l0 * .6, l0 * 2, l0, 'cm'], ['ab', 'Khoảng cách ' + a1 + b1, ab0 * .5, ab0 * 1.5, ab0, 'cm']],
        loi: 'Vạch vàng là các dãy cực đại. Kéo điểm ' + m1 + ' trên mặt nước để thử chỗ khác.' + (tu === 2 ? ' Đề chỉ cho hiệu đường đi, nên ' + a1 + b1 + ' và vị trí ' + m1 + ' là số mình lấy để vẽ.' : tu ? ` Đề không cho ${a1 + b1}, nên ${a1 + b1} = ` + so(ab0) + ' cm là số mình lấy để vẽ.' : '') + (coM ? '' : ` Vị trí ${m1} là mình đặt thêm.`),
        diem(w, h) { return xem && [xem.X(M[0]), xem.Y(M[1])] }, keo(x, y) { M[0] = xem.x(x); M[1] = Math.max(0, xem.y(y)); },
        ve(g, w, h, t, p) {
          const l = p.l || v / p.f, c = p.ab / 2, caoM = coM ? Math.max(Math.sqrt(Math.max(0, d1 * d1 - ((d1 * d1 - d2 * d2) / (2 * ab0) + ab0 / 2) ** 2)), ab0 * .3) : ab0 * .62, nuaW = Math.max(ab0 * .78, coM ? Math.abs((d1 * d1 - d2 * d2) / (2 * ab0)) * 1.25 : 0);
          const s = Math.min(w / 2 / nuaW, h / (caoM * 1.42)), y0 = h - Math.max(26, caoM * .22 * s); xem = { X: x => w / 2 + x * s, Y: y => y0 - y * s, x: x => (x - w / 2) / s, y: y => (y0 - y) / s };
          const n = N, m = Math.round(N * h / w), k = TAU / l, kh = [l, c, w, h].join();
          if (!anh) { anh = document.createElement('canvas') } if (kh !== khoa) { khoa = kh; anh.width = n; anh.height = m; nho = { d: new ImageData(n, m), a: new Float32Array(n * m), f: new Float32Array(n * m) }; for (let j = 0, i = 0; j < m; j++) for (let q = 0; q < n; q++, i++) { const x = xem.x((q + .5) * w / n), y = xem.y((j + .5) * h / m), r1 = Math.hypot(x + c, y), r2 = Math.hypot(x - c, y); nho.a[i] = Math.cos(k * (r1 - r2) / 2); nho.f[i] = k * (r1 + r2) / 2 } }
          const D = nho.d.data, om = TAU * .55 * (l0 / l) * t; for (let i = 0, j = 0; i < nho.a.length; i++, j += 4) { const u = nho.a[i] * Math.cos(nho.f[i] - om); D[j] = 34 + 66 * u; D[j + 1] = 74 + 78 * u; D[j + 2] = 112 + 84 * u; D[j + 3] = 255 }
          const ag = anh.getContext('2d'); ag.putImageData(nho.d, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(anh, 0, 0, w, h);
          const K = Math.ceil(2 * c / l - 1e-6) - 1; g.strokeStyle = 'rgba(243,205,140,.72)'; g.lineWidth = 1.4;
          for (let q = -K; q <= K; q++) { const a = Math.abs(q) * l / 2, b = Math.sqrt(Math.max(0, c * c - a * a)); for (const z of [1, -1]) { g.beginPath(); for (let e = 0; e <= 5; e += .12) { const x = Math.sign(q) * a * Math.cosh(e), y = z * (q ? b * Math.sinh(e) : e / 5 * caoM * 3); g.lineTo(xem.X(x), xem.Y(y)) } g.stroke() } }
          g.strokeStyle = '#fff8'; g.beginPath(); g.moveTo(xem.X(-c), y0); g.lineTo(xem.X(c), y0); g.stroke(); g.fillStyle = C.dong; if (K < 26) for (let q = -K; q <= K; q++) { g.beginPath(); g.arc(xem.X(q * l / 2), y0, 3, 0, TAU); g.fill() }
          g.strokeStyle = '#ffffffb0'; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(xem.X(-c), y0); g.lineTo(xem.X(M[0]), xem.Y(M[1])); g.lineTo(xem.X(c), y0); g.stroke(); g.setLineDash([]);
          for (const [x, n] of [[-c, a1], [c, b1]]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(xem.X(x), y0, 5, 0, TAU); g.fill(); chu(g, n, xem.X(x), y0 + 19, '#fff', 'center', 700, 1) }
          const mx = xem.X(M[0]), my = xem.Y(M[1]); g.fillStyle = '#ffffff30'; g.beginPath(); g.arc(mx, my, 15, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(mx, my, 6.5, 0, TAU); g.fill(); chu(g, m1, mx + (mx > w - 40 ? -20 : 20), my + 5, '#fff', 'center', 700, 1);
        },
        doc(p) { const l = p.l || v / p.f, c = p.ab / 2, r1 = Math.hypot(M[0] + c, M[1]), r2 = Math.hypot(M[0] - c, M[1]), s = (r1 - r2) / l, K = Math.ceil(p.ab / l - 1e-6) - 1, J = Math.ceil(p.ab / l - .5 - 1e-6); return [['λ', so(l) + ' cm'], [/S/.test(a1) ? 'd₁, d₂' : m1 + a1 + ', ' + m1 + b1, so(r1) + ' cm, ' + so(r2) + ' cm'], ['Hiệu đường đi', so(Math.abs(s)) + 'λ'], ['Tại ' + m1, bac(s, 'cực đại', 'cực tiểu')], ['Trên ' + a1 + b1, `${2 * K + 1} cực đại, ${2 * Math.max(0, J)} cực tiểu`]] }
      }
    },
    young([a0, D0, L, x0, be, tu]) {
      const hai = Array.isArray(L), trang = L.tu, l1 = hai ? L[0] : trang ? L.tu : L, l2 = hai ? L[1] : trang ? L.den : 0, i0 = Math.max(l1, l2) * D0 / a0, rong = be ? be * 1.12 : Math.max(x0 ? x0 * 2.5 : 0, trang ? i0 * 6 : i0 * 6.4);
      return {
        cao: trang ? 214 : hai ? 206 : 158, ten: 'Màn quan sát, thước tính bằng mm',
        truot: [...(trang ? [] : hai ? [['l', 'λ₁', .38, .76, l1, 'μm'], ['m', 'λ₂', .38, .76, l2, 'μm']] : [['l', 'Bước sóng λ', .38, .76, l1, 'μm']]), ['a', 'Khoảng cách hai khe a', a0 * .5, a0 * 2, a0, 'mm'], ['D', 'Khoảng cách tới màn D', D0 * .5, D0 * 1.8, D0, 'm']],
        loi: (tu ? 'Đề không cho a và D, nên a = ' + so(a0) + ' mm, D = ' + so(D0) + ' m là số mình lấy để vẽ. ' : '') + (trang ? 'Mỗi hàng là quang phổ của một bậc, từ tím tới đỏ.' : hai ? 'Hàng dưới cùng là hai hệ vân chồng lên nhau.' : 'Khoảng vân lớn lên khi tăng λ hoặc D, nhỏ lại khi tăng a.'), tinh: true,
        ve(g, w, h, t, p) {
          const s = w / rong, X = x => w / 2 + x * s, yR = h - 34, dai = (y, c, fn) => { const e = g.createImageData(Math.round(w * c), Math.round(16 * c)); return e };
          const I = (x, l) => Math.cos(Math.PI * x * p.a / (l * p.D)) ** 2, hang = (y, cao, ls) => { for (let x = 0; x < w; x++) { let r = 0, gg = 0, b = 0; for (const l of ls) { const m = mauLa(l), k = I((x + .5 - w / 2) / s, l); r += m[0] * k; gg += m[1] * k; b += m[2] * k } g.fillStyle = `rgb(${Math.min(255, r) | 0},${Math.min(255, gg) | 0},${Math.min(255, b) | 0})`; g.fillRect(x, y, 1.2, cao) } };
          g.fillStyle = '#050b13'; g.fillRect(0, 0, w, yR);
          if (trang) { const kM = 6, ch = (yR - 18) / kM; for (let k = 1; k <= kM; k++) for (const z of [-1, 1]) { const y = 10 + (k - 1) * ch; const tu1 = k * p.D / p.a; for (let q = 0; q < 60; q++) { const l = l1 + (l2 - l1) * q / 60; const m = mauLa(l); g.fillStyle = `rgb(${m.map(Math.round)})`; const xa = X(z * tu1 * l), xb = X(z * tu1 * (l + (l2 - l1) / 60)); g.fillRect(Math.min(xa, xb), y, Math.abs(xb - xa) + .7, ch - 5) } if (z > 0) chu(g, 'bậc ' + k, w / 2, y + ch / 2 + 2, C.chu, 'center') } }
          else if (hai) { const c = (yR - 24) / 3; hang(6, c, [p.l]); hang(12 + c, c, [p.m]); hang(18 + 2 * c, c, [p.l, p.m]); chu(g, 'λ₁', 8, 6 + c / 2 + 4, '#fff', 'left', 700, 1); chu(g, 'λ₂', 8, 12 + c * 1.5 + 4, '#fff', 'left', 700, 1); chu(g, 'cả hai', 8, 18 + c * 2.5 + 4, '#fff', 'left', 700, 1) }
          else { hang(8, yR - 34, [p.l]); const i = p.l * p.D / p.a; if (i * s > 26) for (let k = Math.ceil(-rong / 2 / i); k <= rong / 2 / i; k++) chu(g, String(Math.abs(k)), X(k * i), yR - 9, C.dong, 'center') }
          if (be) { g.fillStyle = 'rgba(5,11,19,.78)'; g.fillRect(0, 0, X(-be / 2), yR); g.fillRect(X(be / 2), 0, w, yR); g.strokeStyle = '#fff9'; for (const z of [-1, 1]) { g.beginPath(); g.moveTo(X(z * be / 2), 0); g.lineTo(X(z * be / 2), hai || trang ? yR : yR - 23); g.stroke() } }
          const b = [.01, .02, .05, .1, .2, .5, 1, 2, 5, 10, 20].find(b => b * s > 38) || 50; g.strokeStyle = C.chu; for (let k = Math.ceil(-rong / 2 / b); k * b <= rong / 2; k++) { g.beginPath(); g.moveTo(X(k * b), yR); g.lineTo(X(k * b), yR + 6); g.stroke(); if (Math.abs(k * b) * s < w / 2 - 12) chu(g, so(k * b), X(k * b), yR + 20, C.chu, 'center') }
          if (x0 && !p.an) { g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(x0), 0); g.lineTo(X(x0), hai || trang ? yR : yR - 23); g.moveTo(X(x0), yR); g.lineTo(X(x0), yR + 6); g.stroke(); g.lineWidth = 1; chu(g, 'M', X(x0) + 9, 15, '#fff', 'left', 700, 1) }
        },
        doc(p) {
          const i = l => l * p.D / p.a, r = []; if (trang) { r.push(['Quang phổ bậc 1 rộng', so(i(l2) - i(l1)) + ' mm']); if (x0) { const ds = []; for (let k = 1; k < 60; k++) { const l = x0 * p.a / (k * p.D); if (l >= l1 - 1e-6 && l <= l2 + 1e-6) ds.push(so(l) + ' μm') } r.push(['Vân sáng tại M', ds.length ? ds.length + ' bức xạ: ' + ds.join('; ') : 'không có']) } return r }
          if (hai) { r.push(['i₁', so(i(p.l)) + ' mm'], ['i₂', so(i(p.m)) + ' mm']); let k = 0; for (let q = 1; q < 40 && !k; q++) if (gan(q * p.l / p.m, Math.round(q * p.l / p.m), .004)) k = q; r.push(['Trùng nhau lần đầu', k ? `bậc ${k} của λ₁ và bậc ${Math.round(k * p.l / p.m)} của λ₂, cách tâm ${so(k * i(p.l))} mm` : 'quá xa, không thấy trên màn']); if (be && k) r.push(['Vân cùng màu vân giữa', 2 * Math.floor(be / 2 / (k * i(p.l)) + 1e-6) + 1 + ' trên màn']); return r }
          r.push(['Khoảng vân i', so(i(p.l)) + ' mm']); if (x0) r.push(['Tại M', so(x0 / i(p.l)) + 'i, ' + bac(x0 / i(p.l), 'vân sáng', 'vân tối')]); if (be) { const n = be / 2 / i(p.l) + 1e-6; r.push(['Trên màn', `${2 * Math.floor(n) + 1} vân sáng, ${2 * Math.floor(n + .5)} vân tối`]) } return r
        }
      }
    },
    dung([L0, l0, f0, td], [a1, b1]) {
      const v = l0 * (f0 || 1), E = .045;
      return {
        cao: 190, ten: td ? `Đầu ${a1} là nút, đầu ${b1} tự do` : `Hai đầu ${a1} và ${b1} là nút`,
        truot: [f0 ? ['f', 'Tần số f', f0 * Math.min(.9, 1 / Math.max(1, 2 * L0 / l0 - .5) * .7), f0 * (2 * L0 / l0 < 3 ? 3.2 : 1.7), f0, 'Hz'] : ['l', 'Bước sóng λ', l0 * .6, l0 * 2, l0, 'cm'], ['L', 'Chiều dài dây', L0 * .5, L0 * 1.2, L0, 'cm']],
        // kéo gần tần số cộng hưởng thì dính vào đúng chỗ đó
        chinh(p, k) { const l = p.l || v / p.f, n = 2 * p.L / l, m = td ? Math.max(.5, Math.round(n - .5) + .5) : Math.max(1, Math.round(n)); if (Math.abs(n - m) < .05) { if (k === 'L') p.L = m * l / 2; else if (p.f) p.f = m * v / 2 / p.L; else p.l = 2 * p.L / m } },
        loi: 'Chỉ ở vài tần số nhất định dây mới hiện bó sóng rõ. Kéo thử để tìm các mức đó.',
        ve(g, w, h, t, p) {
          const l = p.l || v / p.f, k = TAU / l, s = (w - 44) / (L0 * 1.2), y0 = h * .47, hh = h * .33, X = x => 22 + x * s, S = td ? Math.cos : Math.sin, B = hh * E / Math.sqrt(S(k * p.L) ** 2 + E * E), A = x => B / E * E * S(k * (p.L - x)) / 1, bien = x => hh * S(k * (p.L - x)) * E / Math.sqrt(S(k * p.L) ** 2 + E * E), ro = B > hh * .55;
          g.strokeStyle = C.luoi; g.beginPath(); g.moveTo(0, y0); g.lineTo(w, y0); g.stroke();
          const ve1 = (q, m, r) => { g.strokeStyle = m; g.lineWidth = r; g.beginPath(); for (let x = 0; x <= p.L + 1e-9; x += p.L / 260) g.lineTo(X(x), y0 - bien(x) * q); g.stroke() };
          for (const q of [1, .7, .38, -.38, -.7, -1]) ve1(q, 'rgba(143,192,234,.2)', 1.2); ve1(Math.cos(TAU * .55 * (l0 / l) * t), C.song, 2.8); g.lineWidth = 1;
          if (ro) for (let q = 0; ; q++) { const n = td ? (q + .5) * l / 2 : q * l / 2, b = td ? q * l / 2 : (q + .5) * l / 2; if (n > p.L * 1.01 && b > p.L * 1.01) break; if (n <= p.L * 1.01) { g.fillStyle = C.dong; g.beginPath(); g.arc(X(Math.max(0, p.L - n)), y0, 4.5, 0, TAU); g.fill() } if (b <= p.L * 1.01) { g.strokeStyle = C.luc; g.beginPath(); g.moveTo(X(p.L - b), y0 + hh + 8); g.lineTo(X(p.L - b), y0 + hh + 16); g.stroke() } }
          g.fillStyle = C.sang; g.fillRect(X(0) - 7, y0 - 11, 5, 22); if (td) { g.strokeStyle = C.sang; g.beginPath(); g.arc(X(p.L), y0 - bien(p.L) * Math.cos(TAU * .55 * (l0 / l) * t), 5, 0, TAU); g.stroke() } else g.fillRect(X(p.L) + 2, y0 - 22, 5, 44); chu(g, a1, X(0) - 5, y0 + 28, C.sang, 'center', 700); chu(g, b1, X(p.L) + 4, y0 + 38, C.sang, 'center', 700);
          chu(g, ro ? 'chấm vàng: nút, vạch xanh: bụng' : 'chưa thành sóng dừng rõ', w / 2, h - 8, C.chu, 'center');
        },
        doc(p) { const l = p.l || v / p.f, n = 2 * p.L / l, dep = gan(td ? n - .5 : n, Math.round(td ? n - .5 : n), .06); return [['λ', so(l) + ' cm'], f0 ? ['v', v >= 100 ? so(v / 100) + ' m/s' : so(v) + ' cm/s'] : null, ['Dây dài', so(n / 2) + 'λ'], ['Trên dây', dep ? (td ? `${Math.round(n + .5)} nút, ${Math.round(n + .5)} bụng` : `${Math.round(n) + 1} nút, ${Math.round(n)} bụng`) : 'chưa có sóng dừng']] }
      }
    },
    hat() {
      let doc = 0; return {
        cao: 190, ten: 'Các phần tử của môi trường', truot: [], nut: ['Sóng ngang', 'Sóng dọc'], chon(i) { doc = i }, loi: 'Chấm vàng chỉ dao động quanh chỗ của nó, còn ngọn sóng thì chạy sang phải. Sau một chu kì, ngọn sóng đi được đúng một bước sóng.',
        ve(g, w, h, t) {
          const cot = Math.round(w / 15), dx = w / cot, l = w * .42, om = TAU * .4, A = 9, dg = 8, dy = (h - 62) / (dg - 1), qv = Math.round(cot * .36);
          for (let i = -1; i <= cot; i++) for (let j = 0; j < dg; j++) { const x = (i + .5) * dx, y = 26 + j * dy, u = A * Math.cos(om * t - TAU * x / l), v = i === qv && j === 3; g.fillStyle = v ? C.dong : 'rgba(143,192,234,.75)'; g.beginPath(); g.arc(x + (doc ? u : 0), y - (doc ? 0 : u), v ? 6 : 2.6, 0, TAU); g.fill(); if (v) { g.strokeStyle = C.dong; g.beginPath(); doc ? (g.moveTo(x - A, y + 13), g.lineTo(x + A, y + 13)) : (g.moveTo(x + 12, y - A), g.lineTo(x + 12, y + A)); g.stroke() } }
          const x = ((om * t / TAU) * l) % (w + l) - (w % l) * 0; g.strokeStyle = C.luc; for (let q = 0; q < 4; q++) { const z = (((om * t / TAU) % 1) + q) * l; if (z < w) { g.beginPath(); g.moveTo(z, h - 20); g.lineTo(z, h - 8); g.moveTo(z, h - 14); g.lineTo(z + 16, h - 14); g.lineTo(z + 11, h - 18); g.moveTo(z + 16, h - 14); g.lineTo(z + 11, h - 10); g.stroke() } } chu(g, '', x, 0, '#fff');
        }, doc: () => [['Phần tử dao động', doc ? 'dọc theo phương truyền' : 'vuông góc phương truyền']]
      }
    }
  };
  const chu = (g, s, x, y, m, can = 'left', dam = 500, vien) => { g.font = `${dam} 12.5px -apple-system,"Segoe UI",Roboto,Arial,sans-serif`; g.textAlign = can; if (vien) { g.strokeStyle = 'rgba(8,18,32,.75)'; g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeText(s, x, y); g.lineWidth = 1 } g.fillStyle = m; g.fillText(s, x, y) };

  const toan = s => s.replace(/\$([^$]+)\$([,.:]?)/g, (x, k, c) => `<span class="t-ct">${window.katex ? katex.renderToString(k, { throwOnError: false }) : k}${c}</span>`).replace(/\|\|/g, '<br>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  window.HINH_LY = { co: u => !!tra[u], tra, KIEU, dung(u) {
    const [k, ts, goi] = tra[u], m = KIEU[k](ts, goi), p = Object.fromEntries(m.truot.map(t => [t[0], t[4]])), B = window.BUOC_LY?.[u], b = B && { i: 0, q: +nhe }, o = document.createElement('figure'); o.className = 't-hinh' + (B ? ' t-tung' : '');
    o.innerHTML = `<figcaption><b>${B ? 'Từng bước trên hình' : 'Hình động theo đề'}</b><span>${m.ten}</span></figcaption><canvas role="img" aria-label="${m.ten}"></canvas>${B ? `<ol class="t-buoc">${B.buoc.map(([a, c], i) => `<li><button type="button" data-t-buoc="${i}" aria-expanded="${!i}"><i>${i + 1}</i>${a}</button><div${i ? ' hidden' : ''}>${toan(c)}</div></li>`).join('')}</ol><button type="button" class="t-lai t-keo" aria-expanded="false">Kéo thử số khác</button>` : ''}<div class="t-tudo"><dl aria-live="polite"></dl>` + (m.nut ? `<div class="t-chon" role="group">${m.nut.map((n, i) => `<button type="button" data-t-chon="${i}" aria-pressed="${!i}">${n}</button>`).join('')}</div>` : '') + `<div class="t-truot">${m.truot.map(t => `<label><span>${t[1]}</span><output></output><input type="range" data-t="${t[0]}" min="${t[2]}" max="${t[3]}" step="any" value="${t[4]}" aria-label="${t[1]}"></label>`).join('')}</div><p>${m.loi}</p>` + (m.truot.length ? '<button type="button" class="t-lai">Về số của đề</button>' : '') + '</div>'; if (B) o.querySelector('.t-tudo').hidden = true;
    const cv = o.querySelector('canvas'), g = cv.getContext('2d'), dl = o.querySelector('dl'), M0 = m.M && [...m.M]; let w = 0, h = 0, t0 = 0, thay = false, rq = 0;
    const ghi = () => { dl.innerHTML = m.doc(p).filter(Boolean).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); o.querySelectorAll('[data-t]').forEach(i => { const t = m.truot.find(t => t[0] === i.dataset.t); i.parentNode.querySelector('output').textContent = so(p[t[0]]) + ' ' + t[5]; i.style.setProperty('--p', (p[t[0]] - t[2]) / (t[3] - t[2]) * 100 + '%') }) };
    const ve = t => { if (!w) return; g.fillStyle = C.nen; g.fillRect(0, 0, w, h); const d = b && b.i >= 0; p.an = d; m.ve(g, w, h, d && B.dung?.[b.i] ? 0 : t, p); if (d) { const e = 1 - (1 - b.q) ** 2; B.ve(g, w, h, t, { i: b.i, q: b.q >= 1 ? 1 : e }, { C, chu, m }) } };
    const chay = now => { rq = 0; if (!thay || !o.isConnected) return; t0 ||= now; const to = b && b.i >= 0 && b.q < 1; if (to) { b.t0 ||= now; b.q = Math.min(1, (now - b.t0) / 1100) } ve((now - t0) / 1000); if (to || !nhe && !m.tinh) rq = requestAnimationFrame(chay) }, moi = () => { ghi(); if (nhe || m.tinh) ve(.35) };
    const ve0 = () => { m.truot.forEach(t => { p[t[0]] = t[4]; o.querySelector(`[data-t=${t[0]}]`).value = t[4] }); if (M0) m.M.splice(0, 2, ...M0) };
    const buoc = i => { b.i = +i; b.q = +nhe; b.t0 = 0; ve0(); o.querySelectorAll('[data-t-buoc]').forEach((n, k) => { n.setAttribute('aria-expanded', k === b.i); n.nextElementSibling.hidden = k !== b.i }); o.querySelector('.t-tudo').hidden = b.i >= 0; o.querySelector('.t-keo').hidden = b.i < 0; moi(); if (thay && !rq) rq = requestAnimationFrame(chay) };
    const co = () => { const r = cv.clientWidth, c = Math.min(2, devicePixelRatio || 1); if (!r || r === w) return; w = r; h = Math.round(typeof m.cao === 'function' ? m.cao(w) : m.cao); cv.style.height = h + 'px'; cv.width = w * c; cv.height = h * c; g.setTransform(c, 0, 0, c, 0, 0); ve(.35) };
    new ResizeObserver(co).observe(cv); new IntersectionObserver(e => { thay = e.at(-1).isIntersecting; if (thay && !rq) rq = requestAnimationFrame(chay) }).observe(cv);
    o.addEventListener('input', e => { const i = e.target; if (!i.dataset.t) return; p[i.dataset.t] = +i.value; m.chinh?.(p, i.dataset.t); moi() });
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.dataset.tBuoc || b.matches('.t-keo')) return buoc(b.dataset.tBuoc ?? -1); if (b.dataset.tChon) { m.chon(+b.dataset.tChon); o.querySelectorAll('[data-t-chon]').forEach(x => x.setAttribute('aria-pressed', x === b)) } else { ve0() } moi() });
    o.addEventListener('keydown', e => e.stopPropagation());
    if (m.keo) { let k = 0; const vt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }; const gM = e => { if (b && b.i >= 0) return false; const [x, y] = vt(e), d = m.diem(); return d && Math.hypot(x - d[0], y - d[1]) < 34 };
      cv.addEventListener('touchstart', e => { if (gM(e.touches[0])) e.preventDefault() }, { passive: false }); cv.addEventListener('pointerdown', e => { if (gM(e)) { k = 1; cv.setPointerCapture(e.pointerId) } }); cv.addEventListener('pointermove', e => { if (k) { const [x, y] = vt(e); m.keo(Math.max(6, Math.min(w - 6, x)), Math.max(8, Math.min(h - 6, y))); moi() } }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => k = 0) }
    ghi(); return o;
  } };
})();
