// The World Circuit page.
//
// A passport you can read: six stamped cities down the page, the ring each one
// pays, and the bracket you are standing in if a run is still alive.

import { useState } from "react";
import {
  ArrowRight,
  Check,
  Coins,
  Crown,
  Flag,
  Landmark,
  Lock,
  Plane,
  Sparkles,
  Ticket,
  Trophy,
} from "lucide-react";
import { formatChips } from "./arena";
import type { Profile } from "./arena";
import { AvatarBadge } from "./avatars";
import {
  STOPS,
  YOU,
  currentStopIndex,
  hasCleared,
  hasRing,
  isUnlocked,
  roundLabel,
  stopById,
  stopIndex,
} from "./circuit";
import type { CircuitRun, CircuitStop } from "./circuit";
import Arrival from "./Arrival";

/** The twenty-player draw, one column per round. */
function BracketView({ run }: { run: CircuitRun }) {
  return (
    <div className="bracket-view" role="list" aria-label="Tournament draw">
      {run.bracket.map((round, roundIndex) => (
        <div className="bracket-round" key={`${round.key}-${roundIndex}`} role="listitem">
          <div className="bracket-round-head">
            <span>{round.label}</span>
            {roundIndex === run.stage && <em>NOW</em>}
            {round.key === "final" && <em className="is-best">BO3</em>}
          </div>
          <div className="bracket-matches">
            {round.matches.map((match, index) => {
              const live = roundIndex === run.stage && match.you;
              return (
                <div
                  key={`${match.a}-${match.b}-${index}`}
                  className={`bracket-match${match.you ? " is-you" : ""}${
                    live ? " is-live" : ""
                  }`}
                >
                  {[match.a, match.b].map((name) => (
                    <span
                      key={name}
                      className={`bracket-name${
                        match.winner === name ? " is-winner" : ""
                      }${name === YOU ? " is-player" : ""}`}
                    >
                      {match.winner === name && <Check size={9} />}
                      {name}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CircuitPage({
  profile,
  onStart,
  onResume,
}: {
  profile: Profile;
  onStart: (stop: CircuitStop) => void;
  onResume: () => void;
}) {
  const [intro, setIntro] = useState<CircuitStop | null>(null);
  const [arrival, setArrival] = useState<CircuitStop | null>(null);
  const progress = profile.circuit;
  const run = profile.circuitRun;
  const runStop = run ? stopById(run.stopId) : null;
  const here = currentStopIndex(progress);
  const rings = progress.rings.length;

  return (
    <div className="interior-page circuit-page">
      <div className="interior-heading circuit-heading">
        <div>
          <span className="section-kicker">THE WORLD CIRCUIT</span>
          <h1>
            Six cities. <em>One passport.</em>
          </h1>
          <p>
            Twenty players a city, five rounds to the trophy and a best-of-three
            final. Finish in the top three and the next stamp is yours. Win the
            city and you take the ring home with the purse.
          </p>
        </div>
        <div className="passport">
          <span>YOUR PASSPORT</span>
          <strong>
            {progress.cleared.length}
            <em>/{STOPS.length}</em>
          </strong>
          <div className="passport-rings">
            {STOPS.map((stop) => (
              <i
                key={stop.id}
                className={`passport-ring ${hasRing(progress, stop.id) ? "is-won" : ""} ${
                  hasCleared(progress, stop.id) ? "is-stamped" : ""
                }`}
                style={{
                  background: hasRing(progress, stop.id)
                    ? `radial-gradient(circle at 32% 28%, #fff8e6, ${stop.ring.metal} 42%, #6b4a19 100%)`
                    : undefined,
                  boxShadow: hasRing(progress, stop.id)
                    ? `0 0 0 1px ${stop.ring.metal}, 0 0 14px -2px ${stop.ring.stone}`
                    : undefined,
                  ["--ring-stone" as string]: stop.ring.stone,
                }}
                title={hasRing(progress, stop.id) ? stop.ring.name : "Ring not won yet"}
              />
            ))}
          </div>
          <span className="passport-note">
            {rings === 0
              ? "No rings yet. Your first is in Las Vegas."
              : rings === STOPS.length
                ? "A full hand of rings. The circuit is yours."
                : `${rings} of ${STOPS.length} rings on the shelf.`}
          </span>
        </div>
      </div>

      <section className="ring-shelf" aria-label="Ring shelf">
        {STOPS.map((stop) => {
          const won = hasRing(progress, stop.id);
          const stamped = hasCleared(progress, stop.id);
          return (
            <figure
              key={stop.id}
              className={`ring-case${won ? " is-won" : ""}${stamped ? " is-stamped" : ""}`}
              style={{ ["--ring-glow" as string]: stop.ring.stone }}
            >
              <div className="ring-case-photo">
                <img src={stop.ring.image} alt={stop.ring.name} loading="lazy" />
                {!won && (
                  <span className="ring-case-lock">
                    <Lock size={13} />
                  </span>
                )}
              </div>
              <figcaption>
                <strong>{stop.ring.name}</strong>
                <span>{stop.city}</span>
              </figcaption>
            </figure>
          );
        })}
      </section>

      {run && runStop && (
        <section className="run-panel" aria-label="Circuit run in progress">
          <div className="run-panel-main">
            <div className="run-panel-head">
              <div>
            <span className="run-kicker">
              <Plane size={12} /> IN PROGRESS · {runStop.city.toUpperCase()} ·{" "}
              {run.bracket.length} OF 5 ROUNDS DRAWN
            </span>
            <h2>
              {roundLabel(run.stage)} <em>vs {run.opponent}</em>
              {run.bracket[run.stage]?.key === "final" && (
                <span className="run-legs">
                  {run.legs[0]}–{run.legs[1]}
                </span>
              )}
            </h2>
            <div className="run-steps">
              {(["Round of 16", "Quarter-final", "Semi-final", "The final"] as const).map(
                (label, index) => {
                  const step = index + 1;
                  const isFinal = step === 4;
                  return (
                    <span
                      key={label}
                      className={`run-step ${step < run.stage ? "is-done" : ""} ${
                        step === run.stage ? "is-now" : ""
                      }`}
                    >
                      {step < run.stage ? <Check size={11} /> : null}
                      {isFinal && step === run.stage ? "The final · best of 3" : label}
                    </span>
                  );
                },
              )}
            </div>
            {run.beaten.length > 0 && (
              <span className="run-beaten">
                Beaten so far: {run.beaten.join(" · ")}
              </span>
            )}
              </div>
              <button className="primary-button run-resume" onClick={onResume}>
                RETURN TO THE TABLE <ArrowRight size={15} />
              </button>
            </div>
            <BracketView run={run} />
          </div>
        </section>
      )}

      <div className="stop-list">
        {STOPS.map((stop, index) => {
          const unlocked = isUnlocked(progress, index);
          const cleared = hasCleared(progress, stop.id);
          const ringWon = hasRing(progress, stop.id);
          const best = progress.best[stop.id];
          const isHere = unlocked && !cleared && index === here;
          const affordable = profile.balance >= stop.entry;
          const busy = Boolean(run) && run?.stopId !== stop.id;
          const canPlay = unlocked && affordable && !busy;
          return (
            <article
              key={stop.id}
              className={`stop-card ${unlocked ? "is-open" : "is-locked"} ${
                isHere ? "is-here" : ""
              } ${cleared ? "is-cleared" : ""}`}
              style={{
                ["--stop-a" as string]: stop.sky[0],
                ["--stop-b" as string]: stop.sky[1],
                ["--stop-accent" as string]: stop.accent,
              }}
            >
              <div className="stop-rail">
                <span className="stop-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="stop-line" />
              </div>

              <div className="stop-body">
                <div
                  className="stop-art"
                  style={{ backgroundImage: `url(${stop.art})` }}
                  aria-hidden="true"
                />
                <header className="stop-head">
                  <div>
                    <span className="stop-place">
                      <Flag size={11} /> {stop.city.toUpperCase()} ·{" "}
                      {stop.country.toUpperCase()}
                    </span>
                    <h2>{stop.name}</h2>
                  </div>
                  <div className="stop-badges">
                    {ringWon && (
                      <span className="stop-badge is-gold">
                        <Crown size={11} /> RING WON
                      </span>
                    )}
                    {cleared && !ringWon && (
                      <span className="stop-badge">
                        <Check size={11} /> STAMPED · {ordinal(best)}
                      </span>
                    )}
                    {isHere && (
                      <span className="stop-badge is-now">
                        <Sparkles size={11} /> UP NEXT
                      </span>
                    )}
                    {!unlocked && (
                      <span className="stop-badge is-lock">
                        <Lock size={11} /> LOCKED
                      </span>
                    )}
                  </div>
                </header>

                <p className="stop-blurb">{stop.blurb}</p>

                <div className="stop-grid">
                  <figure className="stop-host">
                    <AvatarBadge avatarId={stop.host.avatarId} size={38} />
                    <figcaption>
                      <strong>{stop.host.name}</strong>
                      <span>{stop.host.line}</span>
                    </figcaption>
                  </figure>

                  <div className="stop-purse">
                    <span className="purse-title">
                      <Trophy size={11} /> PURSE
                    </span>
                    <div className="purse-row">
                      <span>
                        <em className="place p1">1ST</em>
                        <strong>{formatChips(stop.purse.first)}</strong>
                      </span>
                      <span>
                        <em className="place p2">2ND</em>
                        <strong>{formatChips(stop.purse.second)}</strong>
                      </span>
                      <span>
                        <em className="place p3">3RD</em>
                        <strong>{formatChips(stop.purse.third)}</strong>
                      </span>
                    </div>
                    <span className="purse-meta">
                      <Ticket size={11} /> BUY-IN {formatChips(stop.entry)} · 4
                      MATCHES · FINAL BEST OF 3
                    </span>
                  </div>
                </div>

                <div className="stop-foot">
                  <span className="stop-ring">
                    <img
                      className={`ring-photo${ringWon ? " is-won" : ""}`}
                      src={stop.ring.image}
                      alt={stop.ring.name}
                      loading="lazy"
                    />
                    <span>
                      <strong>
                        {stop.ring.name}
                        {ringWon && <em className="ring-won-tag">ON YOUR FINGER</em>}
                      </strong>
                      {stop.ring.line}
                    </span>
                  </span>

                  {!unlocked ? (
                    <span className="stop-locked-note">
                      <Lock size={13} /> Finish {STOPS[index - 1].city} in the top
                      three to open this city
                    </span>
                  ) : busy ? (
                    <span className="stop-locked-note">
                      <Plane size={13} /> Finish your {runStop?.city} run first
                    </span>
                  ) : (
                    <button
                      className={cleared ? "secondary-button" : "primary-button"}
                      disabled={!canPlay}
                      onClick={() => setArrival(stop)}
                      title={affordable ? undefined : "Not enough play chips"}
                    >
                      {cleared ? "PLAY IT AGAIN" : "ENTER THE CITY"}
                      {affordable ? <ArrowRight size={15} /> : <Coins size={15} />}
                    </button>
                  )}
                </div>

                {!unlocked && (
                  <div className="stop-veil" aria-hidden="true">
                    <span className="stop-veil-pill">
                      <Lock size={13} /> {STOPS[index - 1].city} first
                    </span>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="circuit-foot">
        <Landmark size={15} />
        <span>
          Circuit ties are single-table knockouts: you play your own matches, the
          rest of the bracket plays itself. Chips are virtual and have no cash
          value.
        </span>
      </div>

      {arrival && (
        <Arrival
          stop={arrival}
          onDone={() => {
            setIntro(arrival);
            setArrival(null);
          }}
        />
      )}

      {intro && (
        <div className="modal-backdrop" role="presentation">
          <div
            className="dialog circuit-intro"
            role="dialog"
            aria-modal="true"
            aria-labelledby="circuit-intro-title"
            style={{ ["--stop-accent" as string]: intro.accent }}
          >
            <div
              className="circuit-intro-sky"
              style={{
                backgroundColor: intro.sky[0],
                backgroundImage: `linear-gradient(180deg, rgba(10,7,16,0.15), rgba(18,12,26,0.75)), url(${intro.art})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <span className="circuit-intro-place">
                {intro.city} · {intro.country}
              </span>
            </div>
            <div className="circuit-intro-body">
              <div className="circuit-speaker">
                <AvatarBadge avatarId={intro.host.avatarId} size={54} />
                <div>
                  <span>{intro.host.name.toUpperCase()}</span>
                  <strong>Tournament director</strong>
                </div>
              </div>
              <blockquote>{intro.host.line}</blockquote>
              <h2 id="circuit-intro-title">{intro.name}</h2>
              <p>{intro.blurb}</p>
              <div className="circuit-intro-terms">
                <span>
                  <Ticket size={12} /> BUY-IN <strong>{formatChips(intro.entry)}</strong>
                </span>
                <span>
                  <Trophy size={12} /> WINNER{" "}
                  <strong>{formatChips(intro.purse.first)}</strong>
                </span>
                <span>
                  <Check size={12} /> TOP 3 ADVANCES
                </span>
              </div>
              <button
                className="primary-button dialog-full-button"
                onClick={() => {
                  const stop = intro;
                  setIntro(null);
                  onStart(stop);
                }}
                disabled={profile.balance < intro.entry || Boolean(run)}
              >
                TAKE THE TABLE <ArrowRight size={16} />
              </button>
              <button className="result-secondary" onClick={() => setIntro(null)}>
                NOT YET
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ordinal(place: number | undefined) {
  if (!place) return "top three";
  if (place === 1) return "1st";
  if (place === 2) return "2nd";
  if (place === 3) return "3rd";
  return "top eight";
}

export function stopPosition(id: string) {
  return stopIndex(id) + 1;
}
