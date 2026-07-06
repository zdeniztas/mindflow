import { DECISIONS } from '../shared/content';
import type { VoterState, WorldState } from '../shared/types';
import { CYCLE_MS } from '../shared/types';
import { kv } from './kv';

const WORLD_KEY = 'world';
const VOTERS_KEY = 'voters';

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Next cycle boundary aligned to CYCLE_MS (top of the hour for hourly cycles). */
export function nextBoundary(now: number): number {
  return Math.floor(now / CYCLE_MS) * CYCLE_MS + CYCLE_MS;
}

export function newWorld(now: number): WorldState {
  const seed = Math.floor(now % 2147483647);
  const rng = mulberry32(seed);
  const first = DECISIONS[Math.floor(rng() * DECISIONS.length)]!;
  return {
    seed,
    cycle: 1,
    startedAt: now,
    cycleEndsAt: nextBoundary(now),
    resources: { food: 50, materials: 50, knowledge: 50 },
    defense: 40,
    unrest: 20,
    factions: {
      loom: { influence: 50, lowStreak: 0 },
      verdant: { influence: 50, lowStreak: 0 },
      bureau: { influence: 50, lowStreak: 0 },
      graywatch: { influence: 50, lowStreak: 0 },
    },
    decision: {
      id: first.id,
      kind: 'standard',
      badge: first.badge,
      title: first.title,
      text: first.text,
      options: first.options,
      tally: first.options.map(() => 0),
    },
    lastRecap: null,
    recentWinners: [],
    recentDecisions: [first.id],
    log: [
      {
        cycle: 1,
        icon: '🧭',
        text: 'Meridian convenes. Four factions, one nation — every cycle, the people decide.',
      },
    ],
    crisisActive: false,
    lastCrisisCycle: 0,
    postId: null,
  };
}

export async function loadWorld(): Promise<WorldState | null> {
  const raw = await kv.get(WORLD_KEY);
  return raw ? (JSON.parse(raw) as WorldState) : null;
}

export async function saveWorld(world: WorldState): Promise<void> {
  await kv.set(WORLD_KEY, JSON.stringify(world));
}

export async function ensureWorld(now: number): Promise<WorldState> {
  const existing = await loadWorld();
  if (existing) return existing;
  const world = newWorld(now);
  await saveWorld(world);
  return world;
}

export async function resetWorld(now: number): Promise<WorldState> {
  const old = await loadWorld();
  const keys = [WORLD_KEY, VOTERS_KEY];
  if (old) {
    for (let c = Math.max(1, old.cycle - 2); c <= old.cycle; c++) keys.push(`votes:${c}`);
  }
  await kv.del(...keys);
  const world = newWorld(now);
  // Keep pointing recap comments at the existing post after a reset.
  world.postId = old?.postId ?? null;
  await saveWorld(world);
  return world;
}

export async function loadVoter(userId: string): Promise<VoterState | null> {
  const raw = await kv.hGet(VOTERS_KEY, userId);
  return raw ? (JSON.parse(raw) as VoterState) : null;
}

export async function saveVoter(voter: VoterState): Promise<void> {
  await kv.hSet(VOTERS_KEY, { [voter.userId]: JSON.stringify(voter) });
}
