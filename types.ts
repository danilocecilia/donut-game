
export enum GameState {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  GAMEOVER = 'GAMEOVER',
  MASHING = 'MASHING',
}

export interface ScoreEntry {
  name: string;
  score: number;
  date: number;
}

// Words categorized by difficulty for scaling
export const CALORIE_POOL = {
  EASY: ["GULP", "LARD", "SLOP", "OOZE", "LUMP", "GUT", "CHEW", "FEED", "FAT", "EAT"],
  MEDIUM: ["MOIST", "SYRUP", "CREAM", "FLESH", "SUGAR", "GREASE", "GUMMY", "YUMMY", "GLAZE", "CHUNK", "BELLY", "OBEY"],
  HARD: ["VORTEX", "CONSUME", "SWALLOW", "FATTY", "LIVER", "BLUBBER", "DIABETES", "PANCREAS", "INSULIN", "VISCERAL"],
  EXTREME: ["ARTERIES", "CHOLESTEROL", "CARCINOGEN", "GLUTTONOUS", "TERMINATION", "PROTOCOL", "SUFFOCATE", "DISGUSTING"]
};

export const CALORIE_CODES = [
  ...CALORIE_POOL.EASY,
  ...CALORIE_POOL.MEDIUM,
  ...CALORIE_POOL.HARD,
  ...CALORIE_POOL.EXTREME
];

export const COMMENTARY_LEVELS = [
  { threshold: 0, text: "INITIATING DIGESTION..." },
  { threshold: 10, text: "SUGAR RUSH DETECTED!" },
  { threshold: 25, text: "BLOAT STATUS: CRITICAL" },
  { threshold: 50, text: "LIVER FAILURE IMMINENT!" },
  { threshold: 75, text: "GOD IS A GLAZED TWIST" },
  { threshold: 100, text: "ASCENDED DOUGH-BEING" },
];
