// catty-terrain.js - It's Time To Get Catty! terrestrial atlas (v4.86)
// One tall countryside per sector (800 x 2048, about 34 seconds of scroll), not a 256px
// wallpaper tile: an overhead photograph or one of the game's own terrain sheets under a
// meandering river with tributaries and oxbows, a road that bends with the land and
// bridges the river, branch roads and dirt tracks. Early sectors keep a natural aerial
// palette; only deep sectors (earth < 0.5) go abstract and geometric on the way to space.
// Paths are periodic top-to-bottom, so the TileSprite loop has no seam, and the same
// polylines drive convoys, boats, folk itineraries and ground-target placement.
(function (g) {
  const AW = 800, AH = 2048;

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, n) => ((v % n) + n) % n;

  // Periodic fractal centreline X(y) on a ring: midpoint displacement with x(0) == x(H),
  // then sine octaves with whole cycles per H so the wrap is exact at every scale.
  function ringLine(rnd, W, H, x0, amp, rough) {
    const N = 32;
    const xs = new Array(N + 1);
    xs[0] = x0; xs[N] = x0;
    let step = N, a = amp;
    while (step > 1) {
      const half = step / 2;
      for (let i = half; i < N; i += step) {
        const l = xs[i - half], r = xs[i + half > N ? 0 : i + half];
        xs[i] = (l + r) / 2 + (rnd() - 0.5) * a + (W * 0.5 - (l + r) / 2) * 0.015;
      }
      a *= rough; step = half;
    }
    xs[N] = xs[0];
    const waves = [];
    for (let k = 0; k < 3; k++) waves.push({ cyc: 1 + k * 2, ph: rnd() * 6.283, am: amp * 0.3 / (k + 1) });
    const at = (y) => {
      const f = mod(y, H) / H * N, i = Math.floor(f) % N, t = f - Math.floor(f);
      const s = t * t * (3 - 2 * t);
      let x = lerp(xs[i], xs[(i + 1) % N], s);
      for (const w of waves) x += Math.sin((mod(y, H) / H) * w.cyc * 6.283 + w.ph) * w.am;
      return clamp(x, 34, W - 34);
    };
    return at;
  }

  function sampleLine(at, H, dy) {
    const pts = [];
    for (let y = 0; y <= H; y += dy) pts.push([at(y), y]);
    if (pts[pts.length - 1][1] !== H) pts.push([at(H), H]);
    return pts;
  }

  // Catmull-Rom through control points, sampled every ~dy px of Y travel.
  function spline(ctrl, dy) {
    if (ctrl.length < 3) return ctrl.slice();
    const pts = [];
    const P = (i) => ctrl[clamp(i, 0, ctrl.length - 1)];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const span = Math.max(1, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / dy));
      for (let k = 0; k < span; k++) {
        const t = k / span, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1].slice());
    return pts;
  }

  function withArc(points) {
    const cum = [0];
    for (let i = 1; i < points.length; i++)
      cum.push(cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    return { points, cum, total: cum[cum.length - 1] || 1 };
  }

  function pointAt(path, s, wrap) {
    const pts = path.points, cum = path.cum;
    s = wrap ? mod(s, path.total) : clamp(s, 0, path.total);
    let lo = 0, hi = cum.length - 1;
    while (lo < hi - 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid; }
    const span = Math.max(1e-6, cum[hi] - cum[lo]), t = (s - cum[lo]) / span;
    const x = lerp(pts[lo][0], pts[hi][0], t), y = lerp(pts[lo][1], pts[hi][1], t);
    const dx = pts[hi][0] - pts[lo][0], dy = pts[hi][1] - pts[lo][1];
    return { x, y, angle: Math.atan2(dy, dx) };
  }

  function nearestS(path, x, y) {
    let best = 0, bd = 1e18;
    for (let i = 0; i < path.points.length; i++) {
      const d = (path.points[i][0] - x) ** 2 + (path.points[i][1] - y) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    return { s: path.cum[best], dist: Math.sqrt(bd), index: best };
  }

  const COVER_KINDS = ['grass', 'plains', 'prairie', 'savanna', 'forest', 'jungle', 'hills',
    'mountain', 'desert', 'marsh', 'swamp', 'tundra', 'flood', 'grove', 'coast'];

  function blobPts(rnd, x, y, r, jag) {
    const pts = [], steps = 14, spin = rnd() * 6.283, harm = 2 + ((rnd() * 3) | 0);
    for (let i = 0; i < steps; i++) {
      const a = spin + i / steps * 6.283;
      const rr = r * (0.72 + rnd() * jag) * (0.9 + 0.14 * Math.sin(a * harm));
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * (0.6 + rnd() * 0.3)]);
    }
    return pts;
  }

  // Pure sector plan: no canvas, no Phaser. Same numbers in the Node test and the game.
  function planSector(index, W, H, opts) {
    W = W || AW; H = H || AH; opts = opts || {};
    const rnd = rng(7331 + index * 131);
    const earth = opts.earth != null ? opts.earth : Math.max(0.12, 1 - (index - 1) / 58);
    const marks = opts.marks || 'dune';
    const meander = marks === 'crater' ? 120 : marks === 'pylon' ? 160 : 200;
    const riverAt = ringLine(rnd, W, H, W * (0.3 + rnd() * 0.3), meander, 0.58);
    const riverPts = sampleLine(riverAt, H, 16);
    const wPh = rnd() * 6.283, wBase = 17 + rnd() * 9;
    const riverW = riverPts.map(p => wBase * (0.86 + 0.22 * Math.sin(p[1] / H * Math.PI * 6 + wPh)));
    const main = withArc(riverPts); main.kind = 'main'; main.widths = riverW;
    const rivers = [main];
    const tribN = 2 + (rnd() < 0.6 ? 1 : 0);
    for (let k = 0; k < tribN; k++) {
      const side = rnd() < 0.5 ? 0 : W;
      const jy = H * (0.18 + 0.64 * ((k + rnd() * 0.7) / tribN));
      const jx = riverAt(jy), tx = riverAt(jy + 60) - jx;
      const wob = (rnd() < 0.5 ? -1 : 1) * (50 + rnd() * 60);
      const ctrl = [
        [side, jy - 420 - rnd() * 160],
        [lerp(side, jx, 0.3) + (rnd() - 0.5) * 70, jy - 300 + wob],
        [lerp(side, jx, 0.55) + (rnd() - 0.5) * 60, jy - 190 - wob * 0.7],
        [lerp(side, jx, 0.78) + (rnd() - 0.5) * 44, jy - 95 + wob * 0.35],
        [jx - tx * 0.4, jy - 24],
        [jx, jy],
      ];
      const tp = withArc(spline(ctrl, 14)); tp.kind = 'trib';
      tp.widths = tp.points.map((p, i) => 5 + 8 * (i / tp.points.length));
      rivers.push(tp);
    }
    if (marks === 'breaker' || rnd() < 0.3) {
      const sy = H * (0.55 + rnd() * 0.2), sx = riverAt(sy);
      const dirn = sx < W / 2 ? 1 : -1;
      const ctrl = [[sx, sy], [sx + dirn * 70, sy + 180], [sx + dirn * 40, sy + 420],
        [riverAt(sy + 640) + dirn * 20, sy + 640]];
      const dp = withArc(spline(ctrl, 14)); dp.kind = 'delta';
      dp.widths = dp.points.map(() => wBase * 0.55);
      rivers.push(dp);
    }
    // Roads: main N-S road on its own fractal, switchbacks in hill country.
    const roadAt0 = ringLine(rnd, W, H, W * (0.35 + rnd() * 0.3), 150, 0.54);
    let roadAt = roadAt0;
    if (marks === 'crater' || marks === 'tree') {
      const ya = H * (0.25 + rnd() * 0.2), yb = ya + 380 + rnd() * 160, cx = roadAt0((ya + yb) / 2);
      roadAt = (y) => {
        const base = roadAt0(y);
        if (y < ya || y > yb) return base;
        const t = (y - ya) / (yb - ya), tri = Math.abs(((t * 5) % 2) - 1);
        const blend = Math.sin(t * Math.PI);
        return clamp(lerp(base, cx + (tri - 0.5) * 190, blend), 30, W - 30);
      };
    }
    const roadMain = withArc(sampleLine(roadAt, H, 16)); roadMain.kind = 'main'; roadMain.width = 13;
    const roads = [roadMain];
    const branchN = 2 + (rnd() < 0.5 ? 1 : 0);
    for (let k = 0; k < branchN; k++) {
      const jy = H * (0.15 + 0.7 * ((k + rnd() * 0.6) / branchN));
      const jx = roadAt(jy), side = rnd() < 0.5 ? 0 : W;
      const ctrl = [[jx, jy], [lerp(jx, side, 0.35), jy + (rnd() - 0.5) * 150],
        [lerp(jx, side, 0.7), jy + (rnd() - 0.5) * 220], [side, jy + (rnd() - 0.5) * 260]];
      const bp = withArc(spline(ctrl, 14)); bp.kind = k === branchN - 1 ? 'track' : 'branch';
      bp.width = bp.kind === 'track' ? 7 : 10;
      roads.push(bp);
    }
    // Bridges where any road meets the main river.
    const bridges = [];
    for (const rd of roads) {
      let lastB = -999;
      for (let i = 0; i < rd.points.length; i++) {
        const p = rd.points[i], near = nearestS(main, p[0], p[1]);
        const wHalf = (main.widths[near.index] || 18) / 2;
        if (near.dist < wHalf + 7 && p[1] - lastB > 130) {
          const q = rd.points[Math.min(rd.points.length - 1, i + 2)];
          bridges.push({ x: p[0], y: p[1], angle: Math.atan2(q[1] - p[1], q[0] - p[0]), len: wHalf * 2 + 26 });
          lastB = p[1];
        }
      }
    }
    // Lakes: one by a tight bend (oxbow), others free-standing, kept off the roads.
    const lakes = [];
    let bend = null, bendScore = -1;
    for (let i = 4; i < main.points.length - 4; i++) {
      const d = Math.abs(main.points[i + 4][0] - 2 * main.points[i][0] + main.points[i - 4][0]);
      if (d > bendScore) { bendScore = d; bend = main.points[i]; }
    }
    if (bend) {
      const ox = clamp(bend[0] + (bend[0] < W / 2 ? 58 : -58), 50, W - 50);
      lakes.push({ x: ox, y: bend[1] + 30, r: 20 + rnd() * 10, oxbow: true, pts: blobPts(rnd, ox, bend[1] + 30, 24, 0.5) });
    }
    const lakeN = 1 + (rnd() < 0.6 ? 1 : 0);
    for (let k = 0; k < lakeN; k++) {
      const lx = 60 + rnd() * (W - 120), ly = rnd() * H, lr = 24 + rnd() * 22;
      lakes.push({ x: lx, y: ly, r: lr * 0.55, pts: blobPts(rnd, lx, ly, lr, 0.45) });
    }
    // Land-cover patches and the unified places list (folk, boats, ground stops).
    const covers = [];
    const coverN = 12 + ((rnd() * 5) | 0);
    for (let k = 0; k < coverN; k++) {
      const kind = COVER_KINDS[(rnd() * COVER_KINDS.length) | 0];
      const cx = rnd() * W, cy = (k + rnd()) / coverN * H, r = 90 + rnd() * 150;
      covers.push({ kind, x: cx, y: cy, r: r * 0.5, pts: blobPts(rnd, cx, cy, r, 0.55) });
    }
    const places = [];
    covers.forEach((c) => places.push({ kind: c.kind, x: c.x, y: c.y, r: Math.max(10, c.r) }));
    main.points.forEach((p, i) => { if (i % 2 === 0) places.push({ kind: 'river', x: p[0], y: p[1], r: Math.max(6, (main.widths[i] || 18) * 0.45) }); });
    roads.forEach((rd) => rd.points.forEach((p, i) => { if (i % 2 === 0) places.push({ kind: 'road', x: p[0], y: p[1], r: 7 }); }));
    lakes.forEach((l) => places.push({ kind: 'lake', x: l.x, y: mod(l.y, H), r: Math.max(9, l.r) }));
    if (marks === 'breaker') lakes.forEach((l) => places.push({ kind: 'coast', x: l.x, y: mod(l.y, H), r: Math.max(12, l.r) }));
    return { index, W, H, earth, rivers, roads, bridges, lakes, covers, places };
  }

  const COVER_COLORS = {
    grass: '#5f9e3a', plains: '#c6b15a', prairie: '#d2c27a', savanna: '#c4a04a', forest: '#2f6b32',
    jungle: '#1e7a48', hills: '#8a9a62', mountain: '#8d8478', desert: '#e0c07a', marsh: '#6a8f62',
    swamp: '#3e6a48', tundra: '#c5d0c0', flood: '#8fba72', grove: '#3f8f44', coast: '#7eb6c9',
  };
  const ALIEN = [
    { grass: '#7dffe0', water: '#6af0ff', rock: '#d8fff4' },
    { grass: '#c6ff62', water: '#6ec896', rock: '#e4ff9a' },
    { grass: '#ffb45c', water: '#ff7a48', rock: '#ffd0a8' },
    { grass: '#b49aff', water: '#7a6ae0', rock: '#ddd0ff' },
  ];
  const css = (c) => 'rgb(' + ((c >> 16) & 255) + ',' + ((c >> 8) & 255) + ',' + (c & 255) + ')';

  function strokePath(ctx, pts, widths, color) {
    ctx.save();
    ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (Array.isArray(widths)) {
      // A single bank ribbon has no overlapping round-cap beads at sample joins.
      const edge = side => pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const length = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]));
        const radius = (widths[i] || widths[0]) * 0.5 * side;
        return [p[0] - (b[1] - a[1]) / length * radius, p[1] + (b[0] - a[0]) / length * radius];
      });
      const bank = edge(1).concat(edge(-1).reverse());
      ctx.fillStyle = color; ctx.beginPath();
      bank.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.closePath(); ctx.fill();
    } else {
      ctx.lineWidth = widths; ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.stroke();
    }
    ctx.restore();
  }
  function fillBlob(ctx, pts, fill, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = fill; ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // Everything that must wrap is drawn three times: y-H, y, y+H.
  function wrapped(ctx, H, fn) {
    for (const dy of [-H, 0, H]) { ctx.save(); ctx.translate(0, dy); fn(); ctx.restore(); }
  }

  function paintAtlas(ctx, spec, opts) {
    opts = opts || {};
    const W = spec.W, H = spec.H, earth = spec.earth;
    const rnd = rng(977 + spec.index * 57);
    const skin = earth < 0.5 ? ALIEN[(spec.index - 1) % ALIEN.length] : null;
    const alienK = earth < 0.5 ? (0.5 - earth) * 1.6 : 0; // 0 terrestrial .. ~0.6 deep
    // Base: a photograph is flown the length of the atlas in one stretch (aerial land
    // tolerates the along-track stretch the way a low pass foreshortens it), with the
    // bottom cross-faded into the top so the scroll wraps with no cut line. The game's
    // own pixel sheets keep their proportions in serpentine bands instead.
    ctx.fillStyle = opts.tint != null ? css(opts.tint) : '#77875a';
    ctx.fillRect(0, 0, W, H);
    const img = opts.img;
    if (img && img.width) {
      if (opts.sheet) {
        const bands = 1, bh = H / bands;
        const sx = rnd() * Math.max(1, img.width * 0.3), sw = img.width - sx;
        const sh = Math.min(img.height, Math.max(60, sw * bh / W));
        const sy = rnd() * Math.max(1, img.height - sh);
        for (let b = 0; b < bands; b++) {
          ctx.save();
          ctx.translate(0, b * bh);
          if (b % 2) { ctx.translate(0, bh); ctx.scale(1, -1); }
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, bh);
          ctx.restore();
        }
      } else {
        // A tighter crop flies lower and stretches less (about 1.5x along-track, not 3x).
        const sw = Math.round(img.width * (0.42 + rnd() * 0.12));
        const sx = rnd() * Math.max(1, img.width - sw);
        ctx.drawImage(img, sx, 0, sw, img.height, 0, 0, W, H);
        const fade = 320;
        const strip = document.createElement('canvas'); strip.width = W; strip.height = fade;
        const sg = strip.getContext('2d');
        sg.drawImage(ctx.canvas, 0, 0, W, fade, 0, 0, W, fade);
        const gr = sg.createLinearGradient(0, 0, 0, fade);
        gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        sg.globalCompositeOperation = 'destination-out'; sg.fillStyle = gr; sg.fillRect(0, 0, W, fade);
        ctx.drawImage(strip, 0, H - fade);
      }
    }
    // Land cover: quiet on a photograph, stronger where the land is invented.
    const coverA = img ? (0.035 + alienK * 0.22) : 0.5;
    wrapped(ctx, H, () => spec.covers.forEach((c) => {
      const fill = skin && alienK > 0.25 ? skin.grass : (COVER_COLORS[c.kind] || '#6a8f62');
      fillBlob(ctx, c.pts, fill, coverA);
    }));
    const water = opts.river === 0xFF4500 ? '#a04c26' : skin ? skin.water : '#526f72';
    const lava = opts.river === 0xFF4500;
    wrapped(ctx, H, () => {
      // Wet banks first, then water, then a broken light line down the middle.
      for (const rv of spec.rivers) strokePath(ctx, rv.points, rv.widths.map((w) => w + 7), lava ? '#3a1608' : 'rgba(52,64,44,0.85)');
      for (const rv of spec.rivers) strokePath(ctx, rv.points, rv.widths, water);
      ctx.save(); ctx.globalAlpha = 0.12;
      for (const rv of spec.rivers) strokePath(ctx, rv.points, rv.widths.map((w) => Math.max(2, w * 0.3)), lava ? '#ffd060' : '#cfeaff');
      ctx.restore();
      // Sandbars on the inside of bends of the main stem.
      const main = spec.rivers[0];
      ctx.fillStyle = lava ? '#7a2c10' : '#9d9475';
      for (let i = 3; i < main.points.length - 3; i += 3) {
        const bend = main.points[i + 3][0] - 2 * main.points[i][0] + main.points[i - 3][0];
        if (Math.abs(bend) < 7) continue;
        const side = bend > 0 ? 1 : -1;
        ctx.beginPath();
        ctx.ellipse(main.points[i][0] + side * (main.widths[i] * 0.32), main.points[i][1], 3, 7, 0, 0, 6.3);
        ctx.fill();
      }
      for (const l of spec.lakes) {
        fillBlob(ctx, l.pts, lava ? '#5a1c08' : '#c9bc8e', 0.75);
        fillBlob(ctx, l.pts.map((p) => [l.x + (p[0] - l.x) * 0.93, l.y + (p[1] - l.y) * 0.93]), water, 0.95);
        fillBlob(ctx, l.pts.map((p) => [l.x + (p[0] - l.x) * 0.55 - 4, l.y + (p[1] - l.y) * 0.55 - 3]), water, 0.35);
      }
    });
    wrapped(ctx, H, () => {
      for (const rd of spec.roads) {
        const w = rd.width || 12;
        strokePath(ctx, rd.points, w + 5, 'rgba(122,102,74,0.9)'); // shoulders / verge
        strokePath(ctx, rd.points, w, rd.kind === 'track' ? '#9a7c52' : (opts.road != null && earth > 0.62 ? '#5b564e' : '#6a6459'));
        if (rd.kind === 'main') {
          ctx.save(); ctx.strokeStyle = 'rgba(214,208,182,0.45)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
          for (let s = 8; s < rd.total; s += 30) {
            const a = pointAt(rd, s, false), b = pointAt(rd, Math.min(rd.total, s + 13), false);
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
          ctx.restore();
        }
        if (rd.kind === 'track') {
          ctx.save(); ctx.strokeStyle = 'rgba(80,60,36,0.55)'; ctx.lineWidth = 1.2;
          for (const off of [-2.6, 2.6]) {
            ctx.beginPath();
            rd.points.forEach((p, i) => (i ? ctx.lineTo(p[0] + off, p[1]) : ctx.moveTo(p[0] + off, p[1])));
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      // Bridges ride over the water on the road's own heading.
      for (const b of spec.bridges) {
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.angle);
        ctx.fillStyle = 'rgba(20,16,10,0.35)'; ctx.fillRect(-b.len / 2 + 2, -9, b.len, 22);
        ctx.fillStyle = '#8a7454'; ctx.fillRect(-b.len / 2, -11, b.len, 22);
        ctx.fillStyle = '#b39a6e'; ctx.fillRect(-b.len / 2, -8, b.len, 16);
        ctx.strokeStyle = 'rgba(60,44,24,0.55)'; ctx.lineWidth = 1;
        for (let px = -b.len / 2 + 6; px < b.len / 2 - 2; px += 7) {
          ctx.beginPath(); ctx.moveTo(px, -8); ctx.lineTo(px, 8); ctx.stroke();
        }
        ctx.strokeStyle = '#3d2c18'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-b.len / 2, -10); ctx.lineTo(b.len / 2, -10);
        ctx.moveTo(-b.len / 2, 10); ctx.lineTo(b.len / 2, 10); ctx.stroke();
        ctx.restore();
      }
      // Bank trees: dark clumps shadowing the river, thinning as the world goes alien.
      const treeK = earth > 0.4 ? 1 : 0.4;
      ctx.fillStyle = skin && alienK > 0.3 ? skin.rock : 'rgba(34,74,36,0.85)';
      const main = spec.rivers[0];
      main.points.forEach((p, i) => {
        if (i % 2 || rnd() > 0.55 * treeK) return;
        const side = rnd() < 0.5 ? -1 : 1, off = (main.widths[i] || 18) / 2 + 7 + rnd() * 14;
        ctx.beginPath(); ctx.arc(p[0] + side * off, p[1] + (rnd() - 0.5) * 12, 3.5 + rnd() * 4.5, 0, 6.3); ctx.fill();
      });
    });
    // Small farms at road turnouts: muted roofs and shadows supply scale.
    // Reject water sites using the same paths that boats follow.
    if (earth > 0.5) wrapped(ctx, H, () => {
      const road = spec.roads[0];
      for (let s = 190; s < road.total; s += 340 + rnd() * 170) {
        const at = pointAt(road, s, false), side = rnd() < 0.5 ? -1 : 1;
        const x = at.x - Math.sin(at.angle) * 32 * side;
        const y = at.y + Math.cos(at.angle) * 32 * side;
        if (spec.rivers.some(rv => nearestS(rv, x, y).dist < 44)) continue;
        ctx.save(); ctx.translate(x, y); ctx.rotate(at.angle - Math.PI / 2);
        for (let i = 0; i < 3; i++) {
          const px = (i - 1) * 12, py = i % 2 * 10;
          ctx.fillStyle = 'rgba(22,29,20,0.4)'; ctx.fillRect(px + 3, py + 4, 10, 8);
          ctx.fillStyle = '#9e947d'; ctx.fillRect(px, py, 10, 8);
          ctx.fillStyle = '#746b5e'; ctx.fillRect(px, py, 5, 8);
          ctx.fillStyle = '#d0bf9e'; ctx.fillRect(px, py, 10, 1);
        }
        ctx.restore();
      }
    });
    if (opts.detail && opts.detail.width) {
      ctx.save(); ctx.globalAlpha = 0.08;
      ctx.drawImage(opts.detail, 0, 0, W, H); ctx.restore();
    }
    // Deep sectors only: alien wash and hard geometry over the natural land.
    if (alienK > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'hue';
      ctx.globalAlpha = alienK * 0.55;
      ctx.fillStyle = skin.water; ctx.fillRect(0, 0, W, H);
      ctx.restore();
      if (alienK > 0.3) {
        ctx.save();
        ctx.strokeStyle = skin.water; ctx.globalAlpha = 0.5; ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) { // straight canals: nothing on Earth runs this true
          const x = rnd() * W, y = rnd() * H;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - 0.5) * 60, y + 300 + rnd() * 300); ctx.stroke();
          ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, 26 + rnd() * 40, 0, 6.3); ctx.stroke();
        }
        ctx.restore();
      }
    }
    // Close the entire painted wrap, including road shoulders and decorations.
    // Blend opposite edge neighbourhoods toward their common boundary colour.
    // Merely pasting the first 320 rows at the bottom leaves a 320-row jump.
    try {
      const band = 64, top = ctx.getImageData(0, 0, W, band);
      const bottom = ctx.getImageData(0, H - band, W, band);
      for (let y = 0; y < band; y++) {
        const weight = (1 - y / (band - 1)) ** 2;
        for (let x = 0; x < W; x++) for (let ch = 0; ch < 3; ch++) {
          const ti = (y * W + x) * 4 + ch, bi = ((band - 1 - y) * W + x) * 4 + ch;
          const edge = (top.data[x * 4 + ch] + bottom.data[((band - 1) * W + x) * 4 + ch]) * 0.5;
          top.data[ti] += (edge - top.data[ti]) * weight;
          bottom.data[bi] += (edge - bottom.data[bi]) * weight;
        }
      }
      ctx.putImageData(top, 0, 0); ctx.putImageData(bottom, 0, H - band);
    } catch (_) { /* restricted canvas retains its original base */ }
    // Adaptive lift: brighten only as much as this ground needs (no fixed wash-out).
    try {
      const probe = document.createElement('canvas'); probe.width = 32; probe.height = 32;
      const pc = probe.getContext('2d', { willReadFrequently: true });
      pc.drawImage(ctx.canvas, 0, 0, 32, 32);
      const d = pc.getImageData(0, 0, 32, 32).data;
      let sum = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; n++; }
      const mean = sum / n, k = clamp((140 - mean) / 240, 0, 0.36);
      if (k > 0.02) {
        const img = ctx.getImageData(0, 0, W, H), dd = img.data;
        for (let i = 0; i < dd.length; i += 4) {
          dd[i] += (255 - dd[i]) * k; dd[i + 1] += (255 - dd[i + 1]) * k; dd[i + 2] += (255 - dd[i + 2]) * k;
        }
        ctx.putImageData(img, 0, 0);
      }
      spec.meanLum = Math.round(mean); spec.lift = +k.toFixed(3);
    } catch (e) { /* tainted or headless: land keeps its own light */ }
  }

  // Screen <-> atlas. The ground scrolls 1px a tick; texture point v shows at y = v - tilePositionY.
  function toScreen(scene, ax, ay) {
    const by = (scene.background1 && scene.background1.tilePositionY) || 0;
    return { x: ax, y: mod(ay - by, AH) };
  }
  function toAtlas(scene, sx, sy) {
    const by = (scene.background1 && scene.background1.tilePositionY) || 0;
    return { x: sx, y: mod(sy + by, AH) };
  }
  // Places of the given kinds whose screen Y sits in [y0, y1] right now.
  function ahead(scene, kinds, y0, y1) {
    const spec = scene._terrainSpec;
    if (!spec) return [];
    const out = [];
    for (const p of spec.places) {
      if (kinds.indexOf(p.kind) < 0) continue;
      const s = toScreen(scene, p.x, p.y);
      // Places just above the screen report a wrapped Y near AH; unwrap that band to negatives.
      const y = s.y > AH - 220 ? s.y - AH : s.y;
      if (y >= y0 && y <= y1 && s.x > 30 && s.x < AW - 30) out.push({ x: s.x, y, kind: p.kind, r: p.r, ax: p.x, ay: p.y });
    }
    return out;
  }

  // How each ground/sea job moves. Fixed works are locked to the scroll; the rest drive
  // or sail in atlas space, so the scroll carries them and their own motion adds on top.
  const MOTION = {
    aa: 'fixed', battery: 'fixed', radar: 'fixed', silo: 'fixed', fortress: 'fixed',
    castle: 'fixed', decoy: 'fixed', lid: 'fixed', blot: 'fixed', split: 'fixed',
    bunker: 'fixed', mortar: 'fixed', flare: 'fixed', sapper: 'fixed',
    convoy: 'road', crawler: 'roadPatrol', tankette: 'crossPause', digger: 'burrow',
    punt: 'riverPatrol', skiff: 'river', cutter: 'river', tender: 'anchor',
    ram: 'ram', monitor: 'anchor', launch: 'riverPatrol', barge: 'river',
    sentry: 'fixed', tractor: 'roadPatrol', depot: 'fixed', lantern: 'fixed',
    ferry: 'riverPatrol', dredge: 'anchor', sloop: 'river', ironclad: 'anchor',
  };

  function nearestPath(paths, ax, ay) {
    let best = null;
    for (const p of paths) {
      const n = nearestS(p, ax, ay);
      if (!best || n.dist < best.dist) best = { path: p, s: n.s, dist: n.dist };
    }
    return best;
  }

  function assignMotion(scene, gt, opts) {
    opts = opts || {};
    const spec = scene._terrainSpec;
    const job = gt.getData('job');
    const kind = opts.kind || MOTION[job] || 'fixed';
    gt.setData('motion', kind);
    if (kind === 'fixed' || !spec) return kind;
    const at = toAtlas(scene, gt.x, gt.y);
    const water = kind.startsWith('river') || kind === 'ram' || kind === 'anchor' || kind === 'lakeOrbit';
    const paths = water ? spec.rivers : spec.roads;
    const near = nearestPath(paths, at.x, at.y);
    const dir = opts.dir || (Math.random() < 0.5 ? 1 : -1);
    const speed = opts.speed || (water ? 14 + Math.random() * 10 : 20 + Math.random() * 12);
    gt.setData('motionPath', near.path);
    gt.setData('motionS', mod(near.s + (opts.sOff || 0), near.path.total));
    gt.setData('motionDir', dir);
    gt.setData('motionSpeed', speed);
    gt.setData('motionHome', near.s);
    gt.setData('motionRange', 150 + Math.random() * 160);
    gt.setData('motionT', Math.random() * 1000);
    if (kind === 'lakeOrbit' && spec.lakes.length) {
      const l = spec.lakes.reduce((a, b) => (Math.hypot(b.x - at.x, b.y - at.y) < Math.hypot(a.x - at.x, a.y - at.y) ? b : a));
      gt.setData('motionLake', l);
    }
    if (kind === 'crossPause' || kind === 'burrow') {
      const a = Math.random() * 6.283;
      gt.setData('motionVx', Math.cos(a) * 0.5);
      gt.setData('ax', at.x); gt.setData('ay', at.y);
      gt.setData('motionPhase', 0);
    }
    gt.setVelocity(0, 0);
    tickGround(scene, gt, scene.time ? scene.time.now : 0);
    return kind;
  }

  const angLerp = (a, b, t) => {
    let d = mod(b - a + 180, 360) - 180;
    return a + d * t;
  };

  // One tick (fixed 60 Hz) for a path-driven ground or sea target. Returns true if handled.
  function tickGround(scene, gt, t) {
    const kind = gt.getData('motion');
    if (!kind || kind === 'fixed' || !gt.active) return false;
    const path = gt.getData('motionPath');
    let dir = gt.getData('motionDir') || 1;
    const speed = (gt.getData('motionSpeed') || 18) / 60;
    let ax, ay, heading = null;
    if (kind === 'crossPause' || kind === 'burrow') {
      const phase = (gt.getData('motionPhase') || 0) + 1;
      gt.setData('motionPhase', phase);
      ax = gt.getData('ax'); ay = gt.getData('ay');
      const cycle = kind === 'burrow' ? phase % 330 : phase % 240;
      const moving = kind === 'burrow' ? cycle < 190 : cycle < 120;
      if (kind === 'burrow') gt.setData('burrowed', moving); // travels hidden, surfaces to fire
      if (moving) {
        ax += (gt.getData('motionVx') || 0.4);
        ay += 0.16;
        if (ax < 36 || ax > AW - 36) gt.setData('motionVx', -(gt.getData('motionVx') || 0.4));
        ax = clamp(ax, 30, AW - 30); ay = mod(ay, AH);
        gt.setData('ax', ax); gt.setData('ay', ay);
        heading = Math.atan2(0.16, gt.getData('motionVx') || 0.4);
      }
      if (kind === 'burrow') gt.setAlpha(moving ? 0.22 : 1);
    } else if (kind === 'lakeOrbit' && gt.getData('motionLake')) {
      const l = gt.getData('motionLake');
      const a = (gt.getData('motionT') || 0) + dir * 0.008;
      gt.setData('motionT', a);
      ax = l.x + Math.cos(a) * l.r * 1.15; ay = mod(l.y + Math.sin(a) * l.r * 0.8, AH);
      heading = a + (dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    } else if (path) {
      let s = gt.getData('motionS') || 0;
      const home = gt.getData('motionHome') || s, range = gt.getData('motionRange') || 180;
      let advance = dir * speed;
      if (kind === 'anchor') {
        const ph = ((gt.getData('motionT') || 0) + 1) % 420;
        gt.setData('motionT', ph);
        advance = ph < 200 ? dir * speed * 0.7 : 0; // sails, then rides at anchor and fires
      }
      if (kind === 'ram' && scene.player && scene.player.active) {
        const pa = toAtlas(scene, scene.player.x, scene.player.y);
        const here = pointAt(path, s, true);
        let dy = mod(pa.y - here.y + AH / 2, AH) - AH / 2;
        advance = clamp(dy * 0.02, -speed * 1.7, speed * 1.7); // chase the player's reach of river
        dir = advance >= 0 ? 1 : -1;
      }
      s = mod(s + advance, path.total);
      if (kind === 'roadPatrol' || kind === 'riverPatrol') {
        let rel = mod(s - home + path.total / 2, path.total) - path.total / 2;
        if (rel > range) { dir = -1; s = mod(home + range, path.total); }
        if (rel < -range) { dir = 1; s = mod(home - range, path.total); }
        gt.setData('motionDir', dir);
      }
      gt.setData('motionS', s);
      const at = pointAt(path, s, true), aheadPt = pointAt(path, s + dir * 6, true);
      ax = at.x; ay = mod(at.y, AH);
      heading = Math.atan2(mod(aheadPt.y - at.y + AH / 2, AH) - AH / 2, aheadPt.x - at.x);
      if (kind.startsWith('river') || kind === 'ram' || kind === 'anchor')
        ay = mod(ay + Math.sin(t / 420 + ax * 0.05) * 1.2, AH); // a boat rides, it does not glide on rails
    } else return false;
    const sp = toScreen(scene, ax, ay);
    gt.setPosition(sp.x, sp.y > AH - 220 ? sp.y - AH : sp.y);
    if (heading != null && isFinite(heading)) {
      const want = heading * 180 / Math.PI - 90; // hulls and trucks are painted bow-down
      gt.setAngle(angLerp(gt.angle || 0, want, 0.18));
    }
    const tower = gt.getData('tower');
    if (tower && tower.active) tower.setPosition(gt.x, gt.y - (gt.getData('lift') || 16));
    return true;
  }

  // A civilian day out: distinct real places, visited in order, then it starts over.
  function planItinerary(spec, seed) {
    const rnd = rng(seed >>> 0 || 1);
    const kinds = ['grass', 'plains', 'prairie', 'road', 'lake', 'forest', 'grove', 'coast', 'river'];
    const pool = spec.places.filter((p) => kinds.indexOf(p.kind) >= 0);
    const out = [];
    let guard = 0;
    while (out.length < 5 && pool.length && guard++ < 60) {
      const p = pool[(rnd() * pool.length) | 0];
      const last = out[out.length - 1];
      if (last && Math.hypot(p.x - last.x, p.y - last.y) < 90) continue;
      out.push({ x: p.x, y: p.y, kind: p.kind, r: p.r });
    }
    return out;
  }

  function selfCheck() {
    const err = [];
    const a = planSector(1, AW, AH), b = planSector(2, AW, AH), deep = planSector(48, AW, AH);
    const main = a.rivers[0].points;
    if (Math.abs(main[0][0] - main[main.length - 1][0]) > 2) err.push('river wrap');
    let maxStep = 0, bends = 0, last = 0;
    for (let i = 1; i < main.length; i++) maxStep = Math.max(maxStep, Math.abs(main[i][0] - main[i - 1][0]));
    for (let i = 2; i < main.length; i++) {
      const d = Math.sign(main[i][0] - main[i - 2][0]);
      if (d && last && d !== last) bends++;
      if (d) last = d;
    }
    if (maxStep >= 26) err.push('river jump ' + maxStep.toFixed(1));
    if (bends < 3) err.push('river bends ' + bends);
    if (!a.roads.length || !a.lakes.length) err.push('roads/lakes');
    if (!Array.isArray(a.bridges)) err.push('bridges');
    const kinds = {};
    a.places.forEach((p) => { kinds[p.kind] = 1; });
    for (const k of ['river', 'road', 'lake']) if (!kinds[k]) err.push('place ' + k);
    if (JSON.stringify(a.rivers[0].points.slice(0, 6)) === JSON.stringify(b.rivers[0].points.slice(0, 6))) err.push('sectors alike');
    if (!(a.earth > 0.9 && deep.earth < 0.4)) err.push('earth ramp');
    const jobs = g.CAT_THEATER && g.CAT_THEATER.GROUND_JOBS ? Object.keys(g.CAT_THEATER.GROUND_JOBS) : [];
    for (const j of jobs) if (!MOTION[j]) err.push('motion ' + j);
    const it = planItinerary(a, 42);
    if (it.length < 3) err.push('itinerary');
    for (let i = 1; i < it.length; i++) if (it[i].x === it[i - 1].x && it[i].y === it[i - 1].y) err.push('itinerary stall');
    const at = pointAt(a.roads[0], 100, true);
    if (!isFinite(at.x) || !isFinite(at.y) || !isFinite(at.angle)) err.push('pointAt');
    return err;
  }

  g.CATTY_TERRAIN = {
    VERSION: '5.55', AW, AH, MOTION,
    planSector, paintAtlas, pointAt, nearestS, toScreen, toAtlas, ahead,
    assignMotion, tickGround, planItinerary, selfCheck,
  };
})(typeof window !== 'undefined' ? window : globalThis);

