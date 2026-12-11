# Deserius Billiards

A browser-based 8-ball lounge with a CPU opponent, same-device two-player matches, and local tournaments.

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
- Tournament matches against the player use the game engine; the other CPU semifinal is simulated. The current event, profile, balance, and league points are stored locally in the browser.
- If a one-off match is interrupted by a reload, its unsettled stake is returned. An interrupted tournament round can be restarted from the tournament screen.

The house rules cover groups, scratches, legal first hits, ball in hand, and the 8-ball. Called pockets and the rail-after-contact rule are not enforced.

## Scope

There is no account service, online matchmaking, synchronized multiplayer, payment processing, or real-money wagering. Local storage is not a secure wallet. Deploying those services would require a separately designed backend, authentication, anti-cheat, security review, and any applicable legal and regulatory work.