// Câu mẫu Lý học kỳ II (tự soạn): định luật Coulomb, kèm khay kéo được hai điện tích. Chạy sau quiz-data, trước stage.js.
(() => {
  const D = document, k = 9e9, C8 = 1e-8, ANH = D.currentScript.src.replace(/mau-ly\.js.*/, 'anh/mau/'), nhe = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const DE = { q: [2, -3], r: 6, moi: 3 }, luc = (a, b, r) => k * Math.abs(a * b) * C8 * C8 / (r / 100) ** 2; // r tính bằng cm
  const so = x => { let m = Math.floor(Math.log10(x)), a = +(x / 10 ** m).toFixed(2); if (a >= 10) { a /= 10; m++ } return [String(a).replace('.', '{,}'), m] }, tex = x => { const [a, m] = so(x); return `${a}\\cdot10^{${m}}` };
  const F1 = luc(...DE.q, DE.r), F2 = luc(...DE.q, DE.moi); console.assert(Math.abs(F1 - 1.5e-3) < 1e-12 && Math.abs(F2 - 6e-3) < 1e-12, 'câu mẫu Lý sai số');
  WAVE_DATA.lessons.push({ id: 'mau-dien', slug: 'mau.html', number: 0, short_code: 'Câu mẫu', short_name: 'Hai điện tích', title_full: 'Câu mẫu học kì II: Lực giữa hai điện tích', subtitle: '', questions: [{ lesson_id: 'mau-dien', source_group: 'Câu mẫu · Học kì II', part: 'mcq', orig_num: 1, page: 0, uid: 'mau-dien-mcq-1', part_num: 1, figs: [], tags: ['Định luật Coulomb'], errata: '', casio: '', answer: 'C',
    stem: 'Hai điện tích điểm $q_1 = 2\\cdot10^{-8}\\text{ C}$ và $q_2 = -3\\cdot10^{-8}\\text{ C}$ đặt cách nhau 6 cm trong chân không. Giữ nguyên hai điện tích, đưa chúng lại gần nhau còn 3 cm. Lực tương tác giữa chúng lúc này là',
    options: { A: 'lực hút, độ lớn $3\\cdot10^{-3}\\text{ N}$.', B: 'lực đẩy, độ lớn $6\\cdot10^{-3}\\text{ N}$.', C: 'lực hút, độ lớn $6\\cdot10^{-3}\\text{ N}$.', D: 'lực hút, độ lớn $1{,}5\\cdot10^{-3}\\text{ N}$.' },
    solution: 'Hai điện tích trái dấu nên hút nhau. Khoảng cách giảm 2 lần thì lực tăng $2^2 = 4$ lần: $F = 4\\cdot1{,}5\\cdot10^{-3} = 6\\cdot10^{-3}\\text{ N}$. Chọn **C**.' }] });
  const BUOC = [
    { ten: 'Hút hay đẩy?', st: [2, -3, 6], html: '$q_1 > 0$ và $q_2 < 0$: hai điện tích trái dấu nên hút nhau. Đường sức đi ra từ điện tích dương và đi vào điện tích âm. Đưa lại gần hay ra xa cũng không đổi được hút thành đẩy, nên loại B.' },
    { ten: 'Tính lực lúc cách nhau 6 cm', st: [2, -3, 6], html: 'Đổi $6\\text{ cm} = 0{,}06\\text{ m}$ rồi dùng định luật Coulomb:$$F_1 = k\\,\\dfrac{|q_1q_2|}{r_1^2}$$$$F_1 = \\dfrac{9\\cdot10^9\\cdot2\\cdot10^{-8}\\cdot3\\cdot10^{-8}}{0{,}06^2}$$$$F_1 = 1{,}5\\cdot10^{-3}\\text{ N}$$' },
    { ten: 'Đưa lại gần còn 3 cm', st: [2, -3, 3], html: 'Lực tỉ lệ nghịch với bình phương khoảng cách. Khoảng cách giảm 2 lần nên lực tăng $2^2 = 4$ lần:$$F_2 = 4F_1 = 4\\cdot1{,}5\\cdot10^{-3} = 6\\cdot10^{-3}\\text{ N}$$Chọn **C**. Bạn cứ kéo hai viên bi hoặc đổi độ lớn để xem lực đổi theo.' }];

  function dung() {
    const host = D.createElement('figure'); host.className = 't-ly';
    host.innerHTML = `<div class="t-ly-khay" style="background-image:url(${ANH}khay.webp)"><canvas role="img" aria-label="Khay nhìn từ trên xuống có hai điện tích kéo được, mũi tên lực và đường sức điện"></canvas></div><div class="t-ly-sau" hidden><div><div class="t-ly-so" aria-live="off"></div><canvas class="t-ly-doi" role="img" aria-label="Đồ thị lực theo khoảng cách"></canvas></div><div class="t-ly-nut">${[['q1', 'Đổi q₁', -4, 4], ['q2', 'Đổi q₂', -4, 4], ['r', 'Đổi khoảng cách r', 2, 11]].map(([n, t, a, b]) => `<label><span>${t}</span><output></output><input type="range" name="${n}" min="${a}" max="${b}" step="${n === 'r' ? .1 : 1}"></label>`).join('')}</div></div><p class="t-ly-chu"></p>`;
    const $ = s => host.querySelector(s), khay = $('.t-ly-khay'), cv = $('canvas'), g = cv.getContext('2d'), dt = $('.t-ly-doi'), g2 = dt.getContext('2d'), bi = { 1: Object.assign(new Image, { src: ANH + 'duong.webp' }), '-1': Object.assign(new Image, { src: ANH + 'am.webp' }) };
    const RONG = 14.2, CAO = RONG * .75, s = { q: [...DE.q], p: [[-3, 0], [3, 0]] }; let W = 0, H = 0, m = 1, ho = 0, bay = null, sau = false, nut = -1;
    const kc = () => Math.hypot(s.p[1][0] - s.p[0][0], s.p[1][1] - s.p[0][1]), ve = () => { if (!ho) ho = requestAnimationFrame(t => { ho = 0; khung(t) }) }, X = x => W / 2 + x * m, Y = y => H / 2 - y * m, BK = .62;
    for (const i of Object.values(bi)) i.onload = ve;
    const E = (x, y) => { let a = 0, b = 0; for (let i = 0; i < 2; i++) { const dx = x - s.p[i][0], dy = y - s.p[i][1], r = Math.hypot(dx, dy) || 1e-6, u = s.q[i] / (r * r * r); a += u * dx; b += u * dy } return [a, b] };
    // đường sức: đi theo chiều điện trường bằng bước Runge–Kutta bậc hai
    function duong() {
      const [q1, q2] = s.q, ra = [], nguon = q1 * q2 > 0 ? [0, 1] : [Math.abs(q1) >= Math.abs(q2) ? 0 : 1];
      for (const i of nguon) { const n = Math.abs(s.q[i]) * 5, dau = Math.sign(s.q[i]), goc = Math.atan2(s.p[1 - i][1] - s.p[i][1], s.p[1 - i][0] - s.p[i][0]);
        for (let j = 0; j < n; j++) { const a = goc + (j + .5) * 2 * Math.PI / n; let x = s.p[i][0] + BK * .8 * Math.cos(a), y = s.p[i][1] + BK * .8 * Math.sin(a); const d = [[x, y]], h = .11;
          for (let c = 0; c < 420; c++) { let [u, v] = E(x, y), l = Math.hypot(u, v) || 1; const mx = x + dau * u / l * h / 2, my = y + dau * v / l * h / 2; [u, v] = E(mx, my); l = Math.hypot(u, v) || 1; x += dau * u / l * h; y += dau * v / l * h; d.push([x, y]); if (Math.abs(x) > RONG * .62 || Math.abs(y) > CAO * .66 || Math.hypot(x - s.p[1 - i][0], y - s.p[1 - i][1]) < BK * .8) break }
          ra.push(dau > 0 ? d : d.reverse()) } }
      return ra;
    }
    const HAT = []; { let z = 7; const nn = () => (z = z * 16807 % 2147483647) / 2147483647; for (let y = -CAO / 2 + .5; y < CAO / 2 - .4; y += .42) for (let x = -RONG / 2 + .5; x < RONG / 2 - .4; x += .42) HAT.push([x + (nn() - .5) * .36, y + (nn() - .5) * .36, .1 + nn() * .07, (nn() - .5) * .35]) }
    function mui(x, y, dx, dy, mau) { // mũi tên lực, có bóng đổ
      const l = Math.hypot(dx, dy), u = dx / l, v = dy / l, r = Math.max(2.2, m * .1), h = r * 3.1; for (const [c, o] of [['rgba(60,45,25,.28)', 3], [mau, 0]]) { g.fillStyle = c; g.beginPath(); const P = (a, b) => [x + u * a - v * b + o, y + v * a + u * b + o * 1.3]; g.moveTo(...P(0, -r)); g.lineTo(...P(l - h, -r)); g.lineTo(...P(l - h, -r * 2.3)); g.lineTo(...P(l, 0)); g.lineTo(...P(l - h, r * 2.3)); g.lineTo(...P(l - h, r)); g.lineTo(...P(0, r)); g.closePath(); g.fill() }
    }
    const chu = (t, x, y, c, co = 15, can = 'center') => { g.font = `700 ${co}px -apple-system,"Segoe UI",Roboto,Arial,sans-serif`; g.textAlign = can; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(238,231,216,.92)'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y) };
    function khung(t) {
      if (bay) { const z = Math.min(1, (t - bay.t) / 900), e = z < .5 ? 2 * z * z : 1 - (2 - 2 * z) ** 2 / 2; s.p = bay.a.map((p, i) => p.map((v, j) => v + (bay.b[i][j] - v) * e)); if (z === 1) bay = null; so_(); ve() }
      if (!W) return; g.clearRect(0, 0, W, H); g.save(); g.beginPath(); g.roundRect ? g.roundRect(W * .031, H * .05, W * .938, H * .9, W * .034) : g.rect(W * .031, H * .05, W * .938, H * .9); g.clip(); const r = kc(), [q1, q2] = s.q, F = luc(q1, q2, r);
      g.lineCap = 'round';
      for (const [x, y, l, n] of HAT) { const [u, v] = E(x, y), a = Math.atan2(v, u) + n, e = Math.hypot(u, v); g.globalAlpha = Math.min(.42, .13 + e * .55); g.strokeStyle = '#6b5232'; g.lineWidth = Math.max(1, m * .045); g.beginPath(); g.moveTo(X(x - l * Math.cos(a)), Y(y - l * Math.sin(a))); g.lineTo(X(x + l * Math.cos(a)), Y(y + l * Math.sin(a))); g.stroke() } g.globalAlpha = 1;
      const ds = duong(); for (const [c, w, o] of [['rgba(60,45,25,.2)', 2.4, 1.6], ['#2f5578', 1.7, 0]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const d of ds) d.forEach(([x, y], i) => i ? g.lineTo(X(x) + o, Y(y) + o * 1.4) : g.moveTo(X(x) + o, Y(y) + o * 1.4)); g.stroke() }
      g.fillStyle = '#2f5578'; for (const d of ds) { const i = Math.min(d.length - 2, Math.max(3, Math.round(Math.min(d.length * .5, 26)))), [x, y] = d[i], [x2, y2] = d[i + 1] || d[i], a = Math.atan2(Y(y2) - Y(y), X(x2) - X(x)); if (Math.abs(x) > RONG / 2 - .5 || Math.abs(y) > CAO / 2 - .5) continue; g.save(); g.translate(X(x), Y(y)); g.rotate(a); g.beginPath(); g.moveTo(6, 0); g.lineTo(-4.5, -4.2); g.lineTo(-2.5, 0); g.lineTo(-4.5, 4.2); g.fill(); g.restore() } g.restore();
      const [A, B] = s.p, ux = (B[0] - A[0]) / r, uy = (B[1] - A[1]) / r, hut = q1 * q2 < 0 ? 1 : -1, dai = Math.min(W * .3, Math.max(20, 1.55 * m * Math.sqrt(F / F1)));
      const kich = BK * 2 * 2.6 / 1.32 * m; s.p.forEach((p, i) => { const a = bi[Math.sign(s.q[i])]; if (a.complete && a.naturalWidth) g.drawImage(a, X(p[0]) - kich / 2, Y(p[1]) - kich / 2, kich, kich) });
      const du = r * m - 2 * BK * m, L = hut > 0 ? Math.min(dai, Math.max(9, du / 2 - 3)) : dai, chat = hut > 0 && dai > du / 2 - 3; // hút mà chỗ giữa chật thì vẽ mũi tên lệch lên trên cho đủ dài
      const lech = chat ? (BK + .38) * m : 0, nx = uy * lech * (ux < 0 ? 1 : -1) * -1, ny = ux * lech * (ux < 0 ? 1 : -1) * -1, LL = chat ? dai : L;
      for (const [p, d] of [[A, 1], [B, -1]]) { const x0 = X(p[0]) + (chat ? nx : ux * d * hut * BK * m), y0 = Y(p[1]) + (chat ? ny : -uy * d * hut * BK * m); mui(x0, y0, ux * d * hut * LL, -uy * d * hut * LL, '#a8431f') }
      s.p.forEach((p, i) => { const sat = Math.abs(A[0] - B[0]) < 5 && Math.abs(A[1] - B[1]) < 2, trai = p[0] < s.p[1 - i][0] || (p[0] === s.p[1 - i][0] && !i), y = Y(p[1]) - BK * m - 9; chu((i ? 'q₂' : 'q₁') + (sau ? ` = ${s.q[i] > 0 ? '+' : '−'}${Math.abs(s.q[i])}` : ''), X(p[0]) + (sat ? (trai ? 10 : -10) : 0), y < 26 ? Y(p[1]) + BK * m + 20 : y, '#1d3550', 15, sat ? (trai ? 'right' : 'left') : 'center') });
      const gx = X((A[0] + B[0]) / 2), gy = Y((A[1] + B[1]) / 2); chu(`r = ${r.toFixed(1).replace('.', ',').replace(',0', '')} cm`, Math.max(52, Math.min(W - 52, gx)), Math.min(H - 12, Math.max(Y(A[1]), Y(B[1])) + BK * m + (chat ? 48 : 28)), '#5a4526', 15);
    }
    function so_() {
      const r = kc(), [q1, q2] = s.q, F = luc(q1, q2, r), n = { q1, q2, r }; for (const [i, v] of Object.entries(n)) { const e = $(`[name=${i}]`); if (+e.value !== +v.toFixed(1)) e.value = v; e.previousElementSibling.textContent = i === 'r' ? r.toFixed(1).replace('.', ',') + ' cm' : `${v > 0 ? '+' : '−'}${Math.abs(v)}·10⁻⁸ C` }
      if (!sau) return; const l = F / F1, ls = Math.abs(l - 1) < .005 ? 'bằng lúc đầu' : l >= 1 ? `gấp ${+l.toFixed(2)} lần lúc đầu` : `bằng ${+l.toFixed(2)} lần lúc đầu`; const T = `F = \\dfrac{9\\cdot10^9\\cdot${Math.abs(q1)}\\cdot10^{-8}\\cdot${Math.abs(q2)}\\cdot10^{-8}}{${(r / 100).toFixed(3).replace(/0$/, '').replace('.', '{,}')}^2}`;
      $('.t-ly-so').innerHTML = `<b>${q1 * q2 < 0 ? 'Hút nhau' : 'Đẩy nhau'}, $F = ${tex(F)}\\text{ N}$</b><br>$${T}$<br>${ls.replace('.', ',')}`; CORE.typesetMath($('.t-ly-so')); doThi(r, F, Math.abs(q1 * q2));
    }
    const CORE = WAVE_CORE;
    function doThi(r, F, qq) {
      const w = dt.clientWidth, h = dt.clientHeight, p = Math.min(2, devicePixelRatio || 1); if (!w) return; if (dt.width !== w * p) { dt.width = w * p; dt.height = h * p } g2.setTransform(p, 0, 0, p, 0, 0); g2.clearRect(0, 0, w, h); const cs = getComputedStyle(host), mau = cs.getPropertyValue('--ink'), mo = cs.getPropertyValue('--ink-muted'), x0 = 34, y0 = h - 24, xx = v => x0 + (v - 0) * (w - x0 - 40) / 11.5, max = luc(1, qq, 2.6), yy = f => y0 - Math.min(1.12, f / max) * (y0 - 20);
      g2.strokeStyle = mo; g2.lineWidth = 1.3; g2.beginPath(); g2.moveTo(x0, 6); g2.lineTo(x0, y0); g2.lineTo(w - 8, y0); g2.stroke(); g2.fillStyle = mo; g2.font = '600 13px sans-serif'; g2.fillText('F', x0 - 18, 16); g2.textAlign = 'right'; g2.fillText('r (cm)', w - 6, y0 + 18); g2.textAlign = 'center'; for (const v of [3, 6, 9]) { g2.fillText(v, xx(v), y0 + 18); g2.fillRect(xx(v) - .6, y0 - 4, 1.2, 4) } g2.textAlign = 'left';
      g2.save(); g2.beginPath(); g2.rect(x0, 4, w, y0 - 4); g2.clip(); g2.strokeStyle = '#a8431f'; g2.lineWidth = 2.6; g2.beginPath(); for (let v = 1.6; v <= 11.4; v += .08) g2.lineTo(xx(v), y0 - luc(1, qq, v) / max * (y0 - 20)); g2.stroke(); g2.restore();
      g2.setLineDash([4, 4]); g2.strokeStyle = mo; g2.lineWidth = 1.2; g2.beginPath(); g2.moveTo(x0, yy(F)); g2.lineTo(xx(r), yy(F)); g2.lineTo(xx(r), y0); g2.stroke(); g2.setLineDash([]); g2.fillStyle = mau; g2.beginPath(); g2.arc(xx(r), yy(F), 5.5, 0, 7); g2.fill();
    }
    const datR = r => { const c = kc(), a = [(s.p[0][0] + s.p[1][0]) / 2, (s.p[0][1] + s.p[1][1]) / 2], u = [(s.p[1][0] - s.p[0][0]) / c, (s.p[1][1] - s.p[0][1]) / c], x = RONG / 2 - .95, y = CAO / 2 - .95; let q = [-1, 1].map(d => [a[0] + d * u[0] * r / 2, a[1] + d * u[1] * r / 2]); if (q.some(p => Math.abs(p[0]) > x || Math.abs(p[1]) > y)) q = [[-r / 2, 0], [r / 2, 0]]; s.p = q };
    host.addEventListener('input', e => { const n = e.target.name, v = +e.target.value; bay = null; if (n === 'r') datR(v); else { const i = +n[1] - 1; s.q[i] = v || (s.q[i] > 0 ? -1 : 1); e.target.value = s.q[i] } so_(); ve() });
    // kéo bi: không cho chồng lên nhau, không ra khỏi khay
    const gan = e => { const b = khay.getBoundingClientRect(), x = (e.clientX - b.left - W / 2) / m, y = -(e.clientY - b.top - H / 2) / m, d = s.p.map(p => Math.hypot(p[0] - x, p[1] - y)), i = d[0] < d[1] ? 0 : 1; return [x, y, d[i] < Math.max(1.05, 30 / m) ? i : -1] }; let lx = 0, ly = 0;
    khay.addEventListener('pointerdown', e => { const [x, y, i] = gan(e); if (i < 0) return; nut = i; bay = null; lx = s.p[i][0] - x; ly = s.p[i][1] - y; try { khay.setPointerCapture(e.pointerId) } catch { } khay.classList.add('dang-keo') });
    khay.addEventListener('pointermove', e => { const [x, y, i] = gan(e); if (nut < 0) return void khay.classList.toggle('tren', i >= 0); let a = Math.max(-RONG / 2 + .95, Math.min(RONG / 2 - .95, x + lx)), b = Math.max(-CAO / 2 + .95, Math.min(CAO / 2 - .95, y + ly)); const o = s.p[1 - nut], d = Math.hypot(a - o[0], b - o[1]) || 1e-6; if (d < 2) { a = o[0] + (a - o[0]) * 2 / d; b = o[1] + (b - o[1]) * 2 / d } s.p[nut] = [a, b]; so_(); ve() });
    for (const n of ['pointerup', 'pointercancel']) khay.addEventListener(n, () => { nut = -1; khay.classList.remove('dang-keo') });
    new ResizeObserver(() => { const w = khay.clientWidth, h = khay.clientHeight; if (!w) return; const p = Math.min(2, devicePixelRatio || 1); W = w; H = h; m = W / RONG; cv.width = w * p; cv.height = h * p; g.setTransform(p, 0, 0, p, 0, 0); khung(0); so_() }).observe(host);
    new MutationObserver(so_).observe(D.documentElement, { attributeFilter: ['data-theme'] });
    return { host, s, F: () => luc(...s.q, kc()), kc, duong,
      sau(v) { sau = v; $('.t-ly-sau').hidden = !v; $('.t-ly-chu').textContent = v ? 'Kéo viên bi trong khay hoặc dùng ba thanh trượt. Mũi tên vẽ theo căn bậc hai của lực để vừa khung.' : 'Kéo thử hai viên bi. Trả lời xong sẽ hiện số của lực và chỗ đổi độ lớn, đổi dấu.'; so_(); ve() },
      dat([a, b, r]) { s.q = [a, b]; const den_ = [[-r / 2, 0], [r / 2, 0]]; if (nhe) s.p = den_; else bay = { t: performance.now(), a: s.p.map(p => [...p]), b: den_ }; so_(); ve() } };
  }

  addEventListener('DOMContentLoaded', () => {
    const goc = D.querySelector('#focus-main'); let K;
    const gan = () => {
      const c = goc.querySelector('.question-card'); if (!c || c.querySelector('.t-ly')) return; const l = c.querySelector('.solution-body'); for (const n of c.querySelectorAll('span')) if (/ · Tr\.0$/.test(n.textContent) && !n.children.length) n.textContent = 'Câu mẫu học kì II';
      if (!K) { const h = dung(), hop = D.createElement('div'); hop.className = 't-m-hop'; const b = MAU.buoc(BUOC.map(x => ({ ten: x.ten, html: x.html.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') })), i => { h.dat(BUOC[i].st); WAVE_CORE.typesetMath(b.host) }); hop.append(h.host); h.host.querySelector('.t-ly-khay').after(b.host); K = { h, b, hop }; window.LYMAU = K }
      K.b.host.hidden = !l; K.hop.classList.toggle('co-buoc', !!l);
      if (l) { l.hidden = true; l.before(K.hop); if (!K.da) { K.da = 1; K.h.sau(true); K.b.mo(0); requestAnimationFrame(() => K.hop.closest('.question-card')?.querySelector('.verdict-banner,.solution-card').scrollIntoView({ block: 'start', behavior: nhe ? 'auto' : 'smooth' })) } } else { K.da = 0; c.querySelector('.q-stem').after(K.hop); K.h.sau(false) }
    };
    new MutationObserver(gan).observe(goc, { childList: true, subtree: true }); gan();
  });
})();
