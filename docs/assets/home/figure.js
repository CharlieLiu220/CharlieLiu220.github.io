// Animated figure for the Home page background. No libraries.
// One little world repeats sideways; he runs from place to place in it.
// Units: the ground is y = 0, up is negative, he is about 145 units tall.
{
const cv = document.getElementById("figure"), c = cv.getContext("2d"), TAU = Math.PI * 2;
const root = document.documentElement;
// a pencil sketch: ink lines on bare paper, with a light wash of colour on a few things
const SOLID = ["hair", "cap", "court", "slate", "floor", "locker"]; // painted in full, not washed
const wash = { leaf:"#58b06a", wood:"#b98254", water:"#4fb4e0", deep:"#4fb4e0", court:"#a14b4f", slate:"#93a7b7", crest:"#3f63b5", mat:"#9a7fd1", green:"#4fa64f", flame:"#ff8a3c", sand:"#e6c08a", brick:"#b8674c", concrete:"#aab3b8", cap:"#2563c9", gold:"#d8ab4e", floor:"#94705b", glass:"#a9d8ee", goose:"#a98763", ball:"#d3ea2e", book:"#3f8fd0", desk:"#d59a62", chair:"#f29cb0", red:"#f2555a", screen:"#fff0b8", cab:"#87705f", locker:"#a4aea3", steel:"#a9b3ba", tile:"#9fcdb0", phones:"#ffc633", sun:"#ffb84d" };
const PAL = {
  light: { ...wash, ink:"#3a3841", faint:"#c9c5bd", stone:"#b3a58e", paper:"#ffffff", hair:"#34323b", tint:.38 },
  dark: { ...wash, court:"#8a4146", slate:"#62778a", floor:"#54403a", locker:"#535e58", ink:"#e6e1d5", faint:"#4a5568", stone:"#7d7c7a", paper:"#1a2230", hair:"#0a0d13", tint:.42 } };
let K = PAL.light;

// ---- pencil line: every point trembles a little, redrawn 4 times a second, and each line is gone over twice ----
let boil = 0, n = 0, wob = .6;
const rnd = () => { const s = Math.sin((++n) * 127.1 + boil * 311.7) * 43758.5; return (s - Math.floor(s) - .5) * 2 * wob; };
const LW = 1.5;
function curve(p, closed) {
  const q = p.map(([x, y]) => [x + rnd(), y + rnd()]), L = q.length, at = i => closed ? q[(i + L) % L] : q[Math.max(0, Math.min(L - 1, i))];
  c.beginPath(); c.moveTo(...q[0]);
  for (let i = 0; i < (closed ? L : L - 1); i++) {
    const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2);
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, ...d);
  }
}
function edges(p) { c.beginPath(); p.forEach(([x, y]) => c.lineTo(x + rnd(), y + rnd())); c.closePath(); }
function draw(path, fill, line, w) {
  const g = c.globalAlpha;
  if (fill) {
    const solid = fill === "#fff" || DYED.includes(fill) || SOLID.some(k => K[k] === fill); path(); c.fillStyle = solid ? fill : K.paper; c.fill();
    if (fill !== K.paper && !solid) { c.save(); c.translate(1.6, 1.4); c.globalAlpha = g * K.tint; path(); c.fillStyle = fill; c.fill(); c.restore(); } // wash, a little off the line
  }
  if (line) { c.strokeStyle = line; path(); c.lineWidth = w; c.stroke(); path(); c.lineWidth = w * .6; c.globalAlpha = g * .55; c.stroke(); c.globalAlpha = g; }
}
const shape = (p, closed, fill, line = K.ink, w = LW) => draw(() => curve(p, closed), fill, line, w);
const poly = (p, fill, line = K.ink, w = LW) => draw(() => edges(p), fill, line, w);
const rect = (x, y, w, h, f, l, lw) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f, l, lw);
const oval = (x, y, a, b, f, l, w) => shape(Array.from({ length: 9 }, (_, i) => [x + a * Math.cos(i / 9 * TAU), y + b * Math.sin(i / 9 * TAU)]), true, f, l, w);
function tube(p, w) { // a limb: ink, then paper on top
  const q = p.map(([x, y]) => [x + rnd() * .7, y + rnd() * .7]);
  for (const [s, lw] of [[K.ink, w + LW * 2], [K.paper, w]]) {
    c.beginPath(); c.moveTo(...q[0]);
    if (q[2]) { const [a, b, d] = q; c.lineTo((a[0] + b[0] * 2) / 3, (a[1] + b[1] * 2) / 3); c.quadraticCurveTo(...b, (d[0] + b[0] * 2) / 3, (d[1] + b[1] * 2) / 3); }
    c.lineTo(...q[q.length - 1]); c.strokeStyle = s; c.lineWidth = lw; c.stroke();
  }
}
const mix = (a, b, u) => a + (b - a) * u, ease = u => (u = Math.max(0, Math.min(1, u)), u * u * (3 - 2 * u));

// a smooth curve through key angles, repeating
const loopKeys = (K, f) => {
  let i = 0; while (f > K[i + 1][0]) i++;
  const n = K.length - 1, a = K[(i + n - 1) % n], b = K[i], d = K[i + 1], e = K[(i + 2) % n || n], u = (f - b[0]) / (d[0] - b[0]);
  return .5 * (2 * b[1] + (d[1] - a[1]) * u + (2 * a[1] - 5 * b[1] + 4 * d[1] - e[1]) * u * u + (3 * b[1] - a[1] - 3 * d[1] + e[1]) * u ** 3);
};
const THIGH = [[0, 32], [.15, 10], [.33, -26], [.48, -12], [.66, 34], [.83, 56], [1, 32]], KNEE = [[0, 14], [.15, 34], [.33, 14], [.48, 84], [.64, 112], [.83, 66], [1, 14]];
const TREEPOSE = 4.6, TOSS = 1.5, sip = t => { const f = t % 4.2; return ease((f - 1) / .8) * (1 - ease((f - 2.7) / .8)); };

// ---- poses. h: hip, lean: body angle, s*: hands and feet relative to him ----
const TORSO = 40, sh = p => [p.hx + TORSO * Math.sin(p.lean), p.hy - TORSO * Math.cos(p.lean)];
const base = { hx:0, hy:-47, lean:0, hd:0, rot:0, ax:10, ay:-52, bx:-6, by:-52, fx:9, fy:0, gx:-7, gy:0, fa:.45, ga:.45, fp:0, gp:0, al:19.5 }; // fa, ga: how far each foot turns with its shin; fp, gp: how far each foot tips; al: arm length
const STAND = { ...base, hy: -49.3, lean: .02, fx: 6, gx: -5, fa: 0, ga: 0, ax: 5, ay: -46.5, bx: -1, by: -46.5 };
const STRIDE = 70, STANCE = .62;
const POSE = {
  run(f) { // a real stride, f: strides so far; drive the knee, land, push off, kick the heel up
    const y0 = -49.5 - 2.6 * Math.cos(2 * TAU * (f - .38)), o = { ...base, hy: y0, lean: .27 + .03 * Math.sin(2 * TAU * f), rot: -.1 + .03 * Math.sin(2 * TAU * f) };
    const leg = f => {
      f -= Math.floor(f); const a = loopKeys(THIGH, f) * Math.PI / 180, b = a - loopKeys(KNEE, f) * Math.PI / 180, up = ease((f - .24) / .14) * (1 - ease((f - .9) / .1));
      return [23 * (Math.sin(a) + Math.sin(b)), mix(0, y0 + 23 * (Math.cos(a) + Math.cos(b)) + 5, up), up];
    };
    const arm = k => { const a = (-14 + 44 * k) * Math.PI / 180, b = a + 1.7; return [19.5 * (Math.sin(a) + Math.sin(b)), 6 + 19.5 * (Math.cos(a) + Math.cos(b))]; };
    const A = leg(f), B = leg(f + .5), k = Math.cos(TAU * (f + .16)), [x, y] = sh(o), R = arm(-k), L = arm(k);
    return { ...o, fx: A[0], fy: Math.min(0, A[1]), gx: B[0], gy: Math.min(0, B[1]), fa: A[2], ga: B[2], ax: x + R[0], ay: y + R[1], bx: x + L[0], by: y + L[1] };
  },
  walk(f, k = 1) { // an easy stride: heel first, roll over a nearly straight leg, push off the toes. f: strides so far, k: length of step
    const leg = f => { // where the ankle is, how high, and how the foot tips
      f -= Math.floor(f);
      if (f < STANCE) { const x = 19 - STRIDE * f, tip = -.32 * (1 - ease(f / .1)) + .75 * ease((f - .36) / .26), toe = 11 * Math.max(0, tip); return [x + 11 * (1 - Math.cos(Math.max(0, tip))), -toe * Math.sin(Math.max(0, tip)) / Math.max(.01, tip) - 1.5 * (1 - ease(f / .1)), tip]; }
      const u = (f - STANCE) / (1 - STANCE), a = 19 - STRIDE * STANCE + 11 * (1 - Math.cos(.75)); return [mix(a, 19, ease(u) * .75 + u * .25), mix(-7.5, -1.5, u) - 3 * Math.sin(Math.PI * u), mix(.75, -.32, ease(u * 1.15))];
    };
    const A = leg(f), B = leg(f + .5), o = { ...base, hy: -48.1 + 1.7 * Math.cos(2 * TAU * (f - .02)) * k - 1.2 * (1 - k), lean: .03 + .02 * k, rot: -.02 + .015 * Math.sin(2 * TAU * f), fa: 0, ga: 0 }, [x, y] = sh(o);
    const arm = q => { const a = .06 + .4 * k * q, b = a + .16 + .22 * k * Math.max(0, q + .3); return [x + 19.3 * (Math.sin(a) + Math.sin(b)), y + 6 + 19.3 * (Math.cos(a) + Math.cos(b)) - 1]; };
    const q = Math.cos(TAU * (f - .02)), R = arm(-q), L = arm(q);
    return { ...o, fx: A[0] * k + 1 - k, fy: A[1] * k, fp: A[2] * k, gx: B[0] * k + 1 - k, gy: B[1] * k, gp: B[2] * k, ax: R[0], ay: R[1], bx: L[0], by: L[1] };
  },
  sit() { return { ...base, hy: -33, lean: -.06, fx: 25, gx: 15, ax: 22, ay: -44, bx: 17, by: -42 }; }, // in the car
  ride() { return POSE.sit(); },
  board(t) { return blend(STAND, POSE.sit(), ease((t - .15) / .8)); },
  alight(t) { return blend(POSE.sit(), STAND, ease((t - .1) / .8)); },
  swim(t) {
    const q = t * 4.6, hy = 6 + 1.5 * Math.sin(q * 2), o = { ...base, hx: -22, hy, lean: 1.42, hd: -.62, rot: -.12 + .1 * Math.sin(q) }, [x, y] = sh(o);
    return { ...o, ax: x + 35 * Math.cos(q), ay: y + 33 * Math.sin(q), bx: x - 35 * Math.cos(q), by: y - 33 * Math.sin(q),
      fx: -67, fy: hy + 7 * Math.sin(t * 16), gx: -67, gy: hy - 7 * Math.sin(t * 16) };
  },
  tennis() { return base; }, // drawn from the front, see frontTennis
  yoga(t) { // tree pose from the front, then warrior from the side
    const o = { ...base, hy: -32, fx: 31, gx: -37, fa: 0, ga: 0, al: 20.8 }, [x, y] = sh(o), b = .6 * Math.sin(t * 1.6);
    return blend(STAND, { ...o, ax: x + 40, ay: y + 5 + b, bx: x - 40, by: y + 5 - b }, ease((t - TREEPOSE - .1) / .8));
  },
  cook(t) { const q = t * TAU / TOSS, j = Math.max(0, Math.sin(q)); return { ...base, hy: -46.5, lean: .1, hd: .08, rot: .12 - .05 * j, fx: 10, gx: -9, ax: 33 - 4 * j, ay: -52 - 5 * j, bx: 42 + 5 * Math.cos(q * 2), by: -66 + 3 * Math.sin(q * 2) }; },
  news(t) {
    const o = { ...base, hy: -33, lean: -.04, fx: 27, gx: 17, bx: 29, by: -52 + .5 * Math.sin(t * 2) }, [x, y] = sh(o), k = sip(t);
    return { ...o, hd: .1 - .16 * k, rot: .1 - .2 * k, ax: mix(50, x + 21, k), ay: mix(-50, y - 6, k) };
  },
  read(t) { return { ...base, hy: -30, lean: -.2, hd: .32, rot: .13 + .03 * Math.sin(t * 1.3), fx: 37, gx: 28, ax: 27, ay: -55 + .6 * Math.sin(t * 2), bx: 23, by: -51 }; },
  work(t) { return { ...base, hy: -33, lean: .1, hd: .05, rot: .03 * Math.sin(t * 1.7), fx: 25, gx: 15, ax: 41, ay: -50 - 2.4 * Math.abs(Math.sin(t * 11)), bx: 34, by: -50 - 2.4 * Math.abs(Math.cos(t * 9)) }; },
  music() { return { ...base }; } };
const blend = (a, b, u) => Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], u)]));

// ---- places and timing ----
// One day, left to right: yoga, park, tennis, pool, concert, then home to read; the next morning coffee, work, cooking, and out to the yoga mat again.
const YOGA = -1800, PARK = -1150, COURT = -255, GYM = [325, 1135], CABINS = [432, 1050], POOL = [560, 930], HALL = [2285, 2832], SEAT = 2470;
const HOUSE = [3992, 5514], WALL = 4422, WALL2 = 5074, READ = 4187, COFFEE = 4604, DESK = 4819, STOVE = 5264, P = 7579, WEST = -2060, RALLY = 2.7, RUN = 150;
const TRIPS = [[GYM[1] + 185, HALL[0] - 175], [HALL[1] + 185, HOUSE[0] - 175]], INSIDE = -38; // where each car waits and where it stops; his seat, from the middle of the car
const SEG = [];
let D = 0;
const add = (pose, from, to, dur, cam, extra) => { SEG.push({ pose, from, to, dur, cam, t0: D, ...extra }); D += dur; };
// he picks up speed, moves, and slows down again; in, out: how long that takes
const go = (pose, to, v, up = .5, down = .5) => { const a = SEG[SEG.length - 1].to; add(pose, a, to, (to - a) / v + (up + down) / 2, pose === "ride" ? 85 : 45, { v, up, down }); };
// slide: he stops in front of a chair and sits back into it, so his feet stay where they are
const waymo = ([a, b]) => { go("walk", a + INSIDE, 82); stay("board", a + INSIDE, 1.15, 60); go("ride", b + INSIDE, 270, 1.5, 1.5); stay("alight", b + INSIDE, 1.05, 45); };
const stay = (pose, x, dur, cam, extra) => add(pose, x, x, dur, cam, extra);
stay("yoga", YOGA, 9.4, 0); go("run", COURT, RUN, .8, .8);
stay("tennis", COURT, RALLY * 3 + .7, 0); go("run", CABINS[0], RUN, .7, 1);
stay("change", CABINS[0], .6, 30); go("walk", 520, 74, .3, .3);
add("swim", 520, 625, .75, 20, { hop: 40, suit: 1 }); add("swim", 625, 880, 6.5, 0, { wet: 1 }); add("out", 880, 965, .7, 20, { hop: 20 });
go("walk", CABINS[1], 74, .3, .3); stay("change", CABINS[1], .6, 45); waymo(TRIPS[0]); go("walk", SEAT, 82);
stay("music", SEAT, 9.6, 70); waymo(TRIPS[1]); go("walk", READ + 31, 82);
stay("read", READ, 7.5, 25, { slide: 31 }); go("walk", COFFEE + 21, 76);
stay("news", COFFEE, 8.4, 116, { slide: 21 }); go("walk", DESK + 19, 76);
stay("work", DESK, 7.5, 45, { slide: 19 }); go("walk", STOVE, 76);
stay("cook", STOVE, TOSS * 5.5, 45); go("walk", P + YOGA, 80);
const moved = (s, lt) => { const { v, up, down, dur } = s, e = dur - lt; return lt < up ? v * lt * lt / 2 / up : e < down ? s.to - s.from - v * e * e / 2 / down : v * (lt - up / 2); }; // how far he has come
const pace = (s, lt) => Math.max(0, Math.min(1, lt / s.up, (s.dur - lt) / s.down)); // 0: standing, 1: full speed
const xAt = (s, lt) => s.v ? s.from + moved(s, lt) : s.slide ? s.from + s.slide * (1 - ease(lt / .6)) : mix(s.from, s.to, lt / s.dur);
const steps = (s, lt) => { // strides so far, given that a stride is as long as his speed allows: k = LOW + (1 - LOW) * pace
  const ramp = (T, r) => s.v * T / STRIDE * (r / (1 - LOW) - LOW / (1 - LOW) ** 2 * Math.log(1 + (1 - LOW) * r / LOW)), flat = s.dur - s.up - s.down, all = ramp(s.up, 1) + s.v * flat / STRIDE + ramp(s.down, 1);
  const f = lt < s.up ? ramp(s.up, lt / s.up) : lt < s.up + flat ? ramp(s.up, 1) + s.v * (lt - s.up) / STRIDE : all - ramp(s.down, Math.max(0, (s.dur - lt) / s.down)), whole = Math.max(1, Math.round(all));
  return [f * whole / all, all / whole];
};
const strut = (s, lt) => { const [f, fit] = steps(s, lt), k = pace(s, lt); return blend(STAND, POSE.walk(f, (LOW + (1 - LOW) * k) * Math.min(1.12, fit)), ease(k / .35)); };
const poseAt = (s, lt) => s.pose === "walk" ? strut(s, lt) : s.pose === "ride" ? POSE.ride() : s.v ? blend(STAND, POSE[s.pose](moved(s, lt) / 111), ease(pace(s, lt))) : POSE[s.pose] && s.pose !== "tennis" && s.pose !== "music" ? POSE[s.pose](lt) : STAND;
const LOW = .3, FLIP = .4; // turning around, like a paper figure: he gets narrow, then shows his other side
const turn = (s, lt) => { const u = Math.min(1, lt / FLIP, ((s.pose === "yoga" ? TREEPOSE : s.dur) - lt) / FLIP); return u <= 0 ? [false, 1] : [u > .5, u < 1 ? Math.max(.16, Math.abs(Math.cos(Math.PI * u))) : 1]; };
const segAt = t => SEG.findIndex(s => t < s.t0 + s.dur);

function ik(a, b, l, side) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, m = l * 2 - .5;
  if (d > m) { b = [a[0] + dx * m / d, a[1] + dy * m / d]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; }
  const h = Math.sqrt(l * l - d * d / 4);
  return [a, [(a[0] + b[0]) / 2 - dy / d * h * side, (a[1] + b[1]) / 2 + dx / d * h * side], b];
}
const part = (l, u) => [l[0], [mix(l[0][0], l[1][0], u), mix(l[0][1], l[1][1], u)]];

function person(p, o = {}) {
  const s = sh(p), hip = [p.hx, p.hy], P0 = K.paper;
  const legA = ik(hip, [p.fx, p.fy - 5], 23, -1), legB = ik([p.hx - 2, p.hy], [p.gx, p.gy - 5], 23, -1);
  const armA = ik([s[0] + 1, s[1] + 6], [p.ax, p.ay], p.al, 1), armB = ik([s[0] - 1, s[1] + 6], [p.bx, p.by], p.al, 1);
  const arm = l => { tube(l, 5); if (!o.swim) tube(part(l, .75), 8.5); };
  const leg = (l, turn, tip) => {
    tube(l, 6); tube(part(l, .75), 11);
    const [x, y] = l[2], a = Math.atan2(l[2][1] - l[1][1], l[2][0] - l[1][0]) - Math.PI / 2;
    c.save(); c.translate(x, y); c.rotate(o.float ? a : a * turn + tip); oval(4, 1.8, 8, 4, P0); c.restore();
  };
  arm(armB); leg(legB, p.ga, p.gp); leg(legA, p.fa, p.fp);
  const g = p.lean + p.hd, head = [s[0] + 28 * Math.sin(g), s[1] - 26 * Math.cos(g)];
  tube([[s[0], s[1] + 4], [mix(s[0], head[0], .5), mix(s[1], head[1], .5)]], 7); // neck
  c.save(); c.translate(...hip); c.rotate(p.lean); // body
  shape([[-9, 3], [-10, -14], [-9, -32], [-4, -39], [5, -39], [9.5, -32], [10.5, -13], [9, 3], [0, 4]], true, P0);
  if (o.swim) shape([[-9.5, -3], [0, -1.5], [10, -3]], false);
  c.restore();
  c.save(); c.translate(...head); c.rotate(p.rot); // head
  shape([[-15, -8], [-14, 6], [-9, 16], [2, 21.5], [12, 18.5], [17.2, 8], [18, -6], [14, -18], [0, -23], [-12, -18]], true, P0);
  if (o.swim) shape([[-16, 1], [-19, -11], [-10, -23], [4, -26], [16, -18], [19, -8], [6, -9], [-8, -5]], true, K.cap), brand();
  else { // short black hair, brushed to the side
    shape([[-11, 4], [-15.5, 0], [-18, -11], [-14, -21], [-5, -26], [4, -29], [14, -27], [20, -19], [19, -8], [16.5, -13], [11, -15], [4, -14], [-3, -16.5], [-8, -11], [-10, -3]], true, K.hair);
    c.lineWidth = 1.2; c.strokeStyle = K.ink;
  }
  shape([[-9, -1], [-14, -2], [-14.5, 5], [-10, 7]], false, P0); // ear
  c.fillStyle = c.strokeStyle = K.ink; c.lineWidth = 1.6;
  const eyes = [2.5, 13.5];
  for (const x of eyes) { c.beginPath(); if (o.closed || o.blink) { c.arc(x, -.5, 2.4, .1 * Math.PI, .9 * Math.PI); c.stroke(); } else { o.down ? c.ellipse(x + 1.5, .9, 1.6, 2.1, 0, 0, TAU) : c.ellipse(x, .3, 1.3, 1.8, 0, 0, TAU); c.fill(); } }
  if (o.swim) for (const x of eyes) oval(x, 0, 4.8, 3.9, null);
  else {
    for (const [i, x] of eyes.entries()) { // full eyebrows, then glasses
      c.beginPath(); c.lineWidth = 2.5; c.moveTo(x - 3.8, -7.2 + rnd() * .4); c.quadraticCurveTo(x, -9.8, x + 3.8, -7.6 + i * .6); c.stroke();
      const w = i ? 4.5 : 5.2; draw(() => curve([[x - w, -3.6], [x, -4.3], [x + w, -3.6], [x + w - .4, 2.6], [x, 4.8], [x - w + .6, 2.8]], true), null, K.ink, 1.25);
    }
    c.lineWidth = 1.3; c.beginPath(); c.moveTo(7.7, -1.8); c.lineTo(9, -1.8); c.moveTo(-2.7, -2.4); c.lineTo(-11, -1.4); c.stroke();
  }
  shape([[9.6, 3], [11.4, 7], [8.6, 7.8]], false, null, K.ink, 1.2); // nose
  if (o.big) shape([[1.5, 11.2], [7, 12.6], [13, 11], [11, 15.4], [7, 16.8], [3.5, 15.2]], true, P0, K.ink, 1.3); else shape([[2, 12], [5, 14.2], [9, 14.4], [13, 11.8]], false, null, K.ink, 1.5);
  c.restore();
  if (o.book) book(o.t);
  if (o.paper) paper();
  if (o.spatula) spatula(armB[2]);
  arm(armA);
  if (o.cup) espresso(armA[2][0] + 3, armA[2][1] + 1, o.t, .3 * o.cup);
}
function espresso(x, y, t, tilt = 0) { // a small cup
  c.save(); c.translate(x, y); c.rotate(-tilt); shape([[4, -3], [8, -2.5], [7, 2], [3.5, 1.5]], false, null, K.ink, 1.3); poly([[-4.5, -4.5], [4.5, -4.5], [3, 3.5], [-3, 3.5]], K.paper, K.ink, 1.4); c.restore();
  c.globalAlpha *= .5; for (const d of [-1.5, 2]) shape([0, 1, 2, 3].map(i => [x + d + 1.4 * Math.sin(t * 2 + d + i * 1.6), y - 7.5 - i * 3.5]), false, null, K.ink, 1.1); c.globalAlpha /= .5;
}
function paper() { // a news magazine, folded open; no words, no title
  c.save(); c.translate(31, -51); c.rotate(-.12);
  poly([[14, -29], [28, -26], [28, 7], [14, 4]], K.paper); poly([[-3, -26], [14, -29], [14, 4], [-3, 7]], K.red);
  poly([[0, -17], [11, -19], [11, 0], [0, 2]], "#fff", K.ink, 1); oval(5.5, -8.5, 4, 5, K.water, K.ink, 1); // cover picture: a globe
  c.lineWidth = .8; c.strokeStyle = K.ink; c.beginPath(); c.moveTo(1.6, -8.4); c.lineTo(9.4, -9); c.moveTo(5.5, -13.4); c.lineTo(5.5, -3.6); c.stroke();
  c.lineWidth = 2.4; c.strokeStyle = "#fff"; c.beginPath(); c.moveTo(1, -21.6); c.lineTo(10.5, -23.4); c.stroke();
  poly([[17, -25], [25, -23], [25, -13], [17, -15]], K.phones, K.ink, 1); c.lineWidth = .8; c.strokeStyle = K.ink; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(17, -11 + i * 3.6); c.lineTo(25, -9 + i * 3.6); } c.stroke(); c.restore();
}
const WOK = [66, -48];
function spatula([x, y]) { c.save(); c.translate(x, y); c.rotate(Math.atan2(WOK[1] - 4 - y, WOK[0] - x)); tube([[-4, 0], [18, 0]], 1.8); poly([[17, -4], [27, -4.5], [27, 4.5], [17, 4]], K.paper, K.ink, 1.2); c.restore(); }
function brand() { // the small logo on his swimming cap
  c.save(); c.translate(.5, -12.8); c.rotate(-.1); c.fillStyle = "#fff"; c.font = "italic 700 6.6px Arial, Helvetica, sans-serif"; c.textAlign = "center"; c.fillText("speedo", 0, 0); c.restore();
}
function book(t) {
  c.save(); c.translate(29, -54); c.rotate(.12);
  poly([[-12, -18], [5, -14], [23, -20], [23, 4], [5, 10], [-12, 6]], K.book);
  poly([[-9, -18], [5, -14], [5, 7], [-9, 3]], K.paper); poly([[5, -14], [20, -19], [20, 2], [5, 7]], K.paper);
  c.lineWidth = 1; c.globalAlpha *= .5; c.beginPath();
  for (let i = 0; i < 4; i++) { c.moveTo(-6, -12 + i * 4); c.lineTo(2, -9.5 + i * 4); c.moveTo(8, -9.5 + i * 4); c.lineTo(17, -12.5 + i * 4); } c.stroke(); c.globalAlpha /= .5;
  const u = (t % 3.2 - 2.4) / .8; // a page turns
  if (u > 0) { const x = 15 * Math.cos(u * Math.PI), l = 8 * Math.sin(u * Math.PI); shape([[5, -14], [5 + x * .6, -18 - l], [5 + x, -18 - l * .6], [5 + x, 3 - l * .6], [5, 7]], true, K.paper, K.ink, 1.6); }
  c.restore();
}

// ---- the same man seen from the front, for tennis and the tree pose ----
// l and r are the left and right of the picture. q: hands, feet, hip, elbow sides, look (where the face turns)
function front(q, o = {}) {
  const [hx, hy] = q.hip, sy = hy - 38, T = 3 * (q.tw || 0), sl = [hx - 10 + T, sy + 5], sr = [hx + 10 + T, sy + 5], al = q.al || 19.5, k = q.look || 0;
  const arm = l => { tube(l, 5); tube(part(l, .7), 8.5); };
  const arms = () => { arm(ik(sr, q.r, al, q.sr)); arm(ik(sl, q.l, al, q.sl)); };
  const leg = (a, b, side) => { const l = ik(a, [b[0], b[1] - 5], 23, side); tube(l, 6); tube(part(l, .75), 11); const [x, y] = l[2]; c.save(); c.translate(x, y); c.rotate(b[2] || 0); oval(-side * 2, 1.6, 6.5, 4.4, K.paper); c.restore(); };
  leg([hx - 5, hy], q.fl, 1); leg([hx + 5, hy], q.fr, -1);
  tube([[hx + T, sy + 2], [hx + T, sy - 7]], 8); // neck
  if (o.back) arms();
  shape([[hx - 11, hy + 3], [hx - 11.5, hy - 14], [hx - 13 + T, sy + 9], [hx - 9 + T, sy + 1], [hx + T, sy], [hx + 9 + T, sy + 1], [hx + 13 + T, sy + 9], [hx + 11.5, hy - 14], [hx + 11, hy + 3], [hx, hy + 5]], true, K.paper);
  c.save(); c.translate(hx + T * 1.2, sy - 23); c.rotate(q.rot || 0); // head
  for (const d of [-1, 1]) shape([[d * 16, -3], [d * 20.5, -4], [d * 20, 3], [d * 15, 6]], false, K.paper);
  shape([[-17, -6], [-15.5, 8], [-8.5, 17.5], [0, 21], [8.5, 17.5], [15.5, 8], [17, -6], [13, -18], [0, -23], [-13, -18]], true, K.paper);
  shape([[-16, 1], [-19, -10], [-15, -21], [-5, -27], [6, -29], [16, -23], [19.5, -10], [16, 1], [14.8, -8], [11, -14.5], [3, -14], [-5, -16.5], [-12, -12], [-14.8, -7]], true, K.hair);
  c.strokeStyle = c.fillStyle = K.ink; c.lineWidth = 1.2;
  for (const d of [-1, 1]) { // eyes, eyebrows, glasses
    const x = d * 6.8 + k * 3;
    c.beginPath(); c.lineWidth = 1.6; if (o.closed || o.blink) { c.arc(x, -.5, 2.5, .1 * Math.PI, .9 * Math.PI); c.stroke(); } else { c.ellipse(x + k, .4, 1.4, 1.9, 0, 0, TAU); c.fill(); }
    c.beginPath(); c.lineWidth = 2.5; c.moveTo(x - 4, -7.4); c.quadraticCurveTo(x, -9.8, x + 4, -7.4); c.stroke();
    draw(() => curve([[x - 5.2, -3.6], [x, -4.4], [x + 5.2, -3.6], [x + 4.7, 2.8], [x, 5], [x - 4.7, 2.8]], true), null, K.ink, 1.25);
    c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + d * 5.2, -2.4); c.lineTo(d * 16, -2.2); c.stroke();
  }
  c.beginPath(); c.moveTo(-1.5 + k * 3, -1.8); c.lineTo(1.5 + k * 3, -1.8); c.stroke();
  shape([[-1.6 + k * 4, 7.4], [k * 4, 8.6], [1.8 + k * 4, 7.4]], false, null, K.ink, 1.2);
  if (o.big) shape([[-6 + k * 3, 11.4], [k * 3, 12.6], [6 + k * 3, 11.4], [4 + k * 3, 15.4], [k * 3, 16.8], [-4 + k * 3, 15.4]], true, K.paper, K.ink, 1.3); else shape([[-5.5 + k * 3, 12.4], [k * 3, 14.8], [5.5 + k * 3, 12.4]], false, null, K.ink, 1.5);
  c.restore();
  if (q.racket) {
    const [x, y, a, z] = q.racket; c.save(); c.translate(x, y); c.rotate(a); c.scale(z, 1);
    tube([[-4, 0], [14, 0]], 2.4); oval(29, 0, 15, 11, null);
    c.lineWidth = .6; c.strokeStyle = K.ink; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(29 + i * 5, -8.5); c.lineTo(29 + i * 5, 8.5); c.moveTo(17, i * 3.8); c.lineTo(41, i * 3.8); } c.stroke(); c.restore();
  }
  if (!o.back) arms();
}
// two-handed backhand: phase, grip x and y, racket angle, foreshortening, body turn, hip height. He meets the ball at .5
const SWING = [[0, 3, -56, -1.1, .9, 0, -44], [.2, 3, -56, -1.1, .9, 0, -44], [.38, 27, -52, .55, .72, 1.4, -40], [.5, 22, -58, 0, 1.08, .5, -42], [.6, 2, -66, -1.45, 1, -.4, -44], [.7, -21, -80, -2.5, .85, -1, -45], [.84, -20, -79, -2.4, .85, -1, -45], [1, 3, -56, -1.1, .9, 0, -44]];
function frontTennis(t, o) {
  const f = t > .3 + 3 * RALLY ? 0 : Math.max(0, t - .3) / RALLY % 1; let i = 0; while (f > SWING[i + 1][0]) i++;
  const a = SWING[i], b = SWING[i + 1], v = (f - a[0]) / (b[0] - a[0]), u = i > 1 && i < 5 ? v : ease(v), [, x, y, ra, z, tw, hy] = a.map((w, j) => mix(w, b[j], u));
  const over = ease((f - .58) / .1) * (1 - ease((f - .86) / .12)), [bx] = ball(f, t > .3 + 2 * RALLY);
  front({ hip: [2.5 * tw, hy - (f < .2 ? 2 * Math.abs(Math.sin(f * 31)) : 0)], tw, fl: [-18, 0], fr: [19 + 2 * tw, 2 * Math.max(0, tw)], l: [x, y], r: [x + 7 * Math.cos(ra), y + 7 * Math.sin(ra)], sl: mix(1, -1, over), sr: -1,
    racket: [x, y, ra, z], look: Math.max(-1, Math.min(1, bx / 45)), rot: .05 * tw }, { ...o, big: f > .52 });
}
function ball(f, line) { // comes from the viewer over the net, bounces, then flies back past the viewer, larger as it gets closer; line: down the line instead of cross-court
  if (f < .5) { const u = f / .5, v = u / .72, w = (u - .72) / .28; return [mix(-50, 53, u), u < .72 ? mix(80, 7, v) - 312 * v * (1 - v) : mix(7, -58, w) - 32 * w * (1 - w), mix(15, 4.8, Math.sqrt(u))]; }
  const u = Math.min(1, (f - .5) / .36); return [mix(53, line ? 90 : -75, u), mix(-58, 95, u) - 248 * u * (1 - u), mix(4.8, 18, u * u)];
}
function frontTree(t, o) { // yoga: one foot on the other thigh, hands together overhead
  const k = ease((t - .5) / 1.1) * (1 - ease((t - TREEPOSE + 1.1) / .7)), sway = Math.sin(t * 1.3) * k;
  front({ hip: [-3 * k + sway * .6, -46.5], al: mix(19.5, 42.5, k), fl: [mix(-8, -4, k), 0], fr: [mix(8, 0, k), mix(0, -21, k), mix(0, .9, k)], l: [mix(-15, -5 + sway, k), mix(-48, -157, k)], r: [mix(15, -1 + sway, k), mix(-48, -157, k)],
    sl: mix(1, -1, k), sr: mix(-1, 1, k), rot: sway * .03 }, { ...o, back: 1, closed: k > .6 });
}

// ---- scenery ----
function tree(x, k) {
  c.save(); c.translate(x, 0); c.scale(k, k);
  poly([[-9, 2], [-6, -70], [7, -70], [11, 2]], K.wood);
  shape([[-44, -84], [-50, -112], [-30, -136], [-4, -152], [26, -142], [46, -118], [46, -90], [24, -72], [0, -78], [-22, -70]], true, K.leaf);
  shape([[-24, -100], [-16, -106], [-8, -99]], false, null, K.ink, 1.1); shape([[8, -118], [17, -124], [25, -116]], false, null, K.ink, 1.1); shape([[10, -92], [18, -97], [26, -90]], false, null, K.ink, 1.1); c.restore();
}
function parthenon(x) { // Centennial Park, Nashville: eight columns, drawn pale so he stands out in front
  const L = K.stone, F = K.sand;
  for (let i = 0; i < 3; i++) rect(x - 116 + i * 4, -4 - i * 4, 232 - i * 8, 4, F, L);
  rect(x - 92, -72, 184, 60, K.paper, null); rect(x - 13, -52, 26, 40, null, K.faint); // inner wall and door
  for (let i = 0; i < 8; i++) { const a = x - 96 + i * 27.4; poly([[a - 6, -12], [a - 4.8, -70], [a + 4.8, -70], [a + 6, -12]], F, L, 1.3); rect(a - 7.5, -74, 15, 4, F, L); c.lineWidth = .7; c.strokeStyle = L; c.beginPath(); for (const d of [-1.7, 1.7]) { c.moveTo(a + d, -15); c.lineTo(a + d * .8, -67); } c.stroke(); }
  rect(x - 106, -81, 212, 7, F, L); rect(x - 106, -91, 212, 10, F, L);
  c.lineWidth = .9; c.strokeStyle = L; c.beginPath(); for (let i = 0; i < 16; i++) for (const d of [0, 2.6, 5.2]) { c.moveTo(x - 102 + i * 13.3 + d, -89); c.lineTo(x - 102 + i * 13.3 + d, -83); } c.stroke();
  poly([[x - 113, -91], [x, -124], [x + 113, -91]], F, L); poly([[x - 88, -94], [x, -119], [x + 88, -94]], null, L, 1);
  for (const [d, h] of [[-46, 7], [-30, 11], [-14, 15], [0, 19], [14, 15], [30, 11], [46, 7]]) shape([[x + d - 3, -95], [x + d - 2, -95 - h * .7], [x + d, -95 - h], [x + d + 2, -95 - h * .7], [x + d + 3, -95]], false, null, L, .9); // pediment sculptures
}
function goose(x, y, d, t, graze, k = 1) { // Canada goose, d: which way it faces
  c.save(); c.translate(x, y); c.scale(d * k, k);
  c.strokeStyle = K.ink; c.lineWidth = 1.5; c.beginPath(); for (const a of [-2, 3]) { c.moveTo(a, -8); c.lineTo(a, 0); c.lineTo(a + 4, 0); } c.stroke();
  shape([[-19, -17], [-9, -20], [4, -21], [12, -16], [9, -9], [-2, -6], [-11, -10]], true, K.goose); shape([[-12, -15], [-3, -12], [6, -15]], false, null, K.ink, 1.1);
  const g = graze ? ease(Math.sin(t * 1.1 + x) * 1.6 + .6) : 0, hx = mix(15, 23, g) + Math.sin(t * 2 + x) * .8, hy = mix(-40, -4, g), neck = [[9, -16], [mix(13, 19, g), mix(-26, -20, g)], [hx - 1, hy]];
  for (const [q, w] of [[K.ink, 6.4], [K.hair, 4]]) { c.beginPath(); c.moveTo(...neck[0]); c.quadraticCurveTo(...neck[1], ...neck[2]); c.strokeStyle = q; c.lineWidth = w; c.stroke(); }
  c.translate(hx, hy); c.rotate(g * .9); shape([[5, -2.5], [11, 0], [5, 1.8]], true, K.hair); oval(1.5, -.5, 5, 4, K.hair); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-.4, 1, 1.5, 2.6, .3, 0, TAU); c.fill();
  c.restore();
}
function park(t) {
  c.save(); c.translate(PARK, 0); tree(-215, .5); tree(402, .62); c.save(); c.translate(150, 0); c.scale(1.32, 1.32); parthenon(0); c.restore();
  goose(-300, 0, 1, t, 0, .8); goose(-262, 0, -1, t, 1, .8); goose(340, 0, 1, t, 1, .8); c.restore();
}
function flock(t) { // geese on the grass in front
  c.save(); c.translate(PARK, 0); goose(-360, 30, 1, t, 1); goose(-130, 26, 1, t, 0); goose(-88, 36, 1, t, 1); goose(150, 30, -1, t, 0); goose(196, 38, -1, t, 1, .95); goose(236, 28, 1, t, 0, .9); c.restore();
}
function pool(t) { // the rec center, cut open like a doll's house: he runs in at one end and out at the other
  const [a, b] = GYM, [p, q] = POOL;
  // floor-to-ceiling glass: the park shows through it
  c.save(); c.globalAlpha *= .45; tree(p + 62, .72); tree(p + 150, .5); tree(q - 18, .8); c.restore();
  c.save(); c.globalAlpha *= .2; c.fillStyle = K.glass; c.fillRect(a, -146, b - a, 146); c.restore();
  rect(a, -158, b - a, 12, K.paper);
  c.save(); c.globalAlpha *= .5; c.lineWidth = 1; c.strokeStyle = K.water; c.beginPath(); for (let x = p + 8, i = 0; x < q; x += 53, i++) for (const d of [0, 7]) { const y = -92 + 26 * (i % 2); c.moveTo(x + d, y + 18 - d); c.lineTo(x + 17 + d, y - 6 - d); } c.stroke(); c.restore(); // shine
  const D = p + 159; // glass double doors in the middle
  for (let x = p; x <= q + 1; x += 53) if (x !== D + 53) rect(x - 1.6, -146, 3.2, 146, K.paper, K.ink, 1.1); // frames
  rect(a + 40, -108, b - a - 80, 3, K.paper); rect(D + 51.4, -105, 3.2, 105, K.paper);
  for (const d of [0, 53]) { c.lineWidth = 1.1; c.strokeStyle = K.ink; c.strokeRect(D + d + 5, -101, 43, 97); }
  for (const d of [-6, 6]) tube([[D + 53 + d, -62], [D + 53 + d, -40]], 1.6);
  const k = q - 28; tube([[k, -26], [k - 9, 0]], 1.6); tube([[k, -26], [k + 9, 0]], 1.6); oval(k, -40, 15, 15, K.paper); // pace clock on a stand
  c.lineWidth = 1.4; for (const [r, s, f] of [[11, t * TAU / 12, K.red], [11, t * TAU / 12 + Math.PI, K.ink]]) { c.strokeStyle = f; c.beginPath(); c.moveTo(k, -40); c.lineTo(k + r * Math.sin(s), -40 - r * Math.cos(s)); c.stroke(); }
  // backstroke flags
  const sag = x => -136 + 9 * Math.sin((x - p) / (q - p) * Math.PI); c.lineWidth = 1; c.strokeStyle = K.ink; c.beginPath(); for (let x = p; x <= q; x += 10) c.lineTo(x, sag(x)); c.stroke();
  for (let x = p + 8, i = 0; x < q - 10; x += 21, i++) poly([[x, sag(x)], [x + 11, sag(x + 11)], [x + 5.5 + Math.sin(t * 2 + i), sag(x) + 13]], i % 2 ? K.gold : K.hair, K.ink, 1);
  c.lineWidth = LW; c.strokeStyle = K.ink; c.beginPath(); c.moveTo(a, 0); c.lineTo(b, 0); c.stroke();
  // doors, walls, roof
  for (const [x, d] of [[a + 5, 1], [b - 5, -1]]) { rect(Math.min(x, x + d * 36), -140, 36, 140, null); c.save(); c.globalAlpha *= .25; c.fillStyle = K.glass; c.fillRect(Math.min(x, x + d * 36), -140, 36, 140); c.restore(); c.lineWidth = 1.1; c.strokeStyle = K.ink; c.strokeRect(Math.min(x + d * 5, x + d * 31), -135, 26, 130); tube([[x + d * 26, -72], [x + d * 26, -50]], 1.6); } // the end doors are glass too
  rect(a - 5, -158, 9, 14, K.paper); rect(b - 4, -158, 9, 14, K.paper); rect(a - 14, -164, b - a + 28, 7, K.desk);
}
function lockers(x) { // the locker room: he changes behind a row of metal lockers
  c.save(); c.translate(x, 0);
  rect(-46, -3, 92, 5, K.ink, null); rect(-45, -144, 90, 141, K.locker);
  for (const y of [-140, -72]) for (let i = 0; i < 3; i++) { // two rows of three
    const a = -45 + i * 30; rect(a + 2, y, 26, 65, null, K.ink, 1.1);
    for (let k = 0; k < 4; k++) poly([[a + 7, y + 7 + k * 5.6], [a + 15, y + 5.6 + k * 5.6], [a + 23, y + 7 + k * 5.6], [a + 23, y + 9.4 + k * 5.6], [a + 7, y + 9.4 + k * 5.6]], K.paper, K.ink, .8); // vents
    rect(a + 6, y + 36, 9, 14, K.steel, K.ink, 1); bar([[a + 10.5, y + 38], [a + 10.5, y + 43]], K.ink, 1.6); // recessed handle
    for (const d of [8, 50]) bar([[a + 27.5, y + d], [a + 27.5, y + d + 7]], K.ink, 1.5); // hinges
  }
  bar([[-43, -73.5], [43, -73.5]], K.ink, 1.6);
  // his locker: a hexagon sticker with a scatter plot
  c.save(); c.translate(7.5, -99); c.rotate(.12); const hex = [0, 1, 2, 3, 4, 5].map(k => [6.6 * Math.sin(k * TAU / 6), 6.6 * Math.cos(k * TAU / 6)]); poly(hex, "#fff", "#3f6fb0", 1.3);
  c.strokeStyle = c.fillStyle = "#34323b"; c.lineWidth = .6; c.beginPath(); c.moveTo(-3.4, -3.4); c.lineTo(-3.4, 2.8); c.lineTo(3.8, 2.8); c.stroke(); for (const [a, b] of [[-2, 1.4], [-.8, -.2], [.4, .8], [1.2, -1.4], [2.6, -.6], [2.8, -2.6], [-.6, -2]]) { c.beginPath(); c.arc(a, b, .5, 0, TAU); c.fill(); } c.restore();
  rect(-38, -20, 76, 5, K.desk, K.ink, 1.3); for (const d of [-28, 28]) tube([[d, -15], [d, 3]], 2.2); // bench
  // his towel, folded over the bench
  const T = [[-31, -21], [-28, -24], [-6, -24], [-8, -21], [-8, -4], [-31, -4]]; poly(T, "#fff", null); poly(T, K.water, K.ink, 1.3);
  c.fillStyle = "#fff"; c.fillRect(-30.2, -14, 21.4, 2.4); c.fillRect(-30.2, -10, 21.4, 2.4); c.lineWidth = 1; c.strokeStyle = K.ink; c.beginPath(); c.moveTo(-31, -21); c.lineTo(-8, -21); for (let d = -30; d < -7; d += 3) { c.moveTo(d, -4); c.lineTo(d, -1); } c.stroke();
  c.restore();
}
const drawBody = (outer, holes, fill, line) => { // a panel you can see through at the windows
  const path = () => { c.beginPath(); for (const p of [outer, ...holes]) { p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); } };
  path(); c.fillStyle = fill; c.fill("evenodd"); c.strokeStyle = line; c.lineWidth = LW; path(); c.stroke();
};
const REAR = [[-86, -68], [-73, -86], [-46, -98], [-8, -101], [-8, -68]], FRONT = [[0, -68], [0, -101], [30, -95], [60, -69]];
function carInside(x, wheel) { // seats, and a steering wheel that turns by itself
  c.save(); c.translate(x, 22);
  for (const d of [-66, 6]) { shape([[d, -56], [d - 6, -84], [d, -88], [d + 7, -84], [d + 10, -56]], true, K.steel, K.ink, 1); shape([[d - 4, -88], [d - 5, -96], [d + 3, -97], [d + 5, -88]], true, K.steel, K.ink, 1); }
  c.translate(43, -72); c.rotate(-.35); c.scale(.42, 1); c.strokeStyle = K.ink; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.stroke(); c.lineWidth = 1.4; c.beginPath(); for (const a of [0, 2.1, 4.2]) { c.moveTo(0, 0); c.lineTo(9 * Math.cos(a + wheel), 9 * Math.sin(a + wheel)); } c.stroke(); c.restore();
}
function car(x, t, { roll = 0, tilt = 0, lights = false, blink = false }) { // a white robotaxi with a sensor dome on the roof
  const dark = K === PAL.dark, white = dark ? "#c9d1d8" : "#fbfcfd", ink = dark ? "#10151e" : K.ink, black = dark ? "#10151e" : "#34323b", bob = roll % 90 ? .5 * Math.sin(roll * .09) : 0;
  c.save(); c.translate(x, 22);
  c.save(); c.globalAlpha *= .16; c.fillStyle = "#000"; c.beginPath(); c.ellipse(0, 1, 128, 5, 0, 0, TAU); c.fill(); c.restore();
  if (lights) { const g = c.createLinearGradient(120, 0, 235, 0); g.addColorStop(0, "rgba(255,214,110,.5)"); g.addColorStop(1, "rgba(255,214,110,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(120, -46); c.lineTo(235, -62); c.lineTo(235, 0); c.lineTo(120, -34); c.fill(); }
  c.save(); c.translate(0, bob); c.rotate(tilt);
  c.save(); c.globalAlpha *= .16; c.fillStyle = K.glass; for (const w of [REAR, FRONT]) { c.beginPath(); w.forEach(p => c.lineTo(...p)); c.fill(); } c.restore();
  drawBody([[-119, -13], [-124, -26], [-123, -52], [-117, -66], [-104, -73], [-84, -92], [-50, -106], [-8, -109], [32, -103], [66, -74], [100, -66], [117, -54], [123, -36], [121, -16], [113, -11], [102, -11], [97, -26], [84, -34], [70, -34], [57, -26], [52, -10], [-52, -10], [-57, -26], [-70, -34], [-84, -34], [-97, -26], [-102, -11]], [REAR, FRONT], white, ink);
  c.strokeStyle = ink; c.lineWidth = 1; c.beginPath(); c.moveTo(-4, -101); c.lineTo(-4, -14); c.moveTo(-80, -66); c.quadraticCurveTo(-72, -48, -56, -36); c.moveTo(61, -67); c.lineTo(56, -40); c.moveTo(-50, -17); c.lineTo(50, -17); c.stroke(); // doors
  c.lineWidth = 2; c.beginPath(); for (const d of [-20, 40]) { c.moveTo(d - 8, -57); c.lineTo(d + 3, -57); } c.stroke();
  c.fillStyle = dark ? "#33414d" : "#5b6770"; c.font = "600 10px Arial, Helvetica, sans-serif"; c.textAlign = "center"; c.fillText("Waymo", 25, -38);
  c.save(); c.globalAlpha *= .7; c.strokeStyle = dark ? "#e8eef3" : "#fff"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-70, -72); c.lineTo(-56, -92); c.moveTo(14, -73); c.lineTo(24, -92); c.stroke(); c.restore(); // shine
  // lamps
  const lamp = (p, f) => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = ink; c.lineWidth = 1; c.stroke(); }, on = blink && t % .9 < .45;
  lamp([[104, -58], [117, -52], [120, -44], [108, -48]], on ? "#ff9d2e" : lights ? "#ffe08a" : "#eef3f6"); lamp([[-123, -56], [-112, -58], [-112, -50], [-124, -46]], on ? "#ff9d2e" : "#ef4b4f");
  // sensors: the dome with its spinning part, and small ones at the corners
  c.fillStyle = black; c.strokeStyle = ink; c.lineWidth = 1; c.beginPath(); c.moveTo(-36, -107); c.lineTo(-28, -114); c.lineTo(14, -114); c.lineTo(22, -106); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-20, -114); c.lineTo(-20, -124); c.quadraticCurveTo(-18, -131, -7, -131); c.quadraticCurveTo(4, -131, 6, -124); c.lineTo(6, -114); c.closePath(); c.fill(); if (dark) { c.strokeStyle = K.ink; } c.stroke();
  c.fillStyle = "#6fd0d8"; const z = Math.cos(t * 7); if (Math.sin(t * 7) > -.2) c.fillRect(-9 + 9 * z, -123, 5 * (1 - .6 * Math.abs(z)), 6);
  for (const [a, b] of [[90, -65], [-116, -63]]) { c.fillStyle = black; c.beginPath(); c.ellipse(a, b, 5, 6, 0, 0, TAU); c.fill(); c.strokeStyle = dark ? K.ink : ink; c.stroke(); }
  c.restore();
  for (const d of [-77, 77]) { c.save(); c.translate(d, -17); c.fillStyle = black; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); c.strokeStyle = dark ? K.ink : ink; c.lineWidth = 1.2; c.stroke(); c.fillStyle = "#cfd6db"; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); c.rotate(roll / 18); c.strokeStyle = "#5d656c"; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(0, 0); c.lineTo(10.5 * Math.cos(i * TAU / 5), 10.5 * Math.sin(i * TAU / 5)); } c.stroke(); c.restore(); }
  c.restore();
}
function road([a, b]) { // fades out at both ends
  const l = a - 165, e = b + 165, g = c.createLinearGradient(l, 0, e, 0), dark = K === PAL.dark, tone = dark ? "72,82,98" : "190,195,201";
  for (const [p, o] of [[0, 0], [.05, .9], [.95, .9], [1, 0]]) g.addColorStop(p, `rgba(${tone},${o})`); c.fillStyle = g; c.fillRect(l, 7, e - l, 37);
  c.strokeStyle = dark ? "#aeb6c2" : "#fff"; c.lineWidth = 2; c.beginPath(); for (let x = l + 60; x < e - 70; x += 46) { c.moveTo(x, 34); c.lineTo(x + 22, 34); } c.stroke();
}
// downtown stands around the concert hall, far away: it rises from behind the hills and moves as slowly as they do
// [left, width, height above the ground, top: 0 flat, 1 stepped, 2 slanted, 3 mast]
const FAR = [[-196, 24, 86, 0], [-168, 20, 104, 1], [-140, 26, 122, 0], [-108, 22, 140, 0], [-70, 24, 134, 2], [-34, 22, 150, 0], [6, 24, 146, 1], [44, 22, 138, 0], [80, 26, 128, 0], [114, 22, 112, 2], [146, 24, 98, 0], [174, 22, 82, 0]];
const NEAR = [[-206, 26, 70, 0], [-182, 22, 92, 0], [-154, 24, 106, 2], [-126, 28, 94, 0], [-94, 24, 126, 3], [-66, 30, 108, 0], [-52, 26, 143, 1], [-20, 32, 120, 0], [16, 26, 152, 3], [46, 30, 114, 0], [64, 24, 134, 0], [92, 30, 100, 1], [124, 24, 118, 0], [152, 28, 84, 2], [182, 22, 66, 0]];
function downtown(x0, lit) {
  c.save(); c.translate(x0, 0);
  for (const [set, a] of [[FAR, .45], [NEAR, 1]]) for (const [d, w, h, top] of set) {
    const P = top === 2 ? [[d, 0], [d, -h + 10], [d + w, -h], [d + w, 0]] : top === 1 ? [[d, 0], [d, -h + 12], [d + 5, -h + 12], [d + 5, -h], [d + w - 5, -h], [d + w - 5, -h + 12], [d + w, -h + 12], [d + w, 0]] : [[d, 0], [d, -h], [d + w, -h], [d + w, 0]];
    poly(P, K.paper, null); c.save(); c.globalAlpha *= a; poly(P, K.concrete, K === PAL.dark ? K.stone : K.faint, 1);
    if (top === 3) { c.strokeStyle = K === PAL.dark ? K.stone : K.faint; c.lineWidth = 1.1; c.beginPath(); c.moveTo(d + w / 2, -h); c.lineTo(d + w / 2, -h - 12); c.stroke(); }
    if (a === 1) for (let i = 0; i * 5 < w - 7; i++) for (let j = 0; j * 6 < h - 40; j++) { c.fillStyle = lit && (i * 7 + j * 5 + d + 999) % 3 ? "#ffc633" : K.paper; c.fillRect(d + 3.5 + i * 5, -h + 15 + j * 6, 2.2, 2.8); }
    c.restore();
  }
  c.restore();
}
function speaker(t) { // by the pool, playing music
  const x = 838, b = 1 + .07 * Math.max(0, Math.sin(t * TAU * 1.9)); rect(x - 15, -44, 30, 43, K.hair, K.ink);
  c.strokeStyle = c.fillStyle = "#fff"; c.lineWidth = 1.3; for (const [y, r] of [[-15, 9.5 * b], [-34, 5]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, y, r * .35, 0, TAU); c.fill(); }
  for (let k = 0; k < 3; k++) { const f = (t / 2.6 + k / 3) % 1; note(x + 14 + 12 * k + 6 * Math.sin(f * 7), -50 - 44 * f, f); }
}
function laneRope(t) { const [p, q] = POOL; for (let x = p + 6, i = 0; x < q - 8; x += 9.5, i++) oval(x + 2, 1.5 + 1.6 * Math.sin(x * .07 + t * 3), 4.4, 2.8, i % 6 < 3 ? K.gold : K.hair, K.ink, 1); }
function pavilion(x) { // behind the court: two flat roofs on brick columns, pale like the Parthenon so he stands out
  const L = K.stone, B = K.brick, G = K.concrete;
  const bricks = (l, y, w, h) => { rect(l, y, w, h, B, L, .95); c.strokeStyle = L; c.lineWidth = .4; c.beginPath(); for (let i = 1, v = y + 5; v < y + h - 1; v += 5, i++) { c.moveTo(l, v); c.lineTo(l + w, v); for (let u = l + (i % 2 ? 4 : 8); u < l + w - 1; u += 8) { c.moveTo(u, v); c.lineTo(u, Math.min(v + 5, y + h)); } } c.stroke(); };
  rect(x - 62, -66, 124, 52, K.paper, null);
  bricks(x - 17, -60, 34, 46); rect(x - 10, -52, 20, 38, K.sand, L, .85); // back wall with its bright panel
  c.strokeStyle = L; c.lineWidth = .6; c.beginPath(); for (const y of [-40, -34]) { c.moveTo(x - 56, y); c.lineTo(x - 18, y); c.moveTo(x + 18, y); c.lineTo(x + 56, y); } c.stroke();
  for (const d of [-62, -34, 34, 62]) { rect(x + d - 2, -69, 4, 9, G, L, .8); bricks(x + d - 6, -60, 12, 46); rect(x + d - 7.5, -62, 15, 3, G, L, .8); }
  bricks(x - 84, -12, 168, 12); rect(x - 86, -15, 172, 3.5, G, L, .85); // low wall in front
  const roof = (y, a, b, h) => { poly([[x - a, y], [x + a, y], [x + b, y - h], [x - b, y - h]], G, L, .95); rect(x - b, y - h - 4, b * 2, 4, G, L, .95); };
  roof(-69, 68, 84, 9); for (const d of [-54, -28, 0, 28, 54]) rect(x + d - 1.5, -90, 3, 8, G, L, .8); roof(-90, 60, 76, 8);
}
function hardCourt(x) { // brick red inside, blue-gray around it, white lines
  poly([[x - 172, 1], [x + 172, 1], [x + 204, 60], [x - 204, 60]], K.slate);
  poly([[x - 98, 5], [x + 98, 5], [x + 150, 60], [x - 150, 60]], K.court, "#fff", 2);
  c.strokeStyle = "#fff"; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x - 76, 5); c.lineTo(x - 116, 60); c.moveTo(x + 76, 5); c.lineTo(x + 116, 60); c.moveTo(x, 5); c.lineTo(x, 9); c.stroke();
  c.save(); c.globalAlpha *= .8; c.strokeStyle = K.hair; c.lineWidth = .8; c.beginPath(); for (let i = -156; i <= 156; i += 7) { c.moveTo(x + i, 27); c.lineTo(x + i, 60); } for (let y = 32; y < 60; y += 6) { c.moveTo(x - 158, y); c.lineTo(x + 158, y); } c.stroke(); c.restore();
  rect(x - 160, 21, 320, 6, "#fff"); for (const d of [-162, 162]) rect(x + d - 2.5, 17, 5, 45, K.hair);
}
function bar(p, col, w = 3) { for (const [q, l] of [[K.ink, w + 2.4], [K.paper, w], [col, w]]) { c.strokeStyle = q; c.lineWidth = l; c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); } }
function house() { // home, cut open like the pool: a reading corner, coffee and a desk by the window, then the kitchen
  const [a, b] = HOUSE, x = READ;
  rect(a, -158, b - a, 158, K.paper, null);
  poly([[a, 0], [b, 0], [b + 8, 20], [a - 8, 20]], K.floor); // dark wood floor
  c.save(); c.globalAlpha *= .45; c.strokeStyle = K.ink; c.lineWidth = .8; c.beginPath(); for (const y of [6, 12.5]) { c.moveTo(a - y * .4, y); c.lineTo(b + y * .4, y); } for (let i = 0; i * 35 < b - a - 25; i++) { const y = [0, 6, 12.5][i % 3], u = a + 20 + i * 35; c.moveTo(u, y); c.lineTo(u, y + 6.5); } c.stroke(); c.restore();
  c.strokeStyle = K.faint; c.lineWidth = 1.2; c.beginPath(); c.moveTo(a, -9); c.lineTo(b, -9); c.stroke(); // baseboard
  rect(x - 134, -146, 62, 146, K.paper); rect(x - 128, -140, 50, 134, K.glass, K.ink, 1.1); // tall glass door, only sky behind it
  c.strokeStyle = K.water; c.lineWidth = 1; c.beginPath(); for (const d of [0, 8]) { c.moveTo(x - 116 + d, -80 - d); c.lineTo(x - 98 + d, -106 - d); } c.stroke();
  if (night) { c.save(); c.translate(x - 104, -124); c.scale(.62, .62); shape([[5, -15], [-7, -11], [-13, 0], [-7, 11], [5, 15], [12, 11], [2, 7], [-2, 0], [1, -9]], true, K.sun, K.ink, 2); c.restore(); } // the moon through the door
  tube([[x - 84, -80], [x - 84, -62]], 1.6); c.strokeStyle = K.faint; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 66, -146); c.lineTo(x - 66, -52); c.stroke();
  // floor lamp and its light
  const l = x + 80; if (lamp) { c.save(); c.globalAlpha *= .2; c.fillStyle = K.phones; c.beginPath(); c.moveTo(l - 17, -112); c.lineTo(l + 17, -112); c.lineTo(l + 62, 0); c.lineTo(l - 84, 0); c.fill(); c.restore(); }
  bar([[l, -114], [l, -2]], K.gold, 2.2); oval(l, 0, 14, 3.4, K.gold); poly([[l - 11, -138], [l + 11, -138], [l + 19, -112], [l - 19, -112]], lamp ? K.phones : K.paper);
  // the pink saucer chair on folding gold legs
  bar([[x - 38, -34], [x + 34, 2], [x + 46, 2]], K.gold); bar([[x + 26, -30], [x - 42, 2], [x - 54, 2]], K.gold);
  c.save(); c.translate(x - 8, -46); c.rotate(.5);
  const fluff = (rx, ry, m) => Array.from({ length: m }, (_, i) => { const u = i / m * TAU, k = 1 + (i % 2 ? .035 : 0); return [rx * k * Math.cos(u), ry * k * Math.sin(u)]; });
  shape(fluff(49, 34, 30), true, K.chair); shape(fluff(37, 23, 22), true, K.chair, K.ink, 1.1);
  c.lineWidth = .9; c.strokeStyle = K.ink; c.globalAlpha *= .5; c.beginPath(); for (const u of [2.6, 3.4, 4.2, 5]) { c.moveTo(37 * Math.cos(u), 23 * Math.sin(u)); c.lineTo(47 * Math.cos(u), 32 * Math.sin(u)); } c.stroke(); c.restore();
  saucerFront(); if (holding !== "read") poly([[x - 16, -36], [x + 10, -31], [x + 14, -37], [x - 11, -42]], K.book, K.ink, 1.2);
  cityWindow(WALL + 44, WALL2 - 42);
  for (const [d, k] of [[a + 5, 1], [WALL - 4, -1], [WALL2 - 4, -1], [b - 5, -1]]) { rect(Math.min(d, d + k * 34), -140, 34, 140, K.wood); for (const y of [-130, -66]) rect(Math.min(d + k * 6, d + k * 28), y, 22, y < -100 ? 54 : 56, null, K.ink, 1); oval(d + k * 29, -68, 1.8, 1.8, K.gold, K.ink, 1); }
  c.lineWidth = LW; c.strokeStyle = K.ink; c.beginPath(); c.moveTo(a, 0); c.lineTo(b, 0); c.stroke();
  for (const w of [WALL, WALL2]) { rect(w - 4, -157, 8, 17, K.paper); rect(w - 4, -2, 8, 3, K.wood, K.ink, 1); } // open doorways between the rooms
  rect(a - 5, -158, 9, 14, K.paper); rect(b - 4, -158, 9, 14, K.paper); poly([[a - 20, -156], [a + 2, -165], [b - 2, -165], [b + 20, -156]], K.red);
}
// a made-up skyline: x, width, height, top (0 flat, 1 stepped, 2 slanted, 3 with a mast)
const CITY = [[0, 30, 52, 0], [26, 34, 88, 1], [62, 26, 62, 0], [86, 36, 112, 3], [124, 30, 74, 2], [152, 40, 56, 0], [186, 32, 98, 0], [220, 28, 68, 1], [246, 38, 118, 2], [286, 30, 80, 0], [314, 40, 58, 1], [348, 30, 94, 0], [374, 30, 64, 0]];
function cityWindow(a, b) { // floor-to-ceiling glass with downtown outside
  rect(a, -148, b - a, 148, K.paper);
  c.save(); c.beginPath(); c.rect(a, -148, b - a, 147); c.clip();
  c.save(); c.globalAlpha *= .28; c.fillStyle = K.glass; c.fillRect(a, -148, b - a, 148); c.restore();
  if (K === PAL.light) oval(a + 34, -92, 13, 13, K.sun, K.ink, 1.3); // morning sun, by the coffee
  const base = b - 404;
  for (const [d, w, h, top] of [...CITY.filter(([d, w]) => base - d > a).map(([d, w, h, k]) => [-d - w, w, h - 14, k]), ...CITY]) { // the skyline, mirrored to fill a wider window
    const x = base + d, L = K.faint;
    poly(top === 2 ? [[x, 0], [x, -h + 14], [x + w, -h], [x + w, 0]] : [[x, 0], [x, -h], [x + w, -h], [x + w, 0]], K.concrete, L, 1.2);
    if (top === 1) rect(x + w * .22, -h - 10, w * .56, 10, K.concrete, L, 1.2);
    if (top === 3) { c.strokeStyle = L; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + w / 2, -h); c.lineTo(x + w / 2, -h - 20); c.stroke(); }
    const night = K === PAL.dark; c.save(); c.globalAlpha *= night ? .75 : .9; for (let i = 0; i * 8 < w - 12; i++) for (let j = 0; j * 11 < h - 26; j++) { c.fillStyle = night ? (i * 7 + j * 5 + d + 999) % 3 ? K.faint : K.phones : K.paper; c.fillRect(x + 5 + i * 8, -h + 18 + j * 11, 4, 5); } c.restore();
  }
  c.restore();
  const m = Math.round((b - a) / 74), step = (b - a) / m; for (let i = 0; i <= m; i++) rect(a + i * step - 1.8, -148, 3.6, 148, K.paper, K.ink, 1.1);
  rect(a, -150, b - a, 4, K.paper, K.ink, 1.1); rect(a, -5, b - a, 5, K.paper, K.ink, 1.1);
  c.save(); c.globalAlpha *= .6; c.strokeStyle = K.water; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < m; i++) for (const d of [0, 7]) { const x = a + i * step + 14 + d, y = -118 + 14 * (i % 2) - d; c.moveTo(x, y); c.lineTo(x + 15, y - 21); } c.stroke(); c.restore();
}
function saucerFront() { const x = READ; shape([[x - 42, -38], [x - 26, -27], [x + 2, -24], [x + 24, -29], [x + 33, -27], [x + 27, -17], [x + 8, -11], [x - 16, -12], [x - 36, -23]], true, K.chair); }
function chandelier(x, y) {
  tube([[x, -172], [x, y]], 1.4);
  const glow = c.createRadialGradient(x, y + 14, 4, x, y + 14, 44); glow.addColorStop(0, "rgba(255,214,110,.55)"); glow.addColorStop(1, "rgba(255,214,110,0)"); c.fillStyle = glow; c.beginPath(); c.arc(x, y + 14, 44, 0, TAU); c.fill();
  for (const [d, w] of [[0, 19], [10, 14], [20, 8]]) oval(x, y + d, w, 3.2, K.gold, K.ink, 1.2);
  for (const [d, w, m] of [[7, 19, 5], [17, 14, 4], [27, 7, 2]]) for (let i = 0; i < m; i++) { const X = x - w + 2 * w * i / (m - 1); c.beginPath(); c.arc(X + rnd() * .4, y + d + rnd() * .4, 2.6, 0, TAU); c.fillStyle = "#ffe08a"; c.fill(); c.strokeStyle = K.ink; c.lineWidth = .9; c.stroke(); }
}
// The concert hall is seen from the audience: stage and organ straight ahead, side wall with balconies on the left.
const DIP = 32, aisle = x => { x = ((x % P) + P) % P; return DIP * ease((x - HALL[0] - 12) / 80) * ease((HALL[1] - 12 - x) / 80); }; // the floor slopes down to the seats
function seatBack(x, y, w, h) { shape([[x - w / 2, y + h], [x - w / 2, y + 5 * w / 34], [x - w * .36, y], [x + w * .36, y], [x + w / 2, y + 5 * w / 34], [x + w / 2, y + h]], true, K.brick, K.ink, w > 30 ? LW : 1.1); }
function myRow(t) { // the row he sits in, in front of him as he walks along it
  const b = HALL[1];
  for (const i of [-3, -2, -1, 1, 6, 7]) guest(SEAT + i * 39, -21, .92, i + 9, t); // nobody right in front of the orchestra
  for (let i = -3; SEAT + i * 39 < b - 70; i++) { tube([[SEAT + i * 39, 24], [SEAT + i * 39, 32]], 3); seatBack(SEAT + i * 39, -21, 35, 48); }
  shape([[SEAT - 11, -13], [SEAT, -14.5], [SEAT + 11, -13]], false, null, K.ink, 1);
}
function fromBehind(t, dur) { // he sits with his back to us, swaying a little
  const up = 1 - ease((t - .45) / .6) + ease((t - dur + 1) / .55), b = Math.sin(t * TAU * .5) * (1 - up);
  c.save(); c.translate(0, -71 - 12 * up); c.rotate(.02 * b);
  for (const k of [-1, 1]) { tube([[k * 14, 7], [k * 19, 22], [k * 17, 44]], 5); tube([[k * 13, 6], [k * 17.5, 21]], 9); }
  tube([[0, 4], [.5 * b, -10]], 9);
  shape([[-14, 44], [-14.5, 18], [-15, 6], [-8, 0], [0, 1.5], [8, 0], [15, 6], [14.5, 18], [14, 44]], true, K.paper); shape([[-6.5, .5], [0, 4], [6.5, .5]], false, null, K.ink, 1.1);
  c.translate(1.2 * b, -25); c.rotate(.075 * b);
  for (const k of [-1, 1]) { oval(k * 17.5, 1, 3.6, 5.6, K.paper); c.lineWidth = 1.4; c.strokeStyle = K.ink; c.beginPath(); c.moveTo(k * 16, -3.5); c.lineTo(k * 19.5, -2.5); c.stroke(); } // ears, and the ends of his glasses
  shape([[-16, 4], [-18.5, -8], [-15, -20], [-6, -27], [5, -28], [15, -21], [18.5, -9], [16, 4], [12.5, 12], [7, 16.5], [0, 17.5], [-7, 16.5], [-12.5, 12]], true, K.hair);
  c.lineWidth = 1.2; c.strokeStyle = K.ink;
  c.restore();
}
const CLOTHS = ["crest", "mat", "gold", "green", "slate", "chair", "water", "red"], DYED = ["#b88153", "#b9bec3", "#6d4c3d", "#d9b266", "#8a5a3c", "#54474c", "#c79a5b"];
function guest(x, y, k, i, t) { // someone else in the audience, from behind; y: top of the seat, k: size
  const cloth = K[CLOTHS[i * 5 % 8]], hair = DYED[i * 3 % 7], long = i % 3 === 1, lw = k > .8 ? LW : .9, b = .6 * Math.sin(t * 1.7 + i * 2);
  c.save(); c.translate(x, y + 3 * k * (i % 4)); c.scale(k, k);
  poly([[-5, -28], [5, -28], [5, -16], [-5, -16]], K.paper, K.ink, lw / k);
  shape([[-17, 8], [-18, -10], [-11, -19], [0, -20], [11, -19], [18, -10], [17, 8]], true, cloth, K.ink, lw / k);
  c.translate(b, -43); if (!long) for (const q of [-1, 1]) oval(q * 14.5, 2, 3, 4.6, K.paper, K.ink, lw / k);
  shape(long ? [[-13, 22], [-16, 2], [-13, -13], [0, -20], [13, -13], [16, 2], [13, 22], [0, 25]] : [[-13, 7], [-15, -5], [-10, -16], [0, -20], [10, -16], [15, -5], [13, 7], [6, 14], [-6, 14]], true, hair, K.ink, lw / k);
  c.restore();
}
function tiny(x, y, h, hair, face = true) { // a musician far away: black clothes, small head; h: height
  c.lineWidth = .8; c.strokeStyle = K.ink; c.fillStyle = K.hair; const w = h * .26, r = h * .165, j = rnd() * .3;
  c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - h * .48); c.quadraticCurveTo(x - w * .8, y - h * .66, x, y - h * .68); c.quadraticCurveTo(x + w * .8, y - h * .66, x + w, y - h * .48); c.lineTo(x + w, y); c.closePath(); c.fill(); c.strokeStyle = K === PAL.dark ? K.ink : "#a3a0aa"; c.stroke(); c.strokeStyle = K.ink;
  c.beginPath(); c.arc(x + j, y - h * .82, r, 0, TAU); c.fillStyle = K.paper; c.fill(); c.stroke();
  c.beginPath(); c.arc(x + j, y - h * .82, r, face ? Math.PI * 1.02 : 0, face ? Math.PI * 1.98 : TAU); c.fillStyle = hair; c.fill(); c.stroke();
}
function chandelierAt(x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y); chandelier(x, y); c.restore(); }
function concertHall(t) { // an evening of classical music
  const [a, b] = HALL, X0 = SEAT + 70, L = X0 - 105, VY = -85, VX = X0 + 70, top = -157;
  const pv = (x, y) => [x, VY + (y - VY) * (VX - x) / (VX - L)]; // along the side wall, towards the vanishing point
  const band = (x1, x2, y1, y2, f, l, w) => poly([pv(x1, y1), pv(x2, y1), pv(x2, y2), pv(x1, y2)], f, l, w);
  c.save(); c.beginPath(); c.rect(a, -185, b - a, 240); c.clip();
  // ceiling, back wall, side wall
  rect(a, -190, b - a, 60, K.sand, null); c.strokeStyle = K.stone; c.lineWidth = 1; c.beginPath(); for (let x = L + 20; x < b + 60; x += 52) { c.moveTo(x, top); c.lineTo(VX + (x - VX) * 1.75, -200); } c.moveTo(L - 18, -164); c.lineTo(b, -164); c.stroke();
  rect(L, top, b - L, 120, K.tile, K.ink, 1.1); rect(L, top, b - L, 5, K.sand, K.ink, 1);
  poly([[a, pv(a, top)[1]], [L, top], [L, -30], [a, -30]], K.tile, K.ink, 1.1);
  for (const [x1, x2] of [[L - 122, L - 98], [L - 80, L - 62], [L - 46, L - 33], [L - 21, L - 11]]) { band(x1, x2, -144, -129, K.glass, K.stone, 1); band(x1, x2, -112, -97, K.sand, K.stone, 1); band(x1, x2, -84, -72, K.sand, K.stone, 1); }
  for (const y of [-120, -90]) { // balconies
    band(a - 4, L, y - 2.5, y, K.sand, K.ink, 1.1); band(a - 4, L, y, y + 8, K.sand, K.ink, 1.1);
    for (const [x1, x2] of [[L - 140, L - 116], [L - 108, L - 88], [L - 81, L - 64], [L - 58, L - 44], [L - 39, L - 28], [L - 23, L - 14]]) band(x1, x2, y + 2, y + 6, K.paper, K.stone, .8);
  }
  rect(L - 3, top, 7, 120, K.sand, K.ink, 1);
  // box beside the organ
  rect(X0 - 38, -140, 58, 24, K.glass, K.stone, 1); rect(X0 - 42, -117, 66, 8, K.sand, K.ink, 1); for (let i = 0; i < 5; i++) rect(X0 - 38 + i * 12, -115, 9, 4, K.paper, K.stone, .8);
  // organ
  const O = X0 + 112; rect(O - 78, -142, 156, 50, K.brick, K.ink, 1.2); rect(O - 34, -151, 68, 59, K.brick, K.ink, 1.2); rect(O - 38, -154, 76, 4, K.brick, K.ink, 1.1); rect(O - 81, -145, 43, 4, K.brick, K.ink, 1.1); rect(O + 38, -145, 43, 4, K.brick, K.ink, 1.1);
  for (const [X, w, y, m, k] of [[O - 71, 30, -138, 7, 1], [O - 27, 54, -147, 13, 0], [O + 41, 30, -138, 7, -1]]) {
    rect(X, y, w, -106 - y, K.hair, K.ink, 1); c.save(); c.lineCap = "butt"; const g = w / m;
    for (let i = 0; i < m; i++) { const u = (i + .5) / m, h = k ? 9 * (k > 0 ? 1 - u : u) : 15 * Math.abs(u - .5); c.beginPath(); c.moveTo(X + g * (i + .5), -106.5); c.lineTo(X + g * (i + .5), y + 2 + h); c.strokeStyle = K === PAL.dark ? "#8f9aa3" : "#dfe5e8"; c.lineWidth = g - 1.2; c.stroke(); } c.restore();
  }
  // choir on risers, orchestra, conductor
  const hairs = [K.hair, K.wood, K.sand, K.hair, K.steel, K.floor, K.hair];
  rect(X0 - 48, -98, b - X0 + 20, 24, K.wood, K.ink, 1);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 25 - j; i++) tiny(X0 - 40 + j * 5 + i * 10.4, -95 + j * 6.5 + .5 * Math.sin(t * 3 + i), 16, hairs[(i * 5 + j * 3) % 7]);
  poly([[X0 - 84, -80], [b, -80], [b, -56], [X0 - 98, -56]], K.desk, K.ink, 1.1); rect(X0 - 98, -56, b - X0 + 98, 14, K.wood, K.ink, 1.1);
  const w = Math.sin(t * TAU), D = X0 + 88, line = p => { c.lineWidth = .9; c.strokeStyle = K === PAL.dark ? K.ink : "#d9d6dd"; c.beginPath(); for (const [x1, y1, x2, y2] of p) { c.moveTo(x1, y1); c.lineTo(x2, y2); } c.stroke(); };
  for (const [j, m, x0, gap, y, h] of [[0, 21, -52, 13.2, -73, 15], [1, 19, -58, 14.6, -66, 16], [2, 16, -62, 17.2, -58, 18]]) // winds and brass at the back, strings in front
    for (let i = 0; i < m; i++) {
      const x = X0 + x0 + i * gap; if (j && Math.abs(x - D) < 9 + j * 2) continue;
      tiny(x, y, h, hairs[(i * 4 + j * 3 + 1) % 7]);
      if (!j) { if (i % 3) bar([[x + 1, y - 8], [x + 5, y - 3]], K.gold, .8); else { c.fillStyle = K.phones; c.beginPath(); c.arc(x + 3, y - 5, 2.4, 0, TAU); c.fill(); c.lineWidth = .8; c.strokeStyle = K.ink; c.stroke(); } continue; }
      const cello = i > m - 5, Y = cello ? y - 4 : y - h * .57, e = x < D ? 1 : -1; c.fillStyle = "#e0874a"; c.strokeStyle = K.ink; c.lineWidth = .7; c.beginPath(); c.ellipse(x + (cello ? 0 : 3 * e), Y, cello ? 2.9 : 3.3, cello ? 4.2 : 1.8, cello ? .1 : -.45 * e, 0, TAU); c.fill(); c.stroke();
      line(cello ? [[x - 7 + 2 * w, Y, x + 6 + 2 * w, Y - 1], [x, Y - 4, x + 1, Y - 11]] : [[x + 2 * e + w, Y + 5, x + (5 - w) * e, Y - 8 + w]]);
    }
  rect(D - 8, -57, 16, 5, K.wood, K.ink, 1); tiny(D, -57, 25, K.steel, false);
  const q = Math.sin(t * TAU * .5); for (const [k, col] of [[3.4, K.paper], [1.9, K.ink]]) { c.lineWidth = k; c.strokeStyle = col; c.beginPath(); for (const k of [-1, 1]) { c.moveTo(D + k * 5, -71); c.lineTo(D + k * 11, -70 - 2 * q * k); c.lineTo(D + k * 14, -77 - 4 * q * k); } c.stroke(); } c.lineWidth = 1.1; c.strokeStyle = K.paper; c.beginPath(); c.moveTo(D + 14, -77 - 4 * q); c.lineTo(D + 20, -86 - 6 * q); c.stroke(); // baton
  chandelierAt(X0 + 19, -146, .6); chandelierAt(X0 - 19, -163, .95);
  // the audience: nearer rows are larger, and the row by the aisle is his
  const edge = []; for (let x = a; x <= b + 6; x += 12) edge.push([Math.min(x, b), aisle(Math.min(x, b - .01))]);
  poly([[a, -28], [b, -28], ...[...edge].reverse()], K.floor, null);
  for (const [x0, gap, y, k, m] of [[3, 13, -36, .27, 9], [9, 17, -32, .37, 7], [14, 25.5, -26, .56, 5]]) { // m: every m-th seat is empty
    for (let i = 0; a + x0 + i * gap < b; i++) if (i % m !== 2 && (k < .5 || Math.abs(a + x0 + i * gap - D) > 15)) guest(a + x0 + i * gap, y, k, i * 3 + m, t);
    if (k > .3) for (let i = 0; a + x0 + i * gap < b; i++) seatBack(a + x0 + i * gap, y, gap * .88, 30);
  }
  // the aisle, sloping down to his row
  c.restore();
  const low = edge.map(([x, y]) => [x + (x - (a + b) / 2) * .025, y + 19]).reverse(); poly([...edge, ...low], K.floor);
  for (const X of [a - 5, b - 4]) rect(X, -180, 9, 180, K.sand);
}
let view = [0, 0];
const seen = ([a, b]) => b + 30 > view[0] && a - 30 < view[1]; // skip buildings that are out of sight
const SKY = { e: 0 };
function places(t) {
  if (seen([PARK - 400, PARK + 460])) park(t); n = 1000;
  tree(YOGA + 200, .6); tree(-640, .85); tree(-560, .55); tree(TRIPS[0][0] + 190, .75); tree(TRIPS[0][1] - 105, .6); tree(TRIPS[1][0] + 170, .7); tree(TRIPS[1][1] - 120, .8); tree(TRIPS[1][1] + 95, .55);
  for (const x of [YOGA - 195, YOGA - 140, YOGA + 130, -520, 200, 235, 1190, 2885, 3950]) { // flowers
    c.lineWidth = 1.8; c.strokeStyle = K.leaf; c.beginPath(); c.moveTo(x, 6); c.lineTo(x, -8); c.stroke(); oval(x, -11, 4.5, 4.5, x % 20 ? K.paper : K.red, K.ink, 1.6);
  }
  n = 2000;
  if (seen([COURT - 210, COURT + 210])) {
    c.save(); c.translate(COURT, 0); c.scale(1.52, 1.52); pavilion(0); c.restore(); hardCourt(COURT);
    if (holding !== "tennis") { tube([[COURT + 38, 8], [COURT + 52, 9]], 2); oval(COURT + 27, 7, 11, 4, K.paper, K.ink, 1.5); c.lineWidth = .6; c.strokeStyle = K.ink; c.beginPath(); for (const d of [-6, -2, 2, 6]) { c.moveTo(COURT + 27 + d, 4); c.lineTo(COURT + 27 + d, 10); } c.moveTo(COURT + 17, 7); c.lineTo(COURT + 37, 7); c.stroke(); oval(COURT + 62, 8, 3, 3, K.ball, K.ink, 1.2); } // racket and ball
  }
  for (const [i, trip] of TRIPS.entries()) if (seen([trip[0] - 170, trip[1] + 170])) { n = 3000 + i; road(trip); }
  // yoga mat
  poly([[YOGA - 56, 1], [YOGA + 56, 1], [YOGA + 66, 11], [YOGA - 66, 11]], K.mat); shape([[YOGA + 59, 4], [YOGA + 66, 0], [YOGA + 71, 6], [YOGA + 65, 11]], true, K.mat);
  n = 5000; if (seen(HALL)) concertHall(t);
  n = 9000; if (!seen(HOUSE)) return;
  house(); kitchen(); coffeeCorner(t);
  // desk
  tube([[DESK - 1, -24], [DESK - 1, -4]], 3, K.wood); tube([[DESK - 13, 0], [DESK + 11, 0]], 3, K.wood); rect(DESK - 16, -27, 30, 6, K.chair);
  rect(DESK + 34, -40, 5, 42, K.desk); rect(DESK + 146, -40, 5, 42, K.desk); rect(DESK + 24, -46, 134, 7, K.desk);
  // monitor, with a density curve that draws itself
  const M = DESK + 85; rect(M + 22, -60, 6, 13, K.paper); rect(M + 11, -49, 28, 3, K.paper);
  poly([[M, -118], [M + 54, -114], [M + 54, -64], [M, -60]], K.book); poly([[M + 4, -113], [M + 50, -110], [M + 50, -68], [M + 4, -65]], K.screen, K.ink, 1.6);
  const since = t - SEG.find(s => s.pose === "work").t0 - .3;
  if (since < 0) stocks(M, t); // share prices over coffee, the density curve once he sits down to work
  else {
    const u = Math.min(1, since % 5 / 3.4); c.beginPath();
    for (let i = 0; i <= 39 * u; i++) c.lineTo(M + 7.5 + i, -71 - 30 * Math.exp(-(((i - 16) / 6.4) ** 2)) - 12 * Math.exp(-(((i - 29) / 5.4) ** 2)));
    c.strokeStyle = K.red; c.lineWidth = 2.4; c.stroke();
  }
  // laptop
  const N = DESK + 28; poly([[N, -46], [N + 32, -46], [N + 30, -49], [N + 3, -49]], K.paper);
  poly([[N + 30, -48], [N + 35, -76], [N + 58, -73], [N + 54, -47]], K.paper); poly([[N + 34, -51], [N + 38, -72.5], [N + 54.5, -70], [N + 51.5, -50]], K.glass, K.ink, 1);
  c.lineWidth = 1; c.strokeStyle = K.ink; c.globalAlpha *= .6; c.beginPath(); for (const [i, l] of [[0, 10], [1, 7], [2, 11], [3, 6]]) { c.moveTo(N + 40 - i * .8, -68 + i * 4.4); c.lineTo(N + 40 - i * .8 + l, -67 + i * 4.2); } c.stroke(); c.globalAlpha /= .6;
  rect(DESK + 143, -57, 9, 10, K.red); c.globalAlpha *= .5; shape([0, 1, 2, 3].map(i => [DESK + 147 + 2.5 * Math.sin(t * 2 + i * 1.6), -61 - i * 5]), false, null, K.ink, 1.6); c.globalAlpha /= .5;
}
const cooking = { on: false, t: 0 };
let sipping = false, holding = "", lamp = false, night = false; // what he has in his hands
const FOOD = ["green", "wood", "paper", "leaf", "wood", "red"]; // greens, meat, garlic, a little pepper
function bite(x, y, a, i, k = 1) { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); const f = K[FOOD[i % 6]]; i % 3 === 1 ? shape([[-5, -2], [0, -4], [5, -1], [1, 3]], true, f, K.ink, 1) : shape([[-5, -1.5], [0, -2.5], [5, 0], [0, 2]], true, f, K.ink, 1); c.restore(); }
function soySauce(x, y) { // 龍牌 soy sauce, from Hunan
  shape([[x - 8, y], [x - 8, y - 26], [x - 3.5, y - 33], [x - 3, y - 42], [x + 3, y - 42], [x + 3.5, y - 33], [x + 8, y - 26], [x + 8, y]], true, K.floor, K.ink, 1.3);
  poly([[x - 3.8, y - 33], [x - 3, y - 42], [x + 3, y - 42], [x + 3.8, y - 33]], K.steel); rect(x - 3.6, y - 46, 7.2, 5, K.flame, K.ink, 1.1);
  rect(x - 8, y - 25, 16, 21, "#fff", K.ink, .9); rect(x - 8, y - 25, 16, 13.5, K.hair, null);
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y - 22, 1.9, 0, TAU); c.fill();
  c.fillStyle = "#ff4a43"; c.font = '700 7px "PingFang TC", "Heiti TC", "Microsoft JhengHei", "Noto Sans CJK TC", "Noto Sans TC", "WenQuanYi Zen Hei", sans-serif'; c.textAlign = "center"; c.fillText("龍牌", x, y - 13.2);
  c.strokeStyle = "#a9a9a9"; c.lineWidth = .8; c.beginPath(); for (const d of [9.3, 7]) { c.moveTo(x - 5.5, y - d); c.lineTo(x + 5.5, y - d); } c.stroke();
}
function cupboard(x, y, w, h, side, low) { // wood grain and a slim handle
  rect(x, y, w, h, K.cab, K.ink, 1.2);
  c.save(); c.globalAlpha *= .22; c.strokeStyle = K.ink; c.lineWidth = .7; c.beginPath(); for (let d = 5; d < w - 2; d += 5) { c.moveTo(x + d, y + 3 + d % 4); c.lineTo(x + d, y + h - 3 - d % 3); } c.stroke(); c.restore();
  if (side) { const X = side > 0 ? x + w - 5 : x + 5, Y = low ? y + 4 : y + h - 18; bar([[X, Y], [X, Y + 13]], K.steel, 1.8); }
}
function kitchen() { // home cooking, Hunan style: a wok on the range, everything in the air
  const x = STOVE, { on, t } = cooking, q = t / TOSS, j = on ? Math.max(0, Math.sin(q * TAU)) : 0, L = x - 142, S = x + 32, E = S + 68, R = x + 200;
  // green mosaic tiles
  rect(L, -106, R - L, 66, K.tile, null);
  c.save(); c.globalAlpha *= .5; c.strokeStyle = K.faint; c.lineWidth = .7; c.beginPath(); for (let y = -100; y < -42; y += 6) { c.moveTo(L, y); c.lineTo(R, y); } for (let X = L + 6; X < R; X += 6) { c.moveTo(X, -104); c.lineTo(X, -42); } c.stroke(); c.restore();
  // cabinets above, microwave over the range
  const w = (S - L) / 4, v = (R - E) / 2;
  for (let i = 0; i < 4; i++) cupboard(L + i * w, -152, w, 48, i % 2 ? -1 : 1);
  for (let i = 0; i < 2; i++) { cupboard(S + i * 34, -152, 34, 22, 0); cupboard(E + i * v, -152, v, 48, i ? -1 : 1); }
  rect(S, -130, 68, 28, K.steel); rect(S + 4, -124, 43, 18, K.hair, K.ink, 1); bar([[S + 51, -124], [S + 51, -106]], K.paper, 1.8); rect(S + 55, -124, 10, 18, K.hair, K.ink, 1);
  // counters and lower cabinets
  for (const [a, b, m] of [[L, S, 4], [E, R, 2]]) { const k = (b - a) / m; for (let i = 0; i < m; i++) { cupboard(a + i * k, -36, k, 10, 0); bar([[a + i * k + k / 2 - 7, -31], [a + i * k + k / 2 + 7, -31]], K.steel, 1.6); cupboard(a + i * k, -26, k, 24, i % 2 ? -1 : 1, true); } rect(a - 1, -41, b - a + 2, 5, "#fff"); }
  // the range: back panel with knobs, black glass top, oven
  rect(S, -60, 68, 20, K.steel); for (const d of [5, 12, 56, 63]) oval(S + d, -54, 2.2, 2.2, K.hair, K.ink, 1); rect(S + 22, -57, 24, 6, K.hair, K.ink, 1);
  rect(S, -38, 68, 38, K.steel); rect(S - 1, -42, 70, 5, K.hair); bar([[S + 6, -31], [S + 62, -31]], K.paper, 2); rect(S + 9, -26, 50, 15, K.hair, K.ink, 1); c.lineWidth = 1; c.strokeStyle = K.ink; c.beginPath(); c.moveTo(S, -7); c.lineTo(S + 68, -7); c.stroke();
  // bamboo board, soy sauce, rice cooker
  rect(x - 74, -74, 24, 33, K.desk); rect(x - 67, -71, 10, 3, K.paper, K.ink, 1);
  soySauce(E + 20, -41);
  rect(E + 46, -62, 36, 21, K.steel); shape([[E + 45, -62], [E + 50, -69], [E + 64, -72], [E + 78, -69], [E + 83, -62]], true, K.hair); oval(E + 64, -50, 4, 5, K.hair, K.ink, 1); oval(E + 64, -73, 3, 1.6, K.hair, K.ink, 1);
  c.save(); c.translate(x + WOK[0], WOK[1] - 3 * j); c.rotate(-.16 * j);
  for (let i = 0; i < 11; i++) {
    const u = on ? Math.max(0, Math.min(1, ((q + .82 + i * .012) % 1) / .62)) : 0, h = 4 * (34 + 13 * (i * 37 % 5) / 4) * u * (1 - u), X = (-13 + 26 * (i * 53 % 11) / 10) * (1 + .1 * u), Y = -3 - h;
    bite(X, Y, i * 1.7 + u * 7, i);
  }
  shape([[-24, -5], [-19, 5], [-9, 10], [9, 10], [19, 5], [24, -5]], false, K.hair); shape([[-24, -5], [0, -3], [24, -5]], false, null); tube([[-24, -5], [-35, -7]], 2.6); c.restore();
  if (!on) { tube([[x + 60, -56], [x + 40, -72]], 1.8); } // the spatula rests in the wok
  if (on) { c.globalAlpha *= .4; for (const d of [50, 68, 84]) shape([0, 1, 2, 3, 4].map(i => [x + d + 3 * Math.sin(t * 2 + d + i * 1.3), -66 - i * 8]), false, null, K.ink, 1.4); c.globalAlpha /= .4; }
}
const PRICES = [3, 8, 5, 11, 15, 12, 9, 16, 21, 18, 25]; // made up
function stocks(M, t) { // candlesticks: green when the price rises, red when it falls
  c.save(); c.lineWidth = .7; c.strokeStyle = K.faint; c.beginPath(); for (const y of [-78, -87, -96]) { c.moveTo(M + 6, y); c.lineTo(M + 48, y + 1); } c.stroke();
  for (let i = 1; i < PRICES.length; i++) {
    const a = PRICES[i - 1], b = PRICES[i] + (i === PRICES.length - 1 ? 2.5 * Math.sin(t * 2.6) : 0), x = M + 5 + i * 4, top = -73 - Math.max(a, b), h = Math.max(1.5, Math.abs(b - a));
    c.strokeStyle = c.fillStyle = b > a ? K.green : K.red; c.lineWidth = .9; c.beginPath(); c.moveTo(x, top - 2.4); c.lineTo(x, top + h + 2); c.stroke(); c.fillRect(x - 1.45, top, 2.9, h);
  }
  c.restore();
}
function coffeeCorner(t) { // morning espresso by the window, next to his work table
  const x = COFFEE, b = x + 70, m = b + 21;
  tube([[x - 12, -26], [x - 15, 0]], 2.4); tube([[x + 12, -26], [x + 14, 0]], 2.4); tube([[x - 13, -26], [x - 18, -66]], 2.4); rect(x - 17, -28, 32, 4.5, K.wood); if (holding !== "news") { poly([[x - 11, -29], [x + 11, -29], [x + 13, -33], [x - 9, -33]], K.red, K.ink, 1.1); }
  // low cabinet
  tube([[b + 6, -6], [b + 5, 0]], 2.4, K.wood); tube([[b + 54, -6], [b + 55, 0]], 2.4, K.wood); rect(b, -38, 60, 33, K.desk); rect(b + 4, -34, 25, 25, null, K.ink, 1); rect(b + 31, -34, 25, 25, null, K.ink, 1); for (const d of [25, 35]) oval(b + d, -22, 1.3, 1.3, K.paper, K.ink, 1); rect(b - 3, -42, 66, 5, K.desk);
  // espresso machine
  rect(m, -78, 36, 36, K.steel); rect(m + 4, -64, 28, 17, K.hair, K.ink, 1); rect(m - 2, -47, 40, 5, K.steel);
  rect(m - 1, -81, 38, 4, K.steel, K.ink, 1.2); for (const d of [6, 15, 24]) poly([[m + d, -87], [m + d + 7, -87], [m + d + 6, -81], [m + d + 1, -81]], K.paper, K.ink, 1.1);
  oval(m + 8, -71, 3.6, 3.6, "#fff", K.ink, 1.1); c.strokeStyle = K.red; c.lineWidth = 1.1; c.beginPath(); c.moveTo(m + 8, -71); c.lineTo(m + 9.8, -73); c.stroke(); for (const d of [18, 24, 30]) oval(m + d, -71, 1.7, 1.7, K.hair, K.ink, 1);
  rect(m + 12, -66, 12, 5, K.steel, K.ink, 1.1); bar([[m + 19, -59], [m + 31, -57]], K.wood, 2.6); // group head and handle
  bar([[m + 37, -68], [m + 41, -64], [m + 41, -51]], K.steel, 1.4); // steam wand
  oval(b + 9, -43, 7, 1.8, K.paper, K.ink, 1.1); if (!sipping) espresso(b + 9, -47.5, t); // saucer
}
function note(x, y, k) { c.save(); c.translate(x, y); c.rotate(.2 * Math.sin(k * 9)); c.globalAlpha *= Math.sin(Math.PI * k); c.lineWidth = 2.6; c.strokeStyle = K.red; c.beginPath(); c.moveTo(4, 0); c.lineTo(4, -17); c.lineTo(14, -20); c.lineTo(14, -3); c.stroke(); c.fillStyle = K.red; for (const [a, b] of [[0, 0], [10, -3]]) { c.beginPath(); c.ellipse(a, b, 4.4, 3.4, -.3, 0, TAU); c.fill(); } c.restore(); }
function water(t, front) {
  const [a, b] = POOL, w = []; for (let x = a; x <= b; x += 18.5) w.push([x, 4 + 2 * Math.sin(x * .07 + t * 3)]);
  c.save(); c.globalAlpha *= front ? .28 : .3; c.beginPath(); w.forEach(p => c.lineTo(...p)); c.lineTo(b, 44); c.lineTo(a, 44); c.closePath(); c.fillStyle = front ? K.water : K.deep; c.fill(); c.restore();
  if (front) { shape(w, false, null, K.water, 2); poly([[a - 16, -2], [a + 3, -2], [a + 3, 48], [a - 6, 48], [a - 6, 6], [a - 16, 6]], K.paper); poly([[b + 16, -2], [b - 3, -2], [b - 3, 48], [b + 6, 48], [b + 6, 6], [b + 16, 6]], K.paper); poly([[a - 6, 44], [b + 6, 44], [b + 6, 52], [a - 6, 52]], K.paper); }
}
function splash(x, u) { if (u > 0 && u < 1) for (let i = 0; i < 9; i++) { const v = (i - 4) * 9; oval(x + v * (.5 + u * 1.3), 2 - (75 - Math.abs(v)) * u * 1.9 * (1 - u) * 1.3, 3.4 * (1 - u) + 1, 4.4 * (1 - u) + 1, K.water, K.ink, 1.4); } }

// ---- one frame ----
let W = 0, H = 0, S = 1;
function size() { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; S = Math.min(H / 218, W / 365); c.setTransform(d, 0, 0, d, 0, 0); }
const camAt = (t) => { const i = segAt(t), s = SEG[i], q = SEG[(i + SEG.length - 1) % SEG.length], lt = t - s.t0; return xAt(s, lt) + mix(q.cam, s.cam, ease((t - s.t0) / Math.min(1.1, s.dur))); };
function frame(T) {
  K = PAL[root.dataset.theme === "dark" ? "dark" : "light"]; n = 0; boil = Math.floor(T * 4) % 97;
  const loop = Math.floor(T / D), t = T - loop * D, i = segAt(t), s = SEG[i], q = SEG[(i + SEG.length - 1) % SEG.length], lt = t - s.t0, u = lt / s.dur;
  const cam = camAt(t) + loop * P, half = W / 2 / S;
  c.clearRect(0, 0, W, H); c.save(); c.lineJoin = c.lineCap = "round"; c.translate(W / 2, H - 52 * S); c.scale(S, S);
  const X = xAt(s, lt), hill = x => { const z = x + cam * .35; return -46 - 13 * Math.sin(z * .013) - 7 * Math.sin(z * .03); };
  if (K === PAL.dark || (X > SEAT && X < WALL)) { const m = half * .62; shape([[m + 5, -147], [m - 7, -143], [m - 13, -132], [m - 7, -121], [m + 5, -117], [m + 12, -121], [m + 2, -125], [m - 2, -132], [m + 1, -141]], true, K.sun); if (K !== PAL.dark) for (const [x, y] of [[-150, -140], [-60, -118], [40, -146], [105, -112]]) { c.lineWidth = 1.2; c.strokeStyle = K.gold; c.beginPath(); for (const [a, b] of [[4, 0], [0, 4]]) { c.moveTo(x - a, y - b); c.lineTo(x + a, y + b); } c.stroke(); } }
  else { // the sun sets on his way to the concert
    const e = X > GYM[1] && X <= SEAT ? ease((X - TRIPS[0][0]) / (TRIPS[0][1] - TRIPS[0][0]) * 1.1) : 0; SKY.e = e; c.save();
    if (e) { c.beginPath(); c.moveTo(-half, -200); for (let x = -half; x <= half + 12; x += 8) c.lineTo(x, hill(x)); c.lineTo(half + 12, -200); c.clip(); }
    oval(half * .62, -132 + 92 * e, 15 + 5 * e, 15 + 5 * e, e > .3 ? K.flame : K.sun); c.restore();
  }
  for (let k = loop - 1; k <= loop + 1; k++) { // downtown, cut off along the hills
    const x = (k * P + (HALL[0] + HALL[1]) / 2 - cam) * .35; if (Math.abs(x) > half + 215) continue;
    c.save(); c.beginPath(); c.moveTo(-half - 5, -400); for (let z = -half - 5; z <= half + 12; z += 8) c.lineTo(z, hill(z)); c.lineTo(half + 12, -400); c.clip(); n = 2900; downtown(x, K === PAL.dark || SKY.e > .5 || (X > SEAT && X < WALL)); c.restore(); n = 40;
  }
  for (let k = Math.floor((cam * .15 - half) / 330) - 1; k * 330 < cam * .15 + half + 60; k++) { const x = k * 330 - cam * .15, y = -122 - 22 * Math.abs(k % 2); shape([[x - 34, y], [x - 26, y - 13], [x - 6, y - 21], [x + 16, y - 16], [x + 34, y - 2], [x + 20, y + 5], [x - 20, y + 5]], true, K.paper, K.faint); }
  c.beginPath(); c.strokeStyle = K.faint; c.lineWidth = LW; for (let x = -half - 5; x <= half + 12; x += 8) c.lineTo(x, hill(x)); c.stroke(); // hills
  for (const [w, a] of [[LW, 1], [LW * .6, .5]]) { c.globalAlpha = a; c.strokeStyle = K.ink; c.lineWidth = w; c.beginPath(); for (let x = Math.floor((cam - half) / 40) * 40; x < cam + half + 50; x += 40) c.lineTo(x - cam, rnd() * .8 + Math.sin(x * .7) * .6); c.stroke(); } c.globalAlpha = 1; // ground
  c.lineWidth = 1.1; c.beginPath(); for (let i = Math.floor((cam - half) / 74); i * 74 < cam + half; i++) { const x = i * 74 + 30 * Math.sin(i * 5) - cam, y = 10 + 12 * Math.abs(Math.sin(i * 3)), w = ((x + cam - WEST) % P + P) % P + WEST; if ((w > GYM[0] - 12 && w < GYM[1] + 12) || (w > COURT - 212 && w < COURT + 212) || (w > YOGA - 72 && w < YOGA + 78) || (w > HALL[0] - 12 && w < HALL[1] + 12) || (w > HOUSE[0] - 12 && w < HOUSE[1] + 12)) continue; c.moveTo(x, y); c.lineTo(x - 2, y - 5); c.moveTo(x + 3, y); c.lineTo(x + 4.5, y - 6); } c.stroke();
  night = X > SEAT && X < READ + 72;
  const reps = []; for (let k = Math.floor((cam - half) / P) - 1; k * P + WEST < cam + half; k++) if (k * P + HOUSE[1] + 30 > cam - half) reps.push(k);
  const [other, narrow] = s.pose === "tennis" || s.pose === "music" || s.pose === "yoga" ? turn(s, lt) : [false, 1], on = lt > .5;
  cooking.on = s.pose === "cook" && on; cooking.t = lt; sipping = s.pose === "news" && on; holding = s.pose === "tennis" ? other ? "tennis" : "" : on ? s.pose : ""; lamp = (s.pose === "read" && on) || (q.pose === "read" && X < READ + 72);
  for (const k of reps) { c.save(); c.translate(k * P - cam, 0); view = [cam - half - k * P, cam + half - k * P]; if (seen(GYM)) { pool(t); speaker(t); water(t, false); laneRope(t); } places(t); c.restore(); }
  c.save(); c.translate(loop * P - cam, 0);
  let p = poseAt(s, lt); // ease out of the last pose
  if (lt < .6 && !(s.v && q.v)) p = blend(poseAt(q, q.dur), p, ease(lt / (s.hop ? .65 : .6)));
  const swim = X > CABINS[0] - 1 && X < CABINS[1] + 1 && !(s.pose === "change" && (X < POOL[0]) === (u < .5));
  const inCar = s.pose === "ride" ? 1 : s.pose === "board" ? ease((lt - .15) / .8) : s.pose === "alight" ? 1 - ease((lt - .1) / .8) : 0, trip = X < SEAT ? 0 : 1;
  const cars = k => TRIPS.map(([a, b], i) => { // where the two cars are, in this day and in the days before and after
    const mine = k === loop && i === trip, done = k < loop || (k === loop && (i < trip || X > b + INSIDE - 1)), x = mine && s.pose === "ride" ? X - INSIDE : done && !(mine && s.pose === "ride") ? b : a, go = mine && s.pose === "ride";
    return [x, { roll: go ? x - a : 0, tilt: go ? (lt < s.up ? -.012 * Math.sin(Math.PI * lt / s.up) : s.dur - lt < s.down ? .014 * Math.sin(Math.PI * (s.dur - lt) / s.down) : 0) : 0, lights: go ? i === 1 || u > .4 : (mine && s.pose === "alight") || (i === 1 && x === a), blink: !go && (x === a || (mine && s.pose === "alight")) }]; });
  for (const [x, o] of cars(loop)) if (Math.abs(x - (cam - loop * P)) < half + 260) { n = 7000; carInside(x, .8 * Math.sin(o.roll * .012)); }
  c.save(); if (s.pose === "ride") { c.beginPath(); c.rect(X - INSIDE - 90, -90, 160, 60); c.clip(); }
  c.translate(X, s.hop ? -s.hop * 4 * u * (1 - u) : aisle(X) + 9 * inCar + (s.pose === "ride" ? .5 * Math.sin((X - s.from) * .09) : 0)); c.scale(narrow * mix(1, .7, inCar), mix(1, .7, inCar));
  const blink = t % 3.7 < .13 && s.pose !== "read";
  if (other) s.pose === "tennis" ? frontTennis(lt, {}) : s.pose === "music" ? fromBehind(lt, s.dur) : frontTree(lt, { blink });
  else person(p, { t: lt, swim, float: s.pose === "swim" || s.pose === "out" && u < .5, spatula: s.pose === "cook" && on, paper: s.pose === "news" && on, cup: s.pose === "news" && on ? 1e-6 + sip(lt) : 0, book: s.pose === "read" && on, down: s.pose === "read" && on, big: s.pose === "run" || s.pose === "cook", blink });
  c.restore();
  for (const [x, o] of cars(loop)) if (Math.abs(x - (cam - loop * P)) < half + 260) { n = 7500; car(x, t, o); }
  if (s.pose === "ride" && pace(s, lt) > .9) { c.save(); c.globalAlpha = .5; for (let i = 0; i < 4; i++) { const x = X - INSIDE - 136 - 7 * (i % 2), l = 22 + 16 * Math.abs(Math.sin(boil * 2.3 + i * 2)); shape([[x, -62 + i * 20], [x - l, -62 + i * 20]], false, null, K.ink, 1.3); } c.restore(); }
  if (s.pose === "tennis" && lt > .3 && lt < .3 + 3 * RALLY) { const [x, y, z] = ball((lt - .3) / RALLY % 1, lt > .3 + 2 * RALLY); oval(COURT + x, y, z, z, K.ball, K.ink, 1.5); shape([[COURT + x - z * .6, y - z * .7], [COURT + x - z * .1, y], [COURT + x - z * .6, y + z * .7]], false, null, K.ink, 1); }
  if (s.pose === "run" && pace(s, lt) > .95) { c.globalAlpha = .5; for (let i = 0; i < 3; i++) { const y = aisle(X) - 92 + i * 26, l = 12 + 9 * Math.abs(Math.sin(boil * 2.3 + i * 2)), x = X - 34 - 5 * (i % 2); shape([[x, y], [x - l / 2, y + .5], [x - l, y]], false, null, K.ink, 1.3); } c.globalAlpha = 1; } // speed lines
  if (s.pose === "read" && lt > .2) saucerFront();
  if (s.pose === "music") { for (let k = 0; k < 3; k++) { const f = (lt / 3.4 + k / 3) % 1; if (lt > f * 3.4) { c.save(); c.translate(SEAT + 128 - 74 * f, -100 - 28 * f - 6 * Math.sin(f * 8 + k)); c.scale(.7, .7); note(0, 0, f); c.restore(); } } } // from the orchestra to him
  c.restore();
  for (const k of reps) { c.save(); c.translate(k * P - cam, 0); view = [cam - half - k * P, cam + half - k * P]; if (seen(GYM)) { water(t, true); for (const x of CABINS) lockers(x); } if (seen([PARK - 400, PARK + 460])) flock(t); if (seen(HALL)) myRow(t); c.restore(); }
  c.save(); c.translate(loop * P - cam, 0); if (s.wet) splash(632, lt / .8); if (s.pose === "out") splash(880, lt / .7); c.restore();
  c.restore();
}

// ---- running it ----
const at = (n, d) => SEG.find(s => s.pose === n).t0 + d;
const starts = { run: SEG[1].t0 + (PARK - 35 - YOGA) / RUN + .4, swim: at("swim", -.9), tennis: at("tennis", .3) };
for (const n of ["yoga", "read", "news", "work", "cook", "music"]) starts[n] = at(n, .6);
let T = starts.news, last = 0, playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!playing) T = starts.news + 5.5;
const nameAt = t => { let i = segAt(t % D); if (i === 1) return "run"; if (SEG[i].pose === "out") return "swim"; while (SEG[i % SEG.length].v || ["change", "board", "alight"].includes(SEG[i % SEG.length].pose)) i++; return SEG[i % SEG.length].pose; }; // on the way, the name of the next activity
function tick(now) { if (!playing) return; T += Math.min(.05, (now - last) / 1000 || 0); last = now; frame(T); figure.onframe?.(nameAt(T)); requestAnimationFrame(tick); }
// He is in full colour in open space, and turns faint wherever words pass over him.
const words = document.querySelectorAll(".words");
function fade() { const top = cv.getBoundingClientRect().top + 24; let o = 0; words.forEach(e => { const r = e.getBoundingClientRect(); o = Math.max(o, Math.min(r.bottom, innerHeight) - Math.max(r.top, top)); }); cv.style.opacity = (1 - .78 * Math.max(0, Math.min(1, o / 70))).toFixed(3); }
const figure = window.figure = {
  get playing() { return playing; },
  play(on) { if (on === playing) return; playing = on; if (on) { last = performance.now(); requestAnimationFrame(tick); } },
  start: name => starts[name], probe: t => { const s = SEG[segAt(t % D)], lt = t % D - s.t0; return { x: xAt(s, lt) + Math.floor(t / D) * P, cam: camAt(t % D) + Math.floor(t / D) * P, pose: s.pose, lt, i: SEG.indexOf(s), D, p: poseAt(s, lt) }; }, segs: SEG,
  go(name) { T = Math.floor(T / D) * D + starts[name]; frame(T); figure.onframe?.(nameAt(T)); }, at(t) { T = t; frame(T); }, redraw() { frame(T); } };
const ro = new ResizeObserver(() => { size(); frame(T); fade(); }); ro.observe(cv); ro.observe(document.body);
addEventListener("scroll", fade, { passive: true });
const themeWatch = new MutationObserver(() => frame(T)); themeWatch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
size(); frame(T); fade(); if (playing) requestAnimationFrame(tick);
}
