// Static table artwork (painted once per resize into an offscreen layer),
// plus the cue stick and the soft ball shadow sprite.
import {
  TB,
  CUSH,
  RAIL,
  CUSHIONS,
  POCKETS,
  MID_X,
  MID_Y,
  HEAD_X,
  FOOT_X,
  R,
} from "./physics";
import type { Vec2 } from "./physics";

type G = CanvasRenderingContext2D;

const O = CUSH + RAIL;
const OX = TB.l - O,
  OY = TB.t - O,
  OW = TB.w + 2 * O,
  OH = TB.h + 2 * O; // outer frame
const IX = TB.l - CUSH,
  IY = TB.t - CUSH,
  IW = TB.w + 2 * CUSH,
  IH = TB.h + 2 * CUSH; // cloth bed
const TAU = Math.PI * 2;

function rr(g: G, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// Many stops along a curve, so radial falloffs have no visible slope changes (rings).
function ramp(gr: CanvasGradient, f: (t: number) => string) {
  for (let i = 0; i <= 12; i++) gr.addColorStop(i / 12, f(i / 12));
}

function poly(g: G, p: Vec2[]) {
  g.beginPath();
  g.moveTo(p[0].x, p[0].y);
  for (let i = 1; i < p.length; i++) g.lineTo(p[i].x, p[i].y);
  g.closePath();
}

export interface TablePalette {
  cloth: [number, number, number];
  rail: [string, string, string];
  cushion: [string, string, string];
  neon: string;
}

const HOUSE_PALETTE: TablePalette = {
  cloth: [25, 130, 98],
  rail: ["#513351", "#322033", "#1e1423"],
  cushion: ["#45ac83", "#248367", "#104d40"],
  neon: "rgba(172,101,255,0.36)",
};

const rgb = (c: [number, number, number], k = 1) =>
  `rgb(${Math.round(Math.min(255, c[0] * k))},${Math.round(
    Math.min(255, c[1] * k),
  )},${Math.round(Math.min(255, c[2] * k))})`;

// ── Cloth mark ───────────────────────────────────────────────────────────────
// The house mark is printed into the cloth, not pasted on it. It is keyed off
// its black plate, drawn under the weave grain, blended into the felt's own
// light and faded at the edges, so it reads as dye in the nap.
const MARK_SRC = "/images/felt-mark.png";
let clothMark: HTMLImageElement | null = null;
let markRequested = false;
const markWatchers = new Set<() => void>();

/** Fires once the mark has decoded — the table layer has to be repainted then. */
export function onClothMarkReady(fn: () => void) {
  if (clothMark) {
    fn();
    return () => {};
  }
  markWatchers.add(fn);
  return () => {
    markWatchers.delete(fn);
  };
}

function requestClothMark() {
  if (clothMark || markRequested || typeof Image === "undefined") return;
  markRequested = true;
  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    clothMark = img;
    for (const fn of [...markWatchers]) fn();
    markWatchers.clear();
  };
  img.onerror = () => {
    markRequested = false;
  };
  img.src = MARK_SRC;
}

function drawClothMark(g: G) {
  const img = clothMark;
  if (!img) return;
  const w = TB.w * 0.4;
  const h = (w * img.height) / img.width;
  const x = MID_X - w / 2;
  const y = MID_Y - h / 2;
  g.save();
  g.beginPath();
  g.rect(IX, IY, IW, IH);
  g.clip();
  g.globalAlpha = 0.52;
  g.drawImage(img, x, y, w, h);
  // A whisper of multiply seats the ink into the nap instead of floating on it.
  g.globalCompositeOperation = "multiply";
  g.globalAlpha = 0.16;
  g.drawImage(img, x, y, w, h);
  g.restore();
}

// g must already be scaled by s (device pixels per logical pixel).
requestClothMark();

export function renderTable(g: G, s: number, palette: TablePalette = HOUSE_PALETTE) {
  let seed = 1337;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Shadow the table casts on the floor
  g.save();
  g.shadowColor = "rgba(0,0,0,0.8)";
  g.shadowBlur = 30 * s;
  g.shadowOffsetY = 12 * s;
  g.fillStyle = "#2a1509";
  rr(g, OX, OY, OW, OH, 30);
  g.fill();
  g.restore();

  // The rail catches the violet neon from the room without tinting the balls.
  g.save();
  g.shadowColor = "rgba(154,72,255,0.75)";
  g.shadowBlur = 22 * s;
  g.strokeStyle = palette.neon;
  g.lineWidth = 2;
  rr(g, OX + 3, OY + 3, OW - 6, OH - 6, 27);
  g.stroke();
  g.restore();

  // Wooden rails: base tone, grain, then a lacquered rounded profile
  g.save();
  rr(g, OX, OY, OW, OH, 30);
  g.clip();
  const wood = g.createLinearGradient(0, OY, 0, OY + OH);
  wood.addColorStop(0, palette.rail[0]);
  wood.addColorStop(0.5, palette.rail[1]);
  wood.addColorStop(1, palette.rail[2]);
  g.fillStyle = wood;
  g.fillRect(OX, OY, OW, OH);
  const sides: { p: Vec2[]; horiz: boolean; a: number; b: number }[] = [
    {
      p: [
        { x: OX, y: OY },
        { x: OX + OW, y: OY },
        { x: OX + OW - O, y: OY + O },
        { x: OX + O, y: OY + O },
      ],
      horiz: true,
      a: OY,
      b: OY + O,
    },
    {
      p: [
        { x: OX, y: OY + OH },
        { x: OX + OW, y: OY + OH },
        { x: OX + OW - O, y: OY + OH - O },
        { x: OX + O, y: OY + OH - O },
      ],
      horiz: true,
      a: OY + OH,
      b: OY + OH - O,
    },
    {
      p: [
        { x: OX, y: OY },
        { x: OX + O, y: OY + O },
        { x: OX + O, y: OY + OH - O },
        { x: OX, y: OY + OH },
      ],
      horiz: false,
      a: OX,
      b: OX + O,
    },
    {
      p: [
        { x: OX + OW, y: OY },
        { x: OX + OW - O, y: OY + O },
        { x: OX + OW - O, y: OY + OH - O },
        { x: OX + OW, y: OY + OH },
      ],
      horiz: false,
      a: OX + OW,
      b: OX + OW - O,
    },
  ];
  for (const sd of sides) {
    g.save();
    poly(g, sd.p);
    g.clip();
    const lo = Math.min(sd.a, sd.b);
    for (let i = 0; i < 90; i++) {
      const off = rnd() * O,
        amp = rnd() * 1.6,
        ph = rnd() * TAU,
        f = 0.01 + rnd() * 0.02;
      g.strokeStyle =
        rnd() > 0.45
          ? `rgba(20,8,2,${(0.05 + rnd() * 0.16).toFixed(3)})`
          : `rgba(214,150,84,${(0.03 + rnd() * 0.09).toFixed(3)})`;
      g.lineWidth = 0.3 + rnd() * 1.3;
      g.beginPath();
      if (sd.horiz)
        for (let x = OX; x <= OX + OW; x += 24)
          g.lineTo(x, lo + off + Math.sin(x * f + ph) * amp);
      else
        for (let y = OY; y <= OY + OH; y += 24)
          g.lineTo(lo + off + Math.sin(y * f + ph) * amp, y);
      g.stroke();
    }
    const sh = sd.horiz
      ? g.createLinearGradient(0, sd.a, 0, sd.b)
      : g.createLinearGradient(sd.a, 0, sd.b, 0);
    sh.addColorStop(0, "rgba(0,0,0,0.5)");
    sh.addColorStop(0.12, "rgba(255,225,180,0.24)");
    sh.addColorStop(0.4, "rgba(255,225,180,0.04)");
    sh.addColorStop(0.6, "rgba(0,0,0,0.06)");
    sh.addColorStop(0.66, "rgba(0,0,0,0.5)");
    sh.addColorStop(1, "rgba(0,0,0,0.5)");
    g.fillStyle = sh;
    poly(g, sd.p);
    g.fill();
    g.restore();
  }
  g.restore();

  // Cloth bed with woven noise
  const felt = g.createRadialGradient(MID_X, MID_Y, 0, MID_X, MID_Y, 520);
  const cloth = palette.cloth;
  ramp(felt, (t) => {
    const k = Math.pow(t, 1.7);
    return rgb(cloth, 1 - 0.42 * k);
  });
  g.fillStyle = felt;
  g.fillRect(IX, IY, IW, IH);
  drawClothMark(g);
  const nc = document.createElement("canvas");
  nc.width = nc.height = 256;
  const ng = nc.getContext("2d")!;
  const nd = ng.createImageData(256, 256);
  for (let i = 0; i < nd.data.length; i += 4) {
    const v = rnd() > 0.5 ? 255 : 0;
    nd.data[i] = nd.data[i + 1] = nd.data[i + 2] = v;
    nd.data[i + 3] = rnd() * 24;
  }
  ng.putImageData(nd, 0, 0);
  const pat = g.createPattern(nc, "repeat");
  if (pat) {
    pat.setTransform(new DOMMatrix([1 / s, 0, 0, 1 / s, 0, 0])); // keep the weave at device resolution
    g.fillStyle = pat;
    g.fillRect(IX, IY, IW, IH);
  }

  // Head string and spots
  g.strokeStyle = "rgba(255,255,255,0.09)";
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(HEAD_X, TB.t);
  g.lineTo(HEAD_X, TB.b);
  g.stroke();
  g.fillStyle = "rgba(255,255,255,0.22)";
  for (const x of [HEAD_X, FOOT_X]) {
    g.beginPath();
    g.arc(x, MID_Y, 2, 0, TAU);
    g.fill();
  }

  // Seam between wood and cloth
  g.strokeStyle = "rgba(0,0,0,0.55)";
  g.lineWidth = 1.5;
  g.strokeRect(IX, IY, IW, IH);

  // Cushions: cast shadow on the cloth, then a bevelled rubber profile
  for (const c of CUSHIONS) {
    g.save();
    g.shadowColor = "rgba(0,0,0,0.6)";
    g.shadowBlur = 9 * s;
    g.shadowOffsetX = 2 * s;
    g.shadowOffsetY = 4 * s;
    g.fillStyle = rgb(cloth, 0.52);
    poly(g, c);
    g.fill();
    g.restore();
    const ex = c[2].x - c[1].x,
      ey = c[2].y - c[1].y,
      el = Math.hypot(ex, ey);
    let px = -ey / el,
      py = ex / el; // normal to the nose...
    if ((c[0].x - c[1].x) * px + (c[0].y - c[1].y) * py < 0) {
      px = -px;
      py = -py;
    } // ...pointing at the rail
    const cg = g.createLinearGradient(
      c[1].x,
      c[1].y,
      c[1].x + px * CUSH,
      c[1].y + py * CUSH,
    );
    cg.addColorStop(0, palette.cushion[0]);
    cg.addColorStop(0.22, palette.cushion[1]);
    cg.addColorStop(1, palette.cushion[2]);
    g.fillStyle = cg;
    poly(g, c);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.24)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(c[1].x, c[1].y);
    g.lineTo(c[2].x, c[2].y);
    g.stroke();
  }

  // Pocket castings (bronze), drawn on the wood only
  g.save();
  rr(g, OX, OY, OW, OH, 30);
  g.rect(IX, IY, IW, IH);
  g.clip("evenodd");
  POCKETS.forEach((P, i) => {
    const corner = i % 3 !== 1;
    const cx = corner ? P.x + (P.x < MID_X ? -6 : 6) : P.x;
    const cy = P.y + (P.y < MID_Y ? -1 : 1) * (corner ? 6 : 10);
    const rad = corner ? 40 : 30;
    const mg = g.createRadialGradient(cx - 10, cy - 10, 2, cx, cy, rad);
    mg.addColorStop(0, "#d8bbec");
    mg.addColorStop(0.35, "#765785");
    mg.addColorStop(0.75, "#49334f");
    mg.addColorStop(1, "#25182d");
    g.fillStyle = mg;
    g.beginPath();
    g.arc(cx, cy, rad, 0, TAU);
    g.fill();
    g.strokeStyle = "rgba(0,0,0,0.5)";
    g.lineWidth = 1;
    g.stroke();
  });
  g.restore();

  // Pocket holes with a lit far wall for depth
  for (const P of POCKETS) {
    // Liner rim: the wall facing the lamp (lower right) catches the light.
    const rim = g.createLinearGradient(
      P.x - P.r * 0.7,
      P.y - P.r * 0.7,
      P.x + P.r * 0.7,
      P.y + P.r * 0.7,
    );
    rim.addColorStop(0, "#060505");
    rim.addColorStop(0.55, "#1d1a17");
    rim.addColorStop(1, "#5a5046");
    g.fillStyle = rim;
    g.beginPath();
    g.arc(P.x, P.y, P.r, 0, TAU);
    g.fill();
    g.strokeStyle = "rgba(0,0,0,0.85)";
    g.lineWidth = 1.2;
    g.stroke();
    const hg = g.createRadialGradient(P.x - 2, P.y - 3, 1, P.x, P.y, P.r - 3);
    hg.addColorStop(0, "#000");
    hg.addColorStop(0.75, "#030303");
    hg.addColorStop(1, "#12100e");
    g.fillStyle = hg;
    g.beginPath();
    g.arc(P.x, P.y, P.r - 3, 0, TAU);
    g.fill();
  }

  // Mother-of-pearl sights
  const sight = (x: number, y: number) => {
    g.beginPath();
    g.moveTo(x, y - 3.2);
    g.lineTo(x + 2.3, y);
    g.lineTo(x, y + 3.2);
    g.lineTo(x - 2.3, y);
    g.closePath();
    const pg = g.createLinearGradient(x - 2, y - 3, x + 2, y + 3);
    pg.addColorStop(0, "#fffdf4");
    pg.addColorStop(1, "#aebcc2");
    g.fillStyle = pg;
    g.fill();
    g.strokeStyle = "rgba(0,0,0,0.4)";
    g.lineWidth = 0.4;
    g.stroke();
  };
  const ry = CUSH + RAIL / 2;
  for (let i = 1; i < 8; i++) {
    if (i === 4) continue;
    const x = TB.l + (TB.w * i) / 8;
    sight(x, TB.t - ry);
    sight(x, TB.b + ry);
  }
  for (let i = 1; i < 4; i++) {
    const y = TB.t + (TB.h * i) / 4;
    sight(TB.l - ry, y);
    sight(TB.r + ry, y);
  }

  // Overhead lamp falloff and outer bevel
  g.save();
  rr(g, OX, OY, OW, OH, 30);
  g.clip();
  const glow = g.createRadialGradient(
    MID_X,
    MID_Y - 20,
    0,
    MID_X,
    MID_Y - 20,
    440,
  );
  ramp(
    glow,
    (t) => `rgba(255,250,225,${(0.13 * (1 - t) * (1 - t)).toFixed(4)})`,
  );
  g.fillStyle = glow;
  g.fillRect(OX, OY, OW, OH);
  const vig = g.createRadialGradient(MID_X, MID_Y, 120, MID_X, MID_Y, 600);
  ramp(vig, (t) => `rgba(0,0,0,${(0.42 * Math.pow(t, 2.2)).toFixed(4)})`);
  g.fillStyle = vig;
  g.fillRect(OX, OY, OW, OH);
  g.restore();
  const bv = g.createLinearGradient(OX, OY, OX + OW, OY + OH);
  bv.addColorStop(0, "rgba(255,220,170,0.38)");
  bv.addColorStop(0.5, "rgba(255,220,170,0.05)");
  bv.addColorStop(1, "rgba(0,0,0,0.6)");
  g.strokeStyle = bv;
  g.lineWidth = 1.5;
  rr(g, OX + 0.75, OY + 0.75, OW - 1.5, OH - 1.5, 29);
  g.stroke();
}

export function shadowSprite(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const sg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  sg.addColorStop(0, "rgba(0,0,0,0.62)");
  sg.addColorStop(0.55, "rgba(0,0,0,0.4)");
  sg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = sg;
  g.fillRect(0, 0, 64, 64);
  return c;
}

const CUE_LEN = 400;
const CUE_PARTS: [number, number, string][] = [
  [0, 5, "#3f7fd0"], // chalked tip
  [5, 16, "#f3ecd8"], // ferrule
  [16, 215, "#e6c787"], // maple shaft
  [215, 222, "#c9a24a"], // joint ring
  [222, 300, "#3b1d10"], // forearm
  [300, 372, "#17171b"], // linen wrap
  [372, 378, "#c9a24a"],
  [378, 394, "#2a130a"], // butt sleeve
  [394, 400, "#0c0c0c"], // bumper
];
const halfW = (d: number) => 2.2 + (d / CUE_LEN) * 4;

// The stick lies BEHIND the ball along the aim direction: its tip points where the ball will go.
export type CuePalette = [string, string, string, string, string, string, string, string];

export function drawCue(
  g: G,
  x: number,
  y: number,
  ang: number,
  gap: number,
  alpha: number,
  palette?: CuePalette,
) {
  const parts: [number, number, string][] = palette
    ? [
        [0, 5, "#3f7fd0"],
        [5, 16, palette[0]],
        [16, 215, palette[1]],
        [215, 222, palette[2]],
        [222, 300, palette[3]],
        [300, 372, palette[4]],
        [372, 378, palette[5]],
        [378, 394, palette[6]],
        [394, 400, palette[7]],
      ]
    : CUE_PARTS;
  const x0 = -(R + gap);
  const body = (ox: number, oy: number) => {
    g.beginPath();
    g.moveTo(x0 + ox, -halfW(0) + oy);
    g.lineTo(x0 - CUE_LEN + ox, -halfW(CUE_LEN) + oy);
    g.lineTo(x0 - CUE_LEN + ox, halfW(CUE_LEN) + oy);
    g.lineTo(x0 + ox, halfW(0) + oy);
    g.closePath();
  };
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  g.rotate(ang);
  const c = Math.cos(ang),
    s = Math.sin(ang);
  g.fillStyle = "rgba(0,0,0,0.3)"; // shadow falls down-right in screen space
  body(5 * c + 8 * s, -5 * s + 8 * c);
  g.fill();
  for (const [d0, d1, col] of parts) {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x0 - d0, -halfW(d0));
    g.lineTo(x0 - d1, -halfW(d1));
    g.lineTo(x0 - d1, halfW(d1));
    g.lineTo(x0 - d0, halfW(d0));
    g.closePath();
    g.fill();
  }
  g.strokeStyle = "rgba(255,255,255,0.13)"; // wrap threads
  g.lineWidth = 0.6;
  g.beginPath();
  for (let d = 303; d < 372; d += 3) {
    g.moveTo(x0 - d, -halfW(d));
    g.lineTo(x0 - d - 1.5, halfW(d));
  }
  g.stroke();
  const sh = g.createLinearGradient(0, -6.2, 0, 6.2); // cylindrical shading
  sh.addColorStop(0, "rgba(0,0,0,0.55)");
  sh.addColorStop(0.3, "rgba(255,255,255,0.34)");
  sh.addColorStop(0.5, "rgba(255,255,255,0.04)");
  sh.addColorStop(1, "rgba(0,0,0,0.62)");
  g.fillStyle = sh;
  body(0, 0);
  g.fill();
  g.restore();
}
