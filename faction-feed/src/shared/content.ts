import type { Decision, DecisionOption, FactionId } from './types';

/** ---------- The nation (fictional) ---------- */

export const NATION = {
  name: 'Meridian',
  fullName: 'The Meridian Compact',
  emblem: '🧭',
  tagline: 'One nation. Four factions. Your vote steers it.',
};

/** ---------- Factions (all invented) ---------- */

export interface FactionInfo {
  id: FactionId;
  name: string;
  icon: string;
  color: string;
  /** What this bloc wants, in five words or so. */
  creed: string;
  /** Which stat their wins tend to grow. */
  domain: string;
}

export const FACTIONS: Record<FactionId, FactionInfo> = {
  loom: {
    id: 'loom',
    name: 'The Loom Assembly',
    icon: '⚙️',
    color: '#ff9a5c',
    creed: 'Build more, build faster.',
    domain: 'materials',
  },
  verdant: {
    id: 'verdant',
    name: 'Verdant Circle',
    icon: '🌿',
    color: '#7ed957',
    creed: 'Feed everyone first.',
    domain: 'food',
  },
  bureau: {
    id: 'bureau',
    name: 'Bureau of Nine',
    icon: '🔷',
    color: '#4cc3ff',
    creed: 'Measure twice, decide once.',
    domain: 'knowledge',
  },
  graywatch: {
    id: 'graywatch',
    name: 'The Graywatch',
    icon: '🛡️',
    color: '#b8a7ff',
    creed: 'Walls before wonders.',
    domain: 'defense',
  },
};

export const FACTION_IDS = Object.keys(FACTIONS) as FactionId[];

/** ---------- Standard decisions ---------- */

export interface DecisionDef {
  id: string;
  badge: string;
  title: string;
  text: string;
  options: DecisionOption[];
}

export const DECISIONS: DecisionDef[] = [
  {
    id: 'strained-stores',
    badge: 'Council decree',
    title: 'Resources are strained — where do we invest?',
    text: 'The treasury can fund one great effort this cycle. Every bloc claims theirs is the one.',
    options: [
      { icon: '🌾', label: 'Agriculture', detail: 'Terraces and grain stores', favors: ['verdant'], effects: { food: 14 } },
      { icon: '⚒️', label: 'Industry', detail: 'Refit the mills and foundries', favors: ['loom'], effects: { materials: 14 } },
      { icon: '📚', label: 'Research', detail: 'Fund the archive laboratories', favors: ['bureau'], effects: { knowledge: 14 } },
      { icon: '🛡️', label: 'Defense', detail: 'Reinforce the border watchtowers', favors: ['graywatch'], effects: { defense: 8 } },
    ],
  },
  {
    id: 'night-market',
    badge: 'Council decree',
    title: 'A smugglers’ night market has taken root',
    text: 'Half the capital shops there after dark. The other half wants it gone.',
    options: [
      { icon: '🧾', label: 'License and tax it', detail: 'Paperwork makes it respectable', favors: ['bureau'], effects: { materials: 8, knowledge: 4, unrest: 2 } },
      { icon: '🛡️', label: 'Shut it down', detail: 'The law is the law', favors: ['graywatch'], effects: { defense: 5, unrest: 4 } },
      { icon: '🌿', label: 'Let it be', detail: 'Cheap food finds a way', favors: ['verdant'], effects: { food: 8, unrest: -3 } },
    ],
  },
  {
    id: 'aqueduct',
    badge: 'Council decree',
    title: 'The old aqueduct is cracking',
    text: 'Engineers give it two seasons. Farmers give it one.',
    options: [
      { icon: '🔧', label: 'Patch it now', detail: 'Quick, cheap, temporary', favors: ['loom'], effects: { materials: -6, food: 10 } },
      { icon: '📐', label: 'Redesign it properly', detail: 'Costly, but built to last', favors: ['bureau', 'loom'], effects: { materials: -10, knowledge: 10, food: 6 } },
      { icon: '⏳', label: 'It has held this long', detail: 'Spend nothing, hope hard', favors: [], effects: { unrest: 5 } },
    ],
  },
  {
    id: 'harvest-surplus',
    badge: 'Council decree',
    title: 'A record harvest — what do we do with the surplus?',
    text: 'For once, the granaries overflow. Everyone has a plan for someone else’s grain.',
    options: [
      { icon: '🏪', label: 'Stockpile it', detail: 'Winter always comes', favors: ['verdant'], effects: { food: 12 } },
      { icon: '🔄', label: 'Trade it for tools', detail: 'Grain into iron', favors: ['loom'], effects: { food: -6, materials: 14 } },
      { icon: '🎉', label: 'Festival of plenty', detail: 'The people earned it', favors: ['verdant', 'loom'], effects: { food: -4, unrest: -8 } },
      { icon: '🧪', label: 'Fund seed research', detail: 'Make every harvest like this', favors: ['bureau'], effects: { food: -4, knowledge: 12 } },
    ],
  },
  {
    id: 'signal-tower',
    badge: 'Council decree',
    title: 'The Bureau proposes a signal tower network',
    text: 'Messages in hours instead of days. The Graywatch notes that enemies read signals too.',
    options: [
      { icon: '📡', label: 'Build it open', detail: 'Knowledge moves the nation', favors: ['bureau'], effects: { materials: -8, knowledge: 14 } },
      { icon: '🔐', label: 'Build it ciphered', detail: 'Slower, but ours alone', favors: ['bureau', 'graywatch'], effects: { materials: -8, knowledge: 8, defense: 6 } },
      { icon: '🚫', label: 'Reject the plan', detail: 'Riders were good enough', favors: ['graywatch'], effects: { defense: 3, unrest: 2 } },
    ],
  },
  {
    id: 'mine-vein',
    badge: 'Council decree',
    title: 'A new ore vein — deep and unstable',
    text: 'The Loom Assembly is already printing shift rosters. The surveyors are still writing warnings.',
    options: [
      { icon: '⛏️', label: 'Dig at full pace', detail: 'Ore now, questions later', favors: ['loom'], effects: { materials: 16, unrest: 4 } },
      { icon: '📋', label: 'Survey first', detail: 'Slow, careful, thorough', favors: ['bureau'], effects: { materials: 6, knowledge: 8 } },
      { icon: '🌿', label: 'Leave the deep seams', detail: 'The valley farms sit above', favors: ['verdant'], effects: { food: 6, unrest: -2 } },
    ],
  },
  {
    id: 'wandering-scholars',
    badge: 'Council decree',
    title: 'A caravan of foreign scholars asks to settle',
    text: 'They carry star charts, seed samples, and opinions about everything.',
    options: [
      { icon: '🏛️', label: 'Welcome them into the Bureau', detail: 'Minds are a harvest too', favors: ['bureau'], effects: { knowledge: 12, food: -4 } },
      { icon: '🌾', label: 'Settle them on the frontier', detail: 'New hands for new fields', favors: ['verdant'], effects: { food: 10, knowledge: 4 } },
      { icon: '🛡️', label: 'Vet them first', detail: 'Charts can map invasions', favors: ['graywatch'], effects: { defense: 5, knowledge: 5 } },
    ],
  },
  {
    id: 'forge-smoke',
    badge: 'Council decree',
    title: 'Forge smoke is souring the river valley',
    text: 'The mills feed the nation’s tools. The river feeds the nation.',
    options: [
      { icon: '🏭', label: 'Production comes first', detail: 'Smoke means work', favors: ['loom'], effects: { materials: 12, unrest: 4 } },
      { icon: '🌊', label: 'Move the forges downstream', detail: 'Costly, but the valley heals', favors: ['verdant'], effects: { materials: -8, food: 10, unrest: -4 } },
      { icon: '⚗️', label: 'Commission filter research', detail: 'Have both, eventually', favors: ['bureau', 'loom'], effects: { materials: -4, knowledge: 10 } },
    ],
  },
  {
    id: 'drill-season',
    badge: 'Council decree',
    title: 'The Graywatch requests a season of drills',
    text: 'Every able hand, two days a week, on the walls. The mills and fields would feel it.',
    options: [
      { icon: '🛡️', label: 'Full drills', detail: 'Readiness is bought in advance', favors: ['graywatch'], effects: { defense: 10, materials: -4, food: -4 } },
      { icon: '⚖️', label: 'Volunteers only', detail: 'A middle path', favors: ['graywatch', 'verdant'], effects: { defense: 5 } },
      { icon: '🚫', label: 'Refuse the request', detail: 'The border has been quiet', favors: ['loom'], effects: { materials: 8, unrest: 2 } },
    ],
  },
  {
    id: 'archive-fire',
    badge: 'Council decree',
    title: 'Fire in the west archive wing',
    text: 'The flames are out. The argument about what to rebuild is just beginning.',
    options: [
      { icon: '📚', label: 'Rebuild the archive', detail: 'A nation that forgets, repeats', favors: ['bureau'], effects: { materials: -6, knowledge: 10 } },
      { icon: '🏘️', label: 'Build granaries instead', detail: 'Paper burns; grain feeds', favors: ['verdant'], effects: { materials: -6, food: 10 } },
      { icon: '🔍', label: 'Investigate the cause', detail: 'Fires rarely start alone', favors: ['graywatch', 'bureau'], effects: { defense: 4, knowledge: 6 } },
    ],
  },
  {
    id: 'toll-road',
    badge: 'Council decree',
    title: 'Merchants ask to fund a private toll road',
    text: 'Their coin, their road, their tolls. Through the middle of the grain plain.',
    options: [
      { icon: '🛣️', label: 'Approve the charter', detail: 'Trade lifts every cart', favors: ['loom'], effects: { materials: 12, unrest: 3 } },
      { icon: '📜', label: 'Approve with a public lane', detail: 'Regulated, shared, slower', favors: ['bureau', 'verdant'], effects: { materials: 6, unrest: -2 } },
      { icon: '🚫', label: 'The plain stays open', detail: 'No gates on Meridian soil', favors: ['verdant'], effects: { food: 6, unrest: -2 } },
    ],
  },
  {
    id: 'star-metal',
    badge: 'Council decree',
    title: 'A meteorite fell on the north commons',
    text: 'Sky-iron, still warm. Three petitions reached the council before breakfast.',
    options: [
      { icon: '⚗️', label: 'Study it', detail: 'What fell can teach', favors: ['bureau'], effects: { knowledge: 12 } },
      { icon: '⚒️', label: 'Forge it', detail: 'Star-steel for the mills', favors: ['loom'], effects: { materials: 12 } },
      { icon: '🗡️', label: 'Arm the Watch with it', detail: 'Blades none can match', favors: ['graywatch'], effects: { defense: 8 } },
    ],
  },
];

/** ---------- Crisis events (triggered by high unrest) ---------- */

export interface CrisisDef {
  faction: FactionId;
  badge: string;
  title: string;
  text: string;
  /** Immediate penalty applied when the crisis erupts. */
  penalty: { food?: number; materials?: number; knowledge?: number; defense?: number };
  penaltyText: string;
  options: DecisionOption[];
}

export const CRISES: Record<FactionId, CrisisDef> = {
  loom: {
    faction: 'loom',
    badge: 'Internal crisis — strike',
    title: 'The Loom Assembly downs tools',
    text: 'Ignored for too long, the industrial bloc has stopped the mills. Pickets ring the foundry gates.',
    penalty: { materials: -10 },
    penaltyText: 'Mills idle: materials −10',
    options: [
      { icon: '🤝', label: 'Meet their demands', detail: 'Fund the mills, honor the bloc', favors: ['loom'], tag: 'concession', effects: { materials: -6, unrest: -20 } },
      { icon: '🛡️', label: 'Order the Watch in', detail: 'Break the strike, pay in trust', favors: ['graywatch'], effects: { materials: 6, unrest: 10, defense: -3 } },
      { icon: '📜', label: 'Arbitrated compromise', detail: 'The Bureau drafts a settlement', favors: ['bureau', 'loom'], effects: { knowledge: 4, unrest: -10 } },
    ],
  },
  verdant: {
    faction: 'verdant',
    badge: 'Internal crisis — blockade',
    title: 'Verdant Circle blockades the grain markets',
    text: 'Farm wagons stand parked across every market gate. The countryside has stopped selling.',
    penalty: { food: -10 },
    penaltyText: 'Markets empty: food −10',
    options: [
      { icon: '🤝', label: 'Grant the land reforms', detail: 'The fields get their due', favors: ['verdant'], tag: 'concession', effects: { food: -4, unrest: -20 } },
      { icon: '🛡️', label: 'Clear the gates', detail: 'Force the wagons through', favors: ['graywatch'], effects: { food: 6, unrest: 10, defense: -3 } },
      { icon: '📜', label: 'Price guarantee accord', detail: 'Split the difference on paper', favors: ['bureau', 'verdant'], effects: { knowledge: 4, unrest: -10 } },
    ],
  },
  bureau: {
    faction: 'bureau',
    badge: 'Internal crisis — walkout',
    title: 'The Bureau of Nine seals the archives',
    text: 'Every clerk, surveyor and archivist has walked out. Nothing in Meridian can be measured, filed, or approved.',
    penalty: { knowledge: -10 },
    penaltyText: 'Archives sealed: knowledge −10',
    options: [
      { icon: '🤝', label: 'Restore their charter', detail: 'Give the Nine their standing', favors: ['bureau'], tag: 'concession', effects: { knowledge: -4, unrest: -20 } },
      { icon: '⚒️', label: 'Work around them', detail: 'The mills never needed forms', favors: ['loom'], effects: { materials: 6, unrest: 10, knowledge: -4 } },
      { icon: '🌿', label: 'Public mediation', detail: 'The Circle hosts the talks', favors: ['verdant', 'bureau'], effects: { food: 4, unrest: -10 } },
    ],
  },
  graywatch: {
    faction: 'graywatch',
    badge: 'Internal crisis — resignations',
    title: 'Graywatch captains hand in their cloaks',
    text: 'Underfunded and overruled, the border captains resign in protest. Watchtowers stand half-lit.',
    penalty: { defense: -8 },
    penaltyText: 'Towers dark: defense −8',
    options: [
      { icon: '🤝', label: 'Fund the Watch properly', detail: 'Steel costs coin; pay it', favors: ['graywatch'], tag: 'concession', effects: { materials: -6, defense: 6, unrest: -20 } },
      { icon: '📜', label: 'Civilian oversight deal', detail: 'Funding for accountability', favors: ['bureau', 'graywatch'], effects: { knowledge: 4, unrest: -10 } },
      { icon: '🌾', label: 'A citizens’ militia', detail: 'Everyone takes a shift', favors: ['verdant'], effects: { defense: 3, food: -4, unrest: 6 } },
    ],
  },
};

/** ---------- NPC rivals (procedurally flavored, scripted content) ---------- */

export const NPC_NAME_PARTS = {
  first: ['Karsk', 'Vorn', 'Ilyra', 'Dross', 'Thalen', 'Brakka', 'Ostre', 'Vael'],
  second: ['moor', 'holm', 'gard', 'reach', 'fell', 'mark', 'spire', 'wald'],
  title: ['Dominion', 'Principality', 'League', 'Pact', 'Tsardom', 'Concord'],
  emblem: ['🐺', '🦅', '🐍', '🦂', '🐗', '👑'],
};

export interface NpcDemandDef {
  id: string;
  title: string;
  /** {npc} is replaced with the rival's name. */
  text: string;
  comply: DecisionOption;
  refuse: DecisionOption;
  counter: DecisionOption;
}

/**
 * Refuse options carry no static effects — the engine rolls the outcome
 * against defense at resolution (stand-off vs. raid).
 */
export const NPC_DEMANDS: NpcDemandDef[] = [
  {
    id: 'tribute',
    title: 'A demand for tribute',
    text: 'Envoys of {npc} present a sealed scroll: a “goodwill shipment” of grain, or their patrols come closer.',
    comply: { icon: '📦', label: 'Pay the tribute', detail: 'Grain is cheaper than war', favors: ['verdant'], tag: 'comply', effects: { food: -12, unrest: 2 } },
    refuse: { icon: '✊', label: 'Refuse outright', detail: 'Meridian pays no one', favors: ['graywatch'], tag: 'refuse', effects: {} },
    counter: { icon: '🤝', label: 'Offer a trade pact instead', detail: 'Turn extortion into commerce', favors: ['bureau', 'loom'], tag: 'counter', effects: { food: -6, materials: 8 } },
  },
  {
    id: 'border-survey',
    title: 'Surveyors on the frontier',
    text: '{npc} claims the old border stones sit a valley too far west — and offers to “re-survey” them for us.',
    comply: { icon: '🗺️', label: 'Accept their survey', detail: 'Lose a valley, keep the peace', favors: ['bureau'], tag: 'comply', effects: { food: -8, unrest: 3 } },
    refuse: { icon: '🚩', label: 'Man the border stones', detail: 'Not one stone moves', favors: ['graywatch'], tag: 'refuse', effects: {} },
    counter: { icon: '📜', label: 'Demand a joint commission', detail: 'Bury them in cartography', favors: ['bureau'], tag: 'counter', effects: { knowledge: 8, unrest: 1 } },
  },
  {
    id: 'scholar-extradition',
    title: 'An extradition demand',
    text: 'A defector-engineer took refuge in our archives. {npc} wants them returned — with their notebooks.',
    comply: { icon: '🚪', label: 'Hand them over', detail: 'One guest is not worth a war', favors: [], tag: 'comply', effects: { knowledge: -6, unrest: 4 } },
    refuse: { icon: '🏛️', label: 'Grant asylum', detail: 'Meridian shelters minds', favors: ['bureau', 'graywatch'], tag: 'refuse', effects: { knowledge: 6 } },
    counter: { icon: '🤝', label: 'Offer copies, keep the mind', detail: 'The notebooks, duplicated', favors: ['bureau'], tag: 'counter', effects: { knowledge: 4, unrest: 1 } },
  },
  {
    id: 'war-games',
    title: 'War games on the border',
    text: '{npc} announces “routine exercises” a bowshot from our frontier farms. The farmers can hear the drums.',
    comply: { icon: '🕊️', label: 'Ignore the drums', detail: 'Provocation only works if it works', favors: ['verdant'], tag: 'comply', effects: { unrest: 4 } },
    refuse: { icon: '🛡️', label: 'Counter-mobilize', detail: 'Drums answer drums', favors: ['graywatch'], tag: 'refuse', effects: {} },
    counter: { icon: '🎪', label: 'Invite their officers to a feast', detail: 'Disarm them with dinner', favors: ['verdant', 'bureau'], tag: 'counter', effects: { food: -6, unrest: -4 } },
  },
  {
    id: 'toll-strait',
    title: 'Tolls on the trade strait',
    text: '{npc} has chained the strait our merchants use and posted a toll schedule. It is not a modest schedule.',
    comply: { icon: '🪙', label: 'Pay the tolls', detail: 'Trade must flow', favors: ['loom'], tag: 'comply', effects: { materials: -10, unrest: 2 } },
    refuse: { icon: '⚓', label: 'Run the chain', detail: 'Convoys under escort', favors: ['graywatch', 'loom'], tag: 'refuse', effects: {} },
    counter: { icon: '🛶', label: 'Open the mountain route', detail: 'Expensive, but ours', favors: ['loom', 'bureau'], tag: 'counter', effects: { materials: -6, knowledge: 6 } },
  },
];

/** ---------- Helpers ---------- */

export function decisionDefById(id: string): DecisionDef | undefined {
  return DECISIONS.find((d) => d.id === id);
}

/** Concession option offered when unrest is high; favors the most aggrieved faction. */
export function concessionOption(faction: FactionId): DecisionOption {
  const f = FACTIONS[faction];
  return {
    icon: '🕊️',
    label: `Extend a hand to ${f.name}`,
    detail: 'Set the agenda aside and address their grievances',
    favors: [faction],
    tag: 'concession',
    effects: { unrest: -12 },
  };
}
