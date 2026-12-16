/* DAOXU — canvas scenes, navigation, sound. No dependencies. */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pointer = { x: innerWidth / 2, y: innerHeight / 2, px: innerWidth / 2, py: innerHeight / 2, seen: false };

/* ------------------------------------------------------------------ scenes */

const SCENES = {};

SCENES.hero = (st) => {
  const dust = Array.from({ length: 90 }, () => ({
    a: Math.random() * Math.PI * 2,
    r: 0.38 + Math.random() * 0.62,
    sp: (0.04 + Math.random() * 0.12) * (Math.random() < 0.5 ? -1 : 1),
    s: 0.6 + Math.random() * 1.4,
    al: 0.15 + Math.random() * 0.35,
  }));

  st.draw = (t) => {
    const { ctx, w, h } = st;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h * 0.48;
    const R = Math.min(w, h) * 0.3;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy, R * 0.15, cx, cy, R * 2.4);
    g.addColorStop(0, "rgba(200,65,43,0.17)");
    g.addColorStop(0.5, "rgba(200,65,43,0.05)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.58, 0, Math.PI * 2);
    const md = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.05, cx, cy, R * 0.62);
    md.addColorStop(0, "rgba(236,228,210,0.075)");
    md.addColorStop(0.75, "rgba(236,228,210,0.02)");
    md.addColorStop(1, "rgba(236,228,210,0)");
    ctx.fillStyle = md;
    ctx.fill();

    // the enso: a ring drawn from 600 short brush strokes, thickness breathing
    const N = 600;
    ctx.lineCap = "round";
    for (let i = 0; i < N; i++) {
      const f = i / N;
      const a = f * Math.PI * 2 + t * 0.022;
      if (Math.sin(a) > 0.945) continue; // the enso stays open where the text sits
      const wob = Math.sin(a * 3 + t * 0.22) * R * 0.014 + Math.sin(a * 9 - t * 0.4) * R * 0.005;
      const r = R + wob;
      const da = ((Math.PI * 2) / N) * 1.7;
      const x1 = cx + Math.cos(a) * r;
      const y1 = cy + Math.sin(a) * r;
      const x2 = cx + Math.cos(a + da) * (r + wob * 0.6);
      const y2 = cy + Math.sin(a + da) * (r + wob * 0.6);
      const th = Math.pow(Math.sin(f * Math.PI), 0.55);
      const lw = Math.max(0.4, th * R * 0.048 * (0.35 + 0.65 * Math.pow(Math.abs(Math.sin(a * 1.5 - t * 0.1)), 2)));
      ctx.strokeStyle = "rgba(236,228,210," + (0.07 + 0.4 * Math.pow(Math.sin(f * Math.PI), 0.8)).toFixed(3) + ")";
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    for (const d of dust) {
      const a = d.a + t * d.sp * 0.06;
      const rr = R * d.r + Math.sin(t * 0.3 + d.a * 5) * R * 0.02;
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;
      ctx.fillStyle = "rgba(236,228,210," + d.al.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(x, y, d.s, 0, Math.PI * 2);
      ctx.fill();
    }
  };
};

SCENES.tools = (st) => {
  // "The river does not know it turns the mill."
  const lines = Array.from({ length: 130 }, (_, i) => ({
    x: (i + 0.5) / 130,
    ph: rnd(0, 6.28),
    amp: rnd(0.012, 0.06),
    sp: rnd(0.35, 0.9),
  }));

  st.draw = (t) => {
    const { ctx, w, h } = st;
    ctx.clearRect(0, 0, w, h);

    // falling river
    for (const L of lines) {
      ctx.beginPath();
      for (let y = -30; y <= h + 30; y += 22) {
        const x =
          L.x * w +
          Math.sin(y * 0.0065 + t * 0.55 * L.sp + L.ph) * (h * L.amp) * (0.25 + y / h) +
          Math.sin(y * 0.02 + L.ph * 2 + t * 0.3) * 5;
        if (y === -30) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(127,169,155," + (0.07 + 0.14 * L.sp).toFixed(3) + ")";
      ctx.lineWidth = 0.7 + 0.5 * L.sp;
      ctx.stroke();
    }

    // the wheel, indifferent — only when the chapter asks for it
    if (st.name !== "water-wheel") return;
    const cx = w * (st.side === "right" ? 0.32 : 0.68);
    const cy = h * 0.5;
    const R = Math.min(w, h) * 0.25;
    const rotation = t * 0.045 + st.p.nx * 0.3;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    for (let k = 1; k <= 4; k++) {
      ctx.beginPath();
      ctx.arc(0, 0, R * (0.28 + 0.18 * k), 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(236,228,210,0.10)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * R * 0.14, Math.sin(a) * R * 0.14);
      ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
      ctx.strokeStyle = "rgba(236,228,210,0.22)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.save();
      ctx.translate(Math.cos(a) * R, Math.sin(a) * R);
      ctx.rotate(a);
      ctx.fillStyle = "rgba(127,169,155,0.5)";
      ctx.fillRect(-2, -R * 0.05, 4, R * 0.1);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(236,228,210,0.25)";
    ctx.fill();
    ctx.restore();
  };
};

SCENES.images = (st) => {
  // "Set the screen down. The room is larger than it was."
  let plate = null;
  let pw = 0;
  let ph = 0;

  st.onResize = () => {
    const scale = Math.min(st.w, st.h) * 0.62;
    pw = Math.max(160, scale * 0.78);
    ph = Math.max(200, scale * 1.0);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const off = document.createElement("canvas");
    off.width = Math.round(pw * dpr);
    off.height = Math.round(ph * dpr);
    const o = off.getContext("2d");
    o.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bg = o.createLinearGradient(0, 0, 0, ph);
    bg.addColorStop(0, "rgba(14,16,24,0.94)");
    bg.addColorStop(1, "rgba(8,9,14,0.94)");
    o.fillStyle = bg;
    o.fillRect(0, 0, pw, ph);

    // moon
    const mx = pw * 0.68;
    const my = ph * 0.28;
    const mr = Math.min(pw, ph) * 0.11;
    const mg = o.createRadialGradient(mx, my, 0, mx, my, mr * 3);
    mg.addColorStop(0, "rgba(236,228,210,0.5)");
    mg.addColorStop(0.25, "rgba(236,228,210,0.16)");
    mg.addColorStop(1, "rgba(236,228,210,0)");
    o.fillStyle = mg;
    o.beginPath();
    o.arc(mx, my, mr * 3, 0, Math.PI * 2);
    o.fill();
    o.fillStyle = "rgba(236,228,210,0.9)";
    o.beginPath();
    o.arc(mx, my, mr, 0, Math.PI * 2);
    o.fill();

    // three ridges of ink
    const layers = [
      { y: 0.55, amp: 0.09, c: "rgba(60,74,96,0.55)" },
      { y: 0.64, amp: 0.07, c: "rgba(36,46,64,0.7)" },
      { y: 0.74, amp: 0.05, c: "rgba(20,26,38,0.85)" },
    ];
    for (const L of layers) {
      o.beginPath();
      o.moveTo(0, ph);
      for (let x = 0; x <= pw; x += 4) {
        const y =
          ph * L.y +
          Math.sin(x * 0.012 + L.y * 30) * ph * L.amp +
          Math.sin(x * 0.03 + L.y * 70) * ph * L.amp * 0.4;
        o.lineTo(x, y);
      }
      o.lineTo(pw, ph);
      o.closePath();
      o.fillStyle = L.c;
      o.fill();
    }

    // water + broken reflections
    const wy = ph * 0.78;
    const wg = o.createLinearGradient(0, wy, 0, ph);
    wg.addColorStop(0, "rgba(16,20,30,0.85)");
    wg.addColorStop(1, "rgba(6,8,12,0.95)");
    o.fillStyle = wg;
    o.fillRect(0, wy, pw, ph - wy);
    for (let i = 0; i < 22; i++) {
      const yy = wy + ((i + 1) * (ph - wy)) / 24;
      o.strokeStyle = "rgba(236,228,210," + (0.04 + 0.09 * Math.random()).toFixed(3) + ")";
      o.lineWidth = 0.8;
      o.beginPath();
      o.moveTo(pw * 0.2 + Math.random() * pw * 0.1, yy);
      o.lineTo(pw * 0.8, yy);
      o.stroke();
    }

    // a frame inside the frame
    o.strokeStyle = "rgba(236,228,210,0.35)";
    o.lineWidth = 1.2;
    o.strokeRect(pw * 0.045, ph * 0.045, pw * 0.91, ph * 0.91);
    o.strokeStyle = "rgba(236,228,210,0.12)";
    o.lineWidth = 1;
    o.strokeRect(pw * 0.075, ph * 0.075, pw * 0.85, ph * 0.85);

    plate = off;
    st._pw = pw;
    st._ph = ph;
  };

  st.draw = (t) => {
    const { ctx, w, h } = st;
    ctx.clearRect(0, 0, w, h);
    if (!plate) return;
    const cx = w * (st.side === "right" ? 0.34 : 0.66) + st.p.nx * w * 0.035;
    const cy = h / 2 + st.p.ny * h * 0.03;
    const gap = st.name === "mirror-gap";
    const N = gap ? 6 : 11;
    for (let i = N - 1; i >= 0; i--) {
      const s = Math.pow(gap ? 0.62 : 0.72, i) * (gap ? 0.86 : 1);
      const rot = i * 0.05 * Math.sin(t * 0.08) + Math.sin(t * 0.12 - i * 0.4) * 0.018;
      ctx.save();
      ctx.translate(cx, cy + i * 1.5);
      ctx.rotate(rot);
      ctx.scale(s, s);
      if (i % 2) ctx.scale(-1, 1);
      ctx.globalAlpha = Math.max(0.06, 1 - i * 0.085);
      ctx.drawImage(plate, -st._pw / 2, -st._ph / 2, st._pw, st._ph);
      ctx.restore();
    }
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.35);
    g.addColorStop(0, "rgba(236,228,210,0.05)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  };
};

SCENES.news = (st) => {
  // fast tidings overtake the slow harvest
  let fast = [];
  let slow = [];
  let sparks = [];

  const reset = () => {
    fast = Array.from({ length: 120 }, () => ({
      x: rnd(-0.2, 1.2) * st.w,
      y: rnd(0, st.h),
      v: rnd(280, 1050),
      len: rnd(26, 140),
      th: rnd(0.6, 2.0),
      al: rnd(0.12, 0.5),
      red: Math.random() < 0.7,
    }));
    slow = Array.from({ length: 22 }, () => ({
      x: rnd(0, st.w),
      y: rnd(st.h * 0.1, st.h * 0.92),
      r: rnd(5, 17),
      v: rnd(8, 32),
      al: rnd(0.08, 0.2),
      ph: rnd(0, 6.28),
    }));
    sparks = [];
  };
  st.onResize = reset;

  st.onClick = (x, y) => {
    sparks.push({ x, y, r: 2, life: 1, auto: false });
  };

  st.draw = (t) => {
    const dt = Math.min(0.05, Math.max(0.001, t - (st._last || t)));
    st._last = t;
    const { ctx, w, h } = st;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // slow harvest: soft amber discs
    for (const d of slow) {
      const span = w + 120;
      const px = (((d.x - t * d.v) % span) + span) % span - 60;
      const y = d.y + Math.sin(t * 0.2 + d.ph) * 6;
      const g = ctx.createRadialGradient(px, y, 0, px, y, d.r * 2.2);
      g.addColorStop(0, "rgba(201,163,94," + (d.al * 1.5).toFixed(3) + ")");
      g.addColorStop(1, "rgba(201,163,94,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, y, d.r * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // fast news: vermilion streaks
    for (const p of fast) {
      const boost = 1 + Math.max(0, st.p.nx) * 0.8;
      const span = w + 240;
      const x = (((p.x - t * p.v * boost) % span) + span) % span - 120;
      ctx.strokeStyle = p.red
        ? "rgba(207,74,50," + p.al + ")"
        : "rgba(236,228,210," + (p.al * 0.8).toFixed(3) + ")";
      ctx.lineWidth = p.th;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, p.y);
      ctx.lineTo(x + p.len, p.y);
      ctx.stroke();

      // a spark when a streak passes over the harvest
      if (Math.random() < 0.018) {
        for (const d of slow) {
          if (Math.abs(d.y - p.y) < d.r + 6) {
            if (sparks.length < 40) sparks.push({ x, y: p.y, r: 2, life: 1, auto: false });
            break;
          }
        }
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.r += 90 * dt;
      s.life -= dt * 0.75;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = "rgba(236,228,210," + (s.life * 0.35).toFixed(3) + ")";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  };
};

SCENES.names = (st) => {
  // "Name the sea, and you have lost the water."
  let parts = [];

  st.onResize = () => {
    const size = Math.round(Math.max(120, Math.min(st.w, st.h) * 0.56));
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const o = off.getContext("2d");
    o.fillStyle = "#fff";
    o.textAlign = "center";
    o.textBaseline = "middle";
    o.font = size * 0.8 + 'px "Ma Shan Zheng", "Noto Serif SC", serif';
    o.fillText(st.glyph || "名", size / 2, size / 2 + size * 0.02);
    let data;
    try {
      data = o.getImageData(0, 0, size, size).data;
    } catch (e) {
      data = null;
    }
    const pts = [];
    if (data) {
      const step = size > 520 ? 4 : 3;
      for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
          if (data[(y * size + x) * 4 + 3] > 128) pts.push([x, y]);
        }
      }
    }
    const cx = st.w * (st.side === "right" ? 0.31 : 0.69);
    const cy = st.h / 2;
    parts = pts.map(([x, y]) => {
      const hx = cx + (x - size / 2);
      const hy = cy + (y - size / 2);
      return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, s: rnd(1.0, 2.4), red: Math.random() < 0.08, ph: rnd(0, 6.28) };
    });
  };

  st.onClick = () => {
    for (const p of parts) {
      const a = rnd(0, Math.PI * 2);
      const sp = rnd(60, 520);
      p.vx += Math.cos(a) * sp;
      p.vy += Math.sin(a) * sp - 120;
    }
  };

  st.draw = (t) => {
    const dt = Math.min(0.05, Math.max(0.001, t - (st._last || t)));
    st._last = t;
    const { ctx, w, h } = st;
    ctx.clearRect(0, 0, w, h);
    const px = st.p.inside ? st.p.x : -9999;
    const py = st.p.inside ? st.p.y : -9999;

    for (const p of parts) {
      const k = 26;
      p.vx += (p.hx - p.x) * k * dt;
      p.vy += (p.hy - p.y) * k * dt;
      p.vx += Math.sin(t * 0.6 + p.ph) * 4.5 * dt;
      p.vy += Math.cos(t * 0.5 + p.ph) * 4.5 * dt;

      if (px > -9000) {
        const dx = p.x - px;
        const dy = p.y - py;
        const d2 = dx * dx + dy * dy;
        const R = 150;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) + 0.001;
          const f = (1 - d / R) * 1600;
          p.vx += (dx / d) * f * dt;
          p.vy += (dy / d) * f * dt;
        }
      }
      const damp = Math.pow(0.06, dt);
      p.vx *= damp;
      p.vy *= damp;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (const p of parts) {
      ctx.fillStyle = p.red ? "rgba(200,65,43,0.85)" : "rgba(236,228,210,0.62)";
      ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
  };
};

SCENES.rest = (st) => {
  // "Water does not rest, yet it is never tired."
  let ripples = [];
  let stars = [];
  let next = 0;

  st.onResize = () => {
    stars = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.75,
      r: rnd(0.4, 1.4),
      a: rnd(0.06, 0.3),
      sp: rnd(0.2, 1.0),
      ph: rnd(0, 6.28),
    }));
    ripples = [];
  };

  st.onClick = (x, y) => {
    ripples.push({ x, y, r: 0, life: 1, auto: false });
  };

  st.draw = (t) => {
    const dt = Math.min(0.05, Math.max(0.001, t - (st._last || t)));
    st._last = t;
    const { ctx, w, h } = st;
    ctx.clearRect(0, 0, w, h);

    for (const s of stars) {
      const a = 0.03 + s.a * 0.5 * (0.6 + 0.4 * Math.sin(t * 0.4 * s.sp + s.ph));
      ctx.fillStyle = "rgba(236,228,210," + a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const cx = w * 0.5;
    const cy = h * 0.42;
    const R = Math.min(w, h) * 0.3;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.9);
    g.addColorStop(0, "rgba(216,201,163,0.09)");
    g.addColorStop(0.5, "rgba(216,201,163,0.03)");
    g.addColorStop(1, "rgba(216,201,163,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.lineWidth = 1;
    for (let i = 0; i < 26; i++) {
      const ph = t * 0.36 - i * 0.33;
      const rr = R * (0.12 + i * 0.045) + Math.sin(ph) * R * 0.016;
      const al = 0.04 + 0.09 * Math.pow(Math.max(0, Math.sin(ph * 0.5 + 1)), 2);
      ctx.strokeStyle = "rgba(236,228,210," + al.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (t > next) {
      next = t + 2.8;
      if (ripples.length < 30) ripples.push({ x: cx, y: cy, r: 0, life: 1, auto: true });
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 85 * dt * (rp.auto ? 0.5 : 1);
      rp.life -= dt * 0.22 * (rp.auto ? 0.6 : 1);
      if (rp.life <= 0) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = "rgba(236,228,210," + (rp.life * 0.25).toFixed(3) + ")";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  };
};

/* ------------------------------------------------------ chapter scenes */

// registry aliases for the volume's chapter names
SCENES.water = SCENES.tools;
SCENES["water-wheel"] = SCENES.tools;
SCENES.mirror = SCENES.images;
SCENES["mirror-gap"] = SCENES.images;
SCENES.streaks = SCENES.news;
SCENES.glyph = SCENES.names;
SCENES.pond = SCENES.rest;

function hexToRgb(hex) {
  const h = (hex || "#c9a35e").replace("#", "");
  const v = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(v, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// 83 無用 / 98 種 — a tree the axe has no use for, or the tree a seed becomes
SCENES.tree = (st) => {
  const rgb = hexToRgb(st.accent);

  const branch = (ctx, x, y, len, ang, depth, t, seed) => {
    if (depth <= 0 || len < 3) return;
    const sway = Math.sin(t * 0.32 + depth * 0.6 + seed) * 0.012;
    const x2 = x + Math.cos(ang + sway) * len;
    const y2 = y + Math.sin(ang + sway) * len;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = Math.max(0.6, depth * 0.85);
    ctx.stroke();
    if (depth <= 2) {
      const a = 0.16 + 0.1 * Math.abs(Math.sin(t * 0.4 + seed));
      ctx.fillStyle = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(x2, y2, 1.3 + (depth % 2) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (depth === 1) return;
    const spread = 0.42 + 0.12 * Math.sin(seed * 3.1);
    const kids = depth <= 3 && Math.sin(seed * 4.1 + depth) > 0.74 ? 3 : 2;
    for (let i = 0; i < kids; i++) {
      const frac = kids === 2 ? (i === 0 ? -1 : 1) : i - 1;
      const na = ang + frac * spread + Math.sin(t * 0.3 + depth - 1 + seed + i * 1.7) * 0.014;
      const nl = len * (0.7 + 0.05 * Math.sin(seed * 5 + i));
      branch(ctx, x2, y2, nl, na, depth - 1, t, seed + i * 2.3 + depth * 0.7);
    }
  };

  st.draw = (t) => {
    const { ctx, w, h } = st;
    ctx.clearRect(0, 0, w, h);
    const cx = w * (st.side === "right" ? 0.32 : 0.68);
    const baseY = h * 0.87;

    // ground
    ctx.strokeStyle = "rgba(236,228,210,0.07)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w * 0.06, baseY + 2);
    ctx.bezierCurveTo(w * 0.32, baseY - 5, w * 0.68, baseY + 7, w * 0.94, baseY);
    ctx.stroke();

    // roots, thin and downward
    ctx.strokeStyle = "rgba(236,228,210,0.06)";
    for (let i = 0; i < 8; i++) {
      const rx = cx + (i - 3.5) * w * 0.011;
      const a = Math.PI / 2 + (i - 3.5) * 0.15;
      const l = h * (0.045 + (i % 3) * 0.018);
      ctx.beginPath();
      ctx.moveTo(rx, baseY);
      ctx.quadraticCurveTo(rx + Math.cos(a) * l * 0.5, baseY + l * 0.35, rx + Math.cos(a) * l, baseY + l);
      ctx.stroke();
    }

    // crown
    ctx.strokeStyle = "rgba(236,228,210,0.26)";
    ctx.lineCap = "round";
    branch(ctx, cx, baseY, h * 0.16, -Math.PI / 2, 7, t, 1.0);

    // a little wind in the air
    for (let i = 0; i < 9; i++) {
      const lx = cx + Math.sin(t * 0.1 + i * 1.9) * w * 0.13;
      const ly = baseY - h * (0.3 + 0.05 * Math.sin(t * 0.27 + i));
      ctx.fillStyle = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (0.08 + 0.06 * Math.sin(t + i)).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(lx, ly, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  };
};

// 85 客 / 88 遲 / 103 塵 — dust in the air, or dust falling (the late)
SCENES.dust = (st) => {
  let motes = [];
  st.onResize = () => {
    motes = Array.from({ length: 170 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: rnd(0.7, 2.3),
      sp: rnd(0.25, 1),
      ph: rnd(0, 6.28),
      al: rnd(0.07, 0.3),
    }));
  };

  st.draw = (t) => {
    const { ctx, w, h } = st;
    ctx.clearRect(0, 0, w, h);
    const rgb = hexToRgb(st.accent);
    const falling = st.name === "dust-fall";

    for (const m of motes) {
      let x, y;
      if (falling) {
        y = ((m.y + t * 0.012 * m.sp) % 1) * h;
        x = m.x * w + Math.sin(t * 0.35 * m.sp + m.ph) * w * 0.035;
      } else {
        x = (((m.x + t * 0.006 * m.sp) % 1) + 1) % 1 * w + Math.sin(t * 0.25 + m.ph) * w * 0.025;
        y = m.y * h + Math.cos(t * 0.2 * m.sp + m.ph) * h * 0.035;
      }
      x = ((x % w) + w) % w;
      y = ((y % h) + h) % h;
      const flick = 0.7 + 0.3 * Math.sin(t * 0.9 * m.sp + m.ph);
      const accentMote = Math.sin(m.ph * 3.3) > 0.5;
      ctx.fillStyle = accentMote
        ? "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (m.al * 1.2 * flick).toFixed(3) + ")"
        : "rgba(236,228,210," + (m.al * 0.8 * flick).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };
};

// 99 寒 / 101 山 — ridges under a moon; frost adds snow and cold air
SCENES.ridge = (st) => {
  const layers = [
    { y: 0.6, amp: 0.1, c: "rgba(24,31,42,0.92)" },
    { y: 0.69, amp: 0.078, c: "rgba(16,21,30,0.95)" },
    { y: 0.79, amp: 0.05, c: "rgba(9,11,17,1)" },
  ];
  let snow = [];
  st.onResize = () => {
    snow = Array.from({ length: 90 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: rnd(0.4, 1.5),
      sp: rnd(0.015, 0.05),
      ph: rnd(0, 6.28),
    }));
  };

  st.draw = (t) => {
    const { ctx, w, h } = st;
    ctx.clearRect(0, 0, w, h);
    const frost = st.name === "ridge-frost";

    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    sky.addColorStop(0, frost ? "rgba(120,155,180,0.07)" : "rgba(150,150,170,0.045)");
    sky.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const mx = w * (0.62 + 0.02 * Math.sin(t * 0.03));
    const my = h * 0.2;
    const mr = Math.min(w, h) * 0.055;
    const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 5);
    mg.addColorStop(0, "rgba(236,228,210,0.32)");
    mg.addColorStop(0.2, "rgba(236,228,210,0.09)");
    mg.addColorStop(1, "rgba(236,228,210,0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(236,228,210,0.75)";
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();

    let li = 0;
    for (const L of layers) {
      const shift = st.p.nx * w * 0.012 * (li + 1);
      ctx.beginPath();
      ctx.moveTo(-30, h + 20);
      for (let x = -30; x <= w + 30; x += 6) {
        const x2 = x + shift;
        const y =
          h * L.y -
          Math.sin(x2 * 0.004 + li * 2.1) * h * L.amp -
          Math.sin(x2 * 0.011 + li * 1.3) * h * L.amp * 0.35;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w + 30, h + 20);
      ctx.closePath();
      ctx.fillStyle = L.c;
      ctx.fill();
      // a lighter contour just above the fill
      ctx.strokeStyle = "rgba(" + (frost ? "150,185,205" : "236,228,210") + ",0.07)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -30; x <= w + 30; x += 8) {
        const x2 = x + shift;
        const y =
          h * L.y -
          Math.sin(x2 * 0.004 + li * 2.1) * h * L.amp -
          Math.sin(x2 * 0.011 + li * 1.3) * h * L.amp * 0.35;
        if (x === -30) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      li++;
    }

    if (frost) {
      for (const s of snow) {
        const y = ((s.y + t * s.sp) % 1) * h;
        const x = s.x * w + Math.sin(t * 0.5 + s.ph) * w * 0.015;
        ctx.fillStyle = "rgba(200,225,240," + (0.2 + 0.2 * Math.sin(t + s.ph)).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
};

// 100 火 — a hearth's embers rising
SCENES.embers = (st) => {
  let sparks = [];
  st.onResize = () => {
    sparks = Array.from({ length: 130 }, () => ({
      x: Math.random(),
      y: Math.random(),
      sp: rnd(0.04, 0.16),
      r: rnd(0.6, 2.2),
      ph: rnd(0, 6.28),
      drift: rnd(-0.5, 0.5),
    }));
  };

  st.draw = (t) => {
    const { ctx, w, h } = st;
    ctx.clearRect(0, 0, w, h);
    const gx = w * (st.side === "right" ? 0.34 : 0.66);

    const glow = ctx.createRadialGradient(gx, h * 1.02, 0, gx, h * 1.02, Math.min(w, h) * 0.58);
    glow.addColorStop(0, "rgba(224,98,60,0.22)");
    glow.addColorStop(0.45, "rgba(224,98,60,0.06)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const s of sparks) {
      const k = 1 - ((s.y + t * s.sp) % 1);
      const y = h - k * h * 0.86;
      const x =
        gx +
        (s.x - 0.5) * w * 0.42 * (0.35 + k) +
        Math.sin(t * 1.3 + s.ph) * 26 * k +
        s.drift * k * w * 0.06;
      const a = (0.14 + 0.46 * Math.sin(Math.min(1, k * 1.5) * Math.PI)) * (0.6 + 0.4 * Math.sin(t * 3 + s.ph));
      const rr = s.r * (1 - k * 0.5);
      ctx.fillStyle = "rgba(224,98,60," + Math.max(0, a).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.3, rr), 0, Math.PI * 2);
      ctx.fill();
      if (s.r > 1.8) {
        ctx.fillStyle = "rgba(255,210,150," + Math.max(0, a * 0.5).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0.2, rr * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };
};

SCENES["dust-fall"] = SCENES.dust;
SCENES["ridge-frost"] = SCENES.ridge;

/* ---------------------------------------------------------------- runtime */

const stages = [];

function initStage(canvas) {
  const name = canvas.dataset.canvas;
  const ctx = canvas.getContext("2d");
  const st = {
    canvas,
    ctx,
    name,
    w: 0,
    h: 0,
    dpr: 1,
    active: false,
    drawn: false,
    side: canvas.closest(".chapter") ? canvas.closest(".chapter").dataset.side : "left",
    glyph: canvas.dataset.glyph || "名",
    accent: (() => {
      const host = canvas.closest(".chapter, .book-divider");
      if (!host) return "#c9a35e";
      const a = getComputedStyle(host).getPropertyValue("--accent").trim();
      return a || "#c9a35e";
    })(),
    t0: performance.now(),
    p: { x: -1, y: -1, nx: 0, ny: 0, inside: false },
  };
  st.resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    st.dpr = Math.min(window.devicePixelRatio || 1, 2);
    st.w = Math.round(rect.width);
    st.h = Math.round(rect.height);
    canvas.width = Math.round(st.w * st.dpr);
    canvas.height = Math.round(st.h * st.dpr);
    ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
    if (st.onResize) st.onResize();
  };
  try {
    (SCENES[name] || SCENES.hero)(st);
  } catch (e) {
    console.warn("scene failed", name, e);
  }
  st.resize();

  if (st.onClick) {
    canvas.addEventListener("click", (e) => {
      const r = canvas.getBoundingClientRect();
      st.onClick(e.clientX - r.left, e.clientY - r.top);
    });
  }
  return st;
}

function setupIO() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const st = stages.find((s) => s.canvas === e.target);
        if (st) st.active = e.isIntersecting;
      }
    },
    { rootMargin: "12% 0px 12% 0px", threshold: 0 }
  );
  stages.forEach((s) => io.observe(s.canvas));
}

/* ------------------------------------------------------------------ chrome */

const chapters = $$(".chapter");
const railLinks = $$(".tick");
const progressEl = $(".progress span");
let activeN = 0;

function setActive(n, chimeIt) {
  if (n === activeN) return;
  activeN = n;
  railLinks.forEach((a) => a.classList.toggle("on", +a.dataset.n === n));
  const chip = $("#chip");
  if (chip) {
    const no = chip.querySelector(".chip-no");
    if (no) no.textContent = n ? String(n) : "82";
    chip.classList.toggle("on", !!n);
  }
  if (chimeIt) chime(NOTES[Math.max(0, chapters.findIndex((c) => +c.dataset.n === n)) % NOTES.length]);
}

function setupNavigation() {
  railLinks.forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const el = document.getElementById("ch-" + a.dataset.n);
      if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    });
  });

  addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const idx = chapters.findIndex((c) => +c.dataset.n === activeN);
      const next = clamp(idx + (e.key === "ArrowDown" ? 1 : -1), 0, chapters.length - 1);
      e.preventDefault();
      chapters[next].scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    },
    { passive: false }
  );

  const randomLink = $("#random");
  if (randomLink) {
    randomLink.addEventListener("click", (e) => {
      e.preventDefault();
      const c = chapters[Math.floor(Math.random() * chapters.length)];
      c.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    });
  }

  const refresh = () => {
    const mid = innerHeight * 0.5;
    let best = 0;
    let bestD = Infinity;
    for (const c of chapters) {
      const r = c.getBoundingClientRect();
      if (r.top < innerHeight * 0.78 && r.bottom > innerHeight * 0.22) c.classList.add("in");
      if (scrollY > innerHeight * 0.55) {
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestD) {
          bestD = d;
          best = +c.dataset.n;
        }
      }
    }
    for (const d of $$(".book-divider")) {
      const r = d.getBoundingClientRect();
      if (r.top < innerHeight * 0.8 && r.bottom > innerHeight * 0.2) d.classList.add("in");
    }
    setActive(best, soundOn);

    const max = document.documentElement.scrollHeight - innerHeight;
    const ratio = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
    if (progressEl) progressEl.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      refresh();
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", refresh, { passive: true });
  addEventListener("load", refresh);
  refresh();
}


function setupContents() {
  const toc = $("#toc");
  const btn = $("#contents-btn");
  if (!toc || !btn) return;
  const open = () => {
    toc.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("toc-open");
  };
  const close = () => {
    toc.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("toc-open");
  };
  btn.addEventListener("click", () => (toc.hidden ? open() : close()));
  const closeBtn = $("#toc-close");
  if (closeBtn) closeBtn.addEventListener("click", close);
  toc.addEventListener("click", (e) => {
    if (e.target === toc) close();
  });
  const prologueOpen = $("#open-toc");
  if (prologueOpen) {
    prologueOpen.addEventListener("click", (e) => {
      e.preventDefault();
      open();
    });
  }
  $$(".toc-link").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const id = a.getAttribute("href").slice(1);
      const el = document.getElementById(id);
      close();
      if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    });
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !toc.hidden) close();
  });
}

/* ------------------------------------------------------------------- sound */

const NOTES = [261.63, 293.66, 329.63, 392.0, 440.0];
let audio = null;
let soundOn = false;

function ensureAudio() {
  if (audio) return audio;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const ac = new AC();
  const master = ac.createGain();
  master.gain.value = 0;
  master.connect(ac.destination);

  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 320;
  lp.Q.value = 0.6;
  lp.connect(master);

  for (const [f, g0] of [
    [55, 0.35],
    [82.41, 0.22],
    [110, 0.12],
    [164.81, 0.06],
  ]) {
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const g = ac.createGain();
    g.gain.value = g0;
    const lfo = ac.createOscillator();
    lfo.frequency.value = 0.04 + Math.random() * 0.05;
    const lg = ac.createGain();
    lg.gain.value = g0 * 0.35;
    lfo.connect(lg).connect(g.gain);
    lfo.start();
    o.connect(g).connect(lp);
    o.start();
  }
  audio = { ac, master };
  return audio;
}

function chime(freq) {
  if (!soundOn || !audio) return;
  const { ac, master } = audio;
  const o = ac.createOscillator();
  o.type = "sine";
  o.frequency.value = freq;
  const g = ac.createGain();
  const now = ac.currentTime;
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.12, now + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
  o.connect(g).connect(master);
  o.start(now);
  o.stop(now + 3.4);
}

function setupSound() {
  const btn = $("#sound");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const a = ensureAudio();
    if (!a) return;
    if (a.ac.state === "suspended") a.ac.resume();
    soundOn = !soundOn;
    const now = a.ac.currentTime;
    a.master.gain.cancelScheduledValues(now);
    a.master.gain.setValueAtTime(a.master.gain.value, now);
    a.master.gain.linearRampToValueAtTime(soundOn ? 0.085 : 0, now + 1.4);
    btn.setAttribute("aria-pressed", String(soundOn));
    const label = $(".sound-label", btn);
    if (label) label.textContent = soundOn ? "Sound on" : "Sound off";
    if (soundOn) chime(NOTES[0]);
  });
}

/* ------------------------------------------------------------------ cursor */

function setupCursor() {
  const el = $(".cursor");
  if (!el) return;
  let cx = innerWidth / 2;
  let cy = innerHeight / 2;
  let visible = false;

  addEventListener(
    "pointermove",
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!pointer.seen) {
        pointer.px = e.clientX;
        pointer.py = e.clientY;
        pointer.seen = true;
      }
      pointer.px = pointer.x;
      pointer.py = pointer.y;
      if (!visible) {
        visible = true;
        el.classList.add("on");
      }
      for (const s of stages) {
        const r = s.canvas.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        s.p.x = x;
        s.p.y = y;
        s.p.nx = clamp((x / r.width - 0.5) * 2, -1, 1);
        s.p.ny = clamp((y / r.height - 0.5) * 2, -1, 1);
        s.p.inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
      }
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    },
    { passive: true }
  );

  addEventListener(
    "pointerover",
    (e) => {
      const hot = e.target && e.target.closest && e.target.closest("a, button");
      el.classList.toggle("hot", !!hot);
    },
    { passive: true }
  );

  addEventListener("pointerleave", () => {
    el.classList.remove("on");
    visible = false;
  });
}

/* -------------------------------------------------------------------- boot */

let rafId = 0;

function startLoop() {
  const t0 = performance.now();
  function frame(now) {
    const t = (now - t0) / 1000;
    for (const s of stages) {
      if (!s.active) continue;
      if (reduced) {
        if (!s.drawn) {
          s.draw(1.6);
          s.drawn = true;
        }
      } else {
        s.draw(t);
      }
    }
    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);
}

function onResize() {
  for (const s of stages) {
    s.resize();
    if (reduced && s.active) {
      s.draw(1.6);
    }
  }
}

async function boot() {
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('80px "Ma Shan Zheng"', "名"),
        document.fonts.load('16px "Cormorant Garamond"'),
        document.fonts.load('16px "Noto Serif SC"'),
      ]),
      new Promise((r) => setTimeout(r, 2600)),
    ]);
  } catch (e) {
    /* fonts are optional */
  }

  $$("canvas[data-canvas]").forEach((canvas) => {
    stages.push(initStage(canvas));
  });
  setupIO();
  setupNavigation();
  setupContents();
  setupSound();
  setupCursor();
  startLoop();

  let resizeTimer = 0;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(onResize, 160);
  });
  document.documentElement.classList.add("ready");
}

boot();
