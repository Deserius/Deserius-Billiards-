// The invitation: a plane on final approach, the city coming up under it, and
// the tournament director welcoming you over the top. One story beat before the
// table, so travelling the circuit feels like travelling.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Plane } from "lucide-react";
import type { CircuitStop } from "./circuit";

export default function Arrival({
  stop,
  onDone,
}: {
  stop: CircuitStop;
  onDone: () => void;
}) {
  const [stage, setStage] = useState(0); // 0 descent · 1 approach · 2 arrival
  const audio = useRef<HTMLAudioElement | null>(null);
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    audio.current?.pause();
    onDone();
  };

  useEffect(() => {
    const a = setTimeout(() => setStage(1), 1300);
    const b = setTimeout(() => setStage(2), 2900);
    const c = setTimeout(finish, 7600);

    let off = false;
    try {
      off = localStorage.getItem("deserius-sound") === "off";
    } catch {
      /* no storage, sound on */
    }
    if (!off) {
      const el = new Audio(`/voice/${stop.id}.mp3`);
      el.volume = 0.9;
      audio.current = el;
      void el.play().catch(() => {
        /* Autoplay refused: the animation still tells the story. */
      });
    }
    return () => {
      clearTimeout(a);
      clearTimeout(b);
      clearTimeout(c);
      audio.current?.pause();
    };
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
        <span className="arrival-flight">
          {String(stop.country).toUpperCase()}
        </span>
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
          <span>
            {stop.host.name} · tournament director
          </span>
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
