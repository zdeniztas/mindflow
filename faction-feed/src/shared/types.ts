/** Shared game types for Faction Feed — used by both the web view and the server. */

export type FactionId = 'loom' | 'verdant' | 'bureau' | 'graywatch';

export type ResourceId = 'food' | 'materials' | 'knowledge';

export type DecisionKind = 'standard' | 'npc' | 'crisis';

export type OptionTag = 'concession' | 'comply' | 'refuse' | 'counter';

export interface OptionEffects {
  food?: number;
  materials?: number;
  knowledge?: number;
  defense?: number;
  unrest?: number;
}

export interface DecisionOption {
  icon: string;
  label: string;
  detail: string;
  /** Factions that gain influence if this option wins. */
  favors: FactionId[];
  effects: OptionEffects;
  tag?: OptionTag;
}

export interface Decision {
  id: string;
  kind: DecisionKind;
  /** Small badge text, e.g. "Council decree" or "Ultimatum — Karskmoor Dominion". */
  badge: string;
  title: string;
  text: string;
  options: DecisionOption[];
  tally: number[];
  /** NPC rival flavor, present when kind === 'npc'. */
  npc?: { name: string; emblem: string };
  /** Aggrieved faction, present when kind === 'crisis'. */
  crisisFaction?: FactionId;
}

export interface FactionState {
  influence: number;
  /** Consecutive resolved cycles spent below the influence floor. */
  lowStreak: number;
}

export interface Recap {
  cycle: number;
  icon: string;
  /** One-line headline of what won (or what happened). */
  headline: string;
  /** Short lines: stat changes, faction/unrest movement. */
  lines: string[];
}

export interface LogEntry {
  cycle: number;
  icon: string;
  text: string;
}

export interface WorldState {
  seed: number;
  cycle: number;
  startedAt: number;
  cycleEndsAt: number;
  resources: Record<ResourceId, number>;
  defense: number;
  unrest: number;
  factions: Record<FactionId, FactionState>;
  decision: Decision;
  lastRecap: Recap | null;
  /** Favored factions of the last few winning options (newest first, max 4). */
  recentWinners: FactionId[][];
  /** Recently used decision ids, to avoid immediate repeats. */
  recentDecisions: string[];
  log: LogEntry[];
  /** True while a crisis decision is pending or on the table. */
  crisisActive: boolean;
  /** Cycle of the most recent crisis eruption (0 = never). */
  lastCrisisCycle: number;
  /** Reddit post id of the game post, used for milestone recap comments. */
  postId: string | null;
}

export interface VoterState {
  userId: string;
  username: string;
  streak: number;
  lastVotedCycle: number;
  votesCast: number;
}

/** ---------- API payloads ---------- */

export interface StateResponse {
  world: WorldState;
  /** The viewer's vote in the current cycle, if any. */
  myVote: number | null;
  voter: VoterState | null;
  loggedIn: boolean;
  now: number;
}

export interface VoteRequest {
  optionIndex: number;
}

/** One cycle per hour. Switch to DAY_MS + a daily cron for a slower cadence (see README). */
export const CYCLE_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;

/** An NPC ultimatum arrives every Nth cycle. */
export const NPC_EVERY = 5;
/** Unrest at/above this triggers an internal crisis next cycle. */
export const CRISIS_THRESHOLD = 70;
/** A concession option is offered at/above this unrest. */
export const CONCESSION_THRESHOLD = 40;
/** Influence below this counts toward a faction's losing streak. */
export const INFLUENCE_FLOOR = 25;
/** Low streak length that starts feeding unrest. */
export const LOW_STREAK_LIMIT = 3;
