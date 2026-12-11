// The club card.
//
// One component covers both moments: the first-run creation of a player and a
// later edit of the same card. A photograph may be uploaded, or one of the
// club's ninety-six engraved badges chosen; either way the account object that
// comes out is the same shape a hosted account will use.

import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crown,
  ImagePlus,
  Shuffle,
  Store,
  Trash2,
  Trophy,
  Upload,
  X,
} from "lucide-react";
import { AVATARS, AvatarBadge, DEFAULT_AVATAR } from "./avatars";
import { formatChips, getLeague } from "./arena";
import type { Account, Profile } from "./arena";
import {
  cleanName,
  createAccount,
  MOTTO_MAX,
  NAME_MAX,
  nameError,
  readProfilePhoto,
} from "./services";

export default function AccountStudio({
  mode,
  profile,
  onSave,
  onCancel,
}: {
  mode: "create" | "edit";
  profile: Profile;
  onSave: (account: Account) => void;
  onCancel?: () => void;
}) {
  const existing = profile.account;
  const [name, setName] = useState(existing.name);
  const [motto, setMotto] = useState(existing.motto);
  const [avatarId, setAvatarId] = useState(existing.avatarId || DEFAULT_AVATAR);
  const [preview, setPreview] = useState<string | null>(existing.photo);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const league = useMemo(
    () => getLeague(profile.rating).league,
    [profile.rating],
  );
  const invalid = nameError(name);

  const save = () => {
    if (invalid) {
      setError(invalid);
      return;
    }
    if (existing.name.trim()) {
      onSave({
        ...existing,
        name: name.trim(),
        avatarId,
        photo: preview,
        motto: motto.trim().slice(0, MOTTO_MAX),
      });
      return;
    }
    onSave(createAccount({ name, avatarId, photo: preview, motto }));
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const data = await readProfilePhoto(file);
      setPreview(data);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "That image failed.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const randomise = () => {
    const next = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    setAvatarId(next.id);
    setPreview(null);
  };

  return (
    <div className={`studio ${mode === "create" ? "studio-first-run" : ""}`}>
      {mode === "edit" && (
        <div className="studio-bar">
          <button className="icon-button" onClick={onCancel} aria-label="Back">
            <ArrowLeft size={18} />
          </button>
          <span>CLUB CARD</span>
          <button
            className="icon-button"
            onClick={onCancel}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="studio-inner">
        <header className="studio-head">
          <div className="studio-kicker">
            {mode === "create" ? "MEMBERSHIP" : "YOUR IDENTITY"}
          </div>
          <h1>
            {mode === "create" ? (
              <>
                Make your <em>club card.</em>
              </>
            ) : (
              <>
                Your <em>club card.</em>
              </>
            )}
          </h1>
          <p>
            {mode === "create"
              ? "A name, a badge and a photograph if you want one. Everything stays on this device."
              : "Change how the club knows you. Your record, chips and trophies stay untouched."}
          </p>
        </header>

        <div className="studio-body">
          <section className="studio-preview" aria-label="Card preview">
            <div className="club-card">
              <div className="club-card-top">
                <span className="club-card-brand">DESERIUS BILLIARDS</span>
                <span className="club-card-league">{league.name.toUpperCase()}</span>
              </div>
              <div className="club-card-main">
                <AvatarBadge
                  avatarId={avatarId}
                  photo={preview}
                  size={96}
                  className="club-card-avatar"
                />
                <div className="club-card-identity">
                  <strong>{name.trim() || "Your name"}</strong>
                  <span>{motto.trim() || "Member of the house"}</span>
                </div>
              </div>
              <div className="club-card-stats">
                <div>
                  <span>RATING</span>
                  <strong>{formatChips(profile.rating)}</strong>
                </div>
                <div>
                  <span>WINS</span>
                  <strong>{profile.wins}</strong>
                </div>
                <div>
                  <span>TITLES</span>
                  <strong>{profile.titles}</strong>
                </div>
              </div>
              <span className="club-card-shine" aria-hidden="true" />
            </div>

            <div className="studio-photo">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(event) => void upload(event.target.files?.[0])}
              />
              <button
                className="secondary-button"
                onClick={() => fileRef.current?.click()}
                disabled={busy}
              >
                <Upload size={15} />
                {busy ? "PREPARING…" : preview ? "REPLACE PHOTO" : "UPLOAD A PHOTO"}
              </button>
              {preview && (
                <button
                  className="ghost-button"
                  onClick={() => setPreview(null)}
                >
                  <Trash2 size={15} /> USE A BADGE
                </button>
              )}
            </div>
            <p className="studio-note">
              <ImagePlus size={14} /> Photos are cropped square and stored on this
              device only.
            </p>
            <ul className="studio-perks">
              <li>
                <Store size={14} />
                <span>
                  <strong>Pro shop</strong> — cues and tables bought with play chips
                  change the stroke and the cloth.
                </span>
              </li>
              <li>
                <Trophy size={14} />
                <span>
                  <strong>Trophy room</strong> — twenty-four honours for match wins,
                  streaks, pots and finals.
                </span>
              </li>
              <li>
                <Crown size={14} />
                <span>
                  <strong>Club rankings</strong> — your card sits in the ladder beside
                  the house regulars.
                </span>
              </li>
            </ul>
          </section>

          <section className="studio-form">
            <label className="studio-field">
              <span>
                PLAYER NAME <em>{name.trim().length}/{NAME_MAX}</em>
              </span>
              <input
                value={name}
                onChange={(event) => {
                  setName(cleanName(event.target.value));
                  setError(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") save();
                }}
                placeholder="How the club will know you"
                maxLength={NAME_MAX}
                autoFocus={mode === "create"}
                spellCheck={false}
              />
              {error && <small className="studio-error">{error}</small>}
              {!error && invalid && name.trim().length > 0 && (
                <small className="studio-hint">{invalid}</small>
              )}
            </label>

            <label className="studio-field">
              <span>
                MOTTO <em>OPTIONAL</em>
              </span>
              <input
                value={motto}
                onChange={(event) => setMotto(event.target.value.slice(0, MOTTO_MAX))}
                placeholder="A line for the card"
                maxLength={MOTTO_MAX}
              />
            </label>

            <div className="studio-avatars">
              <div className="studio-avatars-head">
                <span>CHOOSE YOUR BADGE</span>
                <div>
                  <button className="ghost-button" onClick={randomise}>
                    <Shuffle size={14} /> SHUFFLE
                  </button>
                  <span className="studio-avatar-count">
                    {AVATARS.length} MARKS
                  </span>
                </div>
              </div>
              <div className="avatar-grid" role="listbox" aria-label="Avatar badges">
                {AVATARS.map((avatar) => {
                  const selected = !preview && avatar.id === avatarId;
                  return (
                    <button
                      key={avatar.id}
                      role="option"
                      aria-selected={selected}
                      className={`avatar-option ${selected ? "is-selected" : ""}`}
                      onClick={() => {
                        setAvatarId(avatar.id);
                        setPreview(null);
                      }}
                      title={avatar.name}
                    >
                      <AvatarBadge avatarId={avatar.id} size={46} />
                      {selected && (
                        <span className="avatar-check">
                          <Check size={11} strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        <footer className="studio-foot">
          <span className="studio-privacy">
            Stored on this device. Accounts and cloud saves are coming with
            online play.
          </span>
          <button
            className="primary-button"
            onClick={save}
            disabled={!!invalid || busy}
          >
            {mode === "create" ? "OPEN MY CLUB CARD" : "SAVE CHANGES"}
            <ArrowRight size={16} />
          </button>
        </footer>
      </div>
    </div>
  );
}
