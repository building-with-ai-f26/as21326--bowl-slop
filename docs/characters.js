// ---------- Parody hero traits and villains ----------
// Plain script loaded before the main game script in game.html. It uses the drawing helpers defined
// there (shape, ellipse, circle, box, shine, eye, OUTLINE, ctx), which are looked up at draw time.
//
// Exports (top-level consts/functions): IP_CHARACTERS, PARODY_TRAITS, VILLAINS, drawVillain.
// Heroes draw in a 36x48 box facing RIGHT, feet at y~48.
// Villains draw in a 48x48 box centered at (24,24) facing LEFT.

// ----- small local helpers (prefixed `ip` so they never collide with game globals) -----
const IP_TAU = Math.PI * 2;

// polygon from [[x,y],...] points
function ipPoly(fill, pts) {
  shape(fill, () => { pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); });
}
// a limb: a fat round-capped line with a dark outline around it
function ipLimb(x0, y0, x1, y1, w, color) {
  ctx.save(); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = w + 1.5; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
  ctx.restore();
}
// a plain stroked curve/line with no outline
function ipStroke(color, w, build) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); build(); ctx.stroke(); ctx.restore();
}
function ipText(str, x, y, size, color) {
  ctx.save(); ctx.fillStyle = color; ctx.font = 'bold ' + size + 'px Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y); ctx.restore();
}
// big cartoon eye with a coloured iris (used by lots of characters)
function ipEye(x, y, rx, ry, iris, lookX = 0.4, lookY = 0) {
  ctx.save(); ctx.lineWidth = 1;
  ellipse(x, y, rx, ry, '#fff');
  const px = x + lookX * rx * 0.4, py = y + lookY * ry * 0.4;
  ellipse(px, py, rx * 0.62, ry * 0.7, iris);
  ctx.beginPath(); ctx.ellipse(px + lookX * 0.4, py, rx * 0.3, ry * 0.4, 0, 0, IP_TAU); ctx.fillStyle = '#111'; ctx.fill();
  ctx.beginPath(); ctx.arc(px + rx * 0.18, py - ry * 0.25, rx * 0.16, 0, IP_TAU); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
}
// glowing energy orb: dim when idle (f=0), big/bright/sparkling when charged (f=1)
function ipOrb(x, y, r, col, f, t = 0) {
  const k = Math.max(0, Math.min(1, f));
  ctx.save(); ctx.lineWidth = 0; ctx.fillStyle = col;
  ctx.globalAlpha = 0.18 + 0.3 * k;
  ctx.beginPath(); ctx.arc(x, y, r * (0.9 + 1.1 * k), 0, IP_TAU); ctx.fill();
  ctx.globalAlpha = 0.55 + 0.35 * k;
  ctx.beginPath(); ctx.arc(x, y, r * (0.45 + 0.5 * k), 0, IP_TAU); ctx.fill();
  ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x, y, r * (0.12 + 0.3 * k), 0, IP_TAU); ctx.fill();
  if (k > 0.3) { // crackling sparks around a charged orb
    ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.globalAlpha = 0.85;
    for (let i = 0; i < 6; i++) {
      const a = t * 5 + i * IP_TAU / 6, r0 = r * (0.9 + k), r1 = r * (1.4 + 1.3 * k);
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke();
    }
  }
  ctx.restore();
}

// =====================================================================================
// Licensed heroes, brought over from the Skydance demo build (Dec 6)
// =====================================================================================
const IP_CHARACTERS = [
  // ---------------------------------------------------------------- BATMAN
  {
    id: 'batman', name: 'Batman',
    bio: "I'm Batman. Yes, I'm also climbing the tower.",
    stats: { accel: 0.42, jump: 11, grip: 0.955, weight: 1.3 },
    perk: { id: 'glide', label: 'Cape glide: falls slower' },
    draw(t, air) {
      const f = Math.sin(t * 1.3) * 2.5 + (air ? 3 : 0);
      const bot = air ? 36 : 44;
      // cape: black with a scalloped hem, flutters with t
      shape(shine(0, 18, 0, 46, '#2b2f3a', '#05060a'), () => {
        ctx.moveTo(14, 19); ctx.quadraticCurveTo(4, 26, 2 - f, bot - 4);
        ctx.lineTo(5 - f, bot); ctx.lineTo(9 - f * 0.6, bot - 5); ctx.lineTo(13 - f * 0.3, bot);
        ctx.lineTo(17, bot - 5); ctx.lineTo(21, 30); ctx.lineTo(22, 22); ctx.closePath();
      });
      // legs: grey tights, black boots
      legs(t, air, 35, (x, hip, foot) => {
        box(x - 3.2, hip, 6.4, foot - hip - 4, 2, '#7b8494');
        box(x - 3.5, foot - 6, 8, 6, 2, '#111827');
      });
      // torso (grey armour suit)
      box(10, 19, 17, 17, 4, shine(0, 19, 0, 36, '#9aa3b2', '#667085'));
      // chest emblem: yellow oval with black bat
      ellipse(18.5, 26.5, 5.2, 3.3, '#facc15');
      ipPoly('#0b0b12', [[18.5, 24.4], [19.6, 25.3], [21.8, 24.4], [21.2, 27.2], [19.8, 27.2], [18.5, 28.6], [17.2, 27.2], [15.8, 27.2], [15.2, 24.4], [17.4, 25.3]]);
      // yellow utility belt with pouches and buckle
      box(10, 33, 17, 3.2, 1, '#facc15'); box(16.5, 32.6, 4, 4, 1, '#eab308');
      box(11, 33.2, 2.8, 2.8, 0.8, '#ca8a04'); box(23.2, 33.2, 2.8, 2.8, 0.8, '#ca8a04');
      // arm with black glove and gauntlet fins
      ipLimb(24, 22, 29, 30, 5, '#7b8494');
      ipPoly('#111827', [[26.5, 27], [31.5, 26.5], [28.5, 31]]);
      circle(29.8, 32.2, 3, '#111827');
      // cowl: pointed ears first, then head, then face
      ipPoly('#111827', [[13, 8], [12.5, 0], [18, 4.5]]);
      ipPoly('#111827', [[20.5, 4.2], [25, 0], [25.5, 7]]);
      circle(19, 12, 7.6, shine(12, 4, 26, 20, '#2b3140', '#0b0e16'));
      ellipse(22, 15.8, 4.8, 4, '#f3cfa6');                              // jaw
      ctx.save(); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(21, 18); ctx.lineTo(24.5, 17.6); ctx.stroke(); ctx.restore(); // grim mouth
      ctx.save(); ctx.lineWidth = 0.8;
      ipPoly('#fff', [[18.2, 10.4], [22.8, 11.7], [22.3, 13.3], [18.4, 12.5]]);   // eye slits
      ipPoly('#fff', [[24.5, 11.6], [27.6, 10.2], [27.6, 12.2], [24.8, 13.3]]);
      ctx.restore();
    },
  },
  // ---------------------------------------------------------------- SUPERMAN
  {
    id: 'superman', name: 'Superman',
    bio: 'Faster than a speeding bullet. Slower than the Wi-Fi.',
    stats: { accel: 0.44, jump: 12, grip: 0.965, weight: 1.2 },
    perk: { id: 'float', label: 'Floats at the top of jumps' },
    draw(t, air) {
      const f = Math.sin(t * 1.3) * 2.5 + (air ? 3 : 0);
      const bot = air ? 36 : 44;
      // red cape streaming behind
      shape(shine(0, 18, 0, 46, '#ef4444', '#7f1d1d'), () => {
        ctx.moveTo(14, 19); ctx.quadraticCurveTo(4, 26, 2 - f, bot - 3);
        ctx.quadraticCurveTo(8 - f * 0.6, bot + 1, 14 - f * 0.3, bot - 3);
        ctx.quadraticCurveTo(18, bot - 6, 21, 28); ctx.lineTo(22, 22); ctx.closePath();
      });
      // legs: blue tights, red boots
      legs(t, air, 36, (x, hip, foot) => {
        box(x - 3.2, hip, 6.4, foot - hip - 5, 2, '#1d4ed8');
        box(x - 3.5, foot - 7, 8, 7, 2, shine(0, foot - 7, 0, foot, '#ef4444', '#991b1b'));
      });
      // torso, red trunks, yellow belt
      box(10, 19, 17, 17, 4, shine(0, 19, 0, 36, '#3b82f6', '#1e40af'));
      box(10, 33, 17, 5, 2, '#dc2626'); box(10, 32.5, 17, 2.3, 1, '#facc15');
      // S-shield: yellow border, red field, yellow S
      ipPoly('#facc15', [[13.5, 21.5], [24.5, 21.5], [22.8, 30.5], [19, 34], [15.2, 30.5]]);
      ctx.save(); ctx.lineWidth = 0.7;
      ipPoly('#dc2626', [[15, 23], [23, 23], [21.6, 29.8], [19, 32.2], [16.4, 29.8]]);
      ctx.restore();
      ipText('S', 19, 27.6, 8, '#facc15');
      // arm with fist
      ipLimb(24, 22, 30, 29, 5, '#2563eb');
      circle(31, 30.2, 3, '#f3cfa6');
      // head: skin, strong chin, black hair with the spit curl
      circle(19, 12.5, 7.5, shine(12, 5, 26, 20, '#f9dcb8', '#e0ab76'));
      ellipse(22, 16.5, 4.6, 3.6, '#f3cfa6');
      shape('#0b0b14', () => {
        ctx.moveTo(11.4, 13); ctx.quadraticCurveTo(11, 3.5, 19, 4); ctx.quadraticCurveTo(26.6, 4, 26.6, 10.5);
        ctx.quadraticCurveTo(22.5, 7.5, 19, 9); ctx.quadraticCurveTo(15, 9.5, 13.6, 14); ctx.closePath();
      });
      ipStroke('#0b0b14', 1.8, () => { ctx.moveTo(22.5, 7.8); ctx.quadraticCurveTo(25.5, 8.5, 24.2, 11.5); }); // spit curl
      eye(23.2, 12.5, 2.4, 0.5);
      ipStroke('#0b0b14', 1.2, () => { ctx.moveTo(21, 9.8); ctx.lineTo(25.8, 10.2); });                      // brow
      ipStroke('#7f1d1d', 1, () => { ctx.arc(24, 15.3, 2.4, 0.2, 1.7); });                                  // smile
    },
  },
  // ---------------------------------------------------------------- SPONGEBOB
  {
    id: 'spongebob', name: 'SpongeBob',
    bio: "I'm ready, I'm ready, I'm ready!",
    stats: { accel: 0.46, jump: 10.5, grip: 0.97, weight: 0.8 },
    perk: { id: 'bounce', label: 'Spongy: bounces off landings' },
    draw(t, air) {
      // skinny yellow legs with white tube socks and black shoes
      legs(t, air, 39, (x, hip, foot) => {
        box(x - 1.3, hip, 2.6, foot - hip - 2, 1.2, '#facc15');
        box(x - 2, foot - 6, 4, 4, 1, '#fff');
        ctx.save(); ctx.lineWidth = 1; ipStroke('#2563eb', 1, () => { ctx.moveTo(x - 2, foot - 5); ctx.lineTo(x + 2, foot - 5); });
        ipStroke('#dc2626', 1, () => { ctx.moveTo(x - 2, foot - 3.6); ctx.lineTo(x + 2, foot - 3.6); }); ctx.restore();
        ellipse(x + 2, foot - 1, 4.8, 2.2, '#111827');
      });
      // arms: one swings with the run, one waves
      const sw = air ? -4 : Math.sin(t) * 4;
      ipLimb(7.5, 25, 3 - sw * 0.4, 33 + sw * 0.3, 2.4, '#facc15'); circle(3 - sw * 0.4, 34 + sw * 0.3, 2, '#fff');
      ipLimb(28.5, 25, 33, 31 - (air ? 7 : -sw * 0.8), 2.4, '#facc15'); circle(33.4, 31.5 - (air ? 7 : -sw * 0.8), 2, '#fff');
      // square sponge body with holes
      box(7, 7, 22, 22, 3, shine(5, 7, 30, 29, '#fde047', '#eab308'));
      ctx.save(); ctx.lineWidth = 0.8;
      for (const [hx, hy, hr] of [[11, 10.5, 1.9], [25.5, 11, 1.5], [9.5, 25.5, 1.5], [25, 26, 1.4], [27, 18.5, 1.1]]) ellipse(hx, hy, hr, hr * 0.7, '#ca8a04', 0.3);
      ctx.restore();
      // white shirt, brown square pants, red tie
      box(7, 28.5, 22, 4, 1, '#fff');
      box(7, 32, 22, 7, 1.5, shine(0, 32, 0, 39, '#a16207', '#78350f'));
      box(7, 32, 22, 1.6, 0.6, '#451a03');
      ipPoly('#dc2626', [[18, 29.2], [20.6, 29.2], [21, 33.8], [19.3, 35.2], [17.6, 33.8]]);
      // big eyes with lashes, nose, cheeks, smile, buck teeth
      circle(14, 16.5, 5.2, '#fff'); circle(23.7, 16.5, 5.2, '#fff');
      circle(15.5, 16.8, 2.9, '#38bdf8'); circle(25.2, 16.8, 2.9, '#38bdf8');
      circle(16, 16.9, 1.4, '#111'); circle(25.7, 16.9, 1.4, '#111');
      ctx.save(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(16.6, 16.1, 0.55, 0, IP_TAU); ctx.arc(26.3, 16.1, 0.55, 0, IP_TAU); ctx.fill(); ctx.restore();
      for (const ex of [14, 23.7]) for (const da of [-0.7, 0, 0.7]) {
        ipStroke('#111', 1, () => { ctx.moveTo(ex + da * 3, 11.8); ctx.lineTo(ex + da * 4.2, 9.3); });
      }
      ellipse(21.5, 21.2, 1.5, 2.2, '#facc15', -0.5);                                      // nose
      circle(10.5, 23.5, 2, '#fbbf24'); circle(26.5, 23.5, 2, '#fbbf24');                  // cheeks
      ctx.save(); ctx.fillStyle = '#b45309';
      for (const [px, py] of [[9.7, 23], [11, 24], [25.8, 23], [27, 24.2]]) { ctx.beginPath(); ctx.arc(px, py, 0.4, 0, IP_TAU); ctx.fill(); }
      ctx.restore();
      ipStroke('#451a03', 1.3, () => { ctx.arc(19, 20.5, 6.5, 0.25, 2.9); });               // wide smile
      ctx.save(); ctx.lineWidth = 0.9;
      box(17, 25.2, 2.6, 3.4, 0.6, '#fff'); box(19.7, 25.2, 2.6, 3.4, 0.6, '#fff');        // buck teeth
      ctx.restore();
    },
  },
  // ---------------------------------------------------------------- AANG
  {
    id: 'aang', name: 'Aang',
    bio: 'Avatar, airbender, 112 years old, still no elevator.',
    stats: { accel: 0.46, jump: 12.5, grip: 0.965, weight: 0.8 },
    perk: { id: 'airjump', label: 'Airbending: one mid-air jump' },
    draw(t, air) {
      // staff glider: wooden staff with orange sail wings that open in the air
      const open = air ? 1 : 0.45;
      ipLimb(32, 46, 32.5, 4, 2, '#92400e');
      ipPoly(shine(20, 0, 36, 10, '#fbbf24', '#d97706'), [[32.4, 6], [32.4 - 9 * open, 1.5], [32.4 - 9 * open, 11]]);
      ipPoly(shine(20, 0, 36, 10, '#fbbf24', '#d97706'), [[32.4, 6], [35.8, 2.5], [35.8, 10]]);
      // pants and legs (orange), bare feet
      legs(t, air, 36, (x, hip, foot) => {
        box(x - 3.4, hip, 6.8, foot - hip - 3, 2.5, shine(0, hip, 0, foot, '#f97316', '#c2410c'));
        ellipse(x + 2, foot - 1.5, 4.6, 2.2, '#f3cfa6');
      });
      // yellow robe with orange sash and sleeve
      shape(shine(0, 19, 0, 40, '#fde047', '#eab308'), () => { ctx.moveTo(11, 20); ctx.lineTo(26, 20); ctx.lineTo(28, 37); ctx.lineTo(9, 37); ctx.closePath(); });
      box(9, 31, 19, 4.2, 1.5, '#ea580c');
      shape('#f97316', () => { ctx.moveTo(11, 20); ctx.lineTo(18.5, 20); ctx.lineTo(18.5, 24); ctx.lineTo(11, 22); ctx.closePath(); });
      // arm gripping the staff
      ipLimb(25, 23, 30.5, 30, 4.6, '#facc15');
      circle(31.6, 31.2, 2.7, '#f3cfa6');
      // head: bald, big ear, blue arrow tattoo running up and back
      ellipse(13.4, 14, 2.3, 3.4, '#ecc08f');
      circle(19.5, 13, 7.3, shine(12, 6, 26, 20, '#fadfbd', '#e0ab76'));
      ipStroke('#2f6ad9', 2.6, () => { ctx.moveTo(23.2, 7.6); ctx.quadraticCurveTo(19, 4.2, 13.8, 8); });        // arrow shaft over the head
      ipPoly('#2f6ad9', [[26.2, 9.4], [21.4, 8], [24.2, 5.2]]);                                                  // arrowhead on the forehead
      eye(24, 13.2, 3, 0.7);
      ipStroke('#7c4a1e', 1, () => { ctx.arc(24.8, 15.8, 2.5, 0.2, 1.8); });                                     // cheery smile
      ipStroke('#7c4a1e', 1, () => { ctx.moveTo(21.5, 9.6); ctx.lineTo(26, 10.2); });                          // brow
    },
  },
];

// =====================================================================================
// Extra traits for the four existing parody heroes (not redefined here)
// =====================================================================================
const PARODY_TRAITS = {
  'Super Marinara':     { id: 'marinara', weight: 1.0, perk: { id: 'none',       label: 'All-rounder' } },
  'Soggy the Hedgehog': { id: 'soggy',    weight: 0.9, perk: { id: 'glide',      label: 'Rain cloud: falls slower' } },
  'Tax-Man':            { id: 'taxman',   weight: 1.1, perk: { id: 'snack',      label: 'Audit: combos last longer' } },
  'Lunk':               { id: 'lunk',     weight: 1.0, perk: { id: 'kickwindow', label: 'Hero grip: longer wall-kick window' } },
};

// =====================================================================================
// VILLAINS: 48x48 box centered (24,24), facing LEFT. `firing` 0..1 = charge telegraph.
// =====================================================================================
const VILLAINS = {
  // ------------------------------------------------ The Joker (vs Batman)
  batman: {
    name: 'The Joker',
    draw(t, firing) {
      const b = Math.sin(t * 2) * 1.6, s = Math.sin(t * 3) * 1.5;
      ctx.save(); ctx.translate(0, b);
      // dangling legs: purple trousers, pointy shoes
      ipLimb(22, 33, 20 + s, 43, 5, '#6d28d9'); ipLimb(29, 33, 30 - s, 43, 5, '#6d28d9');
      ellipse(18 + s, 44.5, 4.2, 2, '#1f2937'); ellipse(28 - s, 44.5, 4.2, 2, '#1f2937');
      // far arm behind the back
      ipLimb(31, 26, 37, 31, 4.5, '#6d28d9'); circle(38, 32, 2.6, '#f8fafc');
      // purple coat with green vest and yellow shirt
      box(16, 21, 19, 15, 4, shine(0, 21, 0, 36, '#8b5cf6', '#5b21b6'));
      ipPoly('#16a34a', [[22, 21.5], [29, 21.5], [28, 35.5], [23, 35.5]]);
      ipPoly('#fde047', [[23.6, 21.5], [27.4, 21.5], [25.5, 27]]);
      circle(31.6, 27, 1.8, '#ef4444');                                  // lapel flower
      // near arm points the gun forward (left)
      ipLimb(19, 26, 9.5, 26.5, 4.6, '#7c3aed'); circle(8.5, 26.6, 2.8, '#f8fafc');
      box(2.5, 24, 8, 4.4, 1.2, '#9ca3af'); box(6.6, 27.5, 2.6, 3.4, 0.8, '#6b7280');
      ipOrb(2.5, 26, 6.5, '#a3e635', firing, t);                         // charge at the muzzle
      // head: white face, green hair, dark eyes, huge red grin
      circle(26, 14, 8.6, shine(18, 6, 34, 22, '#ffffff', '#e2e8f0'));
      ipPoly('#22c55e', [[17, 13], [17.6, 4.5], [21, 8], [23.8, 1.5], [27.5, 6.8], [31, 2.5], [34.4, 8], [34.4, 13], [30.5, 9.4], [24.5, 8.4], [19.5, 10.6]]);
      ellipse(21, 14.2, 3.4, 3, '#4c1d95'); ellipse(29, 14.2, 3.4, 3, '#4c1d95');
      eye(21, 14, 2.2, -0.7); eye(29, 14, 2.2, -0.7);
      ipStroke('#111', 1.1, () => { ctx.moveTo(18, 10.6); ctx.lineTo(23, 11.8); ctx.moveTo(32, 10.8); ctx.lineTo(27, 11.8); });
      ipStroke('#dc2626', 2.8, () => { ctx.arc(25, 17.2, 6.4, 0.15, Math.PI - 0.15); });
      ipStroke('#fff', 1.1, () => { ctx.arc(25, 17.2, 5.4, 0.45, Math.PI - 0.45); });
      ctx.restore();
    },
  },
  // ------------------------------------------------ Lex Luthor (vs Superman)
  superman: {
    name: 'Lex Luthor',
    draw(t, firing) {
      const b = Math.sin(t * 2) * 1.6, fl = Math.sin(t * 20);
      ctx.save(); ctx.translate(0, b);
      // boot thrusters with flicker
      for (const x of [20, 30]) {
        ipPoly('#fb923c', [[x - 2.5, 42], [x + 2.5, 42], [x + fl * 0.8, 47.5 + fl]]);
        box(x - 3.5, 36, 7, 7, 2, shine(0, 36, 0, 43, '#22c55e', '#166534'));
      }
      // far arm
      ipLimb(37, 24, 41, 31, 6, '#15803d'); circle(41, 32, 3.2, '#7e22ce');
      // green warsuit torso with purple chest plate
      box(14, 19, 23, 19, 5, shine(0, 19, 0, 38, '#4ade80', '#15803d'));
      box(20, 22, 11, 9, 3, shine(0, 22, 0, 31, '#a855f7', '#581c87'));
      circle(25.5, 26.5, 2.4, '#fde047');
      // shoulders
      circle(15, 21, 5.6, shine(10, 15, 20, 27, '#a855f7', '#581c87')); circle(36, 21, 5.6, shine(31, 15, 41, 27, '#a855f7', '#581c87'));
      // near arm holds the kryptonite out front (left)
      ipLimb(14, 24, 8, 28, 6, '#16a34a'); circle(6.5, 28.5, 3.6, '#7e22ce');
      ipPoly(shine(2, 14, 10, 28, '#bbf7d0', '#22c55e'), [[6.5, 13], [10, 18], [9, 26], [4, 26], [3, 18]]);   // kryptonite crystal
      ipStroke('#14532d', 0.8, () => { ctx.moveTo(6.5, 13); ctx.lineTo(6, 26); ctx.moveTo(3, 18); ctx.lineTo(10, 18); });
      ipOrb(6.5, 20, 7.5, '#4ade80', firing, t);
      // bald head, scowl, tall collar
      ipPoly('#15803d', [[18, 18], [20, 11], [32, 11], [34, 18]]);
      circle(26, 12.5, 7.4, shine(19, 6, 33, 20, '#fbd9b4', '#d9a371'));
      ellipse(30.8, 12.8, 1.4, 2.2, '#e8b88a');                         // ear on the far side
      eye(22.2, 12.8, 2.3, -0.7); eye(28, 12.8, 2.1, -0.7);
      ipStroke('#111', 1.3, () => { ctx.moveTo(18.8, 9.8); ctx.lineTo(24, 11.4); ctx.moveTo(32, 9.6); ctx.lineTo(27, 11.2); }); // angry brows
      ipStroke('#7f1d1d', 1, () => { ctx.arc(24.5, 20, 3, Math.PI * 1.15, Math.PI * 1.85); });                                  // frown
      ctx.restore();
    },
  },
  // ------------------------------------------------ Plankton (vs SpongeBob)
  spongebob: {
    name: 'Plankton',
    draw(t, firing) {
      const b = Math.sin(t * 2) * 1.6, fl = Math.sin(t * 22);
      ctx.save(); ctx.translate(0, b);
      // pod thruster flame
      ipPoly('#fb923c', [[19.5, 42], [28.5, 42], [24 + fl, 48 + fl * 0.8]]);
      ipPoly('#fde047', [[21.5, 42], [26.5, 42], [24, 46]]);
      // pod bowl
      shape(shine(0, 32, 0, 44, '#94a3b8', '#334155'), () => { ctx.moveTo(8, 33); ctx.lineTo(40, 33); ctx.quadraticCurveTo(38, 43, 24, 43); ctx.quadraticCurveTo(10, 43, 8, 33); ctx.closePath(); });
      for (const x of [15, 24, 33]) circle(x, 38, 1.2, '#cbd5e1');
      // Plankton: tiny green, single huge eye, twin antennae
      ipStroke('#15803d', 1.2, () => { ctx.moveTo(22, 21); ctx.quadraticCurveTo(19, 14, 15, 13 + Math.sin(t * 3)); ctx.moveTo(27, 21); ctx.quadraticCurveTo(31, 14, 34, 13 + Math.sin(t * 3 + 1)); });
      circle(15, 13 + Math.sin(t * 3), 1.8, '#22c55e'); circle(34, 13 + Math.sin(t * 3 + 1), 1.8, '#22c55e');
      ellipse(24.5, 27, 7.5, 8.5, shine(0, 19, 0, 35, '#4ade80', '#15803d'));
      ipEye(22, 25.5, 5.2, 5.8, '#ef4444', -0.8);
      ipStroke('#111', 1.4, () => { ctx.moveTo(16.5, 19.6); ctx.lineTo(25, 22.4); });                    // evil brow
      ipStroke('#14532d', 1, () => { ctx.arc(23, 30.5, 3.2, 0.2, 2.9); });                              // smirk
      ipLimb(19, 31, 15, 34, 1.8, '#22c55e'); ipLimb(30, 31, 33, 34, 1.8, '#22c55e');
      // glass dome over him
      ctx.save(); ctx.globalAlpha = 0.28; ctx.lineWidth = 1;
      shape('#bae6fd', () => { ctx.arc(24, 33, 15, Math.PI, 0); ctx.closePath(); });
      ctx.restore();
      // front blaster
      box(2, 33.5, 12, 5, 2, '#475569'); box(3.5, 32, 3, 8, 1.2, '#991b1b');
      ipOrb(2.5, 36, 6, '#fb7185', firing, t);
      ctx.restore();
    },
  },
  // ------------------------------------------------ Fire Nation war balloon (vs Aang)
  aang: {
    name: 'Azula',
    draw(t, firing) {
      const b = Math.sin(t * 2) * 1.6, spin = Math.cos(t * 16);
      ctx.save(); ctx.translate(0, b);
      // tail propeller
      ipLimb(41, 20, 45, 20, 1.6, '#475569');
      ellipse(45.5, 20, 1.2, 8 * Math.abs(spin) + 1.5, '#cbd5e1');
      ipPoly('#7f1d1d', [[38, 20], [45, 10], [42, 20]]); ipPoly('#7f1d1d', [[38, 24], [45, 32], [42, 24]]);   // fins
      // ropes to the gondola
      ipStroke('#78350f', 1.2, () => { ctx.moveTo(16, 27); ctx.lineTo(18.5, 35); ctx.moveTo(32, 27); ctx.lineTo(30, 35); });
      // balloon envelope: charred red-black with ribs
      ellipse(24, 16, 20, 13, shine(0, 3, 0, 29, '#dc2626', '#450a0a'));
      ipStroke('#1c0a0a', 1, () => { for (const dx of [-13, -6, 6, 13]) { ctx.moveTo(24 + dx * 0.45, 3.6); ctx.quadraticCurveTo(24 + dx * 1.5, 16, 24 + dx * 0.55, 28.7); } });
      // Fire Nation emblem: red flame on a gold disc
      circle(24, 16, 7, '#fbbf24');
      shape('#dc2626', () => {
        ctx.moveTo(24, 9.5); ctx.quadraticCurveTo(29.5, 14.5, 27.5, 19); ctx.quadraticCurveTo(26.5, 22, 24, 22);
        ctx.quadraticCurveTo(20.5, 22, 20.6, 18); ctx.quadraticCurveTo(20.6, 15.6, 23, 14); ctx.quadraticCurveTo(22.4, 11.6, 24, 9.5); ctx.closePath();
      });
      // gondola with cannon
      box(14, 34, 22, 8, 3, shine(0, 34, 0, 42, '#64748b', '#1e293b'));
      box(14, 37, 22, 2, 0.5, '#991b1b');
      for (const x of [18, 25, 32]) circle(x, 40, 0.9, '#cbd5e1');
      box(3.5, 35.5, 13, 4.5, 2, '#334155'); box(2.2, 34.4, 3.4, 6.8, 1.2, '#991b1b');
      ipOrb(2.5, 37.8, 6.5, '#fb923c', firing, t);
      ctx.restore();
    },
  },
  // ------------------------------------------------ Big Meatball (vs Super Marinara)
  marinara: {
    name: 'Big Meatball',
    draw(t, firing) {
      const b = Math.sin(t * 2) * 1.6, wob = Math.sin(t * 4) * 0.8;
      ctx.save(); ctx.translate(0, b);
      // spikes all around
      for (let i = 0; i < 12; i++) {
        const a = i * IP_TAU / 12 + 0.2, r0 = 14, r1 = 18.8 + (i % 2) * 1.6 + wob * (i % 2 ? 1 : -1);
        const dx = Math.cos(a), dy = Math.sin(a), px = -dy * 2.6, py = dx * 2.6;
        ipPoly('#7c2d12', [[24 + dx * r0 + px, 27 + dy * r0 + py], [24 + dx * r1, 27 + dy * r1], [24 + dx * r0 - px, 27 + dy * r0 - py]]);
      }
      // the meatball itself
      circle(24, 27, 15, shine(12, 12, 36, 42, '#b45309', '#451a03'));
      ctx.save(); ctx.fillStyle = '#d97706'; ctx.globalAlpha = 0.5;
      for (const [x, y] of [[14, 30], [32, 33], [28, 40], [17, 38], [33, 23]]) { ctx.beginPath(); ctx.arc(x, y, 1.3, 0, IP_TAU); ctx.fill(); }
      ctx.restore();
      // dripping marinara
      shape('#dc2626', () => { ctx.moveTo(12, 19); ctx.quadraticCurveTo(24, 8, 36, 19); ctx.lineTo(34, 21); ctx.lineTo(32.5, 26); ctx.lineTo(30, 21); ctx.lineTo(25, 22); ctx.lineTo(22, 28); ctx.lineTo(20, 21); ctx.lineTo(15, 22); ctx.closePath(); });
      // gold crown with gems
      shape(shine(0, 3, 0, 14, '#fde047', '#ca8a04'), () => { ctx.moveTo(14.5, 14); ctx.lineTo(15.5, 4.5); ctx.lineTo(19.5, 9.5); ctx.lineTo(24, 2.5); ctx.lineTo(28.5, 9.5); ctx.lineTo(32.5, 4.5); ctx.lineTo(33.5, 14); ctx.closePath(); });
      circle(19.5, 11.4, 1.2, '#3b82f6'); circle(24, 9.5, 1.3, '#ef4444'); circle(28.5, 11.4, 1.2, '#3b82f6');
      // furious face
      eye(17.5, 24, 3.6, -0.7); eye(28, 24, 3.6, -0.7);
      ipStroke('#111', 2, () => { ctx.moveTo(12.4, 18.8); ctx.lineTo(21.4, 22); ctx.moveTo(34.6, 18.8); ctx.lineTo(25.4, 22); });
      shape('#450a0a', () => { ctx.ellipse(21, 33, 7.5, 3.6 + firing * 2.4, 0, 0, IP_TAU); });
      ctx.save(); ctx.lineWidth = 0.8;
      ipPoly('#fff', [[15, 31], [17.5, 31.8], [16.2, 34.4]]); ipPoly('#fff', [[21, 30], [24, 30.4], [22.4, 33.6]]); ipPoly('#fff', [[27, 31], [28.4, 33.4], [24.8, 32]]);
      ctx.restore();
      ipOrb(11.5, 33, 6.8, '#f87171', firing, t);                         // tomato-sauce charge in the mouth
      ctx.restore();
    },
  },
  // ------------------------------------------------ Dr. Eggplant (vs Soggy)
  soggy: {
    name: 'Dr. Eggplant',
    draw(t, firing) {
      const b = Math.sin(t * 2) * 1.6, fl = Math.sin(t * 22);
      ctx.save(); ctx.translate(0, b);
      // hover flame under the saucer
      ipPoly('#fb923c', [[19.5, 43], [28.5, 43], [24 + fl, 48 + fl * 0.8]]);
      ipPoly('#fde047', [[21.5, 43], [26.5, 43], [24, 46.5]]);
      // plump eggplant body
      ellipse(24, 21, 11.5, 14.5, shine(12, 6, 36, 36, '#a855f7', '#4c1d95'));
      ellipse(19, 14, 2.4, 4.5, '#c084fc', 0.5);                          // glossy highlight
      // green calyx and stem
      shape('#16a34a', () => { ctx.moveTo(15.5, 9.5); ctx.lineTo(20.5, 8.5); ctx.lineTo(24, 4.5); ctx.lineTo(27.5, 8.5); ctx.lineTo(32.5, 9.5); ctx.lineTo(27, 11.5); ctx.lineTo(24, 12.5); ctx.lineTo(21, 11.5); ctx.closePath(); });
      ipLimb(24, 5, 25.5, 1.2, 2.2, '#15803d');
      // goggles, eyes, curly mustache
      circle(19, 17, 4.6, '#e0f2fe'); circle(28.6, 17, 4.6, '#e0f2fe');
      eye(19, 17, 3.2, -0.7); eye(28.6, 17, 3.2, -0.7);
      ipStroke('#475569', 1.6, () => { ctx.moveTo(23.6, 17); ctx.lineTo(24, 17); });
      ellipse(19, 24, 5.2, 2.2, '#111', -0.3); ellipse(28, 24, 5.2, 2.2, '#111', 0.3);
      ipStroke('#111', 1.2, () => { ctx.moveTo(14, 25.5); ctx.quadraticCurveTo(11.5, 27, 12.6, 22.8); ctx.moveTo(33, 25.5); ctx.quadraticCurveTo(35.5, 27, 34.4, 22.8); });
      // arm lifting a bubbling flask toward the player (left)
      ipLimb(15, 27, 9.5, 29, 3.4, '#7e22ce');
      box(4.5, 21, 3, 5, 1, '#e0f2fe');
      ellipse(6, 30.5, 5.2, 5, '#e0f2fe');
      ellipse(6, 31.8, 4, 3.6, '#84cc16');
      ipOrb(6, 19.5, 7, '#a3e635', firing, t);
      // teacup hover-vehicle with saucer
      ellipse(24, 41.8, 13.5, 2.4, shine(0, 40, 0, 44, '#f8fafc', '#94a3b8'));
      shape(shine(0, 32, 0, 42, '#ffffff', '#cbd5e1'), () => { ctx.moveTo(11.5, 32); ctx.lineTo(36.5, 32); ctx.quadraticCurveTo(35.5, 41.4, 24, 41.4); ctx.quadraticCurveTo(12.5, 41.4, 11.5, 32); ctx.closePath(); });
      ipStroke('#3b82f6', 1.6, () => { ctx.moveTo(12.4, 35); ctx.lineTo(35.6, 35); });
      ipStroke(OUTLINE, 3.4, () => { ctx.arc(37, 36, 3.4, -1.6, 1.6); });
      ipStroke('#f8fafc', 1.8, () => { ctx.arc(37, 36, 3.4, -1.6, 1.6); });
      ctx.restore();
    },
  },
  // ------------------------------------------------ The IRS Ghost (vs Tax-Man)
  taxman: {
    name: 'The IRS Ghost',
    draw(t, firing) {
      const b = Math.sin(t * 2) * 1.6;
      ctx.save(); ctx.translate(0, b);
      // Pac-style ghost: dome head, wavy skirt
      shape(shine(0, 6, 0, 46, '#7dd3fc', '#2563eb'), () => {
        ctx.moveTo(38, 43); ctx.lineTo(38, 20); ctx.arc(24, 20, 14, 0, Math.PI, true); ctx.lineTo(10, 43);
        for (let i = 0; i < 4; i++) {
          const x0 = 10 + i * 7, w = Math.sin(t * 4 + i * 1.7) * 1.4;
          ctx.quadraticCurveTo(x0 + 1.75, 48 + w, x0 + 3.5, 43 - w * 0.5);
          ctx.quadraticCurveTo(x0 + 5.25, 48 - w, x0 + 7, 43 + w * 0.3);
        }
        ctx.closePath();
      });
      // big eyes staring left
      eye(17, 23, 5.2, -0.9); eye(29.5, 23, 5.2, -0.9);
      // green accountant's visor (the Tax-Man's very own)
      ctx.save(); ctx.globalAlpha = 0.9;
      shape(shine(0, 8, 0, 18, '#4ade80', '#15803d'), () => { ctx.moveTo(4, 17); ctx.quadraticCurveTo(10, 10, 22, 8.5); ctx.lineTo(38, 12); ctx.lineTo(38, 17); ctx.quadraticCurveTo(22, 13.5, 4, 19.5); ctx.closePath(); });
      ctx.restore();
      // stubby arm clutching a red-stamped form
      ellipse(14, 34, 4.4, 3, '#7dd3fc', 0.4);
      ctx.save(); ctx.translate(7, 29); ctx.rotate(-0.12);
      box(-6, -9, 13, 17, 1, '#f8fafc');
      ipStroke('#94a3b8', 0.9, () => { for (let y = -6; y < 1; y += 2.4) { ctx.moveTo(-4, y); ctx.lineTo(5, y); } });
      ctx.save(); ctx.translate(0.5, 3.5); ctx.rotate(-0.35);
      box(-5, -2.6, 10, 5.2, 0.8, '#fee2e2'); ipText('DUE', 0, 0.2, 4.4, '#b91c1c');
      ctx.restore();
      ctx.restore();
      ipOrb(7.5, 32.5, 7, '#ef4444', firing, t);                          // stamp glows before it fires
      ctx.restore();
    },
  },
  // ------------------------------------------------ Gluten-dorf (vs Lunk)
  lunk: {
    name: 'Gluten-dorf',
    draw(t, firing) {
      const b = Math.sin(t * 2) * 1.6, hem = Math.sin(t * 3);
      ctx.save(); ctx.translate(0, b);
      // charred robe with ragged hem
      shape(shine(0, 22, 0, 46, '#57534e', '#0c0a09'), () => {
        ctx.moveTo(14, 45); ctx.lineTo(17, 22); ctx.lineTo(33, 22); ctx.lineTo(37, 45);
        ctx.lineTo(33, 42.5 + hem); ctx.lineTo(29, 46); ctx.lineTo(25, 43 - hem); ctx.lineTo(21, 46.5); ctx.lineTo(17.5, 43); ctx.closePath();
      });
      ctx.save(); ctx.fillStyle = '#a16207'; ctx.globalAlpha = 0.55;
      for (const [x, y] of [[20, 30], [30, 33], [25, 38], [33, 40], [19, 41]]) { ctx.beginPath(); ctx.arc(x, y, 1, 0, IP_TAU); ctx.fill(); }
      ctx.restore();
      // far arm
      ipLimb(33, 26, 38, 32, 4.4, '#292524'); circle(39, 33, 2.4, '#78350f');
      // near arm holds the ember staff up and forward (left)
      ipLimb(18, 28, 10, 27, 4.6, '#292524'); circle(9, 26.6, 2.8, '#78350f');
      ipLimb(9, 12, 9.5, 46, 2.2, '#57534e');
      ipPoly('#57534e', [[6, 11], [9, 9], [12, 11], [10.5, 12.5], [9, 11.5], [7.5, 12.5]]);   // prongs cradling the orb
      ipOrb(9, 8.5, 7.5, '#f97316', firing, t);
      // burnt-toast face with a crust edge
      ellipse(25.5, 18, 9, 8.2, '#78350f');
      ellipse(25.5, 18, 7.2, 6.4, shine(0, 12, 0, 24, '#c28a4a', '#7c4a1e'));
      ctx.save(); ctx.fillStyle = '#1c1917'; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(29, 22, 2.2, 0, IP_TAU); ctx.arc(22, 13.5, 1.6, 0, IP_TAU); ctx.fill(); ctx.restore();
      // flour-white beard
      shape('#e7e5e4', () => { ctx.moveTo(18.5, 20); ctx.lineTo(32.5, 20); ctx.lineTo(29.5, 27); ctx.lineTo(25.5, 32); ctx.lineTo(22, 27); ctx.closePath(); });
      // glowing red eyes, scowling
      ctx.save(); ctx.lineWidth = 0; ctx.fillStyle = '#ef4444'; ctx.globalAlpha = 0.35 + firing * 0.5;
      ctx.beginPath(); ctx.arc(22, 16.4, 3.4 + firing * 2, 0, IP_TAU); ctx.arc(29, 16.4, 3.4 + firing * 2, 0, IP_TAU); ctx.fill(); ctx.restore();
      ellipse(22, 16.4, 2, 1.5, firing > 0.5 ? '#fef08a' : '#f87171'); ellipse(29, 16.4, 2, 1.5, firing > 0.5 ? '#fef08a' : '#f87171');
      ipStroke('#111', 1.3, () => { ctx.moveTo(18.4, 13); ctx.lineTo(24, 14.6); ctx.moveTo(32.6, 13); ctx.lineTo(27, 14.6); });
      // pointy wizard hat made of crust
      ellipse(25.5, 11, 12, 2.6, '#44403c');
      shape(shine(0, 0, 0, 11, '#78350f', '#1c1917'), () => { ctx.moveTo(15.5, 11); ctx.quadraticCurveTo(22, 8, 24, 0.8); ctx.quadraticCurveTo(26.6, 7, 35.5, 11); ctx.closePath(); });
      box(18.5, 8, 14, 2, 0.8, '#facc15');
      ctx.restore();
    },
  },
};

// Draw a villain centered at (x,y). Art is authored facing LEFT, and the transform is scale(facing,1):
// facing=1 -> faces left (as drawn), facing=-1 -> mirrored to face right.
function drawVillain(id, x, y, facing, t, firing) {
  const v = VILLAINS[id] || VILLAINS.taxman;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.translate(-24, -24);
  ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = OUTLINE;
  v.draw(t, Math.max(0, Math.min(1, firing || 0)));
  ctx.restore();
}
