// The pro shop.
//
// Two counters: cues, which change how the stroke behaves, and tables, which
// change the cloth and the pocket cut. Every number here is read by the match
// room, and every palette is handed to the renderer, so a purchase is felt and
// seen rather than merely listed.

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Coins,
  Crosshair,
  Flame,
  Lock,
  Sparkles,
  Table2,
} from "lucide-react";
import { formatChips } from "./arena";
import type { Profile } from "./arena";
import {
  CUES,
  TABLES,
  cueBars,
  getCue,
  getTable,
  tableBars,
} from "./shop";
import type { CueSpec, TableSpec } from "./shop";
import { AvatarBadge } from "./avatars";

type Tab = "cues" | "tables";

function StatBar({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="stat-bar">
      <span>{label}</span>
      <div className="stat-bar-track">
        <i
          style={{
            width: `${Math.max(6, fit(value))}%`,
            background: `linear-gradient(90deg, ${accent}, #f2c979)`,
          }}
        />
      </div>
    </div>
  );
}

const fit = (value: number) => Math.max(0, Math.min(100, value));

function CueVisual({ cue }: { cue: CueSpec }) {
  return (
    <div className="cue-visual" aria-hidden="true">
      <span
        className="cue-visual-shine"
        style={{ background: `linear-gradient(90deg, transparent, ${cue.accent})` }}
      />
      {cue.parts.map((color, index) => (
        <i
          key={index}
          style={{
            background: color,
            flexGrow: [2, 22, 2, 12, 10, 1.5, 3, 1][index] ?? 4,
          }}
        />
      ))}
    </div>
  );
}

function TableVisual({ table }: { table: TableSpec }) {
  return (
    <div
      className="table-visual"
      style={{
        background: `linear-gradient(160deg, ${table.palette.rail[0]}, ${table.palette.rail[2]})`,
        borderColor: table.palette.rail[1],
      }}
      aria-hidden="true"
    >
      <span
        className="table-visual-cloth"
        style={{
          background: `linear-gradient(180deg, ${table.palette.cushion[1]}, ${table.swatch} 45%, ${table.palette.cushion[2]})`,
          boxShadow: `inset 0 0 0 5px ${table.palette.cushion[0]}, inset 0 0 22px rgba(0, 0, 0, 0.55)`,
        }}
      >
        <i className="table-visual-grain" />
        <i className="table-visual-line" />
        <i className="table-visual-spot" />
        <i className="table-visual-sheen" />
      </span>
      <i className="table-visual-pocket p1" />
      <i className="table-visual-pocket p2" />
      <i className="table-visual-pocket p3" />
      <i className="table-visual-pocket p4" />
      <i className="table-visual-pocket side p5" />
      <i className="table-visual-pocket side p6" />
    </div>
  );
}

export default function ShopPage({
  profile,
  onBuy,
  onEquip,
  onPlay,
}: {
  profile: Profile;
  onBuy: (kind: Tab, id: string) => void;
  onEquip: (kind: Tab, id: string) => void;
  onPlay: () => void;
}) {
  const [tab, setTab] = useState<Tab>("cues");
  const equippedCue = getCue(profile.equipped.cue);
  const equippedTable = getTable(profile.equipped.table);

  return (
    <div className="interior-page shop-page">
      <div className="interior-heading">
        <div>
          <span className="section-kicker">THE PRO SHOP</span>
          <h1>
            Better gear. <em>Better nights.</em>
          </h1>
          <p>
            Cues change the stroke — power, touch and sight. Tables change the
            cloth and the pocket cut. Both are on the table the moment you equip
            them.
          </p>
        </div>
        <div className="shop-wallet">
          <span>YOUR BALANCE</span>
          <strong>
            <Coins size={16} /> {formatChips(profile.balance)}
          </strong>
        </div>
      </div>

      <div className="shop-loadout">
        <div className="loadout-card">
          <span className="loadout-label">IN THE CASE</span>
          <div className="loadout-main">
            <CueVisual cue={equippedCue} />
            <div>
              <strong>{equippedCue.name}</strong>
              <span>
                POWER {Math.round(equippedCue.power * 100)} · TOUCH{" "}
                {Math.round(equippedCue.touch * 100)} · SIGHT{" "}
                {Math.round(equippedCue.sight * 100)}
              </span>
            </div>
          </div>
        </div>
        <div className="loadout-card">
          <span className="loadout-label">YOUR TABLE</span>
          <div className="loadout-main">
            <TableVisual table={equippedTable} />
            <div>
              <strong>{equippedTable.name}</strong>
              <span>
                CLOTH {Math.round(equippedTable.speed * 100)} · POCKETS +
                {equippedTable.pocket.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="shop-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "cues"}
          className={tab === "cues" ? "active" : ""}
          onClick={() => setTab("cues")}
        >
          <Crosshair size={15} /> CUES
          <span>{CUES.length}</span>
        </button>
        <button
          role="tab"
          aria-selected={tab === "tables"}
          className={tab === "tables" ? "active" : ""}
          onClick={() => setTab("tables")}
        >
          <Table2 size={15} /> TABLES
          <span>{TABLES.length}</span>
        </button>
      </div>

      {tab === "cues" ? (
        <div className="shop-grid">
          {CUES.map((cue) => {
            const owned = profile.inventory.cues.includes(cue.id);
            const equipped = profile.equipped.cue === cue.id;
            const affordable = profile.balance >= cue.price;
            return (
              <article
                key={cue.id}
                className={`shop-card tier-${cue.tier.toLowerCase()} ${equipped ? "is-equipped" : ""}`}
              >
                <div className="shop-card-head">
                  <span className="shop-tier">{cue.tier}</span>
                  {equipped && (
                    <span className="shop-badge">
                      <Check size={11} /> IN HAND
                    </span>
                  )}
                  {!owned && !equipped && cue.price > 0 && (
                    <span className="shop-price">
                      <Coins size={12} /> {formatChips(cue.price)}
                    </span>
                  )}
                </div>
                <h3>{cue.name}</h3>
                <span className="shop-maker">BY {cue.maker.toUpperCase()}</span>
                <CueVisual cue={cue} />
                <p>{cue.tagline}</p>
                <div className="shop-stats">
                  {cueBars(cue).map((stat) => (
                    <StatBar
                      key={stat.key}
                      label={stat.label}
                      value={stat.value}
                      accent={cue.accent}
                    />
                  ))}
                </div>
                {owned ? (
                  <button
                    className={equipped ? "secondary-button" : "primary-button"}
                    disabled={equipped}
                    onClick={() => onEquip("cues", cue.id)}
                  >
                    {equipped ? "EQUIPPED" : "EQUIP CUE"}
                    {!equipped && <ArrowRight size={15} />}
                  </button>
                ) : (
                  <button
                    className="primary-button"
                    disabled={!affordable}
                    onClick={() => onBuy("cues", cue.id)}
                    title={affordable ? undefined : "Not enough play chips"}
                  >
                    {affordable ? (
                      <>
                        BUY FOR {formatChips(cue.price)}
                        <Coins size={15} />
                      </>
                    ) : (
                      <>
                        NEED {formatChips(cue.price - profile.balance)} MORE
                        <Lock size={14} />
                      </>
                    )}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="shop-grid">
          {TABLES.map((table) => {
            const owned = profile.inventory.tables.includes(table.id);
            const equipped = profile.equipped.table === table.id;
            const affordable = profile.balance >= table.price;
            return (
              <article
                key={table.id}
                className={`shop-card tier-${table.tier.toLowerCase()} ${equipped ? "is-equipped" : ""}`}
              >
                <div className="shop-card-head">
                  <span className="shop-tier">{table.tier}</span>
                  {equipped && (
                    <span className="shop-badge">
                      <Check size={11} /> BOOKED
                    </span>
                  )}
                  {!owned && !equipped && table.price > 0 && (
                    <span className="shop-price">
                      <Coins size={12} /> {formatChips(table.price)}
                    </span>
                  )}
                </div>
                <h3>{table.name}</h3>
                <span className="shop-maker">BY {table.maker.toUpperCase()}</span>
                <TableVisual table={table} />
                <p>{table.tagline}</p>
                <div className="shop-stats">
                  {tableBars(table).map((stat) => (
                    <StatBar
                      key={stat.label}
                      label={stat.label}
                      value={stat.value}
                      accent={table.accent}
                    />
                  ))}
                </div>
                {owned ? (
                  <button
                    className={equipped ? "secondary-button" : "primary-button"}
                    disabled={equipped}
                    onClick={() => onEquip("tables", table.id)}
                  >
                    {equipped ? "IN PLAY" : "BOOK THIS TABLE"}
                    {!equipped && <ArrowRight size={15} />}
                  </button>
                ) : (
                  <button
                    className="primary-button"
                    disabled={!affordable}
                    onClick={() => onBuy("tables", table.id)}
                  >
                    {affordable ? (
                      <>
                        BUY FOR {formatChips(table.price)}
                        <Coins size={15} />
                      </>
                    ) : (
                      <>
                        NEED {formatChips(table.price - profile.balance)} MORE
                        <Lock size={14} />
                      </>
                    )}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}

      <div className="shop-footer">
        <div className="shop-footer-note">
          <Sparkles size={16} />
          <span>
            Gear is permanent. Cues are for the player, tables for the room — the
            CPU always plays a house cue.
          </span>
        </div>
        <button className="inline-link" onClick={onPlay}>
          TAKE IT TO THE TABLE <ArrowUpRight size={15} />
        </button>
      </div>

      <div className="shop-legend">
        <span>
          <Flame size={13} /> POWER — top speed on a full stroke
        </span>
        <span>
          <Sparkles size={13} /> TOUCH — spin authority, less squirt
        </span>
        <span>
          <Crosshair size={13} /> SIGHT — length and clarity of the aim guide
        </span>
        <span>
          <AvatarBadge avatarId={profile.account.avatarId} photo={profile.account.photo} size={18} />
          {profile.account.name || "You"}
        </span>
      </div>
    </div>
  );
}
