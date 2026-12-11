// Per-pixel 3D ball renderer. Every ball is shaded as a real sphere and its
// markings (number spots, stripe band, cue ball dots) are looked up through the
// ball's orientation matrix, so they visibly roll and spin with the physics.
import type { Ball } from "./physics";

export const BALL_RGB: number[][] = [
  [246, 243, 232], // cue
  [246, 190, 22],
  [28, 78, 196],
  [214, 38, 32],
  [98, 44, 152],
  [240, 112, 22],
  [22, 124, 68],
  [132, 32, 38],
  [24, 24, 27],
  [246, 190, 22],
  [28, 78, 196],
  [214, 38, 32],
  [98, 44, 152],
  [240, 112, 22],
  [22, 124, 68],
  [132, 32, 38],
];

const IVORY = [246, 243, 232];
const SPOT = 0.46; // number spot radius (fraction of the ball radius)
const BAND = 0.52; // stripe half-width
const TS = 96; // number texture size

function unit(x: number, y: number, z: number): number[] {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
}
const L1 = unit(-0.4, -0.5, 0.77); // key light (above, slightly up-left)
const H1 = unit(L1[0], L1[1], L1[2] + 1); // its specular half-vector
const L2 = unit(0.45, -0.35, 0.82); // second lamp shade
const H2 = unit(L2[0], L2[1], L2[2] + 1);

const textures: (Uint8ClampedArray | undefined)[] = [];

function numberTexture(id: number): Uint8ClampedArray {
  const cached = textures[id];
  if (cached) return cached;
  const c = document.createElement("canvas");
  c.width = c.height = TS;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, TS, TS);
  g.fillStyle = "#000";
  g.font = `bold ${id > 9 ? 50 : 62}px Arial, Helvetica, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(String(id), TS / 2, TS / 2 + 4);
  if (id === 6 || id === 9) g.fillRect(TS / 2 - 13, TS / 2 + 29, 26, 5);
  const d = g.getImageData(0, 0, TS, TS).data;
  const t = new Uint8ClampedArray(TS * TS);
  for (let i = 0; i < TS * TS; i++) t[i] = d[i * 4];
  textures[id] = t;
  return t;
}

interface Sprite {
  c: HTMLCanvasElement;
  g: CanvasRenderingContext2D;
  img: ImageData;
  size: number;
}
const sprites: (Sprite | undefined)[] = [];

function paint(s: Sprite, b: Ball, pxR: number) {
  const { size, img } = s;
  const data = img.data,
    o = b.o,
    id = b.id;
  const col = BALL_RGB[id],
    cr = col[0],
    cg = col[1],
    cb = col[2];
  const striped = id > 8;
  const tex = id > 0 ? numberTexture(id) : null;
  const c = size / 2,
    inv = 1 / pxR,
    aa = 1.5 * inv;
  let k = 0;
  for (let j = 0; j < size; j++) {
    const y0 = (j + 0.5 - c) * inv;
    for (let i = 0; i < size; i++, k += 4) {
      const x0 = (i + 0.5 - c) * inv;
      const d2 = x0 * x0 + y0 * y0,
        dist = Math.sqrt(d2);
      const alpha = (1 - dist) * pxR + 0.5; // anti-aliased silhouette
      if (alpha <= 0) {
        data[k + 3] = 0;
        continue;
      }
      let x = x0,
        y = y0,
        z = 0;
      if (d2 < 1) z = Math.sqrt(1 - d2);
      else {
        x /= dist;
        y /= dist;
      }

      // View normal -> ball-local coordinates
      const lx = o[0] * x + o[3] * y + o[6] * z;
      const ly = o[1] * x + o[4] * y + o[7] * z;
      const lz = o[2] * x + o[5] * y + o[8] * z;

      let r = IVORY[0],
        g = IVORY[1],
        bl = IVORY[2];
      if (id === 0) {
        // Cue ball: six red dots so its spin is readable.
        const ax = Math.abs(lx),
          ay = Math.abs(ly),
          az = Math.abs(lz);
        const m = ax > ay ? (ax > az ? ax : az) : ay > az ? ay : az;
        const t = (0.17 - Math.sqrt(Math.max(0, 1 - m * m))) / aa + 0.5;
        if (t > 0) {
          const q = t > 1 ? 1 : t;
          r += (198 - r) * q;
          g += (32 - g) * q;
          bl += (38 - bl) * q;
        }
      } else {
        if (striped) {
          const t = (BAND - Math.abs(ly)) / aa + 0.5;
          const q = t < 0 ? 0 : t > 1 ? 1 : t;
          r += (cr - r) * q;
          g += (cg - g) * q;
          bl += (cb - bl) * q;
        } else {
          r = cr;
          g = cg;
          bl = cb;
        }
        const t = (SPOT - Math.sqrt(lx * lx + ly * ly)) / aa + 0.5;
        if (t > 0 && tex) {
          const q = t > 1 ? 1 : t;
          const u = (lz > 0 ? lx : -lx) / SPOT,
            v = ly / SPOT;
          let tx = ((u * 0.5 + 0.5) * (TS - 1)) | 0,
            ty = ((v * 0.5 + 0.5) * (TS - 1)) | 0;
          tx = tx < 0 ? 0 : tx > TS - 1 ? TS - 1 : tx;
          ty = ty < 0 ? 0 : ty > TS - 1 ? TS - 1 : ty;
          const val = tex[ty * TS + tx] / 255;
          r += (IVORY[0] * val - r) * q;
          g += (IVORY[1] * val - g) * q;
          bl += (IVORY[2] * val - bl) * q;
        }
      }

      // Lighting: ambient + diffuse, edge falloff, two lamp highlights, cloth bounce.
      const nd = x * L1[0] + y * L1[1] + z * L1[2];
      const diff = nd > 0 ? nd : 0;
      const lum = (0.4 + 0.7 * diff) * (0.7 + 0.3 * z);
      const h1 = x * H1[0] + y * H1[1] + z * H1[2];
      const h2 = x * H2[0] + y * H2[1] + z * H2[2];
      let sp = diff * diff * diff * diff * 0.1;
      if (h1 > 0.9) sp += Math.pow(h1, 140) * 0.95;
      if (h2 > 0.9) sp += Math.pow(h2, 220) * 0.55;
      const f = 1 - z,
        bounce = f * f * 18;
      data[k] = r * lum + 255 * sp + bounce * 0.3;
      data[k + 1] = g * lum + 255 * sp + bounce;
      data[k + 2] = bl * lum + 255 * sp + bounce * 0.45;
      data[k + 3] = alpha >= 1 ? 255 : alpha * 255;
    }
  }
  s.g.putImageData(img, 0, 0);
}

// Returns a cached sprite for the ball, repainted only when it has rotated.
export function ballSprite(b: Ball, pxR: number): HTMLCanvasElement {
  const size = Math.ceil(pxR) * 2 + 2;
  let s = sprites[b.id];
  if (!s || s.size !== size) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d")!;
    s = { c, g, img: g.createImageData(size, size), size };
    sprites[b.id] = s;
    b.dirty = true;
  }
  if (b.dirty) {
    paint(s, b, pxR);
    b.dirty = false;
  }
  return s.c;
}
