import { CLEAR, LV, LVN, sym, tnum } from '../data/levels';
import { SITS } from '../data/situations';
import type { AppStore, ArchivedGame, GameState, PlayerState } from '../types';
import { fmtDay, localDay, pkey } from './utils';

export const KEY = 'speakup-stepup-v2';

export const store: AppStore = Object.assign(
  {
    name: '',
    lang: 'en-IN',
    sound: true,
    pace: false,
    bonus: false,
    games: [],
    game: null,
    lper: 'week' as const,
    lk: null,
    lflt: 0,
    cs: 1,
    cv: 0,
    sp: 0,
    sel: null,
    soloTurns: 12
  },
  (() => {
    try {
      if (typeof localStorage === 'undefined') return {};
      return JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    } catch {
      return {};
    }
  })()
);

export const save = (): void => {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(KEY, JSON.stringify(store));
    }
  } catch {
    // ignore storage quota errors
  }
};

export function gameBody(g: GameState): ArchivedGame {
  return JSON.parse(
    JSON.stringify({
      gid: g.gid,
      at: new Date().toISOString(),
      started: g.started,
      mode: g.mode,
      solo: !!g.solo,
      turnsEach: g.turnsEach,
      limit: g.limit,
      players: g.players.map(p => ({
        name: p.name,
        key: pkey(p.name),
        lv: p.lv || null,
        note: p.note || '',
        turns: p.turns
      }))
    })
  );
}

export function archive(g: GameState): void {
  const b = gameBody(g);
  const i = store.games.findIndex(x => x.gid === b.gid);
  if (i >= 0) store.games[i] = b;
  else store.games.push(b);
  if (store.games.length > 300) store.games.splice(0, store.games.length - 300);
}

export function allGames(currentGame: GameState | null): Array<ArchivedGame | GameState> {
  const M = new Map<string, ArchivedGame>();
  for (const g of store.games) M.set(g.gid, g);
  if (currentGame && currentGame.gid) M.set(currentGame.gid, gameBody(currentGame));
  return [...M.values()];
}

export interface LevelTurnSummary {
  s: number;
  h: boolean;
  at: string;
  day: string;
}

export interface LevelHistoryRecord {
  key: string;
  name: string;
  by: Record<number, LevelTurnSummary[]>;
  lastLv: number | null;
  lastAt: string;
  cleared: Record<number, { day: string; at: string; avg: number }>;
}

export function lvHist(currentGame: GameState | null): Map<string, LevelHistoryRecord> {
  const M = new Map<string, LevelHistoryRecord>();
  for (const g of allGames(currentGame)) {
    for (const p of Array.isArray(g.players) ? g.players : []) {
      const key = pkey(p.key || p.name);
      if (!key) continue;
      let r = M.get(key);
      if (!r) {
        r = { key, name: String(p.name || key), by: {}, lastLv: null, lastAt: '', cleared: {} };
        M.set(key, r);
      }
      for (const t of Array.isArray(p.turns) ? p.turns : []) {
        const L = +t.lv!;
        if (!(L >= 1 && L <= 5)) continue;
        const at = String(t.at || '');
        (r.by[L] = r.by[L] || []).push({
          s: Math.max(0, Math.min(10, +t.score || 0)),
          h: !!t.help,
          at,
          day: String(t.day || at.slice(0, 10))
        });
        if (at >= r.lastAt) {
          r.lastAt = at;
          r.lastLv = L;
          r.name = String(p.name || key);
        }
      }
    }
  }
  for (const r of M.values()) {
    for (const L of LVN) {
      const a = (r.by[L] || []).sort((x, y) => (x.at < y.at ? -1 : x.at > y.at ? 1 : 0));
      for (let i = CLEAR.turns - 1; i < a.length; i++) {
        const w = a.slice(i - CLEAR.turns + 1, i + 1);
        const avg = w.reduce((s, x) => s + x.s, 0) / w.length;
        if (avg >= CLEAR.avg && w.filter(x => x.h).length <= CLEAR.helps) {
          r.cleared[L] = { day: a[i].day, at: a[i].at, avg: Math.round(avg * 10) / 10 };
          break;
        }
      }
    }
  }
  return M;
}

export function lvProg(r: LevelHistoryRecord | undefined, L: number) {
  const all = (r && r.by[L]) || [];
  const a = all.slice(-CLEAR.turns);
  const n = a.length;
  const l10 = all.slice(-CLEAR.dropTurns);
  return {
    n,
    avg: n ? a.reduce((s, x) => s + x.s, 0) / n : 0,
    h: a.filter(x => x.h).length,
    n10: l10.length,
    a10: l10.length ? l10.reduce((s, x) => s + x.s, 0) / l10.length : null
  };
}

export function suggestLv(name: string, currentGame: GameState | null, H?: Map<string, LevelHistoryRecord>): number {
  const r = (H || lvHist(currentGame)).get(pkey(name));
  if (!r) return 1;
  const mc = Math.max(0, ...Object.keys(r.cleared).map(Number));
  return Math.min(5, Math.max(r.lastLv || 1, mc + 1));
}

export const certNo = (key: string, L: number): string =>
  'SU-' +
  L +
  '-' +
  [...String(key)]
    .reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7)
    .toString(36)
    .toUpperCase()
    .slice(-5);

export const total = (p: { turns: Array<{ score: number }> }): number =>
  p.turns.reduce((a, t) => a + (+t.score || 0), 0);

export function weekStart(): string {
  const n = new Date();
  return localDay(new Date(n.getTime() - ((n.getDay() + 6) % 7) * 864e5));
}

export function streak(days: Set<string>): number {
  let d = new Date();
  let c = 0;
  if (!days.has(localDay(d))) d = new Date(d.getTime() - 864e5);
  while (days.has(localDay(d))) {
    c++;
    d = new Date(d.getTime() - 864e5);
  }
  return c;
}

export interface LeaderEntry {
  key: string;
  name: string;
  pts: number;
  n: number;
  verbs: Set<string>;
  days: Set<string>;
  pt: Record<number, [number, number]>;
  tens: number;
  inTime: number;
  helps: number;
  last: string;
  acc: number;
  streak: number;
}

export function agg(games: Array<ArchivedGame | GameState>, period: 'week' | 'all'): LeaderEntry[] {
  const wk = weekStart();
  const M = new Map<string, Omit<LeaderEntry, 'acc' | 'streak'>>();
  for (const g of games) {
    for (const p of Array.isArray(g.players) ? g.players : []) {
      const key = pkey(p.key || p.name);
      if (!key) continue;
      let r = M.get(key);
      if (!r) {
        r = {
          key,
          name: String(p.name || key),
          pts: 0,
          n: 0,
          verbs: new Set(),
          days: new Set(),
          pt: {},
          tens: 0,
          inTime: 0,
          helps: 0,
          last: ''
        };
        M.set(key, r);
      }
      for (const t of Array.isArray(p.turns) ? p.turns : []) {
        const sc = Math.max(0, Math.min(10, Math.round(+t.score || 0)));
        const at = String(t.at || '');
        const tn = +t.t || (SITS[t.si] || {}).t;
        if (t.day) r.days.add(String(t.day));
        if (at > r.last) {
          r.last = at;
          r.name = String(p.name || key);
        }
        if (period === 'week' && !(t.day && String(t.day) >= wk)) continue;
        r.pts += sc;
        r.n++;
        r.verbs.add(String(t.v));
        if (tn) {
          r.pt[tn] = r.pt[tn] || [0, 0];
          r.pt[tn][0] += sc;
          r.pt[tn][1]++;
        }
        if (sc === 10) r.tens++;
        if (!t.over) r.inTime++;
        if (t.help) r.helps++;
      }
    }
  }
  return [...M.values()]
    .filter(r => r.n > 0)
    .map(r => Object.assign(r, { acc: Math.round((r.pts / (r.n * 10)) * 100), streak: streak(r.days) }))
    .sort((a, b) => b.pts - a.pts || b.acc - a.acc);
}

export function sheetGame(currentGame: GameState | null): GameState | ArchivedGame | null {
  if (currentGame) return currentGame;
  const g = store.games[store.games.length - 1];
  return g || null;
}

export function sheetText(currentGame: GameState | null): string {
  const g = sheetGame(currentGame);
  if (!g) return '';
  return (g.players as PlayerState[])
    .map(p =>
      [
        `Speak Up Step Up score sheet: ${p.name}${p.lv ? ` (Step ${p.lv}: ${LV[p.lv].n})` : ''}`,
        ...p.turns.map(
          (t, i) =>
            `${i + 1}. Tense ${tnum(t.t)}, ${t.c}, ${sym(t.type)}, ${t.v}, prep ${t.over ? '>' : '<'} ${t.prep}s, score ${t.score}/10${t.help ? ' (Help used, −2)' : ''}${t.said ? `, said: "${t.said}"` : ''}`
        ),
        `Total: ${total(p)} / ${p.turns.length * 10}`,
        p.note ? `Feedback: ${p.note}` : ''
      ]
        .filter(Boolean)
        .join('\n')
    )
    .join('\n\n');
}

export { fmtDay };
