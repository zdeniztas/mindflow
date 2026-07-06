import type { DecisionOption, FactionId } from './types';

/** ---------- The nation (fictional) ---------- */

export const NATION = {
  name: 'Meridian',
  fullName: 'The Meridian Compact',
  emblem: '🧭',
  tagline: 'One nation. Four blocs. You steer it.',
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
    title: 'Where does the budget go?',
    text: 'We can fund one thing this cycle. Pick it.',
    options: [
      { icon: '🌾', label: 'Agriculture', detail: 'Terraces and grain stores', favors: ['verdant'], effects: { food: 14 } },
      { icon: '⚒️', label: 'Industry', detail: 'Refit the mills', favors: ['loom'], effects: { materials: 14 } },
      { icon: '📚', label: 'Research', detail: 'Fund the labs', favors: ['bureau'], effects: { knowledge: 14 } },
      { icon: '🛡️', label: 'Defense', detail: 'Man the watchtowers', favors: ['graywatch'], effects: { defense: 8 } },
    ],
  },
  {
    id: 'night-market',
    badge: 'Council decree',
    title: 'A night market took root',
    text: 'Half the city shops there after dark. The other half wants it shut.',
    options: [
      { icon: '🧾', label: 'License and tax it', detail: 'Make it official', favors: ['bureau'], effects: { materials: 8, knowledge: 4, unrest: 2 } },
      { icon: '🛡️', label: 'Shut it down', detail: 'The law is the law', favors: ['graywatch'], effects: { defense: 5, unrest: 4 } },
      { icon: '🌿', label: 'Let it be', detail: 'Cheap food finds a way', favors: ['verdant'], effects: { food: 8, unrest: -3 } },
    ],
  },
  {
    id: 'aqueduct',
    badge: 'Council decree',
    title: 'The aqueduct is cracking',
    text: 'Engineers say it has two seasons left. Farmers say one.',
    options: [
      { icon: '🔧', label: 'Patch it now', detail: 'Quick and cheap', favors: ['loom'], effects: { materials: -6, food: 10 } },
      { icon: '📐', label: 'Rebuild it properly', detail: 'Costly, lasts decades', favors: ['bureau', 'loom'], effects: { materials: -10, knowledge: 10, food: 6 } },
      { icon: '⏳', label: 'It has held this long', detail: 'Spend nothing, hope hard', favors: [], effects: { unrest: 5 } },
    ],
  },
  {
    id: 'harvest-surplus',
    badge: 'Council decree',
    title: 'A record harvest. Now what?',
    text: 'The granaries are full for once. Everyone has a plan for the extra.',
    options: [
      { icon: '🏪', label: 'Stockpile it', detail: 'Winter always comes', favors: ['verdant'], effects: { food: 12 } },
      { icon: '🔄', label: 'Trade it for tools', detail: 'Grain into iron', favors: ['loom'], effects: { food: -6, materials: 14 } },
      { icon: '🎉', label: 'Throw a festival', detail: 'People earned it', favors: ['verdant', 'loom'], effects: { food: -4, unrest: -8 } },
      { icon: '🧪', label: 'Fund seed research', detail: 'Make this the normal', favors: ['bureau'], effects: { food: -4, knowledge: 12 } },
    ],
  },
  {
    id: 'signal-tower',
    badge: 'Council decree',
    title: 'Build a signal tower network?',
    text: 'Messages in hours instead of days. But anyone can read a signal fire.',
    options: [
      { icon: '📡', label: 'Build it open', detail: 'Fast and public', favors: ['bureau'], effects: { materials: -8, knowledge: 14 } },
      { icon: '🔐', label: 'Build it ciphered', detail: 'Slower, but ours alone', favors: ['bureau', 'graywatch'], effects: { materials: -8, knowledge: 8, defense: 6 } },
      { icon: '🚫', label: 'Skip it', detail: 'Riders work fine', favors: ['graywatch'], effects: { defense: 3, unrest: 2 } },
    ],
  },
  {
    id: 'mine-vein',
    badge: 'Council decree',
    title: 'New ore vein, shaky ground',
    text: 'The miners want to dig today. The surveyors want a month to check.',
    options: [
      { icon: '⛏️', label: 'Dig at full pace', detail: 'Ore now, questions later', favors: ['loom'], effects: { materials: 16, unrest: 4 } },
      { icon: '📋', label: 'Survey first', detail: 'Slow but safe', favors: ['bureau'], effects: { materials: 6, knowledge: 8 } },
      { icon: '🌿', label: 'Leave the deep seams', detail: 'Farms sit right above', favors: ['verdant'], effects: { food: 6, unrest: -2 } },
    ],
  },
  {
    id: 'wandering-scholars',
    badge: 'Council decree',
    title: 'Foreign scholars want to settle',
    text: 'They bring star charts, seed samples, and opinions about everything.',
    options: [
      { icon: '🏛️', label: 'Welcome them in', detail: 'Minds are a harvest too', favors: ['bureau'], effects: { knowledge: 12, food: -4 } },
      { icon: '🌾', label: 'Settle them on the frontier', detail: 'New hands, new fields', favors: ['verdant'], effects: { food: 10, knowledge: 4 } },
      { icon: '🛡️', label: 'Vet them first', detail: 'Charts can map invasions', favors: ['graywatch'], effects: { defense: 5, knowledge: 5 } },
    ],
  },
  {
    id: 'forge-smoke',
    badge: 'Council decree',
    title: 'Forge smoke is souring the river',
    text: 'The mills make our tools. The smoke is killing the valley.',
    options: [
      { icon: '🏭', label: 'Keep the mills running', detail: 'Smoke means work', favors: ['loom'], effects: { materials: 12, unrest: 4 } },
      { icon: '🌊', label: 'Move the forges downstream', detail: 'Costly, valley heals', favors: ['verdant'], effects: { materials: -8, food: 10, unrest: -4 } },
      { icon: '⚗️', label: 'Fund filter research', detail: 'Have both, eventually', favors: ['bureau', 'loom'], effects: { materials: -4, knowledge: 10 } },
    ],
  },
  {
    id: 'drill-season',
    badge: 'Council decree',
    title: 'The Watch wants a drill season',
    text: 'Everyone on the walls two days a week. The mills and fields would feel it.',
    options: [
      { icon: '🛡️', label: 'Full drills', detail: 'Readiness is bought early', favors: ['graywatch'], effects: { defense: 10, materials: -4, food: -4 } },
      { icon: '⚖️', label: 'Volunteers only', detail: 'A middle path', favors: ['graywatch', 'verdant'], effects: { defense: 5 } },
      { icon: '🚫', label: 'Refuse', detail: 'The border has been quiet', favors: ['loom'], effects: { materials: 8, unrest: 2 } },
    ],
  },
  {
    id: 'archive-fire',
    badge: 'Council decree',
    title: 'Fire in the archive wing',
    text: 'The fire is out. The fight over what to rebuild is not.',
    options: [
      { icon: '📚', label: 'Rebuild the archive', detail: 'Forget it, repeat it', favors: ['bureau'], effects: { materials: -6, knowledge: 10 } },
      { icon: '🏘️', label: 'Build granaries instead', detail: 'Paper burns, grain feeds', favors: ['verdant'], effects: { materials: -6, food: 10 } },
      { icon: '🔍', label: 'Find who set it', detail: 'Fires rarely start alone', favors: ['graywatch', 'bureau'], effects: { defense: 4, knowledge: 6 } },
    ],
  },
  {
    id: 'toll-road',
    badge: 'Council decree',
    title: 'Merchants want a private toll road',
    text: 'Their money, their road, their tolls — straight through the grain plain.',
    options: [
      { icon: '🛣️', label: 'Approve it', detail: 'Trade lifts every cart', favors: ['loom'], effects: { materials: 12, unrest: 3 } },
      { icon: '📜', label: 'Approve with a free lane', detail: 'Regulated and shared', favors: ['bureau', 'verdant'], effects: { materials: 6, unrest: -2 } },
      { icon: '🚫', label: 'Keep the plain open', detail: 'No gates on our soil', favors: ['verdant'], effects: { food: 6, unrest: -2 } },
    ],
  },
  {
    id: 'star-metal',
    badge: 'Council decree',
    title: 'A meteorite hit the north commons',
    text: 'Sky-iron, still warm. Three claims on it before breakfast.',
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
    badge: 'Crisis — strike',
    title: 'The Loom Assembly downs tools',
    text: 'The mills have stopped. Pickets at every foundry gate.',
    penalty: { materials: -10 },
    penaltyText: 'mills idle, materials −10',
    options: [
      { icon: '🤝', label: 'Meet their demands', detail: 'Fund the mills, end the strike', favors: ['loom'], tag: 'concession', effects: { materials: -6, unrest: -20 } },
      { icon: '🛡️', label: 'Send in the Watch', detail: 'Break the strike, pay in trust', favors: ['graywatch'], effects: { materials: 6, unrest: 10, defense: -3 } },
      { icon: '📜', label: 'Negotiate a settlement', detail: 'The Bureau drafts terms', favors: ['bureau', 'loom'], effects: { knowledge: 4, unrest: -10 } },
    ],
  },
  verdant: {
    faction: 'verdant',
    badge: 'Crisis — blockade',
    title: 'Verdant Circle blockades the markets',
    text: 'Farm wagons block every market gate. The countryside has stopped selling.',
    penalty: { food: -10 },
    penaltyText: 'markets empty, food −10',
    options: [
      { icon: '🤝', label: 'Grant the land reforms', detail: 'Give the fields their due', favors: ['verdant'], tag: 'concession', effects: { food: -4, unrest: -20 } },
      { icon: '🛡️', label: 'Clear the gates', detail: 'Force the wagons through', favors: ['graywatch'], effects: { food: 6, unrest: 10, defense: -3 } },
      { icon: '📜', label: 'Guarantee grain prices', detail: 'Split the difference', favors: ['bureau', 'verdant'], effects: { knowledge: 4, unrest: -10 } },
    ],
  },
  bureau: {
    faction: 'bureau',
    badge: 'Crisis — walkout',
    title: 'The Bureau seals the archives',
    text: 'Every clerk walked out. Nothing gets measured, filed, or approved.',
    penalty: { knowledge: -10 },
    penaltyText: 'archives sealed, knowledge −10',
    options: [
      { icon: '🤝', label: 'Restore their charter', detail: 'Give the Nine their standing', favors: ['bureau'], tag: 'concession', effects: { knowledge: -4, unrest: -20 } },
      { icon: '⚒️', label: 'Work around them', detail: 'The mills never needed forms', favors: ['loom'], effects: { materials: 6, unrest: 10, knowledge: -4 } },
      { icon: '🌿', label: 'Open mediation', detail: 'The Circle hosts the talks', favors: ['verdant', 'bureau'], effects: { food: 4, unrest: -10 } },
    ],
  },
  graywatch: {
    faction: 'graywatch',
    badge: 'Crisis — resignations',
    title: 'Graywatch captains quit',
    text: 'The border captains resigned in protest. Half the watchtowers are dark.',
    penalty: { defense: -8 },
    penaltyText: 'towers dark, defense −8',
    options: [
      { icon: '🤝', label: 'Fund the Watch properly', detail: 'Steel costs coin — pay it', favors: ['graywatch'], tag: 'concession', effects: { materials: -6, defense: 6, unrest: -20 } },
      { icon: '📜', label: 'Funding for oversight', detail: 'Coin for accountability', favors: ['bureau', 'graywatch'], effects: { knowledge: 4, unrest: -10 } },
      { icon: '🌾', label: 'Raise a citizens’ militia', detail: 'Everyone takes a shift', favors: ['verdant'], effects: { defense: 3, food: -4, unrest: 6 } },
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
    title: 'They want tribute',
    text: '{npc} wants a “goodwill shipment” of grain. Otherwise their patrols come closer.',
    comply: { icon: '📦', label: 'Pay it', detail: 'Grain is cheaper than war', favors: ['verdant'], tag: 'comply', effects: { food: -12, unrest: 2 } },
    refuse: { icon: '✊', label: 'Refuse', detail: 'Meridian pays no one', favors: ['graywatch'], tag: 'refuse', effects: {} },
    counter: { icon: '🤝', label: 'Offer a trade deal instead', detail: 'Turn extortion into commerce', favors: ['bureau', 'loom'], tag: 'counter', effects: { food: -6, materials: 8 } },
  },
  {
    id: 'border-survey',
    title: 'They dispute the border',
    text: '{npc} says our border stones sit one valley too far west — and offers to move them for us.',
    comply: { icon: '🗺️', label: 'Accept their line', detail: 'Lose a valley, keep the peace', favors: ['bureau'], tag: 'comply', effects: { food: -8, unrest: 3 } },
    refuse: { icon: '🚩', label: 'Hold the stones', detail: 'Not one stone moves', favors: ['graywatch'], tag: 'refuse', effects: {} },
    counter: { icon: '📜', label: 'Demand a joint survey', detail: 'Bury them in maps', favors: ['bureau'], tag: 'counter', effects: { knowledge: 8, unrest: 1 } },
  },
  {
    id: 'scholar-extradition',
    title: 'They want our guest back',
    text: 'A defector-engineer is hiding in our archives. {npc} wants them returned — notebooks included.',
    comply: { icon: '🚪', label: 'Hand them over', detail: 'Not worth a war', favors: [], tag: 'comply', effects: { knowledge: -6, unrest: 4 } },
    refuse: { icon: '🏛️', label: 'Grant asylum', detail: 'Meridian shelters minds', favors: ['bureau', 'graywatch'], tag: 'refuse', effects: { knowledge: 6 } },
    counter: { icon: '🤝', label: 'Send copies, keep the mind', detail: 'The notebooks, duplicated', favors: ['bureau'], tag: 'counter', effects: { knowledge: 4, unrest: 1 } },
  },
  {
    id: 'war-games',
    title: 'War games on our border',
    text: '{npc} is running “exercises” next to our frontier farms. The farmers can hear the drums.',
    comply: { icon: '🕊️', label: 'Ignore the drums', detail: 'Don’t take the bait', favors: ['verdant'], tag: 'comply', effects: { unrest: 4 } },
    refuse: { icon: '🛡️', label: 'Counter-mobilize', detail: 'Drums answer drums', favors: ['graywatch'], tag: 'refuse', effects: {} },
    counter: { icon: '🎪', label: 'Invite their officers to dinner', detail: 'Disarm them with a feast', favors: ['verdant', 'bureau'], tag: 'counter', effects: { food: -6, unrest: -4 } },
  },
  {
    id: 'toll-strait',
    title: 'They chained our trade strait',
    text: '{npc} put a chain across the strait our merchants use, plus a toll list. Not a modest list.',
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
    detail: 'Park the agenda, hear them out',
    favors: [faction],
    tag: 'concession',
    effects: { unrest: -12 },
  };
}
