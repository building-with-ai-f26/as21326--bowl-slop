// ---------- ART STYLE: VECTOR ----------
// Polished cartoon vector art: custom bezier silhouettes, 1.5px dark outlines, cel shading
// (base + one shadow crescent + one highlight crescent per colour region).
// Plain script. Registers ART_STYLES.vector. Only uses the global `ctx` at draw time.
(function () {
  'use strict';
  window.ART_STYLES = window.ART_STYLES || {};
  const TAU = Math.PI * 2;
  const OL = '#1a1a2e';
  const SKIN = ['#f6cfa3', '#dca677', '#ffe8cc'];

  // ---------------------------------------------------------------- helpers
  // Fill a path with a cel-shaded palette [base, shadow, highlight], then outline it.
  // `build` must add ONE shape to the current path (it is called several times, with shifts).
  function vFill(build, pal, ol) {
    if (typeof pal === 'string') pal = [pal];
    ctx.beginPath(); build(); ctx.fillStyle = pal[0]; ctx.fill();
    if (pal[1] || pal[2]) {
      ctx.save();
      ctx.beginPath(); build(); ctx.clip();
      if (pal[2]) {
        ctx.beginPath(); ctx.rect(-80, -80, 260, 260);
        ctx.translate(1.2, 1.3); build(); ctx.translate(-1.2, -1.3);
        ctx.fillStyle = pal[2]; ctx.fill('evenodd');
      }
      if (pal[1]) {
        ctx.beginPath(); ctx.rect(-80, -80, 260, 260);
        ctx.translate(-1.9, -1.6); build(); ctx.translate(1.9, 1.6);
        ctx.fillStyle = pal[1]; ctx.fill('evenodd');
      }
      ctx.restore();
    }
    if (ol !== 0) {
      ctx.save(); ctx.lineWidth = ol || 1.5; ctx.strokeStyle = OL;
      ctx.beginPath(); build(); ctx.stroke(); ctx.restore();
    }
  }
  const vEll = (x, y, rx, ry, pal, rot, ol) => vFill(() => ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU), pal, ol);
  const vCirc = (x, y, r, pal, ol) => vEll(x, y, r, r, pal, 0, ol);
  function vLn(col, w, build) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); build(); ctx.stroke(); ctx.restore();
  }
  function vDot(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
  // closed (or open) smooth curve through points (Catmull-Rom -> bezier)
  function vSm(pts, closed) {
    if (closed === undefined) closed = true;
    const n = pts.length;
    ctx.moveTo(pts[0][0], pts[0][1]);
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p1 = pts[i], p2 = pts[(i + 1) % n];
      const p0 = closed ? pts[(i - 1 + n) % n] : (i === 0 ? p1 : pts[i - 1]);
      const p3 = closed ? pts[(i + 2) % n] : (i + 2 >= n ? p2 : pts[i + 2]);
      ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
        p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
  }
  function vPoly(pts) { pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); }
  // two-segment limb: outline pass first, then colour pass (clean knee/elbow)
  function vChain(x0, y0, x1, y1, x2, y2, w, p1, p2, w2) {
    w2 = w2 || w;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = OL; ctx.lineWidth = Math.max(w, w2) + 1.6; ctx.stroke();
    const seg = (ax, ay, bx, by, ww, pal) => {
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.strokeStyle = pal[0]; ctx.lineWidth = ww; ctx.stroke();
      if (pal[1]) {
        ctx.save(); ctx.translate(ww * 0.2, ww * 0.2);
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.strokeStyle = pal[1]; ctx.lineWidth = ww * 0.4; ctx.stroke(); ctx.restore();
      }
    };
    seg(x0, y0, x1, y1, w, p1);
    seg(x1, y1, x2, y2, w2, p2 || p1);
    ctx.restore();
  }
  // two-bone IK: returns [elbowX, elbowY, endX, endY]. dir=1 bends toward -x, dir=-1 toward +x (for downward limbs)
  function vIK(x0, y0, x1, y1, l1, l2, dir) {
    let dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy);
    const m = l1 + l2 - 0.02;
    if (d > m) { dx *= m / d; dy *= m / d; d = m; }
    if (d < 0.5) { d = 0.5; }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const ux = dx / d, uy = dy / d;
    return [x0 + ux * a - uy * h * dir, y0 + uy * a + ux * h * dir, x0 + dx, y0 + dy];
  }
  // glowing energy orb: dim when idle (f=0), big/bright/sparkling when charged (f=1)
  function vOrb(x, y, r, col, f, t) {
    const k = Math.max(0, Math.min(1, f));
    ctx.save(); ctx.lineWidth = 0; ctx.fillStyle = col;
    ctx.globalAlpha = 0.18 + 0.3 * k; ctx.beginPath(); ctx.arc(x, y, r * (0.9 + 1.2 * k), 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.55 + 0.35 * k; ctx.beginPath(); ctx.arc(x, y, r * (0.45 + 0.55 * k), 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.95; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * (0.14 + 0.32 * k), 0, TAU); ctx.fill();
    if (k > 0.3) {
      ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.globalAlpha = 0.85;
      for (let i = 0; i < 6; i++) {
        const a = t * 5 + i * TAU / 6, r0 = r * (0.9 + k), r1 = r * (1.5 + 1.4 * k);
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke();
      }
    }
    ctx.restore();
  }
  function vText(str, x, y, size, col) {
    ctx.save(); ctx.fillStyle = col; ctx.font = 'bold ' + size + 'px Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y); ctx.restore();
  }

  // ---------------------------------------------------------------- animation state
  function vA(t, air, speed) {
    t = t || 0; speed = speed || 0;
    const run = !air && speed > 0.5;
    const now = Date.now() / 1000;
    return {
      t, air: !!air, run, now, s: Math.sin(t), c: Math.cos(t),
      bob: air ? 0 : run ? -Math.abs(Math.sin(t)) * 1.5 : Math.sin(now * 2.4) * 0.5,
      flap: Math.sin(t * 1.3) * 2 + (run ? 3.5 : 0) + (air ? 5 : Math.sin(now * 2) * 0.8),
    };
  }
  // upper body wrapper: bob + a slight forward lean while running
  function vUp(a, fn) {
    ctx.save(); ctx.translate(0, a.bob);
    if (a.run) { ctx.translate(18, 44); ctx.rotate(0.05); ctx.translate(-18, -44); }
    fn(); ctx.restore();
  }
  // target foot position for leg i (0 = front, 1 = back)
  function vFoot(a, i, hx, reach, lift) {
    if (a.air) return i ? [hx - 4.5, 42.5] : [hx + 5, 40];
    if (a.run) { const p = a.t + i * Math.PI; return [hx + Math.sin(p) * reach, 48 - Math.max(0, Math.cos(p)) * lift]; }
    return [hx + (i ? -1.2 : 1.2), 48];
  }
  function vLeg(a, i, hx, hy, w, palU, palL, footFn, o) {
    o = o || {};
    const f = vFoot(a, i, hx, o.reach || 5.5, o.lift || 4);
    const ah = o.ankle || 2;
    const L = (48 - ah - hy) * 0.56;
    const k = vIK(hx, hy, f[0], f[1] - ah, L, L, -1);
    vChain(hx, hy, k[0], k[1], k[2], k[3], w, palU, palL, o.w2);
    footFn(f[0], f[1]);
  }
  // target hand position for arm i (0 = front, 1 = back)
  function vHand(a, i, sx, sy, L) {
    if (a.air) return i ? [sx - L * 0.8, sy + L * 0.35] : [sx + L * 0.6, sy - L * 0.55];
    if (a.run) { const p = a.t + (i ? 0 : Math.PI); return [sx + Math.sin(p) * L * 0.55, sy + L * 0.85 - Math.max(0, Math.cos(p)) * L * 0.25]; }
    return [sx + (i ? -0.6 : 0.8), sy + L * 0.92 + Math.sin(a.now * 2.4 + i) * 0.3];
  }
  function vArm(a, i, sx, sy, L, w, palU, palL, handFn, hand) {
    const h = hand || vHand(a, i, sx, sy, L);
    const e = vIK(sx, sy, h[0], h[1], L * 0.52, L * 0.52, 1);
    vChain(sx, sy, e[0], e[1], e[2], e[3], w, palU, palL);
    if (handFn) handFn(e[2], e[3]);
    return e;
  }

  // ================================================================ HEROES
  const heroes = {};

  // ---------------------------------------------------------------- BATMAN
  const BAT_GREY = ['#8a94a6', '#5b6577', '#b6bfcf'];
  const BAT_BLK = ['#262933', '#0c0d12', '#454a5b'];
  const BAT_YEL = ['#f7c91c', '#c8940a', '#fff08a'];
  heroes.batman = function (t, air, speed) {
    const a = vA(t, air, speed);
    ctx.save();
    // legs
    const boot = (fx, fy) => vEll(fx + 1.6, fy - 2, 4.3, 2.4, BAT_BLK);
    vLeg(a, 1, 15.5, 34 + a.bob, 5.6, BAT_GREY, BAT_BLK, boot, { w2: 6 });
    vLeg(a, 0, 22, 34 + a.bob, 5.6, BAT_GREY, BAT_BLK, boot, { w2: 6 });
    vUp(a, () => {
      // cape (behind): scalloped hem that streams backwards
      const f = a.flap, bot = air ? 35 : 44;
      vFill(() => {
        ctx.moveTo(14, 17);
        ctx.bezierCurveTo(8, 19, 4 - f * 0.7, 27, 3 - f, bot - 4);
        ctx.quadraticCurveTo(5 - f, bot + 1.5, 8 - f * 0.8, bot - 1);
        ctx.quadraticCurveTo(11 - f * 0.6, bot + 2, 14.5 - f * 0.4, bot - 1.5);
        ctx.quadraticCurveTo(18 - f * 0.2, bot + 1.5, 21.5, bot - 6);
        ctx.lineTo(23.5, 19); ctx.closePath();
      }, ['#2c303c', '#0b0c11', '#4a5062']);
      // back arm
      vArm(a, 1, 14, 20, 15, 4.6, BAT_GREY, BAT_BLK, (x, y) => vCirc(x, y, 2.7, BAT_BLK));
      // torso (broad shoulders, tapered waist)
      vFill(() => vSm([[12.6, 19.2], [19, 17.3], [25.8, 19.2], [26.4, 26], [25, 33.4], [19, 35], [13.4, 33.4], [12.4, 26]]), BAT_GREY);
      // yellow belt + buckle
      vFill(() => vPoly([[13.2, 31.4], [25.6, 31.4], [25.3, 34.6], [13.5, 34.6]]), BAT_YEL);
      vFill(() => vPoly([[17.4, 31.6], [21.6, 31.6], [21.4, 34.4], [17.6, 34.4]]), ['#fff3a0', '#e0ad10'], 1);
      // chest emblem: yellow oval + black bat
      vEll(19.4, 24.3, 5.2, 3.6, BAT_YEL, 0, 1);
      vFill(() => {
        ctx.moveTo(14.9, 23); ctx.quadraticCurveTo(17.2, 22.3, 18.6, 23.6); ctx.lineTo(19.4, 22.4); ctx.lineTo(20.2, 23.6);
        ctx.quadraticCurveTo(21.6, 22.3, 23.9, 23); ctx.quadraticCurveTo(23.2, 25.8, 20.4, 26.5); ctx.lineTo(19.4, 25.3);
        ctx.lineTo(18.4, 26.5); ctx.quadraticCurveTo(15.6, 25.8, 14.9, 23); ctx.closePath();
      }, '#101116', 0);
      // head: cowl with ears
      const hx = 19.5, hy = 10;
      vFill(() => {
        ctx.moveTo(hx - 6.3, hy - 0.6);
        ctx.bezierCurveTo(hx - 6.6, hy - 4, hx - 5.6, hy - 5.4, hx - 4.6, hy - 6);
        ctx.lineTo(hx - 5.2, hy - 12.4);               // left ear tip
        ctx.lineTo(hx - 1.6, hy - 6.6);
        ctx.quadraticCurveTo(hx + 0.8, hy - 7.3, hx + 3, hy - 6.6);
        ctx.lineTo(hx + 5.2, hy - 12.8);               // right ear tip
        ctx.lineTo(hx + 5.9, hy - 5.8);
        ctx.bezierCurveTo(hx + 7, hy - 4.4, hx + 7.2, hy - 1.5, hx + 6.8, hy + 1.2);
        ctx.lineTo(hx + 6.9, hy + 3.8);                // cheek
        ctx.bezierCurveTo(hx + 6.6, hy + 5.6, hx + 4.6, hy + 6.8, hx + 3, hy + 7);  // jaw
        ctx.lineTo(hx - 2.2, hy + 7);
        ctx.bezierCurveTo(hx - 5, hy + 6.4, hx - 6.2, hy + 3.6, hx - 6.3, hy - 0.6);
        ctx.closePath();
      }, BAT_BLK);
      // exposed lower face
      vFill(() => {
        ctx.moveTo(hx - 4.4, hy + 2.2); ctx.quadraticCurveTo(hx + 0.8, hy + 0.8, hx + 6.2, hy + 2);
        ctx.lineTo(hx + 5.6, hy + 4.4); ctx.bezierCurveTo(hx + 4.8, hy + 6.2, hx + 3, hy + 6.8, hx + 1.4, hy + 6.8);
        ctx.bezierCurveTo(hx - 2, hy + 6.8, hx - 4, hy + 5, hx - 4.4, hy + 2.2); ctx.closePath();
      }, SKIN, 1);
      vLn('#a05a3c', 0.9, () => { ctx.moveTo(hx + 0.4, hy + 4.4); ctx.quadraticCurveTo(hx + 2.8, hy + 4.8, hx + 4.6, hy + 4.2); });
      // white eye slits (angry)
      vFill(() => vPoly([[hx - 4.4, hy - 0.4], [hx - 0.6, hy + 0.7], [hx - 0.2, hy + 1.8], [hx - 4.4, hy + 1]]), '#fff', 0.8);
      vFill(() => vPoly([[hx + 6.1, hy - 0.8], [hx + 2.2, hy + 0.7], [hx + 1.9, hy + 1.8], [hx + 6.1, hy + 0.6]]), '#fff', 0.8);
      // front arm
      vArm(a, 0, 25, 20, 15, 4.8, BAT_GREY, BAT_BLK, (x, y) => vCirc(x, y, 2.8, BAT_BLK));
    });
    ctx.restore();
  };

  // ---------------------------------------------------------------- SUPERMAN
  const SM_BLUE = ['#2160c8', '#153f93', '#4c8cf0'];
  const SM_RED = ['#d6202e', '#98141f', '#ff5a64'];
  heroes.superman = function (t, air, speed) {
    const a = vA(t, air, speed);
    ctx.save();
    const boot = (fx, fy) => vEll(fx + 1.6, fy - 2, 4.3, 2.4, SM_RED);
    vLeg(a, 1, 15.5, 34 + a.bob, 5.6, SM_BLUE, SM_RED, boot, { w2: 6 });
    vLeg(a, 0, 22, 34 + a.bob, 5.6, SM_BLUE, SM_RED, boot, { w2: 6 });
    vUp(a, () => {
      const f = a.flap, bot = air ? 36 : 44;
      // cape
      vFill(() => {
        ctx.moveTo(14.5, 17.5);
        ctx.bezierCurveTo(8, 19, 4 - f * 0.8, 28, 3 - f * 1.1, bot - 2);
        ctx.quadraticCurveTo(7 - f, bot + 2, 11 - f * 0.7, bot);
        ctx.quadraticCurveTo(15 - f * 0.3, bot + 1, 20, bot - 8);
        ctx.lineTo(23.5, 19); ctx.closePath();
      }, SM_RED);
      vArm(a, 1, 14, 20, 15, 4.8, SM_BLUE, SM_BLUE, (x, y) => vCirc(x, y, 2.7, SKIN));
      // torso
      vFill(() => vSm([[12.4, 19.4], [19, 17.6], [25.8, 19.4], [26.4, 26], [25, 33], [19, 34.6], [13.4, 33], [12.4, 26]]), SM_BLUE);
      // trunks + belt
      vFill(() => {
        ctx.moveTo(13.2, 31.6); ctx.lineTo(25.4, 31.6); ctx.quadraticCurveTo(26.6, 36.2, 24, 37.4);
        ctx.quadraticCurveTo(19.3, 35, 14.8, 37.4); ctx.quadraticCurveTo(12.2, 36.2, 13.2, 31.6); ctx.closePath();
      }, SM_RED);
      vFill(() => vPoly([[13.2, 31, ], [25.5, 31], [25.4, 33], [13.3, 33]]), ['#f7d117', '#c79b08', '#fff08a']);
      // S shield (pentagon, yellow rim, red inner, yellow S)
      const shield = (sx, sy, k) => () => {
        ctx.moveTo(sx - 5.2 * k, sy - 3.4 * k); ctx.lineTo(sx + 5.2 * k, sy - 3.4 * k);
        ctx.quadraticCurveTo(sx + 5.4 * k, sy + 2.6 * k, sx, sy + 6 * k);
        ctx.quadraticCurveTo(sx - 5.4 * k, sy + 2.6 * k, sx - 5.2 * k, sy - 3.4 * k); ctx.closePath();
      };
      vFill(shield(19.5, 24, 1), ['#f7d117', '#c79b08', '#fff08a'], 1);
      vFill(shield(19.5, 24.2, 0.76), SM_RED, 0);
      vLn('#f7d117', 1.5, () => {
        ctx.moveTo(21.4, 22.4); ctx.bezierCurveTo(19.4, 21.2, 17.2, 22.4, 18.6, 23.8);
        ctx.bezierCurveTo(19.6, 24.8, 21.6, 24.8, 21, 26.3); ctx.bezierCurveTo(20.4, 27.4, 18, 27.2, 17.6, 25.9);
      });
      // head
      const hx = 19.4, hy = 10;
      vFill(() => {
        ctx.moveTo(hx - 6, hy - 1);
        ctx.bezierCurveTo(hx - 6.2, hy - 6, hx + 5.8, hy - 7, hx + 6.2, hy - 1);
        ctx.lineTo(hx + 6.4, hy + 3);
        ctx.bezierCurveTo(hx + 6.4, hy + 6, hx + 4.2, hy + 7.6, hx + 2.6, hy + 7.7);   // heroic chin
        ctx.lineTo(hx - 2, hy + 7.7);
        ctx.bezierCurveTo(hx - 4.8, hy + 7, hx - 6, hy + 4, hx - 6, hy - 1); ctx.closePath();
      }, SKIN);
      vEll(hx - 6, hy + 1, 1.3, 1.9, SKIN, 0, 1);                                 // ear
      // black hair with the curl
      vFill(() => {
        ctx.moveTo(hx - 6.6, hy + 0.6);
        ctx.bezierCurveTo(hx - 7.4, hy - 5, hx - 3, hy - 9, hx + 2.4, hy - 8.6);
        ctx.bezierCurveTo(hx + 6, hy - 8.2, hx + 7.4, hy - 4, hx + 6.6, hy - 0.2);
        ctx.bezierCurveTo(hx + 5.6, hy - 3.6, hx + 3, hy - 4.8, hx + 1.2, hy - 4.2);
        ctx.bezierCurveTo(hx + 2.8, hy - 2.4, hx + 1.2, hy - 0.8, hx - 0.2, hy - 2.6);       // spit curl
        ctx.bezierCurveTo(hx - 1.8, hy - 4, hx - 4.4, hy - 3.2, hx - 5.2, hy - 0.6);
        ctx.closePath();
      }, ['#1d1d28', '#0a0a10', '#4a4d66']);
      // face
      vFill(() => ctx.ellipse(hx - 1.8, hy + 1.3, 1.6, 1.9, 0, 0, TAU), '#fff', 0.8);
      vFill(() => ctx.ellipse(hx + 3.8, hy + 1.2, 1.6, 1.9, 0, 0, TAU), '#fff', 0.8);
      vDot(hx - 1.2, hy + 1.4, 1, '#2a6bd6'); vDot(hx + 4.4, hy + 1.3, 1, '#2a6bd6');
      vDot(hx - 1.2, hy + 1.4, 0.5, '#0a0a10'); vDot(hx + 4.4, hy + 1.3, 0.5, '#0a0a10');
      vLn('#14141c', 1.1, () => { ctx.moveTo(hx - 3.6, hy - 1); ctx.lineTo(hx - 0.2, hy - 0.6); });
      vLn('#14141c', 1.1, () => { ctx.moveTo(hx + 2.4, hy - 0.6); ctx.lineTo(hx + 6, hy - 1.4); });
      vLn('#9a5a3a', 0.9, () => { ctx.moveTo(hx + 0.2, hy + 5); ctx.quadraticCurveTo(hx + 2.6, hy + 6.2, hx + 4.6, hy + 4.8); });
      vLn('#c98a64', 0.8, () => { ctx.moveTo(hx + 1.2, hy + 7); ctx.lineTo(hx + 1.6, hy + 7.6); });
      vArm(a, 0, 25, 20, 15, 5, SM_BLUE, SM_BLUE, (x, y) => vCirc(x, y, 2.8, SKIN));
    });
    ctx.restore();
  };

  // ---------------------------------------------------------------- SPONGEBOB
  // sponge edge: wobbly porous rectangle
  function vSponge(x0, y0, x1, y1, r) {
    const edge = (ax, ay, bx, by, nx, ny, n) => {
      for (let i = 0; i < n; i++) {
        const u0 = i / n, u1 = (i + 1) / n, um = (u0 + u1) / 2;
        const amp = (i % 2 ? 0.9 : 1.7);
        ctx.quadraticCurveTo(ax + (bx - ax) * um + nx * amp, ay + (by - ay) * um + ny * amp, ax + (bx - ax) * u1, ay + (by - ay) * u1);
      }
    };
    ctx.moveTo(x0 + r, y0);
    edge(x0 + r, y0, x1 - r, y0, 0, -1, 5);
    ctx.quadraticCurveTo(x1, y0 - 0.4, x1, y0 + r);
    edge(x1, y0 + r, x1, y1 - r, 1, 0, 5);
    ctx.quadraticCurveTo(x1, y1, x1 - r, y1);
    edge(x1 - r, y1, x0 + r, y1, 0, 1, 5);
    ctx.quadraticCurveTo(x0, y1, x0, y1 - r);
    edge(x0, y1 - r, x0, y0 + r, -1, 0, 5);
    ctx.quadraticCurveTo(x0, y0 - 0.4, x0 + r, y0);
    ctx.closePath();
  }
  const SB_YEL = ['#fbe334', '#d9b514', '#fff28a'];
  heroes.spongebob = function (t, air, speed) {
    const a = vA(t, air, speed);
    ctx.save();
    const shoe = (fx, fy) => vFill(() => {
      ctx.moveTo(fx - 2.4, fy - 4); ctx.lineTo(fx + 1.6, fy - 4);
      ctx.quadraticCurveTo(fx + 7, fy - 3.8, fx + 7, fy - 1.4); ctx.quadraticCurveTo(fx + 7, fy, fx + 5.5, fy);
      ctx.lineTo(fx - 2.6, fy); ctx.closePath();
    }, ['#1d1d26', '#08080c', '#4a4a5c']);
    const legPair = (i, hx) => {
      const f = vFoot(a, i, hx, 4, 3.5);
      const ah = 4.4;
      // skinny yellow leg then white sock with stripes
      const k = vIK(hx, 35.5 + a.bob, f[0], f[1] - ah, 4.6, 4.6, -1);
      vChain(hx, 35.5 + a.bob, k[0], k[1], k[2], k[3], 2.6, SB_YEL, ['#ffffff', '#cfd6e6'], 3.4);
      // sock stripes
      const sx = k[2], sy = k[3];
      vLn('#e0242c', 0.9, () => { ctx.moveTo(sx - 1.7, sy - 0.6); ctx.lineTo(sx + 1.7, sy - 0.6); });
      vLn('#2a6bd6', 0.9, () => { ctx.moveTo(sx - 1.7, sy + 0.9); ctx.lineTo(sx + 1.7, sy + 0.9); });
      shoe(f[0], f[1]);
    };
    legPair(1, 14);
    legPair(0, 23);
    vUp(a, () => {
      vArm(a, 1, 6, 25, 12, 2.4, SB_YEL, SB_YEL, (x, y) => vCirc(x, y, 2.1, SB_YEL));
      // sponge body
      vFill(() => vSponge(5.5, 3, 31.5, 28, 3), SB_YEL);
      // pores
      [[10, 5.8, 1], [27, 6.5, 0.9], [8.2, 22, 0.9], [28.5, 21, 1], [29, 13, 0.8], [7.5, 13, 0.8], [24, 4.6, 0.7]].forEach(p =>
        vEll(p[0], p[1], p[2] * 1.2, p[2], ['#d5aa10'], 0, 0));
      // white shirt, brown shorts + belt
      vFill(() => vPoly([[5.9, 25.6], [31.1, 25.6], [31.1, 28.6], [5.9, 28.6]]), ['#ffffff', '#cfd6e6', '#ffffff']);
      vFill(() => vSm([[6, 28.6], [31, 28.6], [31.8, 35], [5.3, 35]], true), ['#8a5a2b', '#5f3a17', '#b27d45']);
      vFill(() => vPoly([[5.5, 33.3], [31.6, 33.3], [31.6, 35.4], [5.5, 35.4]]), ['#2a2a34', '#0f0f14'], 1);
      vFill(() => vPoly([[16.6, 33.3], [20.6, 33.3], [20.6, 35.4], [16.6, 35.4]]), ['#e8e8f0', '#a8a8b8'], 0.8);
      // red tie
      vFill(() => { ctx.moveTo(17.6, 25.8); ctx.lineTo(20.2, 25.8); ctx.lineTo(21.1, 29.8); ctx.lineTo(18.9, 31.4); ctx.lineTo(16.7, 29.8); ctx.closePath(); }, ['#e0242c', '#9c1018', '#ff6a70'], 1);
      // eyes (big, blue) with 3 lashes each
      [[14.2, 12.2], [22.8, 12.2]].forEach(([ex, ey], n) => {
        vCirc(ex, ey, 5.2, ['#ffffff', '#dfe6f4']);
        vCirc(ex + 1.1, ey + 0.5, 2.7, ['#4aa6f0', '#2a74c0']);
        vDot(ex + 1.5, ey + 0.7, 1.2, '#0a0a12'); vDot(ex + 0.6, ey - 0.4, 0.8, '#fff');
        for (let l = 0; l < 3; l++) {
          const ang = -Math.PI / 2 + (l - 1) * 0.55 + (n ? 0.1 : -0.1);
          vLn(OL, 1.1, () => { ctx.moveTo(ex + Math.cos(ang) * 5.3, ey + Math.sin(ang) * 5.3); ctx.lineTo(ex + Math.cos(ang) * 8.1, ey + Math.sin(ang) * 8.1); });
        }
      });
      // nose, cheeks, freckles, smile, buck teeth
      vFill(() => { ctx.moveTo(18.4, 14.4); ctx.quadraticCurveTo(21.8, 14.6, 22.6, 17); ctx.quadraticCurveTo(21, 18.4, 18.8, 17.4); ctx.closePath(); }, SB_YEL, 1.2);
      vEll(10.2, 19.2, 2.3, 1.7, ['#f58a8a'], 0, 0); vEll(27.6, 19.2, 2.3, 1.7, ['#f58a8a'], 0, 0);
      [[9, 17.4], [11.2, 17.8], [26.4, 17.4], [28.4, 17.8]].forEach(p => vDot(p[0], p[1], 0.45, '#c79a14'));
      vFill(() => { ctx.moveTo(10.6, 19.6); ctx.quadraticCurveTo(19, 26.4, 28, 19.6); ctx.quadraticCurveTo(19, 22.2, 10.6, 19.6); ctx.closePath(); }, '#7a2630', 1);
      vFill(() => vPoly([[17.2, 21.1], [20.1, 21.4], [20.1, 25], [17.2, 24.6]]), '#fff', 0.9);
      vFill(() => vPoly([[20.4, 21.4], [23.2, 21.1], [23.2, 24.6], [20.4, 25]]), '#fff', 0.9);
      vLn(OL, 0.9, () => { ctx.moveTo(10.2, 18.8); ctx.lineTo(11.1, 19.8); });
      vLn(OL, 0.9, () => { ctx.moveTo(28.4, 18.8); ctx.lineTo(27.6, 19.8); });
      vArm(a, 0, 31, 25, 12, 2.4, SB_YEL, SB_YEL, (x, y) => vCirc(x, y, 2.1, SB_YEL));
    });
    ctx.restore();
  };

  // ---------------------------------------------------------------- AANG
  const AG_YEL = ['#f6b830', '#cc8a14', '#ffd86a'];
  const AG_ORG = ['#e4741a', '#b04e0a', '#ff9c4a'];
  heroes.aang = function (t, air, speed) {
    const a = vA(t, air, speed);
    ctx.save();
    const foot = (fx, fy) => vFill(() => vSm([[fx - 2.6, fy - 3], [fx + 2.2, fy - 3.2], [fx + 5.6, fy - 1.6], [fx + 5, fy - 0.1], [fx - 2.6, fy - 0.1]]), ['#a8703a', '#764a1c', '#c8924f']);
    vLeg(a, 1, 16, 32 + a.bob, 6.2, AG_YEL, AG_ORG, foot, { ankle: 2.5, w2: 5 });
    vLeg(a, 0, 22, 32 + a.bob, 6.2, AG_YEL, AG_ORG, foot, { ankle: 2.5, w2: 5 });
    vUp(a, () => {
      vArm(a, 1, 14, 21, 13, 4.6, AG_ORG, AG_ORG, (x, y) => vCirc(x, y, 2.3, SKIN));
      // robe
      vFill(() => vSm([[13.2, 20], [19, 18.4], [24.8, 20], [26.2, 28], [26.6, 35], [19, 36.4], [11.6, 35], [12, 28]]), AG_YEL);
      vFill(() => vPoly([[14.6, 19.2], [19, 25.6], [23.4, 19.2], [21.6, 18.6], [19, 21.8], [16.4, 18.6]]), AG_ORG, 1.1);
      vFill(() => vPoly([[12, 28.4], [26.4, 28.4], [26.6, 31.4], [11.8, 31.4]]), ['#d6521a', '#9a3208', '#ff8a4a']);
      // staff (held in front hand)
      const hand = a.air ? [24, 1.5] : null;
      // head
      const hx = 19.4, hy = 10.6;
      vEll(hx - 6.6, hy + 0.6, 1.9, 2.7, SKIN, 0, 1.2);
      vEll(hx + 6.6, hy + 0.6, 1.9, 2.7, SKIN, 0, 1.2);
      vFill(() => vSm([[hx - 6.8, hy - 1], [hx - 5.4, hy - 5.6], [hx, hy - 7.6], [hx + 5.4, hy - 5.6], [hx + 6.8, hy - 1], [hx + 6, hy + 4], [hx + 2.6, hy + 7.2], [hx - 2.6, hy + 7.2], [hx - 6, hy + 4]]), SKIN);
      // blue arrow tattoo
      vFill(() => vPoly([[hx + 0.4, hy - 7.5], [hx + 2.4, hy - 4.8], [hx + 1.3, hy - 4.8], [hx + 1.3, hy - 0.8], [hx - 0.5, hy - 0.8], [hx - 0.5, hy - 4.8], [hx - 1.6, hy - 4.8]]), ['#3f9ae6', '#2a6fbc', '#7cc4ff'], 0.8);
      // grey eyes
      [[hx - 2.6, hy + 1.4], [hx + 3.2, hy + 1.2]].forEach(([ex, ey]) => {
        vEll(ex, ey, 2.1, 2.8, '#fff', 0, 1);
        vEll(ex + 0.5, ey + 0.2, 1.4, 1.9, '#7a8aa4', 0, 0); vDot(ex + 0.5, ey + 0.3, 0.8, '#0a0a12'); vDot(ex + 0.1, ey - 0.6, 0.5, '#fff');
      });
      vLn('#3a2a24', 0.9, () => { ctx.moveTo(hx - 4.4, hy - 2.4); ctx.lineTo(hx - 1.2, hy - 1.7); ctx.moveTo(hx + 1.2, hy - 1.9); ctx.lineTo(hx + 5, hy - 2.6); });
      vFill(() => { ctx.moveTo(hx - 1.2, hy + 4.6); ctx.quadraticCurveTo(hx + 1.6, hy + 7, hx + 4.2, hy + 4.4); ctx.quadraticCurveTo(hx + 1.6, hy + 5.4, hx - 1.2, hy + 4.6); ctx.closePath(); }, '#8a2f3a', 0.9);
      // front arm holds the staff / glider
      let h;
      if (a.air) h = [28, 6]; else h = vHand(a, 0, 25, 21, 13);
      const e = vArm(a, 0, 25, 21, 13, 4.8, AG_ORG, AG_ORG, null, h);
      ctx.save();
      if (a.air) {
        // glider open overhead: wooden staff + orange canvas wings
        const sx = e[2], sy = e[3] - 3;
        vLn(OL, 3, () => { ctx.moveTo(sx - 25, sy - 1); ctx.lineTo(sx + 8, sy + 0.5); });
        vLn('#9a6430', 1.6, () => { ctx.moveTo(sx - 25, sy - 1); ctx.lineTo(sx + 8, sy + 0.5); });
        vFill(() => { ctx.moveTo(sx - 24, sy - 1); ctx.quadraticCurveTo(sx - 15, sy + 9, sx - 3, sy + 0.2); ctx.closePath(); }, AG_ORG);
        vFill(() => { ctx.moveTo(sx - 1, sy + 0.3); ctx.quadraticCurveTo(sx + 3, sy + 7, sx + 8, sy + 0.6); ctx.closePath(); }, AG_ORG);
      } else {
        const ang = -0.12 - a.s * 0.12 * (a.run ? 1 : 0);
        ctx.translate(e[2], e[3]); ctx.rotate(ang);
        vLn(OL, 3, () => { ctx.moveTo(0, -27); ctx.lineTo(0, 17); });
        vLn('#9a6430', 1.6, () => { ctx.moveTo(0, -27); ctx.lineTo(0, 17); });
        vFill(() => { ctx.moveTo(0, -27); ctx.quadraticCurveTo(-2, -22, 0, -18); ctx.quadraticCurveTo(2, -22, 0, -27); ctx.closePath(); }, AG_ORG, 1);
      }
      ctx.restore();
      vCirc(e[2], e[3], 2.4, SKIN);
    });
    ctx.restore();
  };

  // ================================================================ VILLAINS (48x48, face LEFT, hovering)
  const villains = {};
  // wrapper: hover bob and standard stroke state
  function vV(t, fn) {
    ctx.save(); ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = OL;
    ctx.translate(0, Math.sin((t || 0) * 2.3) * 1.8);
    fn(); ctx.restore();
  }
  // soft puff under hovering characters
  function vPuff(x, y, t, col) {
    ctx.save(); ctx.fillStyle = col || 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 3; i++) {
      const p = ((t * 1.6 + i / 3) % 1);
      ctx.globalAlpha = (1 - p) * 0.6;
      ctx.beginPath(); ctx.arc(x + Math.sin(i * 2 + t * 3) * 2, y + p * 7, 1.6 + p * 1.8, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  // THE JOKER
  villains.batman = function (t, f) {
    vV(t, () => {
      const PUR = ['#6c2fae', '#43186f', '#9a5fdc'], GRN = ['#3fae3a', '#247a22', '#7ee06a'];
      vPuff(24, 41, t, 'rgba(180,120,255,0.55)');
      // coat tails + legs dangling
      vFill(() => vSm([[17, 28], [31, 28], [34, 40], [28, 38], [24, 42], [20, 38], [14, 40]]), PUR);
      vChain(21, 38, 21, 41, 19, 44, 3.6, ['#4a208a', '#2d1058'], ['#4a208a', '#2d1058']);
      vChain(27, 38, 27, 41, 28.4, 44, 3.6, ['#4a208a', '#2d1058'], ['#4a208a', '#2d1058']);
      vEll(18, 44.5, 3, 1.6, ['#2a2a34'], 0, 1); vEll(29.6, 44.5, 3, 1.6, ['#2a2a34'], 0, 1);
      // back arm on hip
      vChain(31, 24, 35.4, 28, 31.4, 31, 4.4, PUR, PUR);
      // torso: jacket with lapels, green vest, orange tie
      vFill(() => vSm([[17, 21.6], [24, 20.2], [31, 21.6], [32, 30], [24, 33], [16, 30]]), PUR);
      vFill(() => vPoly([[21, 21], [27, 21], [26, 31.6], [24, 33], [22, 31.6]]), GRN, 1.1);
      vFill(() => vPoly([[22.2, 21], [25.8, 21], [24, 24]]), '#fff', 0.9);
      vFill(() => vPoly([[24, 24], [22.4, 22.4], [22.4, 26], [24, 25.2], [25.6, 26], [25.6, 22.4]]), ['#ff8a1e', '#d55a08'], 1);
      // flower on lapel
      vCirc(19.6, 24.8, 1.7, ['#ff5ab0', '#c42680'], 0.8);
      // head
      vFill(() => vSm([[16.4, 12], [17.6, 6.6], [24, 5], [30.2, 7], [31.6, 12.6], [30.2, 18.4], [24.4, 21.4], [18.4, 18.8]]), ['#f4f0e4', '#d4d0be', '#ffffff']);
      // swept green hair
      vFill(() => {
        ctx.moveTo(15.8, 11.4); ctx.lineTo(13.4, 6.8); ctx.lineTo(17, 7.4); ctx.lineTo(16, 2.8); ctx.lineTo(20, 5.6);
        ctx.lineTo(21.4, 0.8); ctx.lineTo(24.4, 5); ctx.lineTo(27.4, 1.6); ctx.lineTo(28.6, 5.8); ctx.lineTo(32, 4.8); ctx.lineTo(31.6, 9.6);
        ctx.quadraticCurveTo(30, 6.8, 24, 7.4); ctx.quadraticCurveTo(18.4, 7.6, 15.8, 11.4); ctx.closePath();
      }, GRN);
      // eyes: dark sockets with sneer
      [[20.6, 12.2], [27.4, 12.2]].forEach(([ex, ey]) => {
        vEll(ex, ey, 2.3, 1.9, '#2a2a34', 0, 0.9); vDot(ex - 0.7, ey, 1, '#ffe84a');
      });
      vLn('#14141c', 1.4, () => { ctx.moveTo(17.6, 9.6); ctx.lineTo(22.6, 11); ctx.moveTo(30.6, 9.6); ctx.lineTo(25.4, 11); });
      vFill(() => { ctx.moveTo(23.4, 13.6); ctx.lineTo(25.4, 13.6); ctx.lineTo(24.4, 15.4); ctx.closePath(); }, ['#e8d8c0'], 0.8);
      // grin
      vFill(() => { ctx.moveTo(16.6, 15.6); ctx.quadraticCurveTo(24, 24, 31.8, 15.2); ctx.quadraticCurveTo(24, 18.6, 16.6, 15.6); ctx.closePath(); }, '#d4202c', 1.1);
      vLn('#fff', 1.2, () => { ctx.moveTo(19, 17); ctx.quadraticCurveTo(24, 19.6, 29.6, 16.8); });
      // gun arm + squirting flower
      vChain(18, 24, 12, 26, 7, 23, 4.6, PUR, ['#f4f0e4']);
      vCirc(6.4, 22.8, 2.6, ['#f4f0e4', '#d4d0be']);
      vFill(() => vPoly([[4.4, 20.6], [1.4, 21], [1.4, 24.6], [4.8, 24.8]]), ['#5a5a6a', '#2c2c3a'], 1.2);
      vOrb(1.4, 22.8, 3.8, '#7dff6a', f, t);
    });
  };

  // LEX LUTHOR
  villains.superman = function (t, f) {
    vV(t, () => {
      const GR = ['#2fa84e', '#1b7434', '#6ae084'], PU = ['#6e3fb8', '#43227c', '#9d73e6'];
      // jet flames under boots
      const fl = 3 + Math.sin(t * 20) * 1.2;
      [[20, 41], [28, 41]].forEach(([x, y]) => {
        vFill(() => { ctx.moveTo(x - 2, y); ctx.quadraticCurveTo(x, y + 8 + fl, x + 2, y); ctx.closePath(); }, ['#ffb42a', '#ff6a1a', '#fff2a0'], 0.9);
      });
      // legs and boots
      vChain(21, 33, 20.6, 38, 20, 42, 5.4, GR, PU);
      vChain(28, 33, 28.4, 38, 29, 42, 5.4, GR, PU);
      vEll(19, 42.6, 3.6, 2, PU); vEll(30, 42.6, 3.6, 2, PU);
      // torso warsuit
      vFill(() => vSm([[15.6, 19], [24, 17.4], [32.4, 19], [31.6, 28], [28.6, 34.4], [19.4, 34.4], [16.4, 28]]), GR);
      vFill(() => vSm([[19.4, 20.4], [28.6, 20.4], [28.6, 28], [24, 31], [19.4, 28]]), PU);
      vCirc(24, 25, 2.2, ['#9dff6a', '#5ac43a', '#e4ffc8'], 1);
      vFill(() => vSm([[12.6, 19.6], [17.4, 17.6], [18.2, 23.6], [13.2, 24.4]]), PU);
      vFill(() => vSm([[31.2, 17.6], [35.6, 19.6], [34.8, 24.4], [30.2, 23.6]]), PU);
      // bald head with scowl
      vFill(() => vSm([[17.6, 10.8], [19.2, 4.6], [24.6, 2.6], [30, 4.8], [31.6, 11], [29.4, 16.6], [24.6, 18.6], [19.8, 16.4]]), SKIN);
      vEll(17.6, 11.4, 1.4, 2.2, SKIN, 0, 1.1);
      vLn('#14141c', 1.8, () => { ctx.moveTo(19.4, 8.2); ctx.lineTo(23.8, 10.2); ctx.moveTo(29.6, 8.2); ctx.lineTo(25.8, 10.2); });
      vDot(21.6, 11.6, 1.2, '#14141c'); vDot(27.6, 11.6, 1.2, '#14141c');
      vLn('#a0583a', 1, () => { ctx.moveTo(21, 15.6); ctx.quadraticCurveTo(24.4, 14.2, 28, 15.6); });
      // back arm
      vChain(32, 22, 36, 27, 33, 31, 4.6, GR, GR);
      vCirc(33, 31, 2.6, PU);
      // cannon arm with kryptonite
      vChain(17, 22, 11, 24, 6.4, 22.6, 5, GR, PU);
      vFill(() => vPoly([[8.4, 20.6], [3.8, 21.4], [3.2, 24.8], [8.6, 25.2]]), ['#5a5a6a', '#2c2c3a'], 1.2);
      vFill(() => vPoly([[3.6, 20.6], [0.6, 18.8], [1.6, 22.4], [0.4, 25.2], [3.4, 24.6]]), ['#7dff4a', '#38b21a', '#d6ffb0'], 0.9);
      vOrb(1.6, 22.2, 3.8, '#8dff4a', f, t);
    });
  };

  // PLANKTON (in a hover-pod)
  villains.spongebob = function (t, f) {
    vV(t, () => {
      const GN = ['#4fbf5a', '#2f8a3a', '#8ae890'];
      vPuff(24, 42, t, 'rgba(255,200,120,0.6)');
      // pod saucer
      vFill(() => vSm([[9, 33], [16, 31], [32, 31], [39, 33], [36, 38], [24, 41], [12, 38]]), ['#8a93a8', '#566078', '#c0c8d8']);
      vFill(() => vPoly([[13, 34.4], [35, 34.4], [34, 36], [14, 36]]), ['#e0242c', '#9c1018'], 1);
      // body
      vFill(() => vSm([[18, 30], [18.6, 21], [24, 17.4], [29.4, 21], [30, 30]]), GN);
      // arms
      vChain(29, 26, 33, 29, 30, 32, 2.2, GN, GN);
      vChain(19.4, 26, 14.4, 27, 10.6, 24.4, 2.4, GN, GN);
      // antennae
      vLn(OL, 1.2, () => { ctx.moveTo(21, 19); ctx.quadraticCurveTo(18, 12, 20, 8); ctx.moveTo(27, 19); ctx.quadraticCurveTo(31, 12, 28, 8); });
      vCirc(20, 7.6, 2, GN); vCirc(28, 7.6, 2, GN);
      // one huge eye
      vEll(23, 21.4, 5.4, 6, '#fff', 0, 1.3);
      vEll(21.4, 22, 3.1, 3.6, ['#e0242c', '#a0101a'], 0, 0);
      vDot(21, 22.2, 1.7, '#0a0a12'); vDot(20.2, 21, 0.8, '#fff');
      vLn('#14141c', 1.5, () => { ctx.moveTo(18.4, 15.6); ctx.lineTo(27.6, 17.6); });
      vFill(() => { ctx.moveTo(19.4, 28); ctx.quadraticCurveTo(23, 26.6, 27.4, 27.8); ctx.quadraticCurveTo(23, 29.8, 19.4, 28); ctx.closePath(); }, '#5a1a22', 0.8);
      // ray gun
      vFill(() => vPoly([[11.8, 22.2], [6.2, 22.6], [6.4, 26.4], [11.6, 26.6]]), ['#c0c8d8', '#7a8398'], 1.2);
      vCirc(10.8, 24.6, 2.2, GN);
      vOrb(5.4, 24.4, 3.4, '#ff4a4a', f, t);
    });
  };

  // AZULA
  villains.aang = function (t, f) {
    vV(t, () => {
      const RD = ['#c42a2a', '#82141a', '#f06a5a'], BK = ['#2a2530', '#100c14', '#4a4258'], GD = ['#f2b822', '#b8840a', '#ffe58a'];
      vPuff(24, 41, t, 'rgba(120,180,255,0.6)');
      // legs
      vChain(21, 34, 20.6, 38, 19.4, 42, 5, BK, BK);
      vChain(27, 34, 27.6, 38, 29.4, 42, 5, BK, BK);
      vEll(18, 43, 3.4, 1.8, ['#1a1420'], 0, 1); vEll(30.6, 43, 3.4, 1.8, ['#1a1420'], 0, 1);
      // tunic
      vFill(() => vSm([[16.6, 21], [24, 19.4], [31.4, 21], [31.4, 31], [30, 36], [18, 36], [16.6, 31]]), RD);
      vFill(() => vPoly([[16.6, 30], [31.4, 30], [31.2, 33], [16.8, 33]]), BK, 1);
      vFill(() => vSm([[14.4, 21.6], [19.4, 19.6], [19.6, 24.6], [14.8, 25]]), GD);
      vFill(() => vSm([[28.6, 19.6], [33.8, 21.6], [33.4, 25], [28.4, 24.6]]), GD);
      // head
      vFill(() => vSm([[18.4, 11.4], [19.4, 6.6], [24, 5.2], [28.8, 6.6], [29.6, 11.4], [27.4, 17.2], [24, 19], [20.6, 17.2]]), ['#f6ddc4', '#dcb08e', '#fff0e0']);
      // hair + topknot + crown
      vFill(() => vSm([[17.8, 12], [17.6, 6], [24, 3.4], [30.4, 6], [29.6, 11], [27, 7.4], [21, 7.4]]), BK);
      vFill(() => vSm([[22, 5], [21.4, 1], [24.8, 0], [26.6, 2.4], [26.4, 5.4]]), BK);
      vFill(() => vPoly([[21.8, 6.2], [26.8, 6.2], [26, 3.4], [24.4, 4.8], [22.8, 3.4]]), GD, 1);
      vLn('#1a1420', 1.4, () => { ctx.moveTo(18.8, 9.4); ctx.lineTo(22.6, 10.6); ctx.moveTo(29, 9.4); ctx.lineTo(25.6, 10.6); });
      vEll(21.2, 12.4, 1.6, 1.3, '#fff', 0, 0.8); vEll(26.6, 12.4, 1.6, 1.3, '#fff', 0, 0.8);
      vDot(20.8, 12.4, 0.9, '#d8a020'); vDot(26.2, 12.4, 0.9, '#d8a020');
      vLn('#b04a4a', 1.1, () => { ctx.moveTo(21.4, 16); ctx.quadraticCurveTo(24, 17.6, 27, 15.4); });
      // back arm raised, front arm throwing blue fire
      vChain(30, 23, 34, 27, 31, 31, 4, RD, ['#f6ddc4']);
      vChain(18, 23, 12, 25, 7.4, 23, 4.2, RD, ['#f6ddc4', '#dcb08e']);
      vCirc(6.8, 22.8, 2.5, ['#f6ddc4', '#dcb08e']);
      // blue fire core (flame shape grows with charge)
      const g = 1 + f * 1.4;
      ctx.save(); ctx.globalAlpha = 0.9;
      vFill(() => { ctx.moveTo(6, 25); ctx.quadraticCurveTo(2 - 2 * f, 24, 3 - 2 * f, 19 - 4 * f * g * 0.4); ctx.quadraticCurveTo(5, 21, 8, 18.4 - 2 * f); ctx.quadraticCurveTo(8.4, 22, 7.8, 25); ctx.closePath(); }, ['#58c0ff', '#2a78e0', '#d8f6ff'], 0.8);
      ctx.restore();
      vOrb(5.2, 22, 3.8, '#58c0ff', f, t);
    });
  };

  ART_STYLES.vector = { label: 'VECTOR', heroes, villains };
})();
