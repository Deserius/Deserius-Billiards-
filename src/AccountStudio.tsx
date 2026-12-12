// The club card.
//
// One screen covers both moments: the first-run creation of a player and a
// later edit of the same card. The card sits in the middle of the room with the
// form beneath it, so the whole thing reads as one symmetric column. The face
// is hidden behind the badge until the player taps it — a cast of portraits is
// a big decision, not a wall of noise — and the name starts on a house nickname
// so nobody has to invent one.

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Dices,
  ImagePlus,
  Lock,
  Shuffle,
  Store,
  Trash2,
  Trophy,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import {
  AVATARS,
  AvatarBadge,
  DEFAULT_AVATAR,
  getAvatar,
  randomAvatarId,
  randomName,
} from "./avatars";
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
  const [name, setName] = useState(() => existing.name || randomName());
  const [nameTouched, setNameTouched] = useState(Boolean(existing.name));
  const [motto, setMotto] = useState(existing.motto);
  const [avatarId, setAvatarId] = useState(existing.avatarId || DEFAULT_AVATAR);
  const [preview, setPreview] = useState<string | null>(existing.photo);
  const [facesOpen, setFacesOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLElement>(null);

  // Opening the cast should not leave the grid half below the fold.
  useEffect(() => {
    if (!facesOpen) return;
    const node = pickerRef.current;
    if (!node) return;
    const id = window.setTimeout(
      () => node.scrollIntoView({ block: "nearest", behavior: "smooth" }),
      80,
    );
    return () => window.clearTimeout(id);
  }, [facesOpen]);

  const league = useMemo(() => getLeague(profile.rating).league, [profile.rating]);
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

  const upload = async (file_: File | undefined) => {
    if (!file_) return;
    setBusy(true);
    setError(null);
    try {
      const data = await readProfilePhoto(file_);
      setPreview(data);
      setFacesOpen(true);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "That image failed.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const chooseFace = (id: string, suggested: string) => {
    setAvatarId(id);
    setPreview(null);
    if (!nameTouched) setName(suggested);
  };

  const shuffleFace = () => {
    const id = randomAvatarId(avatarId);
    chooseFace(id, getAvatar(id).name);
  };

  const reshuffleName = () => {
    setName(randomName(name));
    setNameTouched(false);
    setError(null);
  };

  return (
    <div className={`studio cc-studio ${mode === "create" ? "studio-first-run" : ""}`}>
      {mode === "edit" && (
        <div className="studio-bar">
          <button className="icon-button" onClick={onCancel} aria-label="Back">
            <ArrowLeft size={18} />
          </button>
          <span>CLUB CARD</span>
          <button className="icon-button" onClick={onCancel} aria-label="Close">
            <X size={18} />
          </button>
        </div>
      )}

      <div className="cc-shell">
        <header className="cc-head">
          <span className="cc-kicker">
            {mode === "create" ? "MEMBERSHIP" : "YOUR IDENTITY"}
          </span>
          <h1>
            {mode === "create" ? (
              <>
                Make your <em>club card</em>.
              </>
            ) : (
              <>
                Your <em>club card</em>.
              </>
            )}
          </h1>
          <p>
            {mode === "create"
              ? "A name, a face and a line about yourself. Everything stays on this device."
              : "Change how the club knows you. Your record, chips and trophies stay untouched."}
          </p>
        </header>

        <section className="cc-stage" aria-label="Card preview">
          <div className="club-card">
            <div className="club-card-top">
              <span className="club-card-brand">DESERIUS BILLIARDS</span>
              <span className="club-card-league">{league.name.toUpperCase()}</span>
            </div>
            <div className="club-card-main">
              <button
                className={`cc-peek ${facesOpen ? "is-open" : ""}`}
                onClick={() => setFacesOpen((open) => !open)}
                aria-expanded={facesOpen}
                aria-label={facesOpen ? "Hide the portraits" : "Choose a portrait"}
              >
                <AvatarBadge
                  avatarId={avatarId}
                  photo={preview}
                  size={96}
                  className="club-card-avatar"
                />
                <span className="cc-peek-ring" aria-hidden="true" />
                <span className="cc-peek-hint">
                  {facesOpen ? <X size={13} /> : <ImagePlus size={13} />}
                  {facesOpen ? "CLOSE" : "CHANGE"}
                </span>
              </button>
              <div className="club-card-identity">
                <strong>{name.trim() || "Your name"}</strong>
                <span>{motto.trim() || "Member of the house"}</span>
                <small>
                  <Lock size={10} /> {mode === "create" ? "NOT YET ISSUED" : "MEMBER"}
                </small>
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
              <div>
                <span>CHIPS</span>
                <strong>{formatChips(profile.balance)}</strong>
              </div>
            </div>
            <span className="club-card-shine" aria-hidden="true" />
          </div>

          <button
            className="cc-stage-note"
            onClick={() => setFacesOpen((open) => !open)}
            aria-expanded={facesOpen}
          >
            <UserRound size={13} />
            {preview
              ? "Using your photograph"
              : facesOpen
                ? `${AVATARS.length} portraits — tap one`
                : "Tap the badge to choose a portrait"}
          </button>
        </section>

        {facesOpen && (
          <section className="cc-picker" aria-label="Choose a portrait" ref={pickerRef}>
            <div className="cc-picker-head">
              <div>
                <strong>CHOOSE YOUR FACE</strong>
                <span>
                  {AVATARS.length} PORTRAITS · HUMANS, ROBOTS, ALIENS AND WORSE
                </span>
              </div>
              <div className="cc-picker-tools">
                <button className="ghost-button" onClick={shuffleFace}>
                  <Shuffle size={14} /> SHUFFLE
                </button>
                <button
                  className="ghost-button"
                  onClick={() => fileRef.current?.click()}
                  disabled={busy}
                >
                  <Upload size={14} /> {busy ? "PREPARING…" : "MY PHOTO"}
                </button>
              </div>
            </div>

            <div className="cc-faces">
              {AVATARS.map((avatar) => {
                const selected = !preview && avatar.id === avatarId;
                return (
                  <button
                    key={avatar.id}
                    className={`cc-face ${selected ? "is-selected" : ""}`}
                    onClick={() => chooseFace(avatar.id, avatar.name)}
                    aria-pressed={selected}
                    title={avatar.tag}
                  >
                    <span className="cc-face-art">
                      <img src={avatar.src} alt="" loading="lazy" draggable={false} />
                      {selected && (
                        <span className="cc-face-check">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </span>
                    <span className="cc-face-name">{avatar.name}</span>
                  </button>
                );
              })}
              {preview && (
                <button
                  className="cc-face is-selected"
                  onClick={() => fileRef.current?.click()}
                  title="Your photograph"
                >
                  <span className="cc-face-art">
                    <img src={preview} alt="" draggable={false} />
                    <span className="cc-face-check">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  </span>
                  <span className="cc-face-name">Your photo</span>
                </button>
              )}
            </div>

            <div className="cc-picker-foot">
              <span>
                <ImagePlus size={13} /> Portraits ship with the club; a photograph is
                cropped square and kept on this device.
              </span>
              {preview && (
                <button className="ghost-button" onClick={() => setPreview(null)}>
                  <Trash2 size={13} /> REMOVE PHOTO
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(event) => void upload(event.target.files?.[0])}
            />
          </section>
        )}

        <div className="cc-fields">
          <label className="studio-field">
            <span>
              PLAYER NAME <em>{name.trim().length}/{NAME_MAX}</em>
            </span>
            <div className="cc-input-row">
              <input
                value={name}
                onChange={(event) => {
                  setName(cleanName(event.target.value));
                  setNameTouched(true);
                  setError(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") save();
                }}
                placeholder="How the club will know you"
                maxLength={NAME_MAX}
                spellCheck={false}
              />
              <button
                className="cc-dice"
                onClick={reshuffleName}
                aria-label="Suggest another name"
                title="Suggest another name"
              >
                <Dices size={16} />
              </button>
            </div>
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
        </div>

        <div className="cc-perks">
          <span>
            <Store size={13} /> Pro shop
          </span>
          <span>
            <Trophy size={13} /> Trophy room
          </span>
          <span>
            <UserRound size={13} /> Club rankings
          </span>
        </div>

        <div className="cc-foot">
          <button
            className="primary-button cc-cta"
            onClick={save}
            disabled={!!invalid || busy}
          >
            {mode === "create" ? "OPEN MY CLUB CARD" : "SAVE CHANGES"}
            <ArrowRight size={16} />
          </button>
          <span className="cc-privacy">
            Stored on this device. Hosted accounts arrive with online play.
          </span>
        </div>
      </div>
    </div>
  );
}
