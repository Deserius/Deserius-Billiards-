// The invitation: a plane on final approach, the city coming up under it, and
// the tournament director welcoming you over the top. One story beat before the
// table, so travelling the circuit feels like travelling.
//
// The welcome is spoken, and it is allowed to finish: closing the invitation
// early only moves the picture along, it never cuts the line short.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Plane } from "lucide-react";
import type { CircuitStop } from "./circuit";
import { voice } from "./voice";

export default function Arrival({
  stop,
  onDone,
}: {
  stop: CircuitStop;
  onDone: () => void;
}) {
  const [stage, setStage] = useState(0); // 0 descent · 1 approach · 2 arrival
  const done = useRef(false);
  const timers = useRef<number[]>([]);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    for (const id of timers.current) window.clearTimeout(id);
    onDone();
  };

  useEffect(() => {
    const push = (id: number) => timers.current.push(id);
    const clearAll = () => {
      for (const id of timers.current) window.clearTimeout(id);
      timers.current = [];
    };

    push(window.setTimeout(() => setStage(1), 1300));
    push(window.setTimeout(() => setStage(2), 2900));

    let off = false;
    try {
      off = localStorage.getItem("deserius-sound") === "off";
    } catch {
      /* no storage: sound stays on */
    }

    const line = off ? null : voice.play(`/voice/${stop.id}.mp3`);
    if (line) {
      // The picture waits for the voice, not the other way round.
      const wait = Math.max(1500, (line.duration || 14) * 1000 + 700);
      push(window.setTimeout(finish, wait));
      line.addEventListener("ended", () => {
        push(window.setTimeout(finish, 700));
      });
      // Belt and braces: never hang on a stalled line.
      push(window.setTimeout(finish, 26000));
    } else {
      push(window.setTimeout(finish, 7600));
    }

    return clearAll;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stop.id]);

  const body = (
    <div
      className={`arrival stage-${stage}`}
      style={{
        ["--stop-a" as string]: stop.sky[0],
        ["--stop-b" as string]: stop.sky[1],
        ["--stop-accent" as string]: stop.accent,
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Arriving in ${stop.city}`}
    >
      <div className="arrival-city" style={{ backgroundImage: `url(${stop.art})` }} />
      <div className="arrival-sky" style={{ backgroundImage: "url(/images/voyage.jpg)" }} />
      <div className="arrival-glow" />
      <div className="arrival-grain" aria-hidden="true" />

      <div className="arrival-topline">
        <span className="arrival-chip">
          <Plane size={12} /> DESERIUS AIR · WORLD CIRCUIT
        </span>
        <span className="arrival-flight">{String(stop.country).toUpperCase()}</span>
      </div>

      <div className="arrival-body">
        <div className="arrival-kicker">NOW LANDING</div>
        <h2>
          {stop.city}
          <span>.</span>
        </h2>
        <p className="arrival-sub">{stop.name}</p>
        <p className="arrival-host">
          <em>“{stop.host.line}”</em>
          <span>{stop.host.name} · tournament director</span>
        </p>
      </div>

      <div className="arrival-actions">
        <button className="primary-button" onClick={finish}>
          ENTER THE HALL <ArrowRight size={16} />
        </button>
        <button className="arrival-skip" onClick={finish}>
          SKIP
        </button>
      </div>
    </div>
  );

  return typeof document === "undefined"
    ? body
    : createPortal(body, document.body);
}
