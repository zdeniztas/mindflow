import {
  CRISES,
  DECISIONS,
  FACTIONS,
  FACTION_IDS,
  NATION,
  NPC_DEMANDS,
  NPC_NAME_PARTS,
  concessionOption,
} from '../shared/content';
import type {
  Decision,
  DecisionOption,
  FactionId,
  LogEntry,
  Recap,
  WorldState,
} from '../shared/types';
import {
  CONCESSION_THRESHOLD,
  CRISIS_THRESHOLD,
  CYCLE_MS,
  INFLUENCE_FLOOR,
  LOW_STREAK_LIMIT,
  NPC_EVERY,
} from '../shared/types';
import { kv, LOCAL } from './kv';
import { mulberry32, nextBoundary, saveWorld } from './state';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));

function log(world: WorldState, entry: LogEntry): void {
  world.log.unshift(entry);
  if (world.log.length > 60) world.log.length = 60;
}

/** Signed number as "+4" / "−4" for recap copy. */
function signed(v: number): string {
  return v >= 0 ? `+${v}` : `−${Math.abs(v)}`;
}

const STAT_ICON: Record<string, string> = {
  food: '🌾',
  materials: '⚒️',
  knowledge: '📚',
  defense: '🛡️',
  unrest: '🔥',
};

/** Applies option effects to the world; returns human-readable change fragments. */
function applyEffects(world: WorldState, effects: DecisionOption['effects']): string[] {
  const parts: string[] = [];
  for (const [stat, delta] of Object.entries(effects)) {
    if (!delta) continue;
    if (stat === 'defense') world.defense = clamp(world.defense + delta, 0, 100);
    else if (stat === 'unrest') world.unrest = clamp(world.unrest + delta, 0, 100);
    else {
      const key = stat as 'food' | 'materials' | 'knowledge';
      world.resources[key] = clamp(world.resources[key] + delta, 0, 999);
    }
    parts.push(`${STAT_ICON[stat]} ${signed(delta)}`);
  }
  return parts;
}

/** The faction with the lowest influence (ties broken by longest losing streak). */
function mostAggrieved(world: WorldState): FactionId {
  return [...FACTION_IDS].sort((a, b) => {
    const fa = world.factions[a];
    const fb = world.factions[b];
    return fa.influence - fb.influence || fb.lowStreak - fa.lowStreak;
  })[0]!;
}

/** ---------- Faction influence & unrest bookkeeping after a resolution ---------- */

function updatePolitics(world: WorldState, winner: DecisionOption, recapLines: string[]): void {
  // Influence: winners rise, everyone else drifts down.
  for (const id of FACTION_IDS) {
    const f = world.factions[id];
    if (winner.favors.includes(id)) {
      f.influence = clamp(f.influence + (winner.favors.length > 1 ? 6 : 9), 0, 100);
    } else {
      f.influence = clamp(f.influence - 3, 0, 100);
    }
  }

  // A concession lands before streaks are judged, so the bloc it heard
  // doesn't show up as "still losing" in the same breath.
  if (winner.tag === 'concession') {
    const target = winner.favors[0];
    if (target) {
      world.factions[target].influence = clamp(world.factions[target].influence + 8, 0, 100);
      world.factions[target].lowStreak = 0;
      recapLines.push(`🤝 ${FACTIONS[target].name} feels heard again.`);
    }
  }

  // Losing streaks feed unrest.
  const seething: string[] = [];
  for (const id of FACTION_IDS) {
    const f = world.factions[id];
    if (f.influence < INFLUENCE_FLOOR) {
      f.lowStreak += 1;
      if (f.lowStreak >= LOW_STREAK_LIMIT) {
        world.unrest = clamp(world.unrest + 4, 0, 100);
        seething.push(FACTIONS[id].name);
      }
    } else {
      f.lowStreak = 0;
    }
  }
  if (seething.length > 0) {
    recapLines.push(`🔥 Unrest rises — ${seething.join(' and ')} keep${seething.length === 1 ? 's' : ''} losing.`);
  }

  // Balance is soothing: recent wins spread across 3+ blocs cool the streets.
  world.recentWinners.unshift(winner.favors);
  if (world.recentWinners.length > 4) world.recentWinners.length = 4;
  const distinct = new Set(world.recentWinners.flat());
  if (world.recentWinners.length >= 3 && distinct.size >= 3) {
    world.unrest = clamp(world.unrest - 4, 0, 100);
    recapLines.push('🕊️ Balanced rule across the blocs eases tensions (unrest −4).');
  }
}

/** ---------- NPC ultimatum construction & refuse-roll ---------- */

function makeNpc(rng: () => number): { name: string; emblem: string } {
  const p = NPC_NAME_PARTS;
  const name = `${p.first[Math.floor(rng() * p.first.length)]}${p.second[Math.floor(rng() * p.second.length)]} ${
    p.title[Math.floor(rng() * p.title.length)]
  }`;
  return { name, emblem: p.emblem[Math.floor(rng() * p.emblem.length)]! };
}

function makeNpcDecision(world: WorldState, cycle: number, rng: () => number): Decision {
  const demand = NPC_DEMANDS[Math.floor(rng() * NPC_DEMANDS.length)]!;
  const npc = makeNpc(rng);
  return {
    id: `npc-${demand.id}`,
    kind: 'npc',
    badge: `Ultimatum — ${npc.emblem} ${npc.name}`,
    title: demand.title,
    text: demand.text.replaceAll('{npc}', `the ${npc.name}`),
    options: [demand.comply, demand.refuse, demand.counter],
    tally: [0, 0, 0],
    npc,
  };
}

/** Refusing an ultimatum rolls community defense against the rival's resolve. */
function resolveRefusal(world: WorldState, decision: Decision, rng: () => number, recapLines: string[]): void {
  const npcName = decision.npc ? `the ${decision.npc.name}` : 'the rival';
  const threshold = 35 + rng() * 30; // 35..65
  if (world.defense >= threshold) {
    world.defense = clamp(world.defense + 4, 0, 100);
    world.unrest = clamp(world.unrest - 3, 0, 100);
    recapLines.push(`🛡️ ${npcName} backed down before our watchtowers (defense +4, unrest −3).`);
    log(world, { cycle: world.cycle, icon: '🛡️', text: `Meridian refused ${npcName} — and the border stayed quiet. The Graywatch walks taller.` });
  } else {
    world.resources.food = clamp(world.resources.food - 8, 0, 999);
    world.resources.materials = clamp(world.resources.materials - 8, 0, 999);
    world.unrest = clamp(world.unrest + 6, 0, 100);
    recapLines.push(`💥 ${npcName} answered with a border raid (food −8, materials −8, unrest +6).`);
    log(world, { cycle: world.cycle, icon: '💥', text: `Raiders of ${npcName} torched two frontier depots after Meridian's refusal.` });
  }
}

/** ---------- Next decision selection ---------- */

function pickNextDecision(world: WorldState, cycle: number, rng: () => number): Decision {
  // A brewing crisis takes the table first — but the streets need a few
  // cycles to regroup between eruptions.
  if (world.unrest >= CRISIS_THRESHOLD && !world.crisisActive && cycle - world.lastCrisisCycle >= 3) {
    const faction = mostAggrieved(world);
    const crisis = CRISES[faction];
    world.crisisActive = true;
    world.lastCrisisCycle = cycle;
    const penaltyParts = applyEffects(world, crisis.penalty);
    log(world, {
      cycle,
      icon: '🚨',
      text: `${crisis.title} — ${crisis.penaltyText}.`,
    });
    void penaltyParts;
    return {
      id: `crisis-${faction}`,
      kind: 'crisis',
      badge: crisis.badge,
      title: crisis.title,
      text: crisis.text,
      options: crisis.options,
      tally: crisis.options.map(() => 0),
      crisisFaction: faction,
    };
  }

  // External pressure lands on a fixed cadence.
  if (cycle % NPC_EVERY === 0) {
    return makeNpcDecision(world, cycle, rng);
  }

  // Otherwise: a standard decree, avoiding recent repeats.
  const recent = new Set(world.recentDecisions);
  const pool = DECISIONS.filter((d) => !recent.has(d.id));
  const def = (pool.length > 0 ? pool : DECISIONS)[Math.floor(rng() * (pool.length > 0 ? pool.length : DECISIONS.length))]!;
  world.recentDecisions.unshift(def.id);
  if (world.recentDecisions.length > 6) world.recentDecisions.length = 6;

  const options = [...def.options];
  // High unrest puts an olive branch on the table.
  if (world.unrest >= CONCESSION_THRESHOLD) {
    options.push(concessionOption(mostAggrieved(world)));
  }
  return {
    id: def.id,
    kind: 'standard',
    badge: def.badge,
    title: def.title,
    text: def.text,
    options,
    tally: options.map(() => 0),
  };
}

/** ---------- Cycle resolution ---------- */

export function resolveCycle(world: WorldState, now: number): Recap {
  const cycle = world.cycle;
  const rng = mulberry32(world.seed + cycle * 7919);
  const decision = world.decision;
  const total = decision.tally.reduce((a, b) => a + b, 0);
  const recapLines: string[] = [];
  let recap: Recap;

  if (total === 0) {
    // Nobody voted: the state drifts and the streets notice.
    world.unrest = clamp(world.unrest + 3, 0, 100);
    recap = {
      cycle,
      icon: '🪑',
      headline: 'The forum stood silent — no votes were cast.',
      lines: ['🔥 Drift breeds distrust (unrest +3).'],
    };
    log(world, { cycle, icon: '🪑', text: 'No one voted. The council chamber echoed, and the blocs drew their own conclusions.' });
    if (decision.kind === 'crisis') {
      world.crisisActive = false;
      world.unrest = clamp(world.unrest - 5, 0, 100); // even an unanswered crisis vents some steam
    }
  } else {
    let winnerIdx = 0;
    for (let i = 1; i < decision.tally.length; i++) {
      if ((decision.tally[i] ?? 0) > (decision.tally[winnerIdx] ?? 0)) winnerIdx = i;
    }
    // Break exact ties with the seeded rng so resolution stays deterministic.
    const top = decision.tally
      .map((v, i) => ({ v, i }))
      .filter((x) => x.v === decision.tally[winnerIdx]);
    if (top.length > 1) winnerIdx = top[Math.floor(rng() * top.length)]!.i;

    const winner = decision.options[winnerIdx]!;
    const pct = Math.round(((decision.tally[winnerIdx] ?? 0) / total) * 100);

    const statParts = applyEffects(world, winner.effects);
    if (statParts.length > 0) recapLines.unshift(statParts.join('  '));

    if (winner.tag === 'refuse') {
      resolveRefusal(world, decision, rng, recapLines);
    }

    updatePolitics(world, winner, recapLines);

    if (decision.kind === 'crisis') {
      world.crisisActive = false;
      world.unrest = clamp(world.unrest - 5, 0, 100); // crises clear some air regardless
    }

    const favorNote =
      winner.favors.length > 0
        ? ` ${winner.favors.map((f) => FACTIONS[f].icon).join('')} ${winner.favors.map((f) => FACTIONS[f].name).join(' & ')} gain${winner.favors.length === 1 ? 's' : ''} influence.`
        : '';
    recap = {
      cycle,
      icon: winner.icon,
      headline: `“${winner.label}” won with ${pct}% of ${total} vote${total === 1 ? '' : 's'}.`,
      lines: recapLines,
    };
    log(world, {
      cycle,
      icon: winner.icon,
      text: `${decision.title} → “${winner.label}” (${pct}%).${favorNote}`,
    });
  }

  // Advance the clock and lay the next decision on the table.
  world.cycle = cycle + 1;
  world.lastRecap = recap;
  world.decision = pickNextDecision(world, world.cycle, rng);
  world.cycleEndsAt = nextBoundary(Math.max(now, world.cycleEndsAt));
  return recap;
}

/** Runs due resolutions under a best-effort lock. Returns recaps for resolved cycles. */
export async function tickIfDue(world: WorldState, now: number): Promise<Recap[]> {
  if (now < world.cycleEndsAt) return [];
  const got = await kv.set('tick-lock', String(now), { nx: true, expiration: new Date(now + 60_000) });
  if (got !== 'OK') return [];
  try {
    const recaps: Recap[] = [];
    const oldCycles: number[] = [];
    let guard = 0;
    while (now >= world.cycleEndsAt && guard < 6) {
      oldCycles.push(world.cycle);
      const kindBefore = world.decision.kind;
      const recap = resolveCycle(world, now);
      recaps.push(recap);
      await maybeCommentRecap(world, recap, kindBefore);
      guard++;
    }
    await saveWorld(world);
    if (oldCycles.length > 0) {
      await kv.del(...oldCycles.map((c) => `votes:${c}`));
    }
    return recaps;
  } finally {
    await kv.del('tick-lock');
  }
}

/** Milestone recap comment for crises and ultimatums (best-effort, never throws). */
export async function maybeCommentRecap(world: WorldState, recap: Recap, kindBefore: string): Promise<void> {
  if (LOCAL || !world.postId || (kindBefore !== 'crisis' && kindBefore !== 'npc')) return;
  try {
    const { reddit } = await import('@devvit/web/server');
    const lines = [`**${NATION.emblem} Cycle ${recap.cycle} — ${recap.headline}**`, '', ...recap.lines.map((l) => `- ${l}`)];
    await reddit.submitComment({ id: world.postId as `t3_${string}`, text: lines.join('\n') });
  } catch {
    // Comment posting is flavor, not function.
  }
}
