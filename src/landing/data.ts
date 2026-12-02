export interface LevelSummary {
  n: number;
  name: string;
  motto: string;
  h: string;
  color: string;
  detail: string;
}

export const LANDING_ACCENT = '#F7CA23';

export const LANDING_SITUATIONS: string[] = [
  'HABIT',
  'FACT',
  'ABILITY',
  'REQUEST',
  'POSSESSION',
  'MANDATORY',
  'EVENT',
  'PLAN',
  'PROMISE',
  'NOW',
  'HAPPENING',
  'EXPERIENCE',
  'FLASHBACK',
  'ADVICE',
  'OPTION',
  'HOPE',
  'POSSIBILITY'
];

export const LANDING_LEVELS: LevelSummary[] = [
  {
    n: 1,
    name: 'Starter',
    motto: 'Speak Out',
    h: '210px',
    color: '#1F6F8B',
    detail: 'Tenses 1–3 · + only · Set 1 · 45 seconds · Subjects I, you, we and they'
  },
  {
    n: 2,
    name: 'Talker',
    motto: 'Speak Clear',
    h: '240px',
    color: '#C2410C',
    detail: 'Tenses 1–4 · + − ? · Sets 1–2 · 30 seconds · He, she and it come in, for s/es'
  },
  {
    n: 3,
    name: 'Speaker',
    motto: 'Speak Smart',
    h: '270px',
    color: '#6B3FA0',
    detail: 'Tenses 1–7 · + − ? ! · Sets 1–3 · 20 seconds'
  },
  {
    n: 4,
    name: 'Presenter',
    motto: 'Speak Strong',
    h: '300px',
    color: '#2E7D32',
    detail: 'Tenses 1–7 and modal verbs · Sets 1–4 · 15 seconds · No clue words'
  },
  {
    n: 5,
    name: 'Star Speaker',
    motto: 'Fluent Speaker',
    h: '330px',
    color: '#A3133F',
    detail: 'Sets 1–5 · 10 seconds · No clue words, no Help, two sentences a turn'
  }
];
