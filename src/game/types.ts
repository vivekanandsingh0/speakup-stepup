export type SentenceType = '+' | '-' | '?' | '!';
export type TimeLine = -1 | 0 | 1;
export type VerbForms = [string, string, string, string, string];

export type VerbTuple = [
  word: string,
  forms: VerbForms,
  particle: string,
  set: number,
  irregular: number,
  examples: string[],
  meanings: [string, string][],
  obj: string | null,
  pic: string
];

export interface Verb {
  w: string;
  f: VerbForms;
  p: string;
  set: number;
  irr: boolean;
  ex: string[];
  mean: [string, string][];
  obj: string | null;
  pic: string;
}

export interface Situation {
  c: string;
  t: number;
  tm: TimeLine;
  k: string;
  m: string;
  clue: string;
  ex: Record<SentenceType, string[]>;
}

export interface LevelConfig {
  n: string;
  m: string;
  c: string;
  tenses: number[];
  types: SentenceType[];
  sets: number[];
  limit: number;
  clue: number;
  help: number;
  two: number;
  subj: string[];
  can: string;
}

export interface CheckIssue {
  k: 'verb' | 'tense' | 'form' | 'type' | 'sense';
  msg: string;
}

export interface CheckParts {
  tense: number;
  form: number;
  type: number;
  sense: number;
}

export interface CheckResult {
  heard: string;
  found: boolean;
  score: number;
  parts: CheckParts;
  issues: CheckIssue[];
  tips: string[];
  word?: string;
  follow?: string;
  praise?: string[];
}

export interface TurnRecord {
  si: number;
  t: number;
  c: string;
  type: SentenceType;
  v: string;
  set: number;
  prep: number | null;
  over: boolean;
  lv: number | null;
  said: string;
  follow: string;
  score: number;
  base: number | null;
  auto: number | null;
  help: boolean;
  pace: boolean;
  tags: string[];
  fb: string;
  at: string;
  day: string;
}

export interface PlayerState {
  name: string;
  key?: string;
  lv: number | null;
  note: string;
  turns: TurnRecord[];
}

export interface CardInPlay {
  si: number;
  type: SentenceType;
  vi: number;
  subj: string;
  start: number;
  prep: number | null;
  said: string;
  follow: string;
  step: number;
  res: CheckResult | null;
  score: number | null;
  tags: string[];
  rev: boolean;
  hint: boolean;
  help: boolean;
  retried: boolean;
  typing?: boolean;
  alts?: string[] | null;
}

export interface GameState {
  gid: string;
  started: string;
  at?: string;
  cur: number;
  card: CardInPlay | null;
  pile: number[] | null;
  pileMat: number | null;
  vp: Record<number, number[]>;
  cps: Record<string, [number, SentenceType][]>;
  done: boolean;
  mode: 'level' | 'custom';
  solo: boolean;
  turnsEach: number;
  limit: number;
  tenses: number[];
  types: SentenceType[];
  mat: number;
  players: PlayerState[];
}

export interface ArchivedGame {
  gid: string;
  at: string;
  started: string;
  mode: 'level' | 'custom';
  solo: boolean;
  turnsEach: number;
  limit: number;
  players: Array<{
    name: string;
    key: string;
    lv: number | null;
    note: string;
    turns: TurnRecord[];
  }>;
}

export interface AppStore {
  name: string;
  lang: string;
  sound: boolean;
  pace: boolean;
  bonus: boolean;
  games: ArchivedGame[];
  game: GameState | null;
  lper: 'week' | 'all';
  lk: string | null;
  lflt: number;
  cs: number;
  cv: number;
  sp: number;
  sel: number | null;
  soloTurns: number;
}

export interface SetupDraft {
  mode: 'level' | 'custom';
  rows: Array<{ name: string; lv: number; man?: boolean }>;
  names: string;
  turns: number;
  limit: number;
  tenses: number[];
  types: SentenceType[];
  mat: number;
}

export type ViewName = 'play' | 'chart' | 'scores' | 'leaders';
export type ScreenName = 'home' | 'resume' | 'play' | 'pass' | 'done' | 'settings' | 'setup';

export interface CertRequest {
  key: string;
  L: number;
}

export interface CertOpts {
  L: number;
  key: string;
  n: string;
  m: string;
  c: string;
  can: string;
  name: string;
  date: string;
  no: string;
  stats: string;
}
