import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Accessibility,
  ArrowRight,
  CircleHelp,
  Coins,
  Crown,
  Gamepad2,
  Gem,
  Crosshair,
  Music4,
  CircleDot,
  Flame,
  Sparkles,
  Store,
  Table2,
  Target,
  CreditCard,
  Medal,
  UserRound,
  Trophy,
  Plane,
  Ticket,
  Timer,
  UsersRound,
  X,
} from "lucide-react";

/* ---------------------------------------------------------------------------
   The house manual: every feature, rule and control in one place.

   Editing the "About the developer" tab is meant to be easy — change the
   values in DEVELOPER below and the panel follows.
--------------------------------------------------------------------------- */

const DEVELOPER = {
  studio: "Deserius Studio",
  tagline: "A private pool club, built as a single-page game.",
  location: "Castle Rock, Colorado",
  story: [
    "Deserius Billiards started with a very specific feeling: the hush of a pool hall after midnight, when the lamps are low, the felt still smells new, and the only sound is a ball finding a pocket.",
    "The brief was to rebuild that room in a browser. No installs, no accounts, no cash — just a beautiful table, honest physics and a club that feels like it has been open for decades. Everything you see is hand-tuned: the physics is a fixed-timestep solver with spin, throw and cushion restitution; the artwork is authored per device; the audio is synthesised from a physical model of phenolic balls rather than sampled loops.",
    "It is deliberately local and deliberately free to play. Your profile lives on your device, the chips are play money, and nothing here is designed to empty your wallet.",
  ],
  values: [
    {
      title: "Craft over volume",
      body: "One table done properly beats ten games done quickly.",
    },
    {
      title: "Fair by default",
      body: "No cash value, no dark patterns, no paywalls. Ever.",
    },
    {
      title: "Quietly accessible",
      body: "Keyboard, touch, reduced motion and readable contrast are part of the build, not an afterthought.",
    },
  ],
  stack: [
    "React 19 + TypeScript",
    "Vite 7 build pipeline",
    "Canvas 2D renderer at device pixel ratio",
    "Custom fixed-timestep physics",
    "Web Audio sample engine with convolution room",
    "CSS-only 3D control surfaces",
  ],
  credits: [
    { label: "Design & code", value: "Deserius Studio" },
    { label: "Art direction", value: "Neon lounge series" },
    { label: "Display type", value: "Cinzel" },
    { label: "Editorial type", value: "Cormorant Garamond" },
    { label: "Interface type", value: "Manrope" },
    { label: "Motion", value: "Hand-animated cubic beziers" },
  ],
  version: "1.0.0",
};

export type HelpSection =
  | "start"
  | "table"
  | "rules"
  | "modes"
  | "tournaments"
  | "nineball"
  | "speed"
  | "circuit"
  | "leagues"
  | "account"
  | "shop"
  | "trophies"
  | "sound"
  | "devices"
  | "about";

const SECTIONS: {
  id: HelpSection;
  label: string;
  short: string;
  icon: ReactNode;
  kicker: string;
  title: string;
  intro: string;
  keywords: string;
}[] = [
  {
    id: "start",
    label: "Getting started",
    short: "Start",
    icon: <Sparkles size={16} />,
    kicker: "THE FIRST NIGHT",
    title: "Welcome to the club.",
    intro:
      "Everything you need for your first break, from the front door to your first pocketed ball.",
    keywords:
      "first time tutorial onboarding basics how to play quick start splash loading audio unlock lounge front page navigasi shortcut begin",
    },
  {
    id: "table",
    label: "Table & shots",
    short: "Shots",
    icon: <Crosshair size={16} />,
    kicker: "AT THE TABLE",
    title: "Aiming, power and spin.",
    intro:
      "How the cue works on mouse, keyboard and touch — and what follow, draw and side spin actually do.",
    keywords:
      "aim aiming cue power strength slider spin english draw follow side top bottom tip ghost line guide angle bank kick touch drag tap keyboard arrows shoot space placement cue ball in hand",
    },
  {
    id: "rules",
    label: "Eight-ball rules",
    short: "Rules",
    icon: <CircleHelp size={16} />,
    kicker: "THE HOUSE RULES",
    title: "How a frame is won.",
    intro:
      "The full rulebook the table enforces, including fouls, ball in hand and the 8-ball.",
    keywords:
      "eight ball 8-ball rules foul scratch table open groups solids stripes called pocket break rack win lose legal shot cushion rail break shot safety ball in hand foul clearance",
    },
  {
    id: "modes",
    label: "Play modes",
    short: "Modes",
    icon: <Gamepad2 size={16} />,
    kicker: "WAYS TO PLAY",
    title: "Solo, friendly or staged.",
    intro:
      "CPU difficulty, same-device matches, wagers, forfeits and exactly how each one settles.",
    keywords:
      "cpu computer ai nova opponent difficulty rookie pro expert friend local two player pass and play stake wager bet chips pot forfeit quit settle payout reward",
    },
  {
    id: "tournaments",
    label: "Tournaments",
    short: "Events",
    icon: <Trophy size={16} />,
    kicker: "THE ROAD TO THE TITLE",
    title: "Three events, one bracket.",
    intro:
      "Entry fees, four-player single elimination, semifinals, the final and what the trophy is worth.",
    keywords:
      "tournament event bracket semifinal final entry fee prize title four players knockout stage progression trophy",
    },
  {
    id: "nineball",
    label: "Nine-ball",
    short: "9-ball",
    icon: <CircleDot size={16} />,
    kicker: "LOW BALL FIRST",
    title: "Nine balls, one winner.",
    intro:
      "A diamond rack, the lowest ball first every time, and the nine-ball ends it. Pick it in the match setup whenever you want a faster, meaner game.",
    keywords:
      "nine ball 9-ball nineball rack diamond lowest ball push out golden break rules variant",
    },
  {
    id: "speed",
    label: "Speed pool",
    short: "Speed",
    icon: <Timer size={16} />,
    kicker: "FIFTEEN BALLS, ONE CLOCK",
    title: "How fast can you clear?",
    intro:
      "A solo run against the clock: break, then pot all fifteen balls in any order. Your ten fastest clearances are kept on the device.",
    keywords:
      "speed pool solo clock timer fastest time ladder top ten clearance record solo run",
    },
  {
    id: "circuit",
    label: "World Circuit",
    short: "Circuit",
    icon: <Plane size={16} />,
    kicker: "SIX CITIES, ONE PASSPORT",
    title: "The long way round.",
    intro:
      "Eight-player knockouts in six cities, a buy-in and a purse for each, rings for the winners and a passport that opens one door at a time.",
    keywords:
      "circuit world tour cities vegas london tokyo marrakech reykjavik monaco passport ring bracket knockout buy-in purse advance top three locked",
    },
  {
    id: "leagues",
    label: "Leagues & chips",
    short: "Leagues",
    icon: <Gem size={16} />,
    kicker: "THE CLIMB",
    title: "Points, ranks and play money.",
    intro:
      "How rating changes, what each league unlocks, where chips come from and where your profile is stored.",
    keywords:
      "league rating points rank bronze silver gold platinum diamond promotion relegation chips balance daily bonus profile local storage save reset",
    },
  {
    id: "account",
    label: "Your club card",
    short: "Card",
    icon: <CreditCard size={16} />,
    kicker: "MEMBERSHIP",
    title: "The name on the door.",
    intro:
      "Your name, your badge, your photograph — how the club knows you, and where it is kept.",
    keywords:
      "account profile club card name badge avatar photo upload picture edit identity local storage erase reset member motto save",
  },
  {
    id: "shop",
    label: "The pro shop",
    short: "Shop",
    icon: <Store size={16} />,
    kicker: "EQUIPMENT",
    title: "Cues and tables that change the game.",
    intro:
      "What power, touch and sight actually do to a stroke, what cloth speed and pocket cut do to a table, and how to buy and equip them.",
    keywords:
      "shop buy purchase cue stick table cloth pockets power touch sight spin gear equipment equip chips price balance upgrade midnight velvet diamond",
  },
  {
    id: "trophies",
    label: "Rankings & trophies",
    short: "Trophies",
    icon: <Medal size={16} />,
    kicker: "THE CABINET",
    title: "How the club keeps score.",
    intro:
      "League points, the club ladder, and every trophy in the cabinet with the exact work it takes to win one.",
    keywords:
      "leaderboard rankings ladder trophies trophy cabinet medals points rank position club members earned locked aim achievements",
  },
  {
    id: "sound",
    label: "Sound & settings",
    short: "Sound",
    icon: <Music4 size={16} />,
    kicker: "THE ROOM",
    title: "Sound and preferences.",
    intro:
      "What each cue means, why audio waits for your first tap, and the settings that persist.",
    keywords:
      "audio volume mute sound effect sfx cue strike ball hit cushion pocket rattle ui tick toggle settings preference reduced motion vibration",
    },
  {
    id: "devices",
    label: "Devices & access",
    short: "Devices",
    icon: <Accessibility size={16} />,
    kicker: "ON ANY SCREEN",
    title: "Built for the way you hold it.",
    intro:
      "Desktop workspace, tablet layout, phone drawers and tabs — plus keyboard, touch and motion preferences.",
    keywords:
      "mobile phone tablet desktop laptop ultrawide responsive layout drawer menu tabs sidebar keyboard controls accessibility screen reader contrast text size performance fps battery",
    },
  {
    id: "about",
    label: "About the developer",
    short: "About",
    icon: <Crown size={16} />,
    kicker: "BEHIND THE CLUB",
    title: "Who built the room.",
    intro:
      "The studio, the values, the engine underneath and the credits for everything on the table.",
    keywords:
      "developer studio about credits story author contact version build stack react physics engine artwork audio licence privacy offline",
    },
];

/* ---------------------------------------------------------------------------
   Small presentational helpers used by the tab panels.
--------------------------------------------------------------------------- */

function Block({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="help-block">
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}

function Feature({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="help-feature">
      <span className="help-feature-icon">{icon}</span>
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}

function Steps({ steps }: { steps: [string, string][] }) {
  return (
    <ol className="help-steps">
      {steps.map(([title, body], index) => (
        <li key={title}>
          <span className="help-step-number">{String(index + 1).padStart(2, "0")}</span>
          <div>
            <strong>{title}</strong>
            <p>{body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Keys({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="help-keys">
      {rows.map(([keys, meaning]) => (
        <div key={keys}>
          <dt>
            {keys.split(" ").map((key) => (
              <kbd key={key}>{key}</kbd>
            ))}
          </dt>
          <dd>{meaning}</dd>
        </div>
      ))}
    </dl>
  );
}

function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="help-faq">
      {items.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="help-note">{children}</p>;
}

/* ---------------------------------------------------------------------------
   The panels.
--------------------------------------------------------------------------- */

const PANELS: Record<HelpSection, ReactNode> = {
  start: (
    <>
      <Block title="What this is">
        <p>
          Deserius Billiards is a complete eight-ball pool club that runs entirely
          in your browser: one table, one rulebook and one player. Three ways to
          spend an evening at it — against the house CPU, against a friend on the
          same device, or through a staged tournament bracket — plus a pro shop,
          a club ladder and a trophy cabinet that remember everything you do.
        </p>
        <p>
          Nothing is downloaded to play, nothing is charged, and your progress is
          stored on this device only. A door card opens the club, a queue of short
          chapters explains the room, and you can be mid-break inside a minute.
        </p>
      </Block>

      <Block title="Your first break, in five steps">
        <Steps
          steps={[
            [
              "Open the door",
              "The splash holds for at least seven seconds while the room is prepared: a cobalt eight ball turns above a progress bar, then ENTER THE POOL HALL appears. Nothing is loaded behind your back — the button is the only way in, and it also arms the audio.",
            ],
            [
              "Make your club card",
              "On the first visit the club asks for a name and a badge (or a photograph). This card is your identity everywhere: the scoreboard, the ladder, the shop and the cabinet.",
            ],
            [
              "Read the room",
              "The Lounge is your front page: play a match, browse tournaments, check your league, open the pro shop or look in on the trophy room. The top bar always shows your play-chip balance.",
            ],
            [
              "Set up a match",
              "Choose the CPU or a friend, pick a difficulty, and optionally set a wager in play chips. Wagers are optional — “Friendly” costs nothing.",
            ],
            [
              "Break the rack",
              "Aim with the pointer, set your power, then click the table or press Space. Sink your group first, then the 8 ball, and the frame is yours.",
            ],
          ]}
        />
      </Block>

      <Block title="The map of the club">
        <div className="help-feature-grid">
          <Feature icon={<CircleHelp size={15} />} title="The Lounge">
            The front page. Hero artwork, three ways to play, and a live league
            card showing your progress to the next rank.
          </Feature>
          <Feature icon={<Crosshair size={15} />} title="The Table">
            The match room: scoreboard, live status, aim/power/spin controls and
            the shot button. Everything in a frame happens here.
          </Feature>
          <Feature icon={<Trophy size={15} />} title="Tournaments">
            Three escalating events with entry fees, a live bracket and a chip
            prize for the champion.
          </Feature>
          <Feature icon={<Gem size={15} />} title="My League">
            Your rating, your rank among four leagues, and lifetime win/title
            statistics.
          </Feature>
          <Feature icon={<Coins size={15} />} title="Play chips">
            Virtual currency used for wagers and entry fees. No cash value, ever,
            and stored locally.
          </Feature>
          <Feature icon={<Music4 size={15} />} title="Sound">
            Modelled pool audio — a phenolic ball's click, the cushion's thud, the
            pocket's rattle. Toggle it from the top bar or the match room; the
            setting is remembered.
          </Feature>
        </div>
      </Block>

      <Block title="Good to know">
        <Note>
          Your profile — balance, rating, wins, titles, tournament progress and
          settings — is kept in this browser. Clearing site data resets the club
          back to its opening night.
        </Note>
      </Block>
    </>
  ),

  table: (
    <>
      <Block title="How aiming works">
        <p>
          The cue always points from the cue ball toward your pointer (or toward
          the last aimed direction if you are using the keyboard). A faint guide
          line and the ghost circle show the predicted contact point — use it to
          judge cut angles, then commit.
        </p>
      </Block>

      <Block title="Power">
        <p>
          The power slider runs from a soft 2% nudge to a full 100% break. Power
          changes the cue ball speed, and with it the size of the cue-ball
          deflection and how much the spin takes hold. Soft shots are the pro move
          for position play; full power is for the break and for escaping
          clusters.
        </p>
        <Note>
          A soft shot under 15% can leave a ball hanging on the lip. If you only
          need a tap, 20–30% is usually safer.
        </Note>
      </Block>

      <Block title="Spin, explained properly">
        <div className="help-feature-grid">
          <Feature icon={<Crosshair size={15} />} title="Centre ball">
            The default. The cue ball slides, then rolls naturally. Easiest to
            predict and the right choice for most pots.
          </Feature>
          <Feature icon={<ArrowRight size={15} />} title="Follow (top)">
            Drag the dot up. The cue ball keeps rolling forward after contact —
            ideal for nudging the cue ball through to the next shot.
          </Feature>
          <Feature icon={<ArrowRight size={15} />} title="Draw (bottom)">
            Drag the dot down. The cue ball checks up or comes back toward you —
            the classic positional shot when you are shooting down-table.
          </Feature>
          <Feature icon={<ArrowRight size={15} />} title="English (left/right)">
            Drag to a side. Side spin bends the path off the cushion and transfers
            “throw” to the object ball. Powerful, but it exaggerates misses.
          </Feature>
        </div>
        <p>
          Spin is combined, so you can play follow with right english by dragging
          the dot diagonally. The label under the dial always spells out what you
          have selected. Use the reset arrow to return to centre ball, or press
          Home while the dial is focused.
        </p>
      </Block>

      <Block title="Controls on every device">
        <Keys
          rows={[
            ["Pointer move", "Aim the cue around the cue ball"],
            ["Click table", "Shoot at the current power and spin"],
            ["SPACE", "Shoot without clicking the table"],
            ["Drag", "Aim on a touch screen, then tap Take Shot"],
            ["ARROWS", "Nudge spin while the spin dial is focused"],
            ["HOME", "Reset spin to centre ball"],
            ["ESC", "Close help, or cancel leaving the table"],
          ]}
        />
      </Block>

      <Block title="Ball in hand and placing the cue ball">
        <p>
          After a foul your opponent gets ball in hand: the cue ball can be placed
          anywhere legal on the felt. Move the pointer to position it and click to
          drop it. On touch screens, drag the ghost cue ball and tap to place. You
          cannot place the cue ball on top of another ball.
        </p>
      </Block>
    </>
  ),

  rules: (
    <>
      <Block title="The rack and the break">
        <p>
          A standard fifteen-ball rack: the 1 at the apex, the 8 in the centre, one
          solid and one stripe in the back corners. The break must send a ball to a
          cushion or into a pocket — otherwise it is a foul and the table passes
          with ball in hand.
        </p>
      </Block>

      <Block title="Open table and groups">
        <p>
          Until someone legally pockets a ball after the break, the table is open:
          either group can be taken. The first legal pot claims that group for the
          rest of the frame, and your opponent takes the other. The status chip in
          the match room tells you what you are on — “OPEN TABLE”, “SOLIDS”,
          “STRIPES” or “ON THE 8 BALL”.
        </p>
      </Block>

      <Block title="Fouls the table enforces">
        <div className="help-feature-grid">
          <Feature icon={<CircleHelp size={15} />} title="Scratch">
            Pocketing the cue ball. The cue ball is returned and your opponent
            plays ball in hand.
          </Feature>
          <Feature icon={<CircleHelp size={15} />} title="Wrong ball first">
            Hitting the opponent's group (or the 8 too early) before your own.
            Foul — ball in hand.
          </Feature>
          <Feature icon={<CircleHelp size={15} />} title="No contact">
            Failing to hit any ball at all. Foul — ball in hand.
          </Feature>
          <Feature icon={<CircleHelp size={15} />} title="Early 8">
            Sinking the 8 before clearing your group loses the frame outright.
          </Feature>
        </div>
      </Block>

      <Block title="Winning and losing">
        <p>
          Clear all seven balls in your group, then pocket the 8 ball to win. If
          the 8 drops early, or the cue ball scratches on the same shot as the 8,
          the frame is lost. A win pays the pot (if any) and adds rating points; a
          loss costs the stake and subtracts points.
        </p>
        <Note>
          Leaving the table mid-frame is a forfeit: the stake is lost and, in a
          tournament, the round is recorded as a loss.
        </Note>
      </Block>

      <Block title="Questions that come up">
        <Faq
          items={[
            [
              "Can I pot my opponent's ball?",
              "It stays down but it is a foul, because you must contact your own group first. Your opponent gets ball in hand.",
            ],
            [
              "What happens if two balls drop?",
              "Both stay pocketed. As long as the first contact was legal, you continue shooting.",
            ],
            [
              "Do I keep shooting after a pot?",
              "Yes — a legal pot on your own group keeps you at the table. Miss the pot and the turn passes.",
            ],
            [
              "Is there a shot clock?",
              "No. The table waits for you, including on the CPU's behalf between shots.",
            ],
          ]}
        />
      </Block>
    </>
  ),

  modes: (
    <>
      <Block title="Three ways to play">
        <Steps
          steps={[
            [
              "Play the CPU",
              "A solo match against Nova, the house player. Three difficulty levels change how precisely it aims, how it manages power and how often it plays safe.",
              ],
            [
              "Play a friend",
              "Two players, one device. The scoreboard labels you Player 1 and your opponent Player 2, and turns alternate automatically.",
            ],
            [
              "Enter a tournament",
              "A four-player, single-elimination event with an entry fee and a chip prize. Two wins takes the title.",
            ],
          ]}
        />
      </Block>

      <Block title="CPU difficulty">
        <div className="help-feature-grid">
          <Feature icon={<Gamepad2 size={15} />} title="Rookie">
            Forgiving aim, modest power, rarely plays safe. Best for learning the
            table.
          </Feature>
          <Feature icon={<Gamepad2 size={15} />} title="Pro">
            Consistent pots, better cue-ball control and sensible safety play.
          </Feature>
          <Feature icon={<Gamepad2 size={15} />} title="Expert">
            Tight aim, strong positional play and punishing safety. Expect it to
            take its chances.
          </Feature>
        </div>
      </Block>

      <Block title="Wagers and the pot">
        <p>
          Before a CPU or friendly match you can stake play chips: 100, 500 or
          1,000, or play for nothing (“Friendly”). Both players are considered to
          have staked the amount, so the winner collects double — the summary panel
          always shows the exact pot before you break.
        </p>
        <Note>
          You can only stake what you hold; options above your balance are disabled.
          Chips have no cash value and cannot be purchased.
        </Note>
      </Block>

      <Block title="Leaving a match">
        <p>
          “Leave table” asks for confirmation, because leaving forfeits the frame.
          In a wager match the stake is lost; in a tournament the round counts as a
          loss and the bracket advances without you.
        </p>
      </Block>
    </>
  ),

  tournaments: (
    <>
      <Block title="A four-player bracket">
        <p>
          Every event is single elimination: two semifinals and a final. You play
          one semifinal while the other is simulated by the house, then the winners
          meet. Win both and the title — and the champion's share — is yours.
        </p>
      </Block>

      <Block title="The three events">
        <div className="help-feature-grid">
          <Feature icon={<Trophy size={15} />} title="The Violet Open">
            250 chip entry, 1,200 to the champion, rookie opposition. Always open.
          </Feature>
          <Feature icon={<Trophy size={15} />} title="Midnight Masters">
            750 chip entry, 3,500 to the champion, pro opposition. Unlocks at 350
            league points.
          </Feature>
          <Feature icon={<Trophy size={15} />} title="Diamond Circuit">
            1,500 chip entry, 7,500 to the champion, expert opposition. Unlocks at
            750 league points.
          </Feature>
        </div>
      </Block>

      <Block title="Entering, resuming and finishing">
        <Steps
          steps={[
            [
              "Enter the event",
              "The entry fee is taken when you enter, and the bracket is generated for you.",
            ],
            [
              "Play the semifinal",
              "Your opponent is drawn from the event's roster. Win and you advance; the other semifinal is simulated.",
            ],
            [
              "Play the final",
              "The result screen offers “Play the final” so you can go straight in, or “View tournament bracket” to see the state of the event first.",
            ],
            [
              "Collect and reset",
              "Winning pays the champion's share and a title. Losing ends the run. Either way the bracket clears so you can enter again.",
            ],
          ]}
        />
      </Block>

      <Block title="Power-ups and club perks">
        <p>
          The pro shop now runs four counters. Cues and tables are permanent
          equipment. Power-ups are one-match consumables — chalk for power, a
          sighting cane for a longer guide, a tip for cleaner spin, a guest pass
          for a free tournament entry — and one of each in your bag is spent
          automatically when a match starts.
        </p>
        <p>
          The club counter sells permanent perks: a 10% cut of every payout, extra
          sight on every table, and a doubled daily bonus.
        </p>
      </Block>

      <Block title="If you leave part-way">
        <p>
          A tournament run in progress is remembered on your profile, so you can
          close the club and resume the same round later from the Tournaments page.
          Forfeiting a round records a loss and ends that run.
        </p>
      </Block>
    </>
  ),

  nineball: (
    <>
      <Block title="The rules we play">
        <p>
          Nine balls in a diamond, the one at the apex. You must strike the
          lowest ball on the table first — hit anything else and it is a foul and
          ball in hand. Any ball potted legally keeps you at the table.
        </p>
        <p>
          Pot the nine and the rack is over. Pot it on a foul, or on the break,
          and it goes back on the foot spot instead.
        </p>
      </Block>
      <Block title="Choosing the game">
        <p>
          Open the match setup and pick 9-BALL under “The game”. Everything else
          — the table, the cue, the CPU, the wager — works exactly as it does in
          eight-ball.
        </p>
      </Block>
    </>
  ),

  speed: (
    <>
      <Block title="The run">
        <p>
          Speed pool is solo: fifteen balls, no opponent, one clock. The clock
          starts the moment you break and stops when the last ball drops. Pots in
          any order are legal — chase clusters, take the easy ones, move.
        </p>
      </Block>
      <Block title="Scratches and the ladder">
        <p>
          A scratch gives you ball in hand and costs you time, nothing else. Your
          ten fastest cleared tables are saved on this device, fastest first, with
          the date you set them.
        </p>
        <Note>
          Abandoning a run records nothing. Close the club mid-run and the ladder
          is untouched.
        </Note>
      </Block>
    </>
  ),

  circuit: (
    <>
      <Block title="How a city runs">
        <p>
          Each stop is a twenty-player knockout: four play-in ties happen before
          you arrive, then a round of sixteen, a quarter-final, a semi-final and a
          final. You play four matches; the rest of the draw plays itself.
        </p>
        <p>
          The final is a best of three. Win two legs and the city, the purse and
          the ring are yours; lose two and you are runner-up with the second
          prize.
        </p>
      </Block>
      <Block title="The draw is saved">
        <p>
          The whole bracket lives on your profile. Leave the table at any point
          and the draw waits on the circuit page — the same round, the same
          opponent, nothing forfeited. Finish in the top three and the city is
          stamped; that stamp is what opens the next door on the passport.
        </p>
      </Block>
      <Block title="The purse">
        <div className="help-feature-grid">
          <Feature icon={<Trophy size={15} />} title="Champion">
            First place takes the winner's share and the city's ring.
          </Feature>
          <Feature icon={<Coins size={15} />} title="Runner-up">
            Second pays roughly half the winner's share — and still advances.
          </Feature>
          <Feature icon={<Ticket size={15} />} title="Third place">
            Losing a semi-final is a podium finish: your buy-in comes back and the
            next city opens.
          </Feature>
        </div>
        <Note>
          Losing before the semi-finals pays nothing and does not unlock anything.
          You can replay a finished city any time to chase its ring.
        </Note>
      </Block>
      <Block title="The six stops">
        <p>
          Las Vegas opens at 1,000 chips with 10,000 to the winner. London, Tokyo,
          Marrakech, Reykjavík and Monte Carlo follow, each with a bigger buy-in, a
          bigger purse, a harder field and its own tournament table — different
          cloth, rails, cushions and pocket cut.
        </p>
        <p>
          Every director has something to say at the door, and the ring is theirs
          to hand over when you win the city.
        </p>
      </Block>
      <Block title="Resuming">
        <p>
          A run in progress lives on your profile. Leave the table and the circuit
          page shows the round, the opponent and everyone you have already beaten,
          with a button back to the table.
        </p>
      </Block>
    </>
  ),

  leagues: (
    <>
      <Block title="How rating works">
        <p>
          Every match moves a rating number: wins add points, losses subtract them.
          The rating never drops below zero, and it decides which of the four
          leagues you sit in. Progress to the next league is shown on the Lounge
          card, on My League, and in the sidebar profile line.
        </p>
      </Block>

      <Block title="The four leagues">
        <div className="help-feature-grid">
          <Feature icon={<Gem size={15} />} title="Bronze — 0 points">
            Where every player starts.
          </Feature>
          <Feature icon={<Gem size={15} />} title="Silver — 350 points">
            Opens as your rating climbs; unlocks the Midnight Masters event.
          </Feature>
          <Feature icon={<Gem size={15} />} title="Gold — 750 points">
            The middle of the club, and entry to the Diamond Circuit.
          </Feature>
          <Feature icon={<Gem size={15} />} title="Diamond — 1,400 points">
            The top rank. The league card shows MAX RANK instead of a target.
          </Feature>
        </div>
      </Block>

      <Block title="The chip economy">
        <p>
          You begin with a starting balance of play chips. They move in and out in
          four ways: match wagers (win the pot, lose your stake), tournament entry
          fees and prizes, and the daily bonus of 1,000 chips available once every
          24 hours.
        </p>
        <Note>
          Play chips are virtual, have no cash value and cannot be bought, sold or
          transferred. They exist only to give matches a little weight.
        </Note>
      </Block>

      <Block title="Your statistics">
        <p>
          My League tracks total wins, win rate and tournament titles. Win rate is
          wins divided by matches played; titles count tournament victories only.
          These are lifetime figures for this device.
        </p>
      </Block>

      <Block title="Where your profile lives">
        <p>
          Everything — your club card, balance, rating, record, gear, trophies,
          tournament progress and sound preference — is stored in this browser's
          local storage under one versioned key. It is a local account: no server,
          no password, no sync between devices. Clearing site data, using a private
          window, or switching browsers starts a fresh player. The storage layer is
          already shaped for hosted accounts, so migrations are handled when they
          arrive.
        </p>
      </Block>
    </>
  ),

  account: (
    <>
      <Block title="What your club card holds">
        <p>
          A local account is a name, a badge (or a photograph) and an optional
          motto. The card is the only identity the club needs: it travels into
          the match room, the rankings and the shop, so the scoreboard says your
          name rather than &ldquo;You&rdquo;.
        </p>
        <Feature icon={<UserRound size={15} />} title="Ninety-six badges">
          Twenty-four engraved marks struck in four metal colourways. Pick one,
          shuffle for a suggestion, or upload a photograph instead — the upload is
          cropped square and re-encoded at 320&nbsp;px before it is stored.
        </Feature>
      </Block>
      <Block title="Creating and editing">
        <Steps
          steps={[
            [
              "First run",
              "After the door card opens, the club asks for a card. Type a name of two to eighteen characters, choose a badge or upload a photo, then press OPEN MY CLUB CARD.",
            ],
            [
              "Any time after",
              "Press your avatar in the top bar, or your name at the foot of the sidebar rail, then EDIT CLUB CARD. Only the card changes — chips, record, gear and trophies are untouched.",
            ],
            [
              "Starting over",
              "On the card page, RESET PROFILE clears the player, gear, trophies and record from this device after a confirmation. It cannot be undone.",
            ],
          ]}
        />
      </Block>
      <Block title="Where it lives">
        <p>
          On this device, in the browser&rsquo;s local storage, under one versioned
          key. Private windows and cleared site data start a new player. Accounts,
          cloud saves and cross-device play are what the service layer is built
          for — the card you make now is already the shape a hosted account uses.
        </p>
        <p className="help-note">
          There is no password and no server call. Nothing about your profile
          leaves the browser.
        </p>
      </Block>
    </>
  ),

  shop: (
    <>
      <Block title="Two kinds of equipment">
        <p>
          Cues are carried by the player; tables are booked for the room. Both are
          permanent once bought, both are equipped immediately, and both change
          the table under your hands — not just its photograph.
        </p>
        <div className="help-feature-grid">
          <Feature icon={<Crosshair size={15} />} title="POWER">
            Top speed on a full stroke. The house cue is 100; the Sovereign Gold is
            122. It decides how much the cue ball will still have left after a long
            run down the cloth.
          </Feature>
          <Feature icon={<Sparkles size={15} />} title="TOUCH">
            Spin authority and squirt control. Follow, draw and english all bite
            harder, while side spin deflects the cue ball less off the line.
          </Feature>
          <Feature icon={<Target size={15} />} title="SIGHT">
            The aiming guide reaches further and holds its truth on cut shots, so
            you can judge the object ball path before you commit.
          </Feature>
          <Feature icon={<Table2 size={15} />} title="CLOTH">
            Rolling resistance. A slow cloth (90) holds position and rewards touch;
            a fast one (110) runs long and punishes a heavy hand.
          </Feature>
          <Feature icon={<CircleDot size={15} />} title="POCKETS">
            The cut of the pocket mouth. Tournaments are cut tight; the Diamond
            Stage is generous by +2.0 units.
          </Feature>
          <Feature icon={<Coins size={15} />} title="PRICE">
            Chips, never cash. Better numbers cost more; nothing is ever locked
            behind a timer or a purchase.
          </Feature>
        </div>
      </Block>
      <Block title="Buying and equipping">
        <Steps
          steps={[
            [
              "Open the shop",
              "The Pro Shop sits in the sidebar, in the drawer's club section, and on the lounge strip under your table.",
            ],
            [
              "Choose a counter",
              "CUES or TABLES. Every card shows its tier, price, tagline and live stat bars; the card you are holding says IN HAND or BOOKED.",
            ],
            [
              "Buy",
              "Press BUY and the chips leave your balance at once. The item is added to your case and equipped in the same breath.",
            ],
            [
              "Swap later",
              "Owned items stay in the shop with an EQUIP button. You can hold several cues and several tables and change before any match.",
            ],
          ]}
        />
        <p className="help-note">
          The house cue and the house table are free and always owned. The CPU
          always plays a house cue, so bought gear never buys a win.
        </p>
      </Block>
      <Block title="What you will see">
        <p>
          The cue&rsquo;s wood, wrap and rings are drawn on the table exactly as the
          card shows them. The cloth, cushion rubber, rail timber and neon trim of
          the table you book are the cloth, cushion, rail and trim of the cloth you
          play on.
        </p>
      </Block>
    </>
  ),

  trophies: (
    <>
      <Block title="The ladder">
        <p>
          Every member holds league points. A win is +35, a loss is &minus;10, and
          the four leagues — Bronze, Silver, Gold, Diamond — are thresholds on
          that number. Club Rankings sorts the whole house by points, then by wins,
          and pins your own row to the list with a gold edge.
        </p>
        <p>
          The board is split into WHOLE CLUB and your own division. The top three
          stand on the podium above the ladder; everyone else reads down the table.
        </p>
        <p className="help-note">
          The club&rsquo;s other members are house records for now. Real players
          join this same board when online accounts arrive — the board is fetched
          through a provider, not computed in the page.
        </p>
      </Block>
      <Block title="The trophy cabinet">
        <p>
          Twenty-four cases, four tiers — bronze, silver, gold and platinum. Every
          trophy is derived from your record, so a locked case can show exactly
          what is still owed: wins, balls potted, streaks, finals, titles, league
          points, chips earned and gear collected.
        </p>
        <div className="help-feature-grid">
          <Feature icon={<Trophy size={15} />} title="Tournament titles">
            Win The Violet Open, Midnight Masters or the Diamond Circuit. Hold all
            three and the Grand Slam is yours.
          </Feature>
          <Feature icon={<Flame size={15} />} title="Streaks">
            Three, six and ten wins in a row, tracked from your best run.
          </Feature>
          <Feature icon={<Gem size={15} />} title="League standing">
            Silver at 350 points, Gold at 750, Diamond at 1,400.
          </Feature>
          <Feature icon={<Coins size={15} />} title="Earnings">
            10,000 and 100,000 chips earned across matches and tournaments.
          </Feature>
        </div>
        <p>
          New trophies are awarded the moment a match settles, a title lands, a
          purchase completes or the club opens — a toast names each one as it
          arrives, and the cabinet records the date.
        </p>
      </Block>
      <Block title="Reading the cabinet">
        <p>
          Filter by tier or by EARNED. The strip at the top names the case closest
          to opening and shows its exact count, and each card carries a progress
          bar with the requirement underneath. The medallion is struck in the
          metal of its tier; a closed case keeps its lock.
        </p>
      </Block>
    </>
  ),

  sound: (
    <>
      <Block title="What you are hearing">
        <p>
          Ball contacts are real one-shots — three detuned phenolic clicks — chosen
          at random and played with a small pitch and level variation so a break
          never sounds like a loop. Cushion contacts use a rubber-and-timber thud,
          pockets add a drop and a rattle in the return box, and the cue itself has
          a leather tip. A short convolution tail places the whole thing in a large
          quiet room.
        </p>
      </Block>

      <Block title="Turning it on and off">
        <p>
          Browsers refuse to play audio until you interact with the page, so the
          first click or tap arms the engine and quietly preloads the samples. The
          speaker button in the top bar (and in the match room) toggles sound, and
          your choice is remembered across visits.
        </p>
      </Block>

      <Block title="What the cues mean">
        <div className="help-feature-grid">
          <Feature icon={<Music4 size={15} />} title="Sharp click">
            Ball on ball. The harder the collision, the brighter and louder it is.
          </Feature>
          <Feature icon={<Music4 size={15} />} title="Dull thud">
            A cushion. Heavier and lower than a ball-to-ball contact.
          </Feature>
          <Feature icon={<Music4 size={15} />} title="Drop and rattle">
            A ball falling into a pocket and settling in the return.
          </Feature>
          <Feature icon={<Music4 size={15} />} title="Soft tick">
            A button press. Purely to make the interface feel physical.
          </Feature>
        </div>
      </Block>

      <Block title="Other preferences">
        <p>
          The app respects your system's reduced-motion setting: entrance
          animations, the slow splash push-in and interface transitions are all
          shortened when it is enabled. Text contrast, focus rings and touch target
          sizes are fixed rather than themeable, so the table stays readable in a
          dark room.
        </p>
      </Block>
    </>
  ),

  devices: (
    <>
      <Block title="One club, three layouts">
        <Steps
          steps={[
            [
              "Desktop — the full workspace",
              "From 1024px wide the club rail is always open: navigation, profile and the daily bonus live on the left, while the top bar carries breadcrumbs, sound and your chip balance. On large displays type and controls scale up so nothing feels like a thumbnail.",
            ],
            [
              "Tablet — space kept for the table",
              "Between 700px and 1023px the rail slides away behind a menu button and the tab bar appears at the bottom. Content reflows to a single generous column.",
            ],
            [
              "Phone — drawers and tabs",
              "Below 700px you get bottom tabs for the four main destinations plus a More tab that opens the full drawer, and the match room stacks the shot controls beneath the table in a two-column panel.",
            ],
          ]}
        />
      </Block>

      <Block title="Touch and mouse">
        <p>
          Aiming follows the pointer on both. On a phone you drag to aim and tap the
          large Take Shot button; the shot button is intentionally thumb-sized and
          sits above the fold at the bottom of the panel. Spin is a draggable dial
          with generous hit targets, and every control has a keyboard equivalent.
        </p>
      </Block>

      <Block title="Performance">
        <p>
          The table renders to a canvas sized at your device pixel ratio, so lines
          stay crisp on retina screens without rendering at four times the pixels on
          phones. The splash art is authored per aspect ratio, so each device
          downloads one right-sized image instead of a huge one it must crop. The
          animation budget is small: transform and opacity only, with a single
          composited layer for the artwork.
        </p>
      </Block>

      <Block title="Accessibility">
        <Keys
          rows={[
            ["TAB", "Move through every control in order"],
            ["ENTER", "Activate the focused button"],
            ["ARROWS", "Adjust spin or the power slider"],
            ["HOME", "Reset spin to centre"],
            ["ESC", "Close a dialog or this manual"],
          ]}
        />
        <p>
          Every icon-only button has a label, dialogs are marked as modal with a
          title, the spin dial exposes an application role with instructions, and
          live match status is announced in the status chip. Focus rings use a
          high-contrast violet that survives the dark theme.
        </p>
      </Block>
    </>
  ),

  about: (
    <>
      <Block>
        <div className="help-about-hero">
          <div className="help-about-mark" aria-hidden="true">
            <img src="/icons/icon-128.png" alt="" />
          </div>
          <div>
            <span className="help-about-kicker">{DEVELOPER.tagline}</span>
            <h3>{DEVELOPER.studio}</h3>
            <p className="help-about-meta">
              {DEVELOPER.location} · v{DEVELOPER.version} · local play only
            </p>
          </div>
        </div>
      </Block>

      <Block title="The story">
        {DEVELOPER.story.map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}
      </Block>

      <Block title="What we optimise for">
        <div className="help-feature-grid">
          {DEVELOPER.values.map((value) => (
            <Feature
              key={value.title}
              icon={<Sparkles size={15} />}
              title={value.title}
            >
              {value.body}
            </Feature>
          ))}
        </div>
      </Block>

      <Block title="Under the table">
        <ul className="help-list">
          {DEVELOPER.stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Block>

      <Block title="Credits">
        <dl className="help-credits">
          {DEVELOPER.credits.map((credit) => (
            <div key={credit.label}>
              <dt>{credit.label}</dt>
              <dd>{credit.value}</dd>
            </div>
          ))}
        </dl>
      </Block>

      <Block>
        <div className="help-signoff">
          <p>
            Thanks for playing. If you find a shot that feels wrong, a table that
            reads badly in your light, or a rule the house is calling incorrectly,
            that is worth knowing about — the club is meant to feel finished.
          </p>
          <span>— {DEVELOPER.studio}</span>
        </div>
      </Block>
    </>
  ),
};

/* ---------------------------------------------------------------------------
   The overlay itself.
--------------------------------------------------------------------------- */

export default function HelpCenter({
  open,
  section,
  onSection,
  onClose,
}: {
  open: boolean;
  section: HelpSection;
  onSection: (section: HelpSection) => void;
  onClose: () => void;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");

  const tabsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const active = tabsRef.current?.querySelector<HTMLElement>("button.active");
    active?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [section, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.dataset.helpOpen = "true";
    return () => {
      window.removeEventListener("keydown", onKey);
      delete document.body.dataset.helpOpen;
    };
  }, [open, onClose]);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [section]);

  if (!open) return null;

  const active = SECTIONS.find((item) => item.id === section) ?? SECTIONS[0];
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = terms.length
    ? SECTIONS.filter((item) => {
        const haystack =
          `${item.label} ${item.short} ${item.kicker} ${item.title} ${item.intro} ${item.keywords}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
    : [];

  return (
    <div className="help-overlay" role="dialog" aria-modal="true" aria-labelledby="help-title">
      <div className="help-shell">
        <header className="help-head">
          <div className="help-head-copy">
            <span className="help-kicker">THE HOUSE MANUAL</span>
            <h2 id="help-title">
              Help &amp; <em>about.</em>
            </h2>
            <p>Every rule, control and corner of the club — explained.</p>
          </div>
          <div className="help-head-tools">
            <label className="help-search">
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Find a topic…"
                aria-label="Search help topics"
              />
              {terms.length > 0 && (
                <span className="help-search-results" role="listbox" aria-label="Matching topics">
                  {matches.length === 0 ? (
                    <span className="help-search-empty">No topic matches that word.</span>
                  ) : (
                    matches.map((item) => (
                      <button
                        key={item.id}
                        role="option"
                        aria-selected={false}
                        onClick={() => {
                          onSection(item.id);
                          setQuery("");
                        }}
                      >
                        <strong>{item.label}</strong>
                        <small>{item.title}</small>
                      </button>
                    ))
                  )}
                </span>
              )}
            </label>
            <button className="help-close" onClick={onClose} aria-label="Close help">
              <X size={19} />
            </button>
          </div>
        </header>

        <div className="help-body">
          <nav className="help-tabs" role="tablist" aria-label="Help sections" ref={tabsRef}>
            {SECTIONS.map((item) => (
              <button
                key={item.id}
                role="tab"
                aria-selected={item.id === active.id}
                className={item.id === active.id ? "active" : ""}
                onClick={() => onSection(item.id)}
              >
                <span className="help-tab-icon">{item.icon}</span>
                <span className="help-tab-label">{item.label}</span>
                <Chevron />
              </button>
            ))}
            <div className="help-tabs-foot">
              <span><UsersRound size={13} /> Local play only</span>
              <span><Coins size={13} /> Chips have no cash value</span>
            </div>
          </nav>

          <div className="help-content" ref={contentRef} role="tabpanel" aria-label={active.label}>
            <header className="help-section-head">
              <span className="help-section-kicker">{active.kicker}</span>
              <h3>{active.title}</h3>
              <p>{active.intro}</p>
            </header>
            {PANELS[active.id]}
            <footer className="help-section-foot">
              <span>
                Need a different topic? Pick one from the list, or press{" "}
                <kbd>ESC</kbd> to return.
              </span>
              <button className="secondary-button" onClick={onClose}>
                BACK TO THE CLUB
              </button>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}

function Chevron() {
  return (
    <svg className="help-tab-chevron" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="m9 18 6-6-6-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
