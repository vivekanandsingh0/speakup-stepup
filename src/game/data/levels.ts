import type { LevelConfig, SentenceType } from '../types';

export const LV: Record<number, LevelConfig> = {
  1: {
    n: 'Starter',
    m: 'Speak Out',
    c: '#1f6f8b',
    tenses: [1, 2, 3],
    types: ['+'],
    sets: [1],
    limit: 45,
    clue: 1,
    help: 1,
    two: 0,
    subj: ['I', 'You', 'We', 'They'],
    can: 'Speaks clear statements in the present, past and future with everyday verbs.'
  },
  2: {
    n: 'Talker',
    m: 'Speak Clear',
    c: '#c2410c',
    tenses: [1, 2, 3, 4],
    types: ['+', '-', '?'],
    sets: [1, 2],
    limit: 30,
    clue: 1,
    help: 1,
    two: 0,
    subj: ['I', 'You', 'She', 'He', 'We', 'They'],
    can: 'Makes statements, negatives and questions in four tenses, with s/es on he, she and it.'
  },
  3: {
    n: 'Speaker',
    m: 'Speak Smart',
    c: '#6b3fa0',
    tenses: [1, 2, 3, 4, 5, 6, 7],
    types: ['+', '-', '?', '!'],
    sets: [1, 2, 3],
    limit: 20,
    clue: 1,
    help: 1,
    two: 0,
    subj: ['I', 'You', 'She', 'He', 'We', 'They'],
    can: 'Uses all seven tenses in all four kinds of sentence with 120 common verbs.'
  },
  4: {
    n: 'Presenter',
    m: 'Speak Strong',
    c: '#2e7d32',
    tenses: [1, 2, 3, 4, 5, 6, 7, 8],
    types: ['+', '-', '?', '!'],
    sets: [1, 2, 3, 4],
    limit: 15,
    clue: 0,
    help: 1,
    two: 0,
    subj: ['I', 'You', 'She', 'He', 'We', 'They'],
    can: 'Adds modal verbs for advice, options, hopes and possibilities, with 160 verbs and 15 seconds to think.'
  },
  5: {
    n: 'Star Speaker',
    m: 'Fluent Speaker',
    c: '#a3133f',
    tenses: [1, 2, 3, 4, 5, 6, 7, 8],
    types: ['+', '-', '?', '!'],
    sets: [1, 2, 3, 4, 5],
    limit: 10,
    clue: 0,
    help: 0,
    two: 1,
    subj: ['I', 'You', 'She', 'He', 'We', 'They'],
    can: 'Speaks in every tense and mood with 200 verbs, phrasal verbs included, in 10 seconds and without help.'
  }
};

export const LVN = [1, 2, 3, 4, 5] as const;
export const CLEAR = { turns: 20, avg: 8, helps: 2, drop: 5, dropTurns: 10 } as const;

export const MATN: Record<number, string> = {
  1: 'Everyday essentials',
  2: 'Daily life, home and money',
  3: 'Talking, thinking and learning',
  4: 'Moving, senses and action',
  5: 'Phrasal verbs (bonus set)'
};

export const TY: Record<SentenceType, string> = {
  '+': 'Statement',
  '-': 'Negative',
  '?': 'Question',
  '!': 'Expression'
};

export const sym = (t: string): string => (t === '-' ? '−' : t);

export const TN: Record<string, string> = {
  '-1': 'Past',
  '0': 'Present',
  '1': 'Future'
};

export const TCOL: Record<string, string> = {
  '-1': 'var(--past)',
  '0': 'var(--present)',
  '1': 'var(--future)'
};

export const tnum = (t: number): string => (t === 8 ? '+' : String(t));
export const TALL = [1, 2, 3, 4, 5, 6, 7, 8];

export const TAGS = [
  'Right tense',
  'Wrong tense',
  'Verb form',
  's/es',
  'Helper verb',
  'Word order',
  'Pronunciation',
  'Great!'
];

export const lvRange = (a: number[]): string => (a.length > 1 ? `${a[0]}–${a[a.length - 1]}` : String(a[0]));

export const stepSum = (L: number): string => {
  const x = LV[L];
  return `Tenses ${lvRange(x.tenses.filter(t => t < 8))}${x.tenses.includes(8) ? ' + modals' : ''} · ${x.types.map(sym).join(' ')} · ${x.limit} s`;
};

export const lvSum = (L: number): string => {
  const x = LV[L];
  return `tenses ${lvRange(x.tenses.filter(t => t < 8))}${x.tenses.includes(8) ? ' + modals' : ''} · ${x.types.map(sym).join(' ')} · verb set${x.sets.length > 1 ? 's' : ''} ${lvRange(x.sets)} · ${x.limit} s${x.clue ? '' : ' · no clue words'}${x.help ? '' : ' · no Help'}${x.two ? ' · two sentences' : ''}`;
};
