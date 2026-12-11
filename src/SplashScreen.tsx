// The door of the club.
//
// Seven seconds minimum, always: the room needs a moment to light up, and the
// player needs to arrive rather than be thrown in. A 3D eight ball rotates as
// the progress runs, the bar sits as an overlay across the bottom of the
// screen, and nothing opens until the player presses ENTER THE POOL HALL.

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

const MINIMUM_MS = 7000;

const STAGES = [
  { at: 0, label: "UNLOCKING THE DOORS" },
  { at: 0.18, label: "BRUSHING THE CLOTH" },
  { at: 0.36, label: "RACKING THE BALLS" },
  { at: 0.54, label: "CHALKING THE CUES" },
  { at: 0.72, label: "WARMING THE LAMPS" },
  { at: 0.9, label: "READY WHEN YOU ARE" },
];

function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark">
        <img src="/icons/icon-128.png" alt="" width={28} height={28} />
        <i />
      </div>
      <div className="brand-wordmark">
        <strong>DESERIUS</strong>
        <small>BILLIARDS</small>
      </div>
    </div>
  );
}

export default function SplashScreen({
  ready,
  onEnter,
}: {
  ready: boolean;
  onEnter: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (time: number) => {
      const elapsed = time - start;
      const timeShare = Math.min(1, elapsed / MINIMUM_MS);
      // Assets hold the bar just shy of full until they are actually ready.
      const ceiling = readyRef.current ? 1 : 0.92;
      const eased = 1 - Math.pow(1 - timeShare, 1.85);
      const next = Math.min(ceiling, eased);
      setProgress(next);
      if (next >= 1 && timeShare >= 1) {
        setDone(true);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const stage =
    [...STAGES].reverse().find((item) => progress >= item.at) ?? STAGES[0];
  const percent = Math.round(progress * 100);
  // Two full turns across the wait, with a shallow tilt so the patch reads as
  // a sphere turning rather than a flat disc spinning.
  const spin = progress * 720;

  return (
    <div className="splash">
      <div className="splash-art" aria-hidden="true" />
      <div className="splash-vignette" aria-hidden="true" />

      <div className="splash-top">
        <Brand />
        <span className="splash-tagline">THE ART OF THE GAME</span>
      </div>

      <div className="splash-content">
        <div className="eyebrow">
          <span className="eyebrow-line" /> WELCOME TO THE CLUB
        </div>
        <p className="splash-line">Every great story starts at the table.</p>
      </div>

      <div className={`splash-overlay ${done ? "is-done" : ""}`}>
        <div
          className="splash-ball"
          style={
            { ["--spin" as string]: `${spin}deg` } as React.CSSProperties
          }
          aria-hidden="true"
        >
          <span className="splash-ball-shadow" />
          <span className="splash-ball-sphere">
            <span className="splash-ball-face">
              <span className="splash-ball-disc">
                <i>8</i>
              </span>
            </span>
            <span className="splash-ball-gloss" />
          </span>
        </div>

        {!done ? (
          <div className="splash-progress">
            <div className="splash-progress-head">
              <span>{stage.label}</span>
              <span className="splash-percent">{percent}%</span>
            </div>
            <div className="splash-track">
              <span style={{ width: `${Math.max(2, percent)}%` }} />
              <i style={{ left: `${Math.min(100, Math.max(0, percent))}%` }} />
            </div>
            <div className="splash-progress-foot">
              <span>PREPARING YOUR TABLE</span>
              <span>PLEASE WAIT</span>
            </div>
          </div>
        ) : (
          <button
            className="primary-button splash-enter"
            onClick={onEnter}
            autoFocus
          >
            ENTER THE POOL HALL <ArrowRight size={17} />
          </button>
        )}
      </div>

      <div className="splash-foot">
        A DIFFERENT KIND OF NIGHT OUT <span>8 BALL / AFTER DARK</span>
      </div>
    </div>
  );
}
