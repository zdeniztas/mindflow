# 🧭 Faction Feed — Meridian

*One nation. Four factions. Every cycle, the community decides.*

Faction Feed turns a subreddit into **Meridian**, a fictional nation steered entirely by its
members. Every cycle the post surfaces **one collective decision** — invest in agriculture or
industry, answer a rival's ultimatum, defuse a strike. The community votes inside the post; when
the cycle locks, the engine resolves the winner, updates the nation's stats, and greets the next
visitor with a short recap of what just happened.

Built for **Reddit's "Games with a Hook" hackathon** on Devvit Web (React + TypeScript + Express +
Redis).

## The loop

1. **A decision is on the table** — 3–4 options, each tagged with the internal faction it favors.
2. **Everyone votes** in the post (you can change your vote until the cycle locks on the hour).
3. **The cycle resolves** via a scheduled job: winning option's effects hit the nation's
   resources (🌾 food, ⚒️ materials, 📚 knowledge, 🛡️ defense), the favored blocs gain influence,
   and a compact recap replaces the old one.
4. **Politics compound.** Blocs that keep losing sink below the influence floor, their losing
   streak feeds the 🔥 unrest meter, and past `70` a crisis erupts — a strike, a blockade, a
   walkout — with its own emergency ballot. Balanced governance and concessions cool things down.
5. **Outside pressure arrives** every 5th cycle: a procedurally flavored NPC rival (the
   *Karskgard Concord*, the *Ilyrawald Tsardom*…) sends an ultimatum. Comply, refuse, or
   counter-offer — refusing rolls the community's defense stat against a border raid.

Everything above is legible from the post itself: current decision + live tallies, last cycle's
recap, resource chips, the unrest meter, and four faction influence bars. No tutorial needed.

### The factions (all invented)

| Faction | Creed | Domain |
| --- | --- | --- |
| ⚙️ The Loom Assembly | Build more, build faster. | materials |
| 🌿 Verdant Circle | Feed everyone first. | food |
| 🔷 Bureau of Nine | Measure twice, decide once. | knowledge |
| 🛡️ The Graywatch | Walls before wonders. | defense |

A cosmetic "national leaning" dial tints the header toward whichever bloc currently dominates.

## Why it hooks

- **Something changed since you left.** Hourly cycles mean every visit shows a new decision, a
  fresh recap, and shifted faction bars.
- **Your bloc needs you.** Voting builds a personal cycle streak, and letting "your" faction lose
  repeatedly has visible consequences — unrest, crises, concessions.
- **Consequences are communal.** Nobody can play alone; the game *is* the subreddit deciding
  together, which is what comment threads under the post are for.

## Project layout

```
faction-feed/
  devvit.json              # app config: post entry, server, redis, scheduler, menu actions
  src/shared/              # types + all game content (factions, decisions, crises, NPC pools)
  src/server/              # Express API + resolution engine + Redis state (Devvit Web server)
  src/client/              # React single-screen UI (Vite)
```

- `src/server/engine.ts` — the heart: cycle resolution, faction influence/unrest bookkeeping,
  crisis triggering, NPC ultimatum generation, refusal rolls.
- One world-state document in Redis (`world`), one hash per cycle for ballots (`votes:<cycle>`),
  one hash for voter streaks (`voters`).

## Running it

```bash
cd faction-feed
npm install
npm run build          # builds dist/client and dist/server

# Local playtest without Reddit (in-memory store, fake login):
npm run local          # serves http://localhost:3000
#   simulate extra voters with:  curl -H 'x-local-user: alice' ...

# On Reddit (requires the Devvit CLI, logged in, and an app name you own):
npx devvit login
npm run deploy         # build + devvit upload
npm run playtest       # build + devvit playtest (uses dev.subreddit from devvit.json)
```

> The app name in `devvit.json` (`faction-feed`) must be unique on the platform — change it if
> it's taken.

**Moderator menu actions** (subreddit ⋯ menu): create the game post, **Resolve Cycle Now** (demo
tool — lock and resolve the current vote instantly), and reset the nation.

**Install trigger** creates the game post automatically; the hourly cron (`0 * * * *`) resolves
cycles even when nobody has the post open, and a lazy check on every request catches up missed
cycles besides.

### Hourly vs. daily cadence

Cycles default to **hourly** (good for demos and judging). To switch to daily:

1. `src/shared/types.ts`: set `CYCLE_MS = DAY_MS`.
2. `devvit.json`: change the cron to `0 0 * * *`.

Cycle boundaries align to the clock (top of the hour / midnight UTC), so the countdown in the
post is always honest.

## Design constraints honored

- **No real countries, parties or ideologies** — every nation, rival, and faction is invented.
- **Civic, not narrative** — decisions are resource/faction trade-offs with visible numbers, not
  branching story beats.
- **Single post, zero tutorial** — the whole state renders in one glanceable screen.

## Roadmap (deliberately out of MVP scope)

- **Cross-subreddit diplomacy**: each subreddit installs its own nation and real communities
  negotiate treaties, trade pacts, and wars with each other (the NPC ultimatum slot is where live
  rival nations would plug in).
- Faction pledging (members formally join a bloc; bloc-level leaderboards).
- Espionage between player nations, and a shared world council for global events.
- Season resets with a permanent "history of Meridian" archive.
