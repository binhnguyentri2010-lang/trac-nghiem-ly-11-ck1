// Lời giải từng bước gắn với hình, thử trên 4 câu Lý. Chữ và số lấy từ lời giải đang có của từng câu; kiembuoc.js tính lại.
// ve(g, w, h, t, b, ho): b.i = bước đang mở, b.q = 0..1 lúc hình đang tô, ho = { C, chu, m }
(() => {
  const TAU = Math.PI * 2, mo = (g, w, h, a) => { g.fillStyle = `rgba(10,22,38,${a})`; g.fillRect(0, 0, w, h) };
  const doan = (g, m, r, ...d) => { g.strokeStyle = m; g.lineWidth = r; g.beginPath(); d.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.lineWidth = 1 };
  // thước ngang từ x1 tới x2, chạy dần theo q
  const thuoc = (g, m, x1, x2, y, q = 1, r = 2) => { const x = x1 + (x2 - x1) * q; doan(g, m, r, [x1, y - 5], [x1, y + 5]); doan(g, m, r, [x1, y], [x, y]); if (q === 1) doan(g, m, r, [x2, y - 5], [x2, y + 5]) };
  const cham = (g, m, x, y, r) => { g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill() };
  const tung = (q, i, n) => Math.max(0, Math.min(1, q * n - i)); // phần thứ i trong n phần, lần lượt

  window.BUOC_LY = {
    'bai-12-mcq-023': {
      so: { n: 5, dai: 4.8, k: 3 },
      buoc: [
        ['Tìm khoảng vân', '5 vân sáng liên tiếp có 4 khoảng vân ở giữa: $4i = 4{,}8\\text{ mm}$, nên||$i = \\dfrac{4{,}8}{4} = 1{,}2\\text{ mm}$.'],
        ['Đếm từ vân trung tâm ra', 'Vân sáng bậc 3 cách vân trung tâm đúng 3 khoảng vân:||$3i = 3 \\cdot 1{,}2 = 3{,}6\\text{ mm}$.'],
        ['Lấy cả hai bên', 'Bên trái và bên phải vân trung tâm đều có vân bậc 3, nên||$x = \\pm 3{,}6\\text{ mm}$. Chọn **C**.']],
      ve(g, w, h, t, { i, q }, { C, chu }) {
        const s = w / 9, X = x => w / 2 + x * s, yR = h - 34, y1 = 8, y2 = yR - 26, giu = [[-2, -1, 0, 1, 2], [0, 1, 2, 3], [-3, 3]][i];
        // làm mờ mọi chỗ trừ các vân đang nói tới
        g.fillStyle = 'rgba(5,11,19,.8)'; let x = 0; for (const k of giu) { const a = X((k - .42) * 1.2); g.fillRect(x, y1, a - x, y2 - y1); x = X((k + .42) * 1.2) } g.fillRect(x, y1, w - x, y2 - y1);
        const y = (y1 + y2) / 2;
        if (i === 0) for (let k = 0; k < 4; k++) { const z = tung(q, k, 4); if (z) { thuoc(g, '#fff', X((k - 2) * 1.2), X((k - 1) * 1.2), y, z); if (z === 1) chu(g, 'i', X((k - 1.5) * 1.2), y - 9, '#fff', 'center', 700, 1) } }
        if (i === 1) for (let k = 0; k < 3; k++) { const z = tung(q, k, 3), a = X(k * 1.2), b = X((k + 1) * 1.2), r = (b - a) / 2; if (z) { g.strokeStyle = '#fff'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(a + r, y + 14, r, 26, 0, Math.PI, Math.PI * (1 + z)); g.stroke(); g.lineWidth = 1; if (z === 1) chu(g, String(k + 1), a + r, y - 18, '#fff', 'center', 700, 1) } }
        if (i === 2) for (const z of [-1, 1]) { thuoc(g, '#fff', X(0), X(z * 3.6), y, q); if (q === 1) chu(g, (z < 0 ? '−' : '+') + '3,6 mm', X(z * 1.8), y - 10, '#fff', 'center', 700, 1) }
      }
    },
    'bai-12-mcq-014': {
      so: { d1: 30, d2: 25.5, xen: 2, v: 24 },
      buoc: [
        ['Đếm dãy để biết bậc của M', 'Đường trung trực là dãy $k = 0$. Giữa nó và $M$ có 2 dãy khác là $k = 1$ và $k = 2$, nên $M$ nằm trên dãy $k = 3$.'],
        ['Tính bước sóng', '$M$ là cực đại bậc 3 nên $|d_1 - d_2| = 3\\lambda$.||$30 - 25{,}5 = 4{,}5\\text{ cm}$, nên||$\\lambda = \\dfrac{4{,}5}{3} = 1{,}5\\text{ cm}$.'],
        ['Tính tần số', 'Hai ngọn sóng cách nhau $\\lambda$ và chạy đi với tốc độ $v$, nên||$f = \\dfrac{v}{\\lambda} = \\dfrac{24}{1{,}5} = 16\\text{ Hz}$. Chọn **B**.']],
      ve(g, w, h, t, { i, q }, { C, chu, m }) {
        const e = m.xem(), c = 6, l = 1.5, M = m.M, P = (x, y) => [e.X(x), e.Y(y)], A = P(-c, 0), B = P(c, 0), N = P(M[0], M[1]); mo(g, w, h, i === 2 ? .3 : .5);
        const day = (k, mau, r, z = 1) => { const a = k * l / 2, b = Math.sqrt(c * c - a * a), d = []; for (let u = 0; u <= 3.2 * z; u += .08) d.push(P(a * Math.cosh(u), k ? b * Math.sinh(u) : u * 14)); if (d.length > 1) doan(g, mau, r, ...d) };
        const diem = () => { for (const [z, n] of [[A, 'A'], [B, 'B']]) { cham(g, '#fff', ...z, 5); chu(g, n, z[0], z[1] + 19, '#fff', 'center', 700, 1) } cham(g, '#fff', ...N, 6.5); chu(g, 'M', N[0] + (N[0] > w - 40 ? -20 : 20), N[1] + 5, '#fff', 'center', 700, 1) };
        if (i === 0) for (let k = 0; k <= 3; k++) { const z = tung(q, k, 4), mau = k === 3 ? C.luc : k ? C.dong : '#fff'; if (!z) continue; day(k, mau, 3, z); const yk = M[1] * .74, a = k * l / 2, xk = k ? a * Math.sqrt(1 + yk * yk / (c * c - a * a)) : 0; if (z === 1) { const [x, y] = P(xk, yk); cham(g, '#0f2034', x, y, 9.5); chu(g, String(k), x, y + 4.5, mau, 'center', 700) } }
        if (i === 1) { // trên MA lấy một đoạn bằng MB, phần dư là hiệu đường đi
          const ty = 25.5 / 30, D = [N[0] + (A[0] - N[0]) * ty, N[1] + (A[1] - N[1]) * ty], a = Math.min(1, q * 2), z = Math.max(0, q * 2 - 1), noi = (p1, p2, u) => [p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u];
          doan(g, C.dong, 3, N, noi(N, B, a)); doan(g, C.dong, 3, N, noi(N, D, a)); if (z) doan(g, C.luc, 5, D, noi(D, A, z));
          if (q === 1) { const gx = (A[1] - D[1]), gy = -(A[0] - D[0]), n = Math.hypot(gx, gy) / 7; for (let k = 0; k <= 3; k++) { const u = noi(D, A, k / 3); doan(g, '#fff', 2, [u[0] - gx / n, u[1] - gy / n], [u[0] + gx / n, u[1] + gy / n]) } const u = noi(D, A, .5); chu(g, '3λ = 4,5 cm', u[0] - 12, u[1] - 8, C.luc, 'right', 700, 1); const v = noi(N, B, .5), v2 = noi(N, D, .5); chu(g, '25,5', v[0] + 8, v[1] + 4, C.dong, v[0] > w - 50 ? 'right' : 'left', 700, 1); chu(g, '25,5', v2[0] - 8, v2[1] - 6, C.dong, 'right', 700, 1) }
        }
        if (i === 2) { // phóng to sóng trên mặt nước ở phía ngoài A, nơi hai sóng cùng pha
          const s = e.X(1) - e.X(0), x1 = 12, y1 = 12, rw = Math.min(190, w * .5), rh = 92, ym = y1 + 32, bs = rw * .42, pha = t * .55, u = x => 15 * Math.cos(TAU * ((x - x1) / bs + pha));
          const o = [A[0] - 3.2 * l * s, A[1] - 9, 2.7 * l * s, 18]; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.strokeRect(...o); g.globalAlpha = .6; doan(g, '#fff', 1, [o[0], o[1]], [x1, y1 + rh]); doan(g, '#fff', 1, [o[0] + o[2], o[1]], [x1 + rw, y1 + rh]); g.globalAlpha = 1;
          g.fillStyle = '#0c1a2b'; g.fillRect(x1, y1, rw, rh); g.strokeStyle = '#fff8'; g.strokeRect(x1, y1, rw, rh); g.save(); g.beginPath(); g.rect(x1, y1, rw, rh); g.clip(); const d = []; for (let x = x1; x <= x1 + rw; x += 2) d.push([x, ym - u(x)]); doan(g, C.song, 2.6, ...d);
          const dd = x1 + bs * (1 - pha % 1) + rw * .02; for (const x of [dd, dd + bs]) cham(g, C.luc, x - rw * .02, ym - 15, 4.5); thuoc(g, C.luc, dd - rw * .02, dd - rw * .02 + bs * q, ym + 28); g.restore(); chu(g, 'λ = 1,5 cm', x1 + rw / 2, y1 + rh - 10, C.luc, 'center', 700)
        }
        diem();
      }
    },
    'bai-13-mcq-053': {
      so: { L: 80, bung: 4, f: 50 },
      buoc: [
        ['Đếm bụng sóng', 'Dây có 4 bụng, mỗi bó sóng dài nửa bước sóng, nên||$AB = 4 \\cdot \\dfrac{\\lambda}{2} = 2\\lambda$.'],
        ['Tính bước sóng', '$2\\lambda = 80\\text{ cm}$, nên $\\lambda = 40\\text{ cm} = 0{,}4\\text{ m}$. Một bước sóng ôm trọn 2 bó.'],
        ['Tính tốc độ', 'Sau mỗi chu kì, sóng đi thêm một bước sóng, một giây có 50 chu kì:||$v = \\lambda f = 0{,}4 \\cdot 50 = 20\\text{ m/s}$. Chọn **C**.']],
      ve(g, w, h, t, { i, q }, { C, chu }) {
        const s = (w - 44) / 96, X = x => 22 + x * s, y0 = h * .47, hh = h * .33, bo = (k, mau) => { g.fillStyle = mau; g.beginPath(); for (let x = 0; x <= 20; x += .5) g.lineTo(X(k * 20 + x), y0 - hh * Math.sin(Math.PI * x / 20)); for (let x = 20; x >= 0; x -= .5) g.lineTo(X(k * 20 + x), y0 + hh * Math.sin(Math.PI * x / 20)); g.fill() };
        const day = y0 + hh + 12;
        g.fillStyle = C.nen; g.fillRect(0, h - 22, w, 22); if (i) g.fillRect(0, y0 + hh + 5, w, 14);
        if (i === 0) for (let k = 0; k < 4; k++) { const z = tung(q, k, 4); if (z) { bo(k, `rgba(127,214,176,${.28 * z})`); cham(g, '#0f2034cc', X(k * 20 + 10), y0, 12); chu(g, String(k + 1), X(k * 20 + 10), y0 + 4.5, C.luc, 'center', 700) } }
        if (i === 0 && q === 1) chu(g, '4 bó, mỗi bó dài λ : 2', X(40), h - 6, C.sang, 'center', 700);
        if (i === 1) { for (const k of [0, 1]) { const z = tung(q, k, 2), mau = k ? C.dong : C.luc; if (z) { bo(2 * k, mau + '38'); bo(2 * k + 1, mau + '38'); thuoc(g, mau, X(40 * k), X(40 * k + 40), day, z); if (z === 1) chu(g, 'λ = 40 cm', X(40 * k + 20), day + 17, mau, 'center', 700) } } }
        if (i === 2) { const z = t * .55 % 1, x = X(z * 40); bo(0, C.luc + '30'); bo(1, C.luc + '30'); thuoc(g, C.luc, X(0), X(40), day); cham(g, '#fff', x, day, 5.5); chu(g, 'một chu kì đi được một λ', X(0), day + 18, C.sang, 'left', 700) }
      }
    },
    'bai-8-mcq-014': {
      so: { l: 4, d: 5 }, dung: [0, 0, 1],
      buoc: [
        ['Đo MN bằng λ', '$\\dfrac{MN}{\\lambda} = \\dfrac{5}{4}$: từ $M$ tới $N$ có một bước sóng, rồi thêm một phần tư bước sóng.'],
        ['Đổi ra độ lệch pha', '$\\Delta\\varphi = \\dfrac{2\\pi d}{\\lambda} = \\dfrac{2\\pi \\cdot 5}{4}$||$= \\dfrac{5\\pi}{2} = 2\\pi + \\dfrac{\\pi}{2}$.||Trên vòng tròn, đi hết một vòng rồi thêm một góc vuông.'],
        ['Kết luận', 'Một vòng $2\\pi$ không làm khác gì, chỉ còn lệch $\\dfrac{\\pi}{2}$. Lúc $M$ lên cao nhất thì $N$ đang ở vị trí cân bằng: hai điểm vuông pha. Chọn **C**.']],
      ve(g, w, h, t, { i, q }, { C, chu }) {
        const s = w / 10.4, x0 = w * .07, X = x => x0 + x * s, y0 = h * .5, A = h * .24, yb = h - 24;
        if (i === 0) { const a = Math.min(1, q * 1.25), z = Math.max(0, q * 5 - 4); thuoc(g, C.dong, X(0), X(4), yb, a, 3); chu(g, 'λ', X(2), yb + 16, C.dong, 'center', 700); if (z) { thuoc(g, C.luc, X(4), X(5), yb, z, 3); chu(g, 'thêm λ : 4', X(4) + 2, yb + 16, C.luc, 'left', 700) } }
        if (i === 1) { mo(g, w, h, .86); const r = Math.min(66, h * .36), x = w * .36, y = h * .5, dau = -Math.PI / 2, goc = q * 2.5 * Math.PI, vong = r * .62; g.strokeStyle = 'rgba(169,201,232,.4)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
          doan(g, C.dong, 3, [x, y], [x, y - r]); chu(g, 'M', x, y - r - 7, C.dong, 'center', 700); g.lineWidth = 3; g.strokeStyle = C.dong; g.beginPath(); g.arc(x, y, vong, dau, dau - Math.min(goc, TAU), true); g.stroke(); if (goc > TAU) { g.strokeStyle = C.luc; g.lineWidth = 5; g.beginPath(); g.arc(x, y, vong - 11, dau, dau - (goc - TAU), true); g.stroke() } g.lineWidth = 1;
          const n = [x - r * Math.sin(goc), y - r * Math.cos(goc)]; doan(g, C.luc, 3, [x, y], n); chu(g, 'N', x - (r + 13) * Math.sin(goc), y - (r + 10) * Math.cos(goc) + 5, C.luc, 'center', 700); chu(g, 'một vòng 2π', w * .62, y - 6, C.dong, 'left', 700); if (goc > TAU) chu(g, 'thêm π : 2', w * .62, y + 18, C.luc, 'left', 700) }
        if (i === 2) { doan(g, C.dong, 2.5, [X(0), y0], [X(0), y0 - A * q]); g.setLineDash([5, 4]); doan(g, C.luc, 1.6, [X(0), y0], [w, y0]); g.setLineDash([]); chu(g, 'M ở trên cùng', X(0) - 4, yb + 4, C.dong, 'left', 700); chu(g, 'N ngang vị trí cân bằng', Math.min(X(5) - 30, w - 160), yb + 4, C.luc, 'left', 700); cham(g, C.dong, X(0), y0 - A, 7.5); cham(g, C.luc, X(5), y0, 7.5) }
      }
    }
  };
})();
