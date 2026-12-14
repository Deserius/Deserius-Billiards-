// Game controller: loop, input, cue strike, aim guide and the rule sets
// (eight-ball, nine-ball and solo speed pool).
import {
  ACTIVE,
  POTTED,
  SINKING,
  FOOT_X,
  HEAD_X,
  MAX_SPEED,
  MID_X,
  MID_Y,
  POCKETS,
  R,
  TB,
  VIEW_H,
  VIEW_W,
  atRest,
  castAim,
  createBalls,
  rayBalls,
  step,
  updateSinking,
} from "./physics";
import type { Ball, Hit } from "./physics";
import type { Difficulty } from "./arena";
import { ballSprite } from "./ballRender";
import { drawCue, onClothMarkReady, renderTable, shadowSprite } from "./tableRender";
import { CUES, TABLES } from "./shop";
import type { CueSpec, TableSpec } from "./shop";
import { sfx } from "./audio";

export type Phase = "aim" | "strike" | "roll" | "place" | "over";
export type Group = "solids" | "stripes" | null;
export interface Hud {
  phase: Phase;
  turn: number;
  groups: Group[];
  onEight: boolean[];
  potted: number[];
  msg: string;
  note: string;
  winner: number;
  power: number;
  spinX: number;
  spinY: number;
  cpuTurn: boolean;
  /** Rules in play. */
  variant: Variant;
  /** Lowest object ball still on the table (nine-ball). */
  lowest: number;
  /** Object balls still on the table. */
  remaining: number;
  /** True once the match is decided. */
  over: boolean;
}

export type Variant = "eight" | "nine" | "speed";

export interface GameOptions {
  /** Which rack and rule set to play. */
  variant?: Variant;
  cpu?: boolean;
  difficulty?: Difficulty;
  names?: [string, string];
  /** The cue the human player brought to the table. */
  cue?: CueSpec;
  /** The table they booked for the night. */
  table?: TableSpec;
}

const H = 1 / 480; // physics sub-step
const STRIKE = 0.13; // cue forward stroke duration
const TAU = Math.PI * 2;
const groupOf = (id: number): Group =>
  id >= 1 && id <= 7 ? "solids" : id >= 9 ? "stripes" : null;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
/** Shortest signed way round the circle, so aim never takes the long way. */
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export class Game {
  private canvas: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  private onHud: (h: Hud) => void;
  private options: GameOptions;
  private cueSpec: CueSpec = CUES[0];
  private tableSpec: TableSpec = TABLES[0];
  private table = document.createElement("canvas");
  private shadow = shadowSprite();
  private ro: ResizeObserver;
  private balls: Ball[] = createBalls();
  private variant: Variant = "eight";
  /** Set once the result has been handed to the room, so it can never fire twice. */
  private settled = false;
  private phase: Phase = "aim";
  private turn = 0;
  private groups: Group[] = [null, null];
  private winner = -1;
  private msg = "";
  private note = "";
  private isBreak = true;
  private aim = 0; // direction the cue ball will travel (cue ball -> pointer)
  private aimTarget = 0; // where the pointer wants the aim to be
  private power = 0.6;
  private spinX = 0;
  private spinY = 0;
  private mouse = { x: FOOT_X, y: MID_Y };
  private down = false;
  private placeOk = true;
  private s = 1;
  private offX = 0;
  private offY = 0;
  private raf = 0;
  private last = 0;
  private acc = 0;
  private time = 0;
  private strikeT = 0;
  private rollT = 0;
  private cueFade = 0;
  private cueX = 0;
  private cueY = 0;
  private shot: {
    first: number;
    potted: number[];
    isBreak: boolean;
    onEight: boolean;
    lowest: number;
    /** Low ball on the table when the cue was released (nine-ball legality). */
  } = {
    first: -1,
    potted: [],
    isBreak: true,
    onEight: false,
    lowest: 1,
  };
  private hits: Hit[] = [];
  private fx: { x: number; y: number; t: number; v: number }[] = [];
  private dead = false;
  private stopMarkWatch: () => void = () => {};
  private inputEnabled = true;
  private cpuTimer = 0;
  private cpuPlanned = false;

  constructor(
    canvas: HTMLCanvasElement,
    onHud: (h: Hud) => void,
    options: GameOptions = {},
  ) {
    this.canvas = canvas;
    this.g = canvas.getContext("2d")!;
    this.onHud = onHud;
    this.options = options;
    this.variant = options.variant ?? "eight";
    this.balls = createBalls(this.variant);
    if (options.cue) this.cueSpec = options.cue;
    if (options.table) this.tableSpec = options.table;
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    canvas.addEventListener("pointermove", this.onMove);
    canvas.addEventListener("pointerdown", this.onDown);
    canvas.addEventListener("pointerup", this.onUp);
    canvas.addEventListener("pointercancel", this.onCancel);
    canvas.addEventListener("wheel", this.onWheel, { passive: false });
    canvas.addEventListener("contextmenu", this.onMenu);
    window.addEventListener("keydown", this.onKey);
    // The cloth mark decodes after the first paint; repaint the table when it does.
    this.stopMarkWatch = onClothMarkReady(() => this.resize());
    this.resize();
    this.announce();
    this.raf = requestAnimationFrame(this.frame);
  }

  // ── Public API ────────────────────────────────────────────────
  private get cpuTurn() {
    return Boolean(this.options.cpu && this.turn === 1);
  }

  setInputEnabled(enabled: boolean) {
    this.inputEnabled = enabled;
    this.down = false;
  }

  setPower(p: number) {
    if (!this.inputEnabled || this.cpuTurn || this.phase !== "aim") return;
    this.power = clamp(p, 0.02, 1);
    this.emit();
  }

  setSpin(x: number, y: number) {
    if (!this.inputEnabled || this.cpuTurn || this.phase !== "aim") return;
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    this.spinX = x;
    this.spinY = y;
    this.emit();
  }

  shoot() {
    if (!this.inputEnabled || this.phase !== "aim" || this.cpuTurn) return;
    sfx.unlock();
    this.startStrike();
  }

  private startStrike() {
    this.phase = "strike";
    this.strikeT = 0;
    this.emit();
  }

  reset() {
    this.balls = createBalls(this.variant);
    this.settled = false;
    this.phase = "aim";
    this.turn = 0;
    this.groups = [null, null];
    this.winner = -1;
    this.note = "";
    this.isBreak = true;
    this.aim = 0;
    this.spinX = this.spinY = 0;
    this.cueFade = 0;
    this.cpuTimer = 0;
    this.cpuPlanned = false;
    this.fx.length = 0;
    this.announce();
  }

  destroy() {
    this.dead = true;
    this.stopMarkWatch();
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    const c = this.canvas;
    c.removeEventListener("pointermove", this.onMove);
    c.removeEventListener("pointerdown", this.onDown);
    c.removeEventListener("pointerup", this.onUp);
    c.removeEventListener("pointercancel", this.onCancel);
    c.removeEventListener("wheel", this.onWheel);
    c.removeEventListener("contextmenu", this.onMenu);
    window.removeEventListener("keydown", this.onKey);
  }

  // ── Layout ────────────────────────────────────────────────────
  private resize() {
    const c = this.canvas,
      w = c.clientWidth,
      h = c.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    this.s = Math.min(c.width / VIEW_W, c.height / VIEW_H);
    this.offX = Math.round((c.width - VIEW_W * this.s) / 2);
    this.offY = Math.round((c.height - VIEW_H * this.s) / 2);
    const t = this.table;
    t.width = Math.ceil(VIEW_W * this.s);
    t.height = Math.ceil(VIEW_H * this.s);
    const tg = t.getContext("2d")!;
    tg.setTransform(this.s, 0, 0, this.s, 0, 0);
    renderTable(tg, this.s, this.tableSpec.palette);
    for (const b of this.balls) b.dirty = true;
  }

  // ── Input ─────────────────────────────────────────────────────
  private setMouse(e: PointerEvent) {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width) return;
    const k = this.canvas.width / r.width;
    this.mouse.x = ((e.clientX - r.left) * k - this.offX) / this.s;
    this.mouse.y = ((e.clientY - r.top) * k - this.offY) / this.s;
  }

  private aimAtMouse() {
    const c = this.balls[0],
      dx = this.mouse.x - c.x,
      dy = this.mouse.y - c.y;
    const d2 = dx * dx + dy * dy;
    // Right on top of the cue ball the angle is noise: keep the last good one.
    if (d2 < (R * 2.4) * (R * 2.4)) return;
    const next = Math.atan2(dy, dx);
    // A flick right across the table should rotate, not swing. Only a jump of
    // more than a half-turn is treated as a new aim from scratch.
    if (Math.abs(wrapAngle(next - this.aimTarget)) > 2.6) this.aim = next;
    this.aimTarget = next;
  }

  private track() {
    if (this.phase === "aim") this.aimAtMouse();
    else if (this.phase === "place") {
      const c = this.balls[0];
      c.x = clamp(this.mouse.x, TB.l + R, TB.r - R);
      c.y = clamp(this.mouse.y, TB.t + R, TB.b - R);
      this.placeOk = this.free(c.x, c.y, 0);
    }
  }

  private onMove = (e: PointerEvent) => {
    if (!this.inputEnabled || this.cpuTurn) return;
    const samples = e.getCoalescedEvents?.();
    this.setMouse(samples?.length ? samples[samples.length - 1] : e);
    if (e.pointerType === "mouse" || this.down) {
      this.track();
      if (this.phase === "aim" || this.phase === "place") this.draw();
    }
  };

  private onDown = (e: PointerEvent) => {
    if (!this.inputEnabled || this.cpuTurn) return;
    sfx.unlock();
    this.down = true;
    if (e.pointerType !== "mouse") this.canvas.setPointerCapture(e.pointerId);
    this.setMouse(e);
    this.track();
  };

  private onUp = (e: PointerEvent) => {
    this.down = false;
    if (!this.inputEnabled || this.cpuTurn) return;
    if (this.phase === "place") {
      if (this.placeOk) {
        this.phase = "aim";
        this.note = "";
        this.announce();
      }
      return;
    }
    // Mouse: click to shoot. Touch: drag to aim, then use the Shoot button.
    if (this.phase === "aim" && e.pointerType === "mouse" && e.button === 0)
      this.shoot();
  };

  private onCancel = () => {
    this.down = false;
  };
  private onMenu = (e: Event) => {
    e.preventDefault();
  };

  private onWheel = (e: WheelEvent) => {
    if (!this.inputEnabled) return;
    e.preventDefault();
    if (this.cpuTurn) return;
    this.setPower(this.power - Math.sign(e.deltaY) * 0.04);
  };

  private onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (
      t &&
      typeof t.closest === "function" &&
      t.closest("button, input, textarea")
    )
      return;
    if (!this.inputEnabled || this.cpuTurn) return;
    if (e.code === "Space") {
      e.preventDefault();
      this.shoot();
    } else if (
      this.phase === "aim" &&
      (e.code === "ArrowLeft" || e.code === "ArrowRight")
    ) {
      e.preventDefault();
      this.aim +=
        (e.code === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 0.002 : 0.012);
      this.aimTarget = this.aim;
    } else if (e.code === "ArrowUp" || e.code === "ArrowDown") {
      e.preventDefault();
      this.setPower(this.power + (e.code === "ArrowUp" ? 0.02 : -0.02));
    }
  };

  // ── Rules helpers ─────────────────────────────────────────────
  private cleared(i: number): boolean {
    const g = this.groups[i];
    return (
      !!g && !this.balls.some((b) => b.state === ACTIVE && groupOf(b.id) === g)
    );
  }

  /** Lowest numbered object ball still on the cloth. */
  private lowestBall(): number {
    let low = 0;
    for (const b of this.balls) {
      if (b.id === 0 || b.state !== ACTIVE) continue;
      if (!low || b.id < low) low = b.id;
    }
    return low;
  }

  private ballCount(): number {
    return this.balls.filter((b) => b.id > 0 && b.state === ACTIVE).length;
  }

  private legalFirst(id: number): boolean {
    if (this.isBreak) return true;
    if (this.variant === "speed") return id > 0;
    if (this.variant === "nine") return id === this.lowestBall();
    const g = this.groups[this.turn];
    if (!g) return id !== 8;
    return this.cleared(this.turn) ? id === 8 : groupOf(id) === g;
  }

  private free(x: number, y: number, skip: number): boolean {
    for (const b of this.balls) {
      if (b.id === skip || b.state !== ACTIVE) continue;
      if (Math.hypot(b.x - x, b.y - y) < 2 * R + 0.5) return false;
    }
    return true;
  }

  private spot(id: number, x: number, dir: number) {
    const b = this.balls[id];
    let sx = clamp(x, TB.l + R, TB.r - R),
      sy = MID_Y,
      found = false;
    for (let distance = 0; distance <= TB.w && !found; distance += 2) {
      for (const sign of [dir, -dir]) {
        const candidate = x + sign * distance;
        if (
          candidate >= TB.l + R &&
          candidate <= TB.r - R &&
          this.free(candidate, MID_Y, id)
        ) {
          sx = candidate;
          found = true;
          break;
        }
      }
    }
    for (let yy = TB.t + R; !found && yy <= TB.b - R; yy += 2 * R + 1) {
      for (let xx = TB.l + R; xx <= TB.r - R; xx += 2 * R + 1) {
        if (this.free(xx, yy, id)) {
          sx = xx;
          sy = yy;
          found = true;
          break;
        }
      }
    }
    b.x = sx;
    b.y = sy;
    b.vx = b.vy = b.wx = b.wy = b.sz = 0;
    b.state = ACTIVE;
    b.sink = 0;
    b.dirty = true;
  }

  private emit() {
    this.onHud({
      phase: this.phase,
      turn: this.turn,
      groups: [...this.groups],
      onEight: [this.cleared(0), this.cleared(1)],
      potted: this.balls
        .filter((b) => b.id > 0 && b.state !== ACTIVE)
        .map((b) => b.id),
      msg: this.msg,
      note: this.note,
      winner: this.winner,
      power: this.power,
      spinX: this.spinX,
      spinY: this.spinY,
      cpuTurn: this.cpuTurn,
      variant: this.variant,
      lowest: this.lowestBall(),
      remaining: this.ballCount(),
      over: this.phase === "over",
    });
  }

  private announce() {
    const p = this.options.names?.[this.turn] ?? `Player ${this.turn + 1}`,
      g = this.groups[this.turn];
    if (this.phase === "over") {
      this.emit();
      return;
    }
    if (this.variant === "speed") {
      const left = this.ballCount();
      this.msg =
        this.phase === "place"
          ? "Ball in hand"
          : this.isBreak
            ? "Break to start the clock"
            : `${left} ball${left === 1 ? "" : "s"} left`;
    } else if (this.variant === "nine") {
      const low = this.lowestBall();
      if (this.phase === "place") this.msg = `${p} - ball in hand`;
      else if (this.isBreak) this.msg = `${p} to break`;
      else this.msg = `${p} - ${low ? `on the ${low}` : "on the nine"}`;
    } else if (this.phase === "place") this.msg = `${p} - ball in hand`;
    else if (this.isBreak) this.msg = `${p} to break`;
    else if (!g) this.msg = `${p} - open table`;
    else
      this.msg = this.cleared(this.turn)
        ? `${p} - on the 8-ball`
        : `${p} - ${g}`;
    this.emit();
  }

  // ── Shot ──────────────────────────────────────────────────────
  /** The house cue steps in for the CPU so bought gear never buys a win. */
  private get activeCue(): CueSpec {
    return this.options.cpu && this.turn === 1 ? CUES[0] : this.cueSpec;
  }

  private launch() {
    const c = this.balls[0];
    const cue = this.activeCue;
    const v0 = MAX_SPEED * (0.04 + 0.96 * this.power) * cue.power;
    const dx = Math.cos(this.aim),
      dy = Math.sin(this.aim);
    const side = this.spinX * 0.5,
      top = -this.spinY * 0.5; // tip offset in ball radii
    // Squirt: side english nudges the cue ball away from the tip. A better cue
    // holds that deflection in check, which is what "touch" buys.
    const squirt = (-side * v0 * 0.032) / cue.touch;
    c.vx = dx * v0 - dy * squirt;
    c.vy = dy * v0 + dx * squirt; // along the stick, away from it
    c.wx = dx * 2.5 * top * v0 * cue.touch;
    c.wy = dy * 2.5 * top * v0 * cue.touch; // follow (+) / draw (-)
    c.sz = -2.5 * side * v0 * cue.touch; // english
    this.shot = {
      first: -1,
      potted: [],
      isBreak: this.isBreak,
      onEight: this.cleared(this.turn),
      lowest: this.lowestBall(),
    };
    this.cueX = c.x;
    this.cueY = c.y;
    this.cueFade = 1;
    this.acc = 0;
    this.rollT = 0;
    this.phase = "roll";
    sfx.cue(this.power);
    this.emit();
  }

  private onHit(h: Hit) {
    if (h.kind === 0) {
      if (this.shot.first < 0 && (h.a === 0 || h.b === 0))
        this.shot.first = h.a === 0 ? h.b : h.a;
      if (h.v > 18)
        sfx.hit(
          Math.min(1, h.v / 900),
          ((h.x - MID_X) / (TB.w / 2)) * 0.55,
        );
      if (h.v > 220)
        this.fx.push({ x: h.x, y: h.y, t: 0, v: Math.min(1, h.v / 1400) });
    } else if (h.kind === 1) {
      if (h.v > 40) sfx.rail(Math.min(1, h.v / 900));
    } else {
      this.shot.potted.push(h.a);
      sfx.pocket();
      this.emit();
    }
  }

  /** Park the cue and call the match. Fires exactly once. */
  private endMatch(winner: number, note: string) {
    if (this.phase === "over" && this.settled) return;
    this.winner = winner;
    this.phase = "over";
    this.settled = true;
    this.msg = `${this.options.names?.[winner] ?? `Player ${winner + 1}`} wins!`;
    this.note = note;
    this.emit();
  }

  private resolve() {
    if (this.phase === "over") return;
    for (const b of this.balls) b.sz = 0;
    if (this.variant === "nine") return this.resolveNine();
    if (this.variant === "speed") return this.resolveSpeed();
    return this.resolveEight();
  }

  private resolveEight() {
    const { first, potted, isBreak, onEight } = this.shot;
    const me = this.turn,
      opp = 1 - me,
      grp = this.groups[me];
    this.isBreak = false;
    const scratch = potted.includes(0);

    let foul = "";
    if (scratch) foul = "cue ball pocketed";
    else if (first < 0) foul = "no ball was hit";
    else if (!isBreak) {
      if (onEight) {
        if (first !== 8) foul = "the 8-ball had to be hit first";
      } else if (first === 8) foul = "the 8-ball was hit first";
      else if (grp && groupOf(first) !== grp)
        foul = `a ${grp === "solids" ? "solid" : "stripe"} had to be hit first`;
    }

    if (potted.includes(8)) {
      if (isBreak) this.spot(8, FOOT_X, 1);
      else {
        const win = onEight && !foul;
        this.endMatch(
          win ? me : opp,
          win
            ? "8-ball pocketed cleanly."
            : foul
              ? `8-ball pocketed on a foul (${foul}).`
              : "8-ball pocketed too early.",
        );
        return;
      }
    }

    const objs = potted.filter((id) => id !== 0 && id !== 8);
    let keep = false;
    if (!foul) {
      if (isBreak) keep = objs.length > 0;
      else if (!grp) {
        if (objs.length) {
          const gr = groupOf(objs[0]);
          this.groups[me] = gr;
          this.groups[opp] = gr === "solids" ? "stripes" : "solids";
          keep = true;
        }
      } else keep = objs.some((id) => groupOf(id) === grp);
    }

    if (foul) {
      if (scratch) this.spot(0, HEAD_X, -1);
      this.turn = opp;
      this.phase = "place";
      this.placeOk = true;
      this.note = `Foul: ${foul}. Click the table to place the cue ball.`;
    } else {
      if (!keep) this.turn = opp;
      this.phase = "aim";
      this.note = keep ? "Good shot, shoot again." : "";
      this.aimAtMouse();
    }
    this.spinX = this.spinY = 0;
    this.announce();
  }

  private resolveNine() {
    const { first, potted, isBreak } = this.shot;
    const me = this.turn,
      opp = 1 - me;
    this.isBreak = false;
    const scratch = potted.includes(0);
    const target = this.shot.lowest;

    let foul = "";
    if (scratch) foul = "cue ball pocketed";
    else if (first < 0) foul = "no ball was hit";
    else if (target && first !== target) foul = `the ${target}-ball had to be hit first`;

    if (potted.includes(9)) {
      if (isBreak || foul) {
        // A nine on the break, or on a foul, never pays: it goes back on the spot.
        this.spot(9, FOOT_X, 1);
        this.note = isBreak
          ? "Nine on the break — spotted."
          : `Nine pocketed on a foul (${foul}) — spotted.`;
      } else {
        this.endMatch(me, "Nine-ball pocketed for the match.");
        return;
      }
    }

    const objs = potted.filter((id) => id !== 0 && id !== 9);
    const keep = !foul && objs.length > 0;

    if (foul) {
      if (scratch) this.spot(0, HEAD_X, -1);
      this.turn = opp;
      this.phase = "place";
      this.placeOk = true;
      this.note = `Foul: ${foul}. Ball in hand.`;
    } else {
      if (!keep) this.turn = opp;
      this.phase = "aim";
      if (!this.note) this.note = keep ? "Good shot, shoot again." : "";
      this.aimAtMouse();
    }
    this.spinX = this.spinY = 0;
    this.announce();
  }

  private resolveSpeed() {
    const { potted } = this.shot;
    const scratch = potted.includes(0);
    this.isBreak = false;
    this.turn = 0;
    if (this.ballCount() === 0) {
      this.endMatch(0, "Table cleared.");
      return;
    }
    if (scratch) {
      this.spot(0, HEAD_X, -1);
      this.phase = "place";
      this.placeOk = true;
      this.note = "Scratch. Place the cue ball.";
    } else {
      this.phase = "aim";
      this.aimAtMouse();
    }
    this.spinX = this.spinY = 0;
    this.announce();
  }

  // ── Loop ──────────────────────────────────────────────────────
  private frame = (ts: number) => {
    if (this.dead) return;
    const dt = this.last ? Math.min(0.034, (ts - this.last) / 1000) : 0.016;
    this.last = ts;
    this.update(dt);
    this.draw();
    this.raf = requestAnimationFrame(this.frame);
  };

  private update(dt: number) {
    this.time += dt;
    // The cue eases onto the pointer instead of snapping to it. Long, slow
    // strokes feel like a hand on the stick; a fast flick still lands at once.
    if (this.phase === "aim" && this.inputEnabled && !this.cpuTurn) {
      const delta = wrapAngle(this.aimTarget - this.aim);
      const k = 1 - Math.exp(-dt / 0.032);
      this.aim += delta * k;
      if (Math.abs(delta) < 0.0004) this.aim = this.aimTarget;
    }
    if (this.phase === "strike") {
      this.strikeT += dt;
      if (this.strikeT >= STRIKE) this.launch();
    } else if (this.cueFade > 0)
      this.cueFade = Math.max(0, this.cueFade - dt * 3.5);

    if (this.phase === "roll") {
      this.acc += dt;
      while (this.acc >= H) {
        this.acc -= H;
        this.hits.length = 0;
        step(this.balls, H, this.hits, {
          roll: this.tableSpec.speed,
          pocket: 1 + this.tableSpec.pocket / 20,
        });
        for (const h of this.hits) this.onHit(h);
      }
      updateSinking(this.balls, dt);
      this.rollT += dt;
      if (this.rollT > 9) {
        // Safety net: a shot can never hang the table. Any ball still drifting
        // (or stuck halfway into a pocket) is parked and the shot is called.
        for (const b of this.balls) {
          b.vx = b.vy = b.wx = b.wy = b.sz = 0;
          if (b.state === SINKING) {
            b.sink = 1;
            b.state = POTTED;
          }
        }
      }
      if (atRest(this.balls)) {
        this.rollT = 0;
        this.resolve();
      }
    }
    this.updateCpu(dt);
    for (let i = this.fx.length - 1; i >= 0; i--) {
      this.fx[i].t += dt;
      if (this.fx[i].t > 0.25) this.fx.splice(i, 1);
    }
  }

  private updateCpu(dt: number) {
    if (!this.cpuTurn || (this.phase !== "aim" && this.phase !== "place")) {
      this.cpuTimer = 0;
      this.cpuPlanned = false;
      return;
    }
    this.cpuTimer += dt;
    if (this.phase === "place") {
      if (this.cpuTimer < 0.55) return;
      const cue = this.balls[0];
      let placed = false;
      for (let x = HEAD_X; x <= TB.r - 2 * R && !placed; x += 35) {
        for (let y = TB.t + 2 * R; y <= TB.b - 2 * R; y += 35) {
          if (this.free(x, y, 0)) {
            cue.x = x;
            cue.y = y;
            placed = true;
            break;
          }
        }
      }
      this.phase = "aim";
      this.note = "";
      this.cpuTimer = 0;
      this.cpuPlanned = false;
      this.announce();
      return;
    }
    if (!this.cpuPlanned && this.cpuTimer >= 0.3) {
      this.planCpuShot();
      this.cpuPlanned = true;
      this.emit();
    }
    if (this.cpuTimer >= 1.05) this.startStrike();
  }

  private planCpuShot() {
    const cue = this.balls[0];
    const targets = this.balls.filter(
      (ball) =>
        ball.id !== 0 && ball.state === ACTIVE && this.legalFirst(ball.id),
    );
    if (!targets.length) return;
    if (this.isBreak) {
      const apex = this.balls[1];
      this.aim = Math.atan2(apex.y - cue.y, apex.x - cue.x);
      this.power = 0.88;
      this.spinX = this.spinY = 0;
      return;
    }
    let best = -Infinity;
    let angle = Math.atan2(targets[0].y - cue.y, targets[0].x - cue.x);
    let power = 0.45;
    for (const target of targets) {
      for (const pocket of POCKETS) {
        const px = pocket.x - target.x,
          py = pocket.y - target.y,
          pd = Math.hypot(px, py);
        if (pd < R) continue;
        const nx = px / pd,
          ny = py / pd;
        const gx = target.x - nx * R * 2,
          gy = target.y - ny * R * 2;
        if (gx < TB.l + R || gx > TB.r - R || gy < TB.t + R || gy > TB.b - R)
          continue;
        const dx = gx - cue.x,
          dy = gy - cue.y,
          distance = Math.hypot(dx, dy);
        if (distance < 1) continue;
        const ux = dx / distance,
          uy = dy / distance,
          cut = ux * nx + uy * ny;
        if (cut < 0.18) continue;
        const cueHit = rayBalls(this.balls, cue.x, cue.y, ux, uy, 0, -1);
        if (
          cueHit.ball &&
          cueHit.ball.id !== target.id &&
          cueHit.t < distance + R
        )
          continue;
        const pathHit = rayBalls(
          this.balls,
          target.x,
          target.y,
          nx,
          ny,
          target.id,
          0,
        );
        if (pathHit.ball && pathHit.t < pd - R) continue;
        const score = cut * 2 - distance / 900 - pd / 1250;
        if (score > best) {
          best = score;
          angle = Math.atan2(dy, dx);
          power = clamp(0.23 + (distance + pd) / 1800, 0.3, 0.7);
        }
      }
    }
    if (best === -Infinity) {
      const direct =
        targets.find((target) => {
          const dx = target.x - cue.x,
            dy = target.y - cue.y,
            d = Math.hypot(dx, dy);
          return (
            rayBalls(this.balls, cue.x, cue.y, dx / d, dy / d, 0, -1).ball
              ?.id === target.id
          );
        }) ?? targets[0];
      angle = Math.atan2(direct.y - cue.y, direct.x - cue.x);
    }
    const error =
      this.options.difficulty === "expert"
        ? 0.004
        : this.options.difficulty === "pro"
          ? 0.012
          : 0.026;
    this.aim = angle + (Math.random() * 2 - 1) * error;
    this.aimTarget = this.aim;
    this.power = power;
    this.spinX = this.spinY = 0;
  }

  private drawGuide(g: CanvasRenderingContext2D) {
    const sight = 0.72 + 0.28 * this.activeCue.sight / 1.3;
    const c = this.balls[0],
      dx = Math.cos(this.aim),
      dy = Math.sin(this.aim);
    const h = castAim(this.balls, dx, dy);
    const gx = c.x + dx * h.t,
      gy = c.y + dy * h.t; // ghost ball at first contact
    const col =
      !h.ball || this.legalFirst(h.ball.id) ? "255,255,255" : "255,96,84";
    g.lineCap = "round";
    if (h.t > R + 4) {
      const lg = g.createLinearGradient(c.x, c.y, gx, gy);
      lg.addColorStop(0, `rgba(${col},0.12)`);
      lg.addColorStop(1, `rgba(${col},0.6)`);
      g.strokeStyle = lg;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(c.x + dx * (R + 3), c.y + dy * (R + 3));
      g.lineTo(gx - dx * R, gy - dy * R);
      g.stroke();
    }
    g.beginPath();
    g.arc(gx, gy, R - 0.6, 0, TAU);
    g.fillStyle = `rgba(${col},0.1)`;
    g.fill();
    g.strokeStyle = `rgba(${col},0.8)`;
    g.lineWidth = 1.1;
    g.stroke();
    g.lineWidth = 1.6;
    if (h.ball) {
      // Object ball leaves along the line of centres; the cue ball along the tangent.
      const nx = (h.ball.x - gx) / (2 * R),
        ny = (h.ball.y - gy) / (2 * R),
        full = dx * nx + dy * ny;
      // ...but only as far as it can roll before meeting another ball.
      const l1 = Math.min(
        R + 28 + 95 * full * sight,
        rayBalls(this.balls, h.ball.x, h.ball.y, nx, ny, 0, h.ball.id).t,
      );
      if (l1 > R + 5) {
        g.strokeStyle = `rgba(${col},0.65)`;
        g.beginPath();
        g.moveTo(h.ball.x + nx * (R + 2), h.ball.y + ny * (R + 2));
        g.lineTo(h.ball.x + nx * l1, h.ball.y + ny * l1);
        g.stroke();
      }
      let tx = dx - full * nx,
        ty = dy - full * ny;
      const tl = Math.hypot(tx, ty);
      if (tl > 0.03) {
        tx /= tl;
        ty /= tl;
        const l2 = (14 + 70 * tl) * sight;
        g.strokeStyle = `rgba(${col},0.35)`;
        g.beginPath();
        g.moveTo(gx + tx * (R + 2), gy + ty * (R + 2));
        g.lineTo(gx + tx * (R + 2 + l2), gy + ty * (R + 2 + l2));
        g.stroke();
      }
    } else if (!h.pocket) {
      const d = dx * h.nx + dy * h.ny,
        rx = dx - 2 * d * h.nx,
        ry = dy - 2 * d * h.ny;
      g.strokeStyle = `rgba(${col},0.3)`;
      g.beginPath();
      g.moveTo(gx + rx * (R + 2), gy + ry * (R + 2));
      g.lineTo(gx + rx * (R + 60), gy + ry * (R + 60));
      g.stroke();
    }
  }

  private draw() {
    const g = this.g,
      cv = this.canvas,
      s = this.s;
    if (!this.table.width || !this.table.height) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    g.drawImage(this.table, this.offX, this.offY);
    g.setTransform(s, 0, 0, s, this.offX, this.offY);

    for (const b of this.balls) {
      if (b.state === ACTIVE)
        g.drawImage(
          this.shadow,
          b.x - 1.25 * R + 3,
          b.y - 1.25 * R + 4.5,
          2.5 * R,
          2.5 * R,
        );
    }
    if (this.phase === "aim") this.drawGuide(g);

    const pxR = R * s;
    for (const b of this.balls) {
      if (b.state !== ACTIVE && b.state !== SINKING) continue;
      const sp = ballSprite(b, pxR),
        d = sp.width / s;
      if (b.state === SINKING) {
        const k = b.sink,
          q = d * (1 - 0.4 * k); // shrink and darken into the pocket
        g.globalAlpha = 1 - k * k;
        g.drawImage(sp, b.x - q / 2, b.y - q / 2, q, q);
        g.fillStyle = `rgba(0,0,0,${(0.75 * k).toFixed(3)})`;
        g.beginPath();
        g.arc(b.x, b.y, Math.max(0.5, q / 2 - 0.5), 0, TAU);
        g.fill();
        g.globalAlpha = 1;
      } else g.drawImage(sp, b.x - d / 2, b.y - d / 2, d, d);
    }

    for (const f of this.fx) {
      const p = Math.min(1, f.t / 0.25);
      // Small contact flash (kept well under ball size so it never reads as the aiming ghost ball)
      g.strokeStyle = `rgba(255,255,255,${((1 - p) * (0.25 + 0.3 * f.v)).toFixed(3)})`;
      g.lineWidth = 1.4 * (1 - p) + 0.2;
      g.beginPath();
      g.arc(f.x, f.y, 1.5 + p * (3 + 4 * f.v), 0, TAU);
      g.stroke();
    }

    const c = this.balls[0];
    if (this.phase === "place") {
      g.strokeStyle = this.placeOk
        ? "rgba(120,255,160,0.9)"
        : "rgba(255,90,80,0.95)";
      g.lineWidth = 1.6;
      g.setLineDash([4, 4]);
      g.lineDashOffset = -this.time * 14;
      g.beginPath();
      g.arc(c.x, c.y, R + 5 + Math.sin(this.time * 5), 0, TAU);
      g.stroke();
      g.setLineDash([]);
    }

    const pull = 6 + this.power * 70; // stick draws back with power
    if (this.phase === "aim")
      drawCue(
        g,
        c.x,
        c.y,
        this.aim,
        pull + Math.sin(this.time * 2.4) * 1.5,
        1,
        this.activeCue.parts,
      );
    else if (this.phase === "strike") {
      const t = Math.min(1, this.strikeT / STRIKE);
      drawCue(g, c.x, c.y, this.aim, pull * (1 - t * t), 1, this.activeCue.parts);
    } else if (this.cueFade > 0)
      drawCue(g, this.cueX, this.cueY, this.aim, 0, this.cueFade, this.activeCue.parts);
  }
}
