// Pool physics in pixels + seconds.
// Spin is modelled explicitly (roll spin as the velocity of the ball's top
// surface, side spin as a surface speed), so follow, draw, stun and english
// all emerge from cloth / cushion friction instead of being faked.

export interface Vec2 {
  x: number;
  y: number;
}

export const R = 10; // ball radius
export const VIEW_W = 980; // logical scene size
export const VIEW_H = 580;
export const TB = { l: 90, t: 90, r: 890, b: 490, w: 800, h: 400 };
export const MID_X = 490;
export const MID_Y = 290;
export const HEAD_X = TB.l + TB.w * 0.25;
export const FOOT_X = TB.l + TB.w * 0.75;
export const CUSH = 16; // cushion depth
export const RAIL = 30; // wooden rail width
export const MAX_SPEED = 2900; // cue ball speed at 100% power

const CG = 28; // corner pocket gap along each rail
const SG = 22; // side pocket half-gap

const MU_SLIDE = 620; // sliding friction deceleration
const ROLL_DEC = 55; // rolling resistance (constant part)
const ROLL_DRAG = 0.22; // rolling resistance (speed proportional)
const SPIN_DEC = 240; // side spin decay
const SPIN_DRAG = 0.5;
const E_BALL = 0.96; // ball-ball restitution
const E_CUSH = 0.82; // cushion restitution
const MU_CUSH = 0.22; // cushion grip (lets english bite)

export const ACTIVE = 0;
export const SINKING = 1;
export const POTTED = 2;

export interface Pocket {
  x: number;
  y: number;
  r: number;
}
export const POCKETS: Pocket[] = [];
for (const sy of [-1, 1]) {
  const y = sy < 0 ? TB.t : TB.b;
  POCKETS.push({ x: TB.l - 5, y: y + sy * 5, r: 22 });
  POCKETS.push({ x: MID_X, y: y + sy * 14, r: 20 });
  POCKETS.push({ x: TB.r + 5, y: y + sy * 5, r: 22 });
}

// Cushions are trapezoids: [back, nose, nose, back]. The angled ends are the pocket jaws.
const mx = (p: Vec2): Vec2 => ({ x: 2 * MID_X - p.x, y: p.y });
const my = (p: Vec2): Vec2 => ({ x: p.x, y: 2 * MID_Y - p.y });
const topLeft: Vec2[] = [
  { x: TB.l + CG - CUSH, y: TB.t - CUSH },
  { x: TB.l + CG, y: TB.t },
  { x: MID_X - SG, y: TB.t },
  { x: MID_X - SG + 5, y: TB.t - CUSH },
];
const leftSide: Vec2[] = [
  { x: TB.l - CUSH, y: TB.t + CG - CUSH },
  { x: TB.l, y: TB.t + CG },
  { x: TB.l, y: TB.b - CG },
  { x: TB.l - CUSH, y: TB.b - CG + CUSH },
];
export const CUSHIONS: Vec2[][] = [
  topLeft,
  topLeft.map(mx),
  topLeft.map(my),
  topLeft.map((p) => mx(my(p))),
  leftSide,
  leftSide.map(mx),
];
const SEGS: number[][] = [];
for (const c of CUSHIONS) {
  for (let i = 0; i < 3; i++)
    SEGS.push([c[i].x, c[i].y, c[i + 1].x, c[i + 1].y]);
}

export interface Ball {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  wx: number;
  wy: number; // roll spin: velocity of the top surface relative to the centre
  sz: number; // side spin: surface speed around the vertical axis
  o: number[]; // 3x3 orientation (local -> view), used for 3D rendering
  state: number;
  sink: number; // 0..1 pocket drop animation
  px: number;
  py: number; // pocket the ball is dropping into
  dirty: boolean; // sprite needs repainting
}

// Hit kinds: 0 ball-ball, 1 cushion, 2 pocket
export interface Hit {
  kind: number;
  a: number;
  b: number;
  v: number;
  x: number;
  y: number;
}

function applyRot(
  o: number[],
  m00: number,
  m01: number,
  m02: number,
  m10: number,
  m11: number,
  m12: number,
  m20: number,
  m21: number,
  m22: number,
) {
  for (let c = 0; c < 3; c++) {
    const a = o[c],
      b = o[3 + c],
      d = o[6 + c];
    o[c] = m00 * a + m01 * b + m02 * d;
    o[3 + c] = m10 * a + m11 * b + m12 * d;
    o[6 + c] = m20 * a + m21 * b + m22 * d;
  }
}

// Rotate so the point facing the viewer travels along (ux, uy) by angle th.
function rollBy(o: number[], ux: number, uy: number, th: number) {
  const c = Math.cos(th),
    s = Math.sin(th),
    k = c - 1;
  applyRot(
    o,
    1 + k * ux * ux,
    k * ux * uy,
    s * ux,
    k * ux * uy,
    1 + k * uy * uy,
    s * uy,
    -s * ux,
    -s * uy,
    c,
  );
}

function twistBy(o: number[], ph: number) {
  const c = Math.cos(ph),
    s = Math.sin(ph);
  applyRot(o, c, -s, 0, s, c, 0, 0, 0, 1);
}

function spinBall(b: Ball, dt: number) {
  const ws = Math.hypot(b.wx, b.wy);
  if (ws > 0.5) {
    rollBy(b.o, b.wx / ws, b.wy / ws, (ws * dt) / R);
    b.dirty = true;
  }
  if (Math.abs(b.sz) > 0.5) {
    twistBy(b.o, (b.sz * dt) / R);
    b.dirty = true;
  }
}

function makeBall(id: number, x: number, y: number): Ball {
  const o = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const a = Math.random() * Math.PI * 2;
  twistBy(o, Math.random() * Math.PI * 2);
  rollBy(o, Math.cos(a), Math.sin(a), Math.random() * 0.55);
  return {
    id,
    x,
    y,
    vx: 0,
    vy: 0,
    wx: 0,
    wy: 0,
    sz: 0,
    o,
    state: ACTIVE,
    sink: 0,
    px: 0,
    py: 0,
    dirty: true,
  };
}

// 8 in the middle, a solid and a stripe on the back corners.
const RACK = [1, 9, 2, 10, 8, 3, 11, 7, 12, 4, 5, 13, 6, 14, 15];

/** Nine-ball rack: 1 at the apex, 9 in the middle of a diamond. */
const NINE_RACK = [1, 2, 3, 4, 9, 5, 6, 7, 8];

export type Variant = "eight" | "nine" | "speed";

export function createBalls(variant: Variant = "eight"): Ball[] {
  const balls = [makeBall(0, HEAD_X, MID_Y)];
  const d = 2 * R + 0.05;
  const gap = d * 0.8660254;
  if (variant === "nine") {
    // 1 on the foot spot, widening to three, then back to a single 9-ball tail.
    const rows = [1, 2, 3, 2, 1];
    let k = 0;
    for (let row = 0; row < rows.length; row++) {
      for (let i = 0; i < rows[row]; i++) {
        balls.push(
          makeBall(
            NINE_RACK[k++],
            FOOT_X + row * gap,
            MID_Y + (i - (rows[row] - 1) / 2) * d,
          ),
        );
      }
    }
    return balls.sort((p, q) => p.id - q.id);
  }
  let k = 0;
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i <= row; i++) {
      balls.push(
        makeBall(
          RACK[k++],
          FOOT_X + row * gap,
          MID_Y + (i - row / 2) * d,
        ),
      );
    }
  }
  return balls.sort((p, q) => p.id - q.id); // balls[id] is the ball with that id
}

export interface Surface {
  /** Rolling resistance multiplier: >1 is a faster cloth. */
  roll?: number;
  /** Pocket radius multiplier: >1 is a more forgiving cut. */
  pocket?: number;
}

export function step(balls: Ball[], dt: number, out: Hit[], surface: Surface = {}) {
  const n = balls.length;
  const roll = surface.roll ?? 1;
  const pocket = surface.pocket ?? 1;

  // Cloth friction + integration
  for (let i = 0; i < n; i++) {
    const b = balls[i];
    if (b.state !== ACTIVE) continue;
    const ux = b.vx - b.wx,
      uy = b.vy - b.wy; // slip velocity at the cloth
    const us = Math.hypot(ux, uy);
    if (us > 1.5) {
      let dv = MU_SLIDE * dt;
      if (dv * 3.5 > us) dv = us / 3.5;
      const ax = (-ux / us) * dv,
        ay = (-uy / us) * dv;
      b.vx += ax;
      b.vy += ay;
      b.wx -= 2.5 * ax;
      b.wy -= 2.5 * ay;
    } else {
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > 0) {
        const dec = (ROLL_DEC + ROLL_DRAG * sp) * dt * roll;
        const k = sp > dec ? 1 - dec / sp : 0;
        b.vx *= k;
        b.vy *= k;
      }
      b.wx = b.vx;
      b.wy = b.vy;
    }
    if (b.sz !== 0) {
      const a = Math.abs(b.sz),
        dec = (SPIN_DEC + SPIN_DRAG * a) * dt;
      b.sz = a > dec ? b.sz * (1 - dec / a) : 0;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    spinBall(b, dt);
  }

  // Ball-ball
  for (let i = 0; i < n; i++) {
    const a = balls[i];
    if (a.state !== ACTIVE) continue;
    for (let j = i + 1; j < n; j++) {
      const b = balls[j];
      if (b.state !== ACTIVE) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y,
        d2 = dx * dx + dy * dy;
      if (d2 >= 4 * R * R || d2 === 0) continue;
      const d = Math.sqrt(d2),
        nx = dx / d,
        ny = dy / d,
        pen = (2 * R - d) / 2;
      a.x -= nx * pen;
      a.y -= ny * pen;
      b.x += nx * pen;
      b.y += ny * pen;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel <= 0) continue;
      const jn = (rel * (1 + E_BALL)) / 2;
      a.vx -= nx * jn;
      a.vy -= ny * jn;
      b.vx += nx * jn;
      b.vy += ny * jn;
      out.push({
        kind: 0,
        a: a.id,
        b: b.id,
        v: rel,
        x: a.x + nx * R,
        y: a.y + ny * R,
      });
    }
  }

  // Cushions and pocket jaws
  for (let i = 0; i < n; i++) {
    const b = balls[i];
    if (b.state !== ACTIVE) continue;
    if (b.x > TB.l + R && b.x < TB.r - R && b.y > TB.t + R && b.y < TB.b - R)
      continue;
    for (const s of SEGS) {
      const ex = s[2] - s[0],
        ey = s[3] - s[1];
      let t = ((b.x - s[0]) * ex + (b.y - s[1]) * ey) / (ex * ex + ey * ey);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const cx = s[0] + ex * t,
        cy = s[1] + ey * t;
      const dx = b.x - cx,
        dy = b.y - cy,
        d2 = dx * dx + dy * dy;
      if (d2 >= R * R || d2 === 0) continue;
      const d = Math.sqrt(d2),
        nx = dx / d,
        ny = dy / d;
      b.x = cx + nx * R;
      b.y = cy + ny * R;
      const vn = b.vx * nx + b.vy * ny;
      if (vn >= 0) continue;
      const tx = -ny,
        ty = nx;
      let vt = b.vx * tx + b.vy * ty;
      // Friction at the contact point: side spin throws the ball along the rail.
      const lim = MU_CUSH * (1 + E_CUSH) * -vn;
      let jt = -(vt - b.sz) * (2 / 7);
      jt = jt > lim ? lim : jt < -lim ? -lim : jt;
      vt += jt;
      b.sz -= 2.5 * jt;
      const vn2 = -vn * E_CUSH;
      const wn = (b.wx * nx + b.wy * ny) * -0.3,
        wt = (b.wx * tx + b.wy * ty) * 0.9;
      b.vx = nx * vn2 + tx * vt;
      b.vy = ny * vn2 + ty * vt;
      b.wx = nx * wn + tx * wt;
      b.wy = ny * wn + ty * wt;
      out.push({ kind: 1, a: b.id, b: -1, v: -vn, x: cx, y: cy });
    }
  }

  // Pockets
  for (let i = 0; i < n; i++) {
    const b = balls[i];
    if (b.state !== ACTIVE) continue;
    if (
      b.x > TB.l + 18 &&
      b.x < TB.r - 18 &&
      b.y > TB.t + 18 &&
      b.y < TB.b - 18
    )
      continue;
    let hit = -1;
    for (let p = 0; p < POCKETS.length; p++) {
      const P = POCKETS[p],
        dx = b.x - P.x,
        dy = b.y - P.y;
      const pr = P.r * pocket;
      if (dx * dx + dy * dy < pr * pr) {
        hit = p;
        break;
      }
    }
    if (
      hit < 0 &&
      (b.x < TB.l - R || b.x > TB.r + R || b.y < TB.t - R || b.y > TB.b + R)
    ) {
      let best = Infinity; // safety net: never lose a ball off the table
      for (let p = 0; p < POCKETS.length; p++) {
        const d = Math.hypot(b.x - POCKETS[p].x, b.y - POCKETS[p].y);
        if (d < best) {
          best = d;
          hit = p;
        }
      }
    }
    if (hit >= 0) {
      b.state = SINKING;
      b.sink = 0;
      b.px = POCKETS[hit].x;
      b.py = POCKETS[hit].y;
      out.push({
        kind: 2,
        a: b.id,
        b: hit,
        v: Math.hypot(b.vx, b.vy),
        x: b.px,
        y: b.py,
      });
    }
  }
}

export function updateSinking(balls: Ball[], dt: number) {
  for (const b of balls) {
    if (b.state !== SINKING) continue;
    b.sink += dt / 0.32;
    const k = Math.min(1, dt * 16);
    b.x += (b.px - b.x) * k;
    b.y += (b.py - b.y) * k;
    spinBall(b, dt);
    b.dirty = true;
    if (b.sink >= 1) {
      b.sink = 1;
      b.state = POTTED;
      b.vx = b.vy = b.wx = b.wy = b.sz = 0;
    }
  }
}

export function atRest(balls: Ball[]): boolean {
  for (const b of balls) {
    if (b.state === SINKING) return false;
    if (
      b.state === ACTIVE &&
      (b.vx !== 0 ||
        b.vy !== 0 ||
        b.wx !== 0 ||
        b.wy !== 0 ||
        Math.abs(b.sz) > 250)
    )
      return false;
  }
  return true;
}

// Distance a ball centre can travel from (x, y) along (dx, dy) before touching another ball.
export function rayBalls(
  balls: Ball[],
  x: number,
  y: number,
  dx: number,
  dy: number,
  skipA: number,
  skipB: number,
) {
  let t = Infinity;
  let ball: Ball | null = null;
  for (const b of balls) {
    if (b.id === skipA || b.id === skipB || b.state !== ACTIVE) continue;
    const ox = b.x - x,
      oy = b.y - y,
      pr = ox * dx + oy * dy;
    if (pr <= 0) continue;
    const perp2 = ox * ox + oy * oy - pr * pr;
    if (perp2 >= 4 * R * R) continue;
    const d = pr - Math.sqrt(4 * R * R - perp2);
    if (d < t) {
      t = d;
      ball = b;
    }
  }
  return { t, ball };
}

// First thing the cue ball meets along (dx, dy): a ball, a rail, or a pocket mouth.
export function castAim(balls: Ball[], dx: number, dy: number) {
  const c = balls[0];
  const hit = rayBalls(balls, c.x, c.y, dx, dy, 0, -1);
  let wall = Infinity,
    nx = 0,
    ny = 0;
  if (dx > 1e-9) {
    const t = (TB.r - R - c.x) / dx;
    if (t < wall) {
      wall = t;
      nx = -1;
      ny = 0;
    }
  }
  if (dx < -1e-9) {
    const t = (TB.l + R - c.x) / dx;
    if (t < wall) {
      wall = t;
      nx = 1;
      ny = 0;
    }
  }
  if (dy > 1e-9) {
    const t = (TB.b - R - c.y) / dy;
    if (t < wall) {
      wall = t;
      nx = 0;
      ny = -1;
    }
  }
  if (dy < -1e-9) {
    const t = (TB.t + R - c.y) / dy;
    if (t < wall) {
      wall = t;
      nx = 0;
      ny = 1;
    }
  }
  if (hit.ball && hit.t <= wall)
    return {
      t: Math.max(0, hit.t),
      ball: hit.ball,
      nx: 0,
      ny: 0,
      pocket: false,
    };
  const t = Math.max(0, wall),
    hx = c.x + dx * t,
    hy = c.y + dy * t;
  let pocket = false;
  for (const P of POCKETS)
    if (Math.hypot(hx - P.x, hy - P.y) < P.r + 11) pocket = true;
  return { t, ball: null as Ball | null, nx, ny, pocket };
}
