import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CircleHelp,
  Clock,
  Crosshair,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Game } from "./game";
import HelpCenter from "./HelpCenter";
import type { HelpSection } from "./HelpCenter";
import type { Hud } from "./game";
import { BALL_RGB } from "./ballRender";
import { sfx } from "./audio";
import { voice } from "./voice";
import { formatClock } from "./utils/time";
import { formatChips } from "./arena";
import { AvatarBadge, avatarForName } from "./avatars";
import type { MatchConfig, MatchResult } from "./arena";
import type { CueSpec, TableSpec } from "./shop";

const CIRCUIT_ROUNDS: Record<string, string> = {
  playin: "PLAY-IN",
  r16: "ROUND OF 16",
  quarter: "QUARTER-FINAL",
  semi: "SEMI-FINAL",
  final: "THE FINAL",
};

const circuitRoundLabel = (round: string | undefined) =>
  round ? (CIRCUIT_ROUNDS[round] ?? null) : null;

const SOLIDS = [1, 2, 3, 4, 5, 6, 7];
const STRIPES = [9, 10, 11, 12, 13, 14, 15];

function MiniBall({ id, gone = false }: { id: number; gone?: boolean }) {
  const color = `rgb(${BALL_RGB[id].join(",")})`;
  const base =
    id > 8
      ? `linear-gradient(180deg, #f4f0e4 0 24%, ${color} 24% 76%, #f4f0e4 76%)`
      : color;
  return (
    <span
      className={`mini-ball ${gone ? "is-gone" : ""}`}
      style={{
        background: `radial-gradient(circle at 34% 28%, rgba(255,255,255,.8) 0, transparent 42%), ${base}`,
      }}
    />
  );
}

function Player({
  name,
  index,
  hud,
  opponent,
  avatar,
}: {
  name: string;
  index: number;
  hud: Hud | null;
  opponent?: boolean;
  avatar?: ReactNode;
}) {
  const variant = hud?.variant ?? "eight";
  if (variant === "nine")
    return (
      <div
        className={`match-player ${opponent ? "opponent" : ""} ${
          hud?.turn === index && hud.phase !== "over" ? "is-active" : ""
        }`}
      >
        <div className={`player-avatar ${opponent ? "avatar-opponent" : ""}`}>
          {avatar ?? name.slice(0, 1).toUpperCase()}
        </div>
        <div className="player-info">
          <div className="player-name">
            {name} {hud?.turn === index && hud.phase !== "over" && <span className="turn-dot" />}
          </div>
          <div className="player-group">
            {hud?.phase === "over"
              ? "RACK OVER"
              : hud?.lowest
                ? `ON THE ${hud.lowest}-BALL`
                : "ON THE NINE"}
          </div>
          <div className="player-balls">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) => (
              <MiniBall key={id} id={id} gone={hud?.potted.includes(id)} />
            ))}
          </div>
        </div>
      </div>
    );
  if (variant === "speed")
    return (
      <div className={`match-player ${opponent ? "opponent" : ""} is-active`}>
        <div className={`player-avatar ${opponent ? "avatar-opponent" : ""}`}>
          {avatar ?? name.slice(0, 1).toUpperCase()}
        </div>
        <div className="player-info">
          <div className="player-name">{name}</div>
          <div className="player-group">THE CLOCK IS RUNNING</div>
          <div className="player-balls">
            <span className="unassigned">
              {hud?.remaining ?? 15} balls on the table
            </span>
          </div>
        </div>
      </div>
    );
  const group = hud?.groups[index];
  const ids = group === "solids" ? SOLIDS : group === "stripes" ? STRIPES : [];
  const active = hud?.turn === index && hud.phase !== "over";
  return (
    <div
      className={`match-player ${opponent ? "opponent" : ""} ${active ? "is-active" : ""}`}
    >
      <div className={`player-avatar ${opponent ? "avatar-opponent" : ""}`}>
        {avatar ?? name.slice(0, 1).toUpperCase()}
      </div>
      <div className="player-info">
        <div className="player-name">
          {name} {active && <span className="turn-dot" />}
        </div>
        <div className="player-group">
          {group
            ? hud?.onEight[index]
              ? "ON THE 8 BALL"
              : group.toUpperCase()
            : "OPEN TABLE"}
        </div>
        <div className="player-balls">
          {ids.length ? (
            ids.map((id) => (
              <MiniBall key={id} id={id} gone={hud?.potted.includes(id)} />
            ))
          ) : (
            <span className="unassigned">Group unassigned</span>
          )}
          {group && <MiniBall id={8} gone={!hud?.onEight[index]} />}
        </div>
      </div>
    </div>
  );
}

function SpinPad({
  x,
  y,
  disabled,
  onChange,
}: {
  x: number;
  y: number;
  disabled: boolean;
  onChange: (x: number, y: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const update = (e: PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || disabled) return;
    const radius = rect.width / 2 - 10;
    onChange(
      (e.clientX - rect.left - rect.width / 2) / radius,
      (e.clientY - rect.top - rect.height / 2) / radius,
    );
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const delta = 0.12;
    if (e.key === "ArrowLeft") onChange(x - delta, y);
    else if (e.key === "ArrowRight") onChange(x + delta, y);
    else if (e.key === "ArrowUp") onChange(x, y - delta);
    else if (e.key === "ArrowDown") onChange(x, y + delta);
    else if (e.key === "Home") onChange(0, 0);
    else return;
    e.preventDefault();
  };
  return (
    <div
      ref={ref}
      className={`spin-pad ${disabled ? "is-disabled" : ""}`}
      role="application"
      tabIndex={disabled ? -1 : 0}
      aria-label="Cue ball spin. Drag or use arrow keys. Home resets spin."
      onPointerDown={(e) => {
        if (!disabled) {
          e.currentTarget.setPointerCapture(e.pointerId);
          update(e);
        }
      }}
      onPointerMove={(e) => {
        if (e.buttons) update(e);
      }}
      onDoubleClick={() => !disabled && onChange(0, 0)}
      onKeyDown={onKey}
    >
      <span className="spin-cross spin-cross-x" />
      <span className="spin-cross spin-cross-y" />
      <span
        className="spin-target"
        style={{
          left: `calc(50% + ${x * 36}%)`,
          top: `calc(50% + ${y * 36}%)`,
        }}
      />
    </div>
  );
}

function spinLabel(x: number, y: number) {
  const parts: string[] = [];
  if (y < -0.2) parts.push("Follow");
  if (y > 0.2) parts.push("Draw");
  if (x < -0.2) parts.push("Left");
  if (x > 0.2) parts.push("Right");
  return parts.length ? parts.join(" + ") : "Center ball";
}

interface Props {
  match: MatchConfig;
  result: MatchResult | null;
  playerName: string;
  playerAvatar: ReactNode;
  cue: CueSpec;
  table: TableSpec;
  onComplete: (won: boolean, ballsPotted: number, timeMs: number) => void;
  onLeave: () => void;
  onContinue: () => void;
  onCloseResult: () => void;
  /** Fastest speed-pool clearance on the profile, for the solo tile. */
  speedBest?: number;
}

export default function GameRoom({
  match,
  result,
  playerName,
  playerAvatar,
  cue,
  table,
  onComplete,
  onLeave,
  onContinue,
  onCloseResult,
  speedBest = 0,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coarsePointer =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: coarse)").matches;
  const gameRef = useRef<Game | null>(null);
  const completeRef = useRef(onComplete);
  const settled = useRef(false);
  const solo = match.mode === "speed";
  const variant = match.variant ?? "eight";
  const soloBest = speedBest;
  const clockStart = useRef<number | null>(null);
  const finalTime = useRef(0);
  const [clock, setClock] = useState(0);
  const [hud, setHud] = useState<Hud | null>(null);
  const [sound, setSound] = useState(() => {
    try {
      return localStorage.getItem("deserius-sound") !== "off";
    } catch {
      return true;
    }
  });
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [help, setHelp] = useState(false);
  const [helpSection, setHelpSection] = useState<HelpSection>("table");
  completeRef.current = onComplete;

  useEffect(() => {
    sfx.setEnabled(sound);
    voice.setEnabled(sound);
  }, [sound]);

  useEffect(() => {
    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (help) setHelp(false);
      else if (confirmLeave) setConfirmLeave(false);
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [help, confirmLeave]);

  useEffect(() => {
    if (!canvasRef.current) return;
    settled.current = false;
    const game = new Game(
      canvasRef.current,
      (next) => {
        setHud(next);
        if (
          solo &&
          clockStart.current === null &&
          (next.phase === "roll" || next.phase === "strike")
        )
          clockStart.current = Date.now();
        if (next.phase === "over" && !settled.current) {
          settled.current = true;
          const ms =
            solo && clockStart.current ? Date.now() - clockStart.current : 0;
          finalTime.current = ms;
          if (solo) setClock(ms);
          completeRef.current(
            next.winner === 0,
            next.potted.filter((id) => id !== 0).length,
            ms,
          );
        }
      },
      {
        variant,
        cpu: match.mode !== "local" && !solo,
        difficulty: match.difficulty,
        names: [playerName, match.opponent],
        cue,
        table,
      },
    );
    gameRef.current = game;
    if (import.meta.env.DEV) (window as unknown as { __game?: Game }).__game = game;
    return () => {
      game.destroy();
      gameRef.current = null;
    };
  }, [match.id, match.mode, match.difficulty, match.opponent, playerName, cue, table, solo, variant]);

  useEffect(() => {
    if (!solo) return;
    const id = window.setInterval(() => {
      if (clockStart.current && !settled.current)
        setClock(Date.now() - clockStart.current);
    }, 66);
    return () => window.clearInterval(id);
  }, [solo, match.id]);

  useEffect(() => {
    gameRef.current?.setInputEnabled(!help && !confirmLeave && !result);
  }, [help, confirmLeave, result, match.id]);

  const playable = hud?.phase === "aim" && !hud.cpuTurn;
  const power = hud?.power ?? 0.6;
  const spinX = hud?.spinX ?? 0;
  const spinY = hud?.spinY ?? 0;
  const clockText = formatClock(clock);
  const phaseText =
    solo && hud?.phase !== "over"
      ? hud?.phase === "roll" || hud?.phase === "strike"
        ? "Balls in motion"
        : (hud?.msg ?? "Break to start the clock")
      : hud?.cpuTurn && hud.phase !== "roll" && hud.phase !== "strike"
      ? `${match.opponent} is lining up a shot`
      : hud?.phase === "roll" || hud?.phase === "strike"
        ? "Balls in motion"
        : (hud?.msg ?? "Preparing the table");
  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    sfx.setEnabled(next);
    voice.setEnabled(next);
    if (next) sfx.unlock();
    try {
      localStorage.setItem("deserius-sound", next ? "on" : "off");
    } catch {
      /* Sound still works without storage. */
    }
  };

  return (
    <div className="game-room">
      <header className="game-topbar">
        <button
          className="text-icon-button"
          onClick={() => setConfirmLeave(true)}
        >
          <ArrowLeft size={16} /> <span>LEAVE TABLE</span>
        </button>
        <div className="game-room-title">
          <span className="live-dot" />{" "}
          {match.mode === "tournament" || match.mode === "circuit"
            ? match.tournamentName
            : solo
              ? "THE SPEED LADDER"
              : "THE PRIVATE TABLE"}{" "}
          <span className="game-room-divider">/</span>{" "}
          {match.mode === "tournament"
            ? match.tournamentRound
            : match.mode === "circuit"
              ? circuitRoundLabel(match.circuit?.round)
              : solo
                ? "SOLO RUN"
                : match.mode === "cpu"
                  ? "VS CPU"
                  : "LOCAL MATCH"}
        </div>
        <div className="game-top-actions">
          <button
            className="icon-button"
            onClick={() => { setHelpSection("table"); setHelp(true); }}
            aria-label="How to play"
          >
            <CircleHelp size={18} />
          </button>
          <button
            className="icon-button"
            onClick={toggleSound}
            aria-label={sound ? "Mute sound" : "Turn sound on"}
          >
            {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
      </header>

      <div className="scoreboard">
        <Player name={playerName} index={0} hud={hud} avatar={playerAvatar} />
        <div className="match-center">
          <div className="match-label">
            {match.mode === "tournament"
              ? match.tournamentRound === "final"
                ? "THE FINAL"
                : "SEMIFINAL"
              : match.mode === "circuit"
                ? (circuitRoundLabel(match.circuit?.round) ?? "THE DRAW").toUpperCase()
                : variant === "nine"
                  ? "9 BALL POOL"
                  : variant === "speed"
                    ? "SPEED POOL"
                    : "8 BALL POOL"}
          </div>
          <div className={solo ? "versus versus-clock" : "versus"}>
            {solo ? clockText : "VS"}
          </div>
          <div className="match-stake">
            {match.mode === "tournament"
              ? "TOURNAMENT"
              : match.mode === "circuit"
                ? "WORLD CIRCUIT"
                : solo
                  ? `${hud?.remaining ?? 15} TO CLEAR`
                  : match.stake
                ? `${formatChips(match.stake * 2)} CHIP POT`
                : "FRIENDLY MATCH"}
          </div>
        </div>
        {solo ? (
          <div className="solo-card">
            <span className="solo-label">LADDER</span>
            <Clock size={15} />
            <span className="solo-best">{soloBest ? formatClock(soloBest) : "—"}</span>
          </div>
        ) : (
          <Player
            name={match.opponent}
            index={1}
            hud={hud}
            opponent
            avatar={<AvatarBadge avatarId={avatarForName(match.opponent)} size={46} />}
          />
        )}
      </div>

      <div className="table-layout">
        <div className="table-area">
          <div className="table-status">
            <span className="status-pulse" /> {phaseText}
          </div>
          <div className="canvas-wrap">
            <canvas
              ref={canvasRef}
              aria-label="Interactive eight-ball pool table. Move the pointer to aim and click to shoot."
            />
          </div>
          <div className="table-hint">
            {hud?.phase === "place"
              ? hud.cpuTurn
                ? "Waiting for cue ball placement"
                : coarsePointer
                  ? "Tap the table to place the cue ball"
                  : "Move and click to place the cue ball"
              : coarsePointer
                ? "DRAG TO AIM  /  TAP THE TABLE TO SHOOT"
                : "MOVE TO AIM  /  CLICK OR PRESS SPACE TO SHOOT"}
          </div>
          {hud?.note && <div className="table-note">{hud.note}</div>}
        </div>
        <aside className="shot-panel">
          <div className="panel-eyebrow">
            <Crosshair size={14} /> YOUR SHOT
          </div>
          <div className="shot-heading">
            Make it count<span>.</span>
          </div>
          <div className="panel-rule power-rule" />
          <div className="control-heading power-heading">
            <span>SHOT POWER</span>
            <strong>
              {Math.round(power * 100)}
              <small>%</small>
            </strong>
          </div>
          <input
            className="power-range"
            aria-label="Shot power"
            type="range"
            min="2"
            max="100"
            value={Math.round(power * 100)}
            disabled={!playable}
            onChange={(e) =>
              gameRef.current?.setPower(Number(e.target.value) / 100)
            }
            style={{ "--power": `${power * 100}%` } as React.CSSProperties}
          />
          <div className="range-labels">
            <span>SOFT</span>
            <span>POWER</span>
          </div>
          <div className="panel-rule spin-rule" />
          <div className="control-heading spin-heading">
            <span>CUE SPIN</span>
            <button
              className="reset-spin"
              onClick={() => gameRef.current?.setSpin(0, 0)}
              disabled={!playable}
              aria-label="Reset spin"
            >
              <RotateCcw size={13} />
            </button>
          </div>
          <div className="spin-control">
            <SpinPad
              x={spinX}
              y={spinY}
              disabled={!playable}
              onChange={(x, y) => gameRef.current?.setSpin(x, y)}
            />
            <span className="spin-label">{spinLabel(spinX, spinY)}</span>
            <span className="spin-caption">Drag to add spin</span>
          </div>
          <button
            className="primary-button shoot-button"
            disabled={!playable}
            onPointerUp={(e) => {
              if (e.pointerType === "touch") {
                const rect = e.currentTarget.getBoundingClientRect();
                if (
                  e.clientX >= rect.left &&
                  e.clientX <= rect.right &&
                  e.clientY >= rect.top &&
                  e.clientY <= rect.bottom
                ) {
                  e.preventDefault();
                  e.currentTarget.blur();
                  gameRef.current?.shoot();
                }
              }
            }}
            onClick={(e) => {
              e.currentTarget.blur();
              gameRef.current?.shoot();
            }}
          >
            <span>TAKE SHOT</span>
            <ArrowRight size={17} />
          </button>
          {!coarsePointer && (
            <div className="shot-key">
              OR PRESS <kbd>SPACE</kbd>
            </div>
          )}
          <div className="panel-signature">
            {table.name.replace(/^The /i, "").toUpperCase()} ·{" "}
            {cue.name.replace(/^The /i, "").toUpperCase()}
          </div>
        </aside>
      </div>

      {confirmLeave && !result && (
        <div className="modal-backdrop" role="presentation">
          <div
            className="dialog compact-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-title"
          >
            <button
              className="dialog-close"
              onClick={() => setConfirmLeave(false)}
              aria-label="Close"
            >
              <X size={19} />
            </button>
            <div className="dialog-kicker">LEAVE THE TABLE</div>
            <h2 id="leave-title">Walking away?</h2>
            <p>
              {match.mode === "circuit"
                ? "The draw is saved. Leave now and this round waits for you on the circuit page — nothing is lost, and you can pick the same opponent back up whenever you like."
                : match.mode === "speed"
                  ? "Leaving now abandons the run. The clock only counts a cleared table."
                  : `Leaving now forfeits this match${
                      match.stake
                        ? ` and your ${formatChips(match.stake)} play-chip stake`
                        : ""
                    }${match.mode === "tournament" ? " and counts as a tournament loss" : ""}.`}
            </p>
            <div className="dialog-actions">
              <button
                className="secondary-button"
                onClick={() => setConfirmLeave(false)}
              >
                KEEP PLAYING
              </button>
              <button className="primary-button" onClick={onLeave}>
                {match.mode === "circuit" ? "LEAVE THE TABLE" : "FORFEIT MATCH"}{" "}
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {help && (
        <HelpCenter
          open={help}
          section={helpSection}
          onSection={setHelpSection}
          onClose={() => setHelp(false)}
        />
      )}

      {result && (
        <div className="modal-backdrop result-backdrop" role="presentation">
          <div
            className="dialog result-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="result-title"
          >
            <div className="result-eight">
              <span>8</span>
            </div>
            <div className="dialog-kicker">
              {match.mode === "circuit"
                ? result.won
                  ? "THE DRAW MOVES ON"
                  : "THAT IS THE CITY"
                : match.mode === "speed"
                  ? "THE CLOCK HAS STOPPED"
                  : result.won
                    ? "A SHOT WORTH REMEMBERING"
                    : "THE TABLE WILL BE WAITING"}
            </div>
            <h2 id="result-title">{result.title}</h2>
            <p>{result.description}</p>
            <div className="result-rewards">
              {result.stats ? (
                result.stats.map(([label, value]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))
              ) : (
                <>
                  <div>
                    <span>PLAY CHIPS</span>
                    <strong>
                      {result.payout ? `+${formatChips(result.payout)}` : "0"}
                    </strong>
                  </div>
                  <div>
                    <span>LEAGUE POINTS</span>
                    <strong>
                      {result.ratingChange > 0 ? "+" : ""}
                      {result.ratingChange}
                    </strong>
                  </div>
                </>
              )}
            </div>
            <button
              className="primary-button dialog-full-button"
              onClick={result.nextRound ? onContinue : onCloseResult}
            >
              {result.nextRound
                ? (result.nextLabel ?? "PLAY THE FINAL")
                : match.mode === "circuit"
                  ? "BACK TO THE CIRCUIT"
                  : "BACK TO THE CLUB"}{" "}
              <ArrowRight size={16} />
            </button>
            {result.nextRound && (
              <button className="result-secondary" onClick={onCloseResult}>
                {result.nextHint ??
                  (match.mode === "circuit" ? "BACK TO THE CIRCUIT" : "VIEW TOURNAMENT BRACKET")}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
