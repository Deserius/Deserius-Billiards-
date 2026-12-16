# Deserius Billiards

A browser-based pool club: eight-ball, nine-ball and solo speed pool, a CPU opponent, same-device two-player matches, local tournaments, a six-city World Circuit with persistent brackets and championship rings, a local account with a club card, a pro shop of cues, tables, power-ups and club perks, a club ladder, and a trophy cabinet.

## Run

```sh
npm install
npm run dev
```

Run `npm run build` to create the production assets in `dist/`, and `npm run preview` to serve them locally. Serve the contents of `dist/` from the site root, including the `images/` directory.

## Play

- Move the pointer to aim. Click the table, press Space, or use Take Shot. On touch devices, drag to aim and tap Take Shot.
- Use the power slider and the cue-ball spin control. Arrow keys fine-tune aim; Shift makes the adjustment finer. The spin control also accepts arrow keys and Home to reset.
- Choose a CPU difficulty or play against another person on the same device.
- Match wagers and tournament entries use virtual play chips only. Chips have no cash value. A daily play-chip bonus is available once every 24 hours.
- Tournament matches against the player use the game engine; the other CPU semifinal is simulated.
- Your club card (name, badge or uploaded photograph, motto) is created on first run and can be edited from the top-bar avatar or the profile page.
- The pro shop sells cues (power / touch / sight) and tables (cloth speed / pocket cut / palette), plus one-match power-ups and permanent club perks. Both are equipped immediately and are used by the match renderer and physics. The CPU always plays a house cue.
- Club Rankings and the Trophy Room are derived from your record; trophies are awarded as soon as their conditions are met.
- Three games on one table: eight-ball, nine-ball (lowest ball first, pot the nine to win) and solo speed pool (fifteen balls against the clock, top ten times kept on the device). Pick 8-ball or 9-ball in the match setup; speed pool is on the lounge.
- The World Circuit is six twenty-player knockouts around the world (Las Vegas, London, Tokyo, Marrakech, Reykjavík, Monte Carlo). Each city has its own buy-in, purse, director, championship ring and tournament table, and the final is a best of three. The full bracket is saved with the profile, so a city can be left and resumed mid-draw. Finishing in the top three stamps the passport and opens the next city; winning the city takes the ring.
- Every city opens with an invitation: a jet on final approach, the room coming up behind it, and a spoken welcome from the tournament director. The line is played from `src/voice.ts`, a single audio element that lives outside React, so skipping the invitation or walking off to another screen never cuts the welcome short — only the mute switch does, and the invitation itself waits for the line to finish before it moves on.
- The match room is built to fit the screen it is played on: the table flexes while the scoreboard and shot panel give up type, rules and hints as the viewport gets shorter, down to phone landscape at 740×360. No page or room scrolling at any size.
- The Hustler Anomalies house mark is printed into the middle of every table cloth: `public/images/felt-mark.png` is keyed off its black plate, drawn under the weave grain and blended into the felt so it reads as ink in the nap rather than a sticker.
- If a one-off match is interrupted by a reload, its unsettled stake is returned. An interrupted tournament round can be restarted from the tournament screen.

The house rules cover groups, scratches, legal first hits, ball in hand, and the 8-ball. Called pockets and the rail-after-contact rule are not enforced.

## Architecture

The UI never talks to `localStorage`, `fetch` or a repository directly. Everything the club needs sits behind one interface in `src/services/`:

| File | Interface | Today | Later |
| --- | --- | --- | --- |
| `storage.ts` | `KeyValueStore` | browser localStorage / session / memory | remote store |
| `profileRepository.ts` | `ProfileRepository` | versioned local save with v1 migration | `RemoteProfileRepository` (already sketched) |
| `matchService.ts` | `MatchGateway` | local table, local settlement | server-authoritative matches |
| `leaderboard.ts` | `LeaderboardProvider` | seeded club plus the local player | real ranked accounts |
| `account.ts` | `Account` | local identity created on device | hosted identity, same fields |

Profiles are sanitised on load (`sanitizeProfile` in `arena.ts`), so older saves and unknown equipment fall back safely. Equipment lives in `src/shop.ts`; trophies in `src/trophies.ts`; avatar marks in `src/avatars.tsx`.

## Scope

There is no account service, online matchmaking, synchronized multiplayer, payment processing, or real-money wagering. Local storage is not a secure wallet, and "accounts" are local profiles on one device. Deploying hosted accounts or online play would require a separately designed backend, authentication, anti-cheat, security review, and any applicable legal and regulatory work — the service interfaces above are the seams those additions slot into.