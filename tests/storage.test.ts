import { describe, expect, it } from 'vitest';
import { agg, certNo, lvProg, streak } from '../src/game/engine/storage';
import type { ArchivedGame } from '../src/game/types';

describe('storage and leaderboard aggregation', () => {
  it('computes deterministic certificate numbers', () => {
    expect(certNo('ashish', 1)).toMatch(/^SU-1-[A-Z0-9]+$/);
    expect(certNo('ashish', 1)).toBe(certNo('ashish', 1));
  });

  it('aggregates scores and accuracy for all-time leaderboard', () => {
    const games: ArchivedGame[] = [
      {
        gid: 'g1',
        at: '2026-12-01T10:00:00.000Z',
        started: '2026-12-01T09:55:00.000Z',
        mode: 'level',
        solo: true,
        turnsEach: 2,
        limit: 45,
        players: [
          {
            name: 'Asha',
            key: 'asha',
            lv: 1,
            note: '',
            turns: [
              {
                si: 0,
                t: 1,
                c: 'HABIT',
                type: '+',
                v: 'walk',
                set: 1,
                prep: 10,
                over: false,
                lv: 1,
                said: 'I walk every day.',
                follow: '',
                score: 10,
                base: 10,
                auto: 10,
                help: false,
                pace: false,
                tags: [],
                fb: '',
                at: '2026-12-01T10:00:00.000Z',
                day: '2026-12-01'
              },
              {
                si: 6,
                t: 2,
                c: 'EVENT',
                type: '+',
                v: 'go',
                set: 1,
                prep: 12,
                over: false,
                lv: 1,
                said: 'I went home.',
                follow: '',
                score: 8,
                base: 8,
                auto: 8,
                help: false,
                pace: false,
                tags: [],
                fb: '',
                at: '2026-12-01T10:01:00.000Z',
                day: '2026-12-01'
              }
            ]
          }
        ]
      }
    ];
    const rows = agg(games, 'all');
    expect(rows).toHaveLength(1);
    expect(rows[0].pts).toBe(18);
    expect(rows[0].acc).toBe(90);
    expect(rows[0].n).toBe(2);
    expect(lvProg(undefined, 1).n).toBe(0);
    expect(streak(new Set())).toBe(0);
  });
});
