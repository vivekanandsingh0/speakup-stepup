import type { CheckIssue, CheckResult, SentenceType, Situation, VerbForms } from '../types';

/* Speak Up Step Up — answer engine for situation cards (pure functions, no DOM) */

export interface VerbInput {
  w: string;
  f: VerbForms;
  p: string;
}

export interface TenseInfo {
  n: string;
  tm: -1 | 0 | 1;
  a: string;
  u: string[];
  d: string;
  f: [string, string, string];
}

type Token = string[];
type FormKey = 'v1' | 's' | 'v2' | 'v3' | 'ing';
type SpecFormKey = FormKey | 'v1s';

interface FrameResult {
  chainToks: Token[];
  front: Token | null;
  q: boolean | 'wh';
  wh: boolean;
  exclaim: boolean;
  not: boolean;
  never: boolean;
  subj: Token[];
  start: number;
}

interface ReadingCandidate extends FrameResult {
  chain: string;
  first: string | null;
  form: FormKey | 'x';
  word: string;
  i: number;
  ntok: number;
  person?: '1s' | '3s' | 'pl' | null;
  tenseOK: boolean;
  formOK: boolean;
  alt?: boolean;
  imperative?: boolean;
  rawQ?: boolean;
  rawEx?: boolean;
  emph?: boolean;
}

interface ScoredReading extends ReadingCandidate {
  parts: { tense: number; form: number; type: number; sense: number };
  issues: CheckIssue[];
  tips: string[];
  score: number;
}

interface SpecRule {
  all?: [string, SpecFormKey][];
  aff?: [string, SpecFormKey][];
  nq?: [string, SpecFormKey][];
  neg?: [string, SpecFormKey][];
  q?: [string, SpecFormKey][];
  alt?: [string, SpecFormKey][];
  tip?: string;
}

const W = (s: string): Set<string> => new Set(s.split(' '));

const AUX = W('am is are was were be been being have has had do does did will shall would can could should may might must');
const ADV = W(
  'always already just also still often usually sometimes ever really recently generally rarely seldom hardly definitely probably surely finally even only actually soon certainly regularly mostly simply quickly slowly again all both please kindly kindly truly honestly'
);
const WH = W('what where when why how who whom whose which');
const INTJ = W('oh wow so ah aha oho hey yay ooh oops hurray hooray arre really great look well yes alas o');
const EMPH = W('really simply such promise definitely so');
const P1 = W('i');
const PL = W('you we they these those people children kids men women both us');
const P3 = W(
  'he she it this that everyone everybody someone somebody nobody anyone anybody everything something nothing mum dad mom papa mother father brother sister boss teacher friend baby'
);
const FN: Record<SpecFormKey, string> = {
  v1: '1st form (V1)',
  s: 's/es form',
  v2: '2nd form (V2)',
  v3: '3rd form (V3)',
  ing: 'V1 + ing',
  v1s: '1st form or s/es form'
};

export function tokenize(text: string): Token[] {
  let s = String(text || '')
    .toLowerCase()
    .replace(/[‘’ʼ`´]/g, "'");
  s = s.replace(/[^a-z0-9' ]+/g, ' ');
  const out: Token[] = [];
  for (const w of s.split(/\s+/).filter(Boolean)) {
    let m: RegExpMatchArray | null;
    if (w === "won't") { out.push(['will'], ['not']); continue; }
    if (w === "can't" || w === 'cannot') { out.push(['can'], ['not']); continue; }
    if (w === "shan't") { out.push(['shall'], ['not']); continue; }
    if (w === "ain't") { out.push(['am', 'is', 'are', 'have', 'has'], ['not']); continue; }
    if (w === 'gonna') { out.push(['going'], ['to']); continue; }
    if (w === 'wanna') { out.push(['want'], ['to']); continue; }
    if (w === 'gotta') { out.push(['got'], ['to']); continue; }
    if (w === "let's") { out.push(['let'], ['us']); continue; }
    if ((m = w.match(/^(\w+)n't$/))) { out.push([m[1]], ['not']); continue; }
    if ((m = w.match(/^(\w+)'m$/))) { out.push([m[1]], ['am']); continue; }
    if ((m = w.match(/^(\w+)'re$/))) { out.push([m[1]], ['are']); continue; }
    if ((m = w.match(/^(\w+)'ve$/))) { out.push([m[1]], ['have']); continue; }
    if ((m = w.match(/^(\w+)'ll$/))) { out.push([m[1]], ['will']); continue; }
    if ((m = w.match(/^(\w+)'d$/))) { out.push([m[1]], ['had', 'would']); continue; }
    if ((m = w.match(/^(\w+)'s$/))) { out.push([m[1]], ['is', 'has', "'s"]); continue; }
    out.push([w.replace(/'/g, '')]);
  }
  return out;
}

const inS = (t: Token, set: Set<string>): boolean => t.some(w => set.has(w));
const isW = (t: Token, w: string): boolean => t.includes(w);

const KEYS: FormKey[] = ['v1', 's', 'v2', 'v3', 'ing'];

function formsAt(tok: Token, f: string[]): FormKey[] {
  const r: FormKey[] = [];
  KEYS.forEach((k, i) => {
    if (tok.includes(f[i])) r.push(k);
  });
  return r;
}

function badForm(tok: Token, f: string[]): boolean {
  const v = f[0];
  const w = tok[0];
  if (!w || f.includes(w) || w.length < 3) return false;
  const stems = new Set([v, v.replace(/e$/, ''), v + v.slice(-1), v.replace(/y$/, 'i')]);
  for (const st of stems) {
    for (const suf of ['ed', 'd', 'en', 's', 'es', 't', 'ing']) {
      if (w === st + suf) return true;
    }
  }
  return false;
}

function particleOK(toks: Token[], i: number, parts: string[]): boolean {
  if (!parts.length) return true;
  let j = i + 1;
  for (const p of parts) {
    let found = false;
    for (; j < Math.min(toks.length, i + 7); j++) {
      if (isW(toks[j], p)) {
        found = true;
        j++;
        break;
      }
    }
    if (!found) return false;
  }
  return true;
}

export function personOf(subj: Token[]): '1s' | '3s' | 'pl' | null {
  if (!subj.length) return null;
  if (subj.some(t => isW(t, 'and'))) return 'pl';
  for (let i = subj.length - 1; i >= 0; i--) {
    const t = subj[i];
    if (inS(t, P1)) return '1s';
    if (inS(t, PL)) return 'pl';
    if (inS(t, P3)) return '3s';
  }
  const last = subj[subj.length - 1][0];
  if (/^(fish|sheep|police|staff|team|family)$/.test(last)) return null;
  if (/(ss|us|is|ics)$/.test(last)) return '3s';
  if (/s$/.test(last)) return 'pl';
  return '3s';
}

function pronounWord(subj: Token[]): string {
  const w = subj.map(t => t[0]).filter(x => x !== 'not');
  let p = w.slice(-2).join(' ');
  if (w.length === 1 && w[0] === 'i') p = 'I';
  return p || 'this subject';
}

function frame(toks: Token[], i: number): FrameResult {
  let j = i - 1;
  const chain: number[] = [];
  let not = false;
  let never = false;
  while (j >= 0) {
    const t = toks[j];
    if (isW(t, 'not')) { not = true; j--; continue; }
    if (isW(t, 'never')) { never = true; j--; continue; }
    if (inS(t, ADV) && !inS(t, AUX)) { j--; continue; }
    if (isW(t, 'to') && j >= 1 && (isW(toks[j - 1], 'going') || inS(toks[j - 1], W('have has had')))) {
      chain.unshift(j);
      j--;
      continue;
    }
    if (isW(t, 'going') && chain.length && isW(toks[chain[0]], 'to')) {
      chain.unshift(j);
      j--;
      continue;
    }
    if (inS(t, AUX)) {
      chain.unshift(j);
      j--;
      continue;
    }
    break;
  }
  const start = j + 1;
  let k = 0;
  let exclaim = false;
  let wh = false;
  while (k < start) {
    const t = toks[k];
    if (isW(t, 'what') && toks[k + 1] && (isW(toks[k + 1], 'a') || isW(toks[k + 1], 'an'))) {
      exclaim = true;
      k += 2;
      continue;
    }
    if (inS(t, INTJ) && !(isW(t, 'so') && k > 0 && !exclaim)) {
      exclaim = true;
      k++;
      continue;
    }
    if (isW(t, 'please') || isW(t, 'kindly')) {
      k++;
      continue;
    }
    break;
  }
  if (k < start && inS(toks[k], WH)) {
    wh = true;
    k++;
  }
  let q: boolean | 'wh' = false;
  let front: Token | null = null;
  let subj: Token[];
  if (k < start && inS(toks[k], AUX) && start - k >= 2) {
    q = true;
    front = toks[k];
    subj = toks.slice(k + 1, start).filter(t => {
      if (isW(t, 'not')) {
        not = true;
        return false;
      }
      return !(isW(t, 'please') || isW(t, 'kindly'));
    });
  } else {
    subj = toks.slice(k, start).filter(t => !(isW(t, 'please') || isW(t, 'kindly')));
    if (wh && !subj.length) q = 'wh';
  }
  if (!subj.length && toks.slice(0, start).some(t => isW(t, 'not'))) not = true;
  return { chainToks: chain.map(x => toks[x]), front, q, wh, exclaim, not, never, subj, start };
}

function expand(alts: Token[]): string[][] {
  let combos: string[][] = [[]];
  for (const t of alts) {
    const opts = t.filter(w => AUX.has(w) || w === 'to' || w === 'going');
    const next: string[][] = [];
    for (const c of combos) {
      for (const o of opts.length ? opts : t) next.push([...c, o]);
    }
    combos = next.slice(0, 24);
  }
  return combos;
}

const SPEC: Record<string, SpecRule> = {
  simple: { aff: [['', 'v1s'], ['do', 'v1'], ['does', 'v1']], nq: [['do', 'v1'], ['does', 'v1']] },
  can: { all: [['can', 'v1']] },
  request: { aff: [['', 'v1'], ['do', 'v1']], nq: [['do', 'v1'], ['can', 'v1'], ['could', 'v1'], ['will', 'v1'], ['would', 'v1']] },
  must: { all: [['must', 'v1'], ['have to', 'v1'], ['has to', 'v1'], ['do have to', 'v1'], ['does have to', 'v1']] },
  past: { aff: [['', 'v2'], ['did', 'v1']], nq: [['did', 'v1']] },
  goingto: { all: [['am going to', 'v1'], ['is going to', 'v1'], ['are going to', 'v1']], alt: [['will', 'v1'], ['shall', 'v1']], tip: 'Tip: for a PLAN, “going to” sounds more natural than will.' },
  will: { all: [['will', 'v1'], ['shall', 'v1']], alt: [['am going to', 'v1'], ['is going to', 'v1'], ['are going to', 'v1']], tip: 'Tip: a PROMISE usually takes will.' },
  prog: { all: [['am', 'ing'], ['is', 'ing'], ['are', 'ing']] },
  pastprog: { all: [['was', 'ing'], ['were', 'ing']] },
  perfect: { all: [['has', 'v3'], ['have', 'v3']] },
  pastperf: { all: [['had', 'v3']] },
  should: { all: [['should', 'v1']] },
  option: { all: [['could', 'v1']], neg: [['do have to', 'v1'], ['does have to', 'v1']] },
  might: { all: [['might', 'v1'], ['may', 'v1']], q: [['could', 'v1']] }
};

const USED: Record<string, string> = {
  '|v1': 'present indefinite',
  '|s': 'present indefinite',
  'do|v1': 'present indefinite',
  'does|v1': 'present indefinite',
  '|v2': 'past simple',
  'did|v1': 'past simple',
  'am|ing': 'present progressive',
  'is|ing': 'present progressive',
  'are|ing': 'present progressive',
  'was|ing': 'past progressive',
  'were|ing': 'past progressive',
  'has|v3': 'present perfect',
  'have|v3': 'present perfect',
  'had|v3': 'past perfect',
  'will|v1': 'future with will',
  'shall|v1': 'future with will',
  'am going to|v1': 'future with going to',
  'is going to|v1': 'future with going to',
  'are going to|v1': 'future with going to',
  'can|v1': 'can (ability)',
  'could|v1': 'could',
  'should|v1': 'should (advice)',
  'may|v1': 'may',
  'might|v1': 'might',
  'must|v1': 'must',
  'have to|v1': 'have to',
  'has to|v1': 'has to',
  'would|v1': 'would',
  'will be|ing': 'future progressive',
  'will have|v3': 'future perfect',
  'has been|ing': 'present perfect progressive',
  'have been|ing': 'present perfect progressive',
  'had been|ing': 'past perfect progressive'
};

function agreement(
  first: string | null,
  person: '1s' | '3s' | 'pl' | null,
  form: string,
  f: string[],
  subj: Token[],
  chainStr: string
): { msg: string; want: string; got: string } | null {
  if (!person) return null;
  const pr = pronounWord(subj);
  const say = (wantW: string, gotW: string) => ({
    msg: `With “${pr}”, say “${wantW}”, not “${gotW}”.`,
    want: wantW,
    got: gotW
  });
  if (!first) {
    if (form === 's' && person !== '3s') return say(f[0], f[1]);
    if (form === 'v1' && person === '3s' && f[0] !== f[1]) return say(f[1], f[0]);
    return null;
  }
  const tblMap: Record<string, Partial<Record<'1s' | '3s' | 'pl', string>>> = {
    do: { '3s': 'does' },
    does: { '1s': 'do', pl: 'do' },
    am: { '3s': 'is', pl: 'are' },
    is: { '1s': 'am', pl: 'are' },
    are: { '1s': 'am', '3s': 'is' },
    was: { pl: 'were' },
    were: { '1s': 'was', '3s': 'was' },
    has: { '1s': 'have', pl: 'have' },
    have: { '3s': 'has' }
  };
  const tbl = tblMap[first];
  if (chainStr === 'do have to' || chainStr === 'does have to') {
    return tbl && tbl[person] ? say(tbl[person]!, first) : null;
  }
  if (tbl && tbl[person]) return say(tbl[person]!, first);
  return null;
}

function want(formKey: SpecFormKey, f: string[], person: '1s' | '3s' | 'pl' | null): string {
  if (formKey === 'v1s') return person === '3s' ? f[1] : f[0];
  return f[KEYS.indexOf(formKey)];
}

const formFits = (formKey: SpecFormKey, form: string): boolean =>
  formKey === 'v1s' ? form === 'v1' || form === 's' : form === formKey;

export const TENSES: Record<number, TenseInfo> = {
  1: { n: 'Present indefinite', tm: 0, a: 'Simple', u: ['HABIT', 'FACT', 'ABILITY', 'REQUEST', 'POSSESSION', 'MANDATORY'], d: 'What is regular or always true, what you can do or own, polite requests and rules.', f: ['V1 / V-s·es', 'don’t / doesn’t + V1', 'Do / Does + subject + V1 …?'] },
  2: { n: 'Past simple', tm: -1, a: 'Simple', u: ['EVENT'], d: 'A finished event at a time in the past.', f: ['V2', 'didn’t + V1', 'Did + subject + V1 …?'] },
  3: { n: 'Future', tm: 1, a: 'Simple', u: ['PLAN', 'PROMISE'], d: 'Plans, promises and decisions about later.', f: ['will + V1, or am / is / are going to + V1', 'won’t + V1, or not going to + V1', 'Will + subject + V1 …?'] },
  4: { n: 'Present progressive', tm: 0, a: 'Progressive', u: ['NOW'], d: 'Happening right now.', f: ['am / is / are + V-ing', 'am / is / are + not + V-ing', 'Am / Is / Are + subject + V-ing …?'] },
  5: { n: 'Past progressive', tm: -1, a: 'Progressive', u: ['HAPPENING'], d: 'Something in progress at a past moment, often cut by another action.', f: ['was / were + V-ing', 'was / were + not + V-ing', 'Was / Were + subject + V-ing …?'] },
  6: { n: 'Present perfect', tm: 0, a: 'Perfect', u: ['EXPERIENCE'], d: 'Done, and it matters now. The exact time is not said.', f: ['has / have + V3', 'hasn’t / haven’t + V3', 'Has / Have + subject + V3 …?'] },
  7: { n: 'Past perfect', tm: -1, a: 'Perfect', u: ['FLASHBACK'], d: 'A flashback: the earlier of two past actions.', f: ['had + V3', 'had not + V3', 'Had + subject + V3 …?'] },
  8: { n: 'Modal verbs', tm: 1, a: 'Mood', u: ['ADVICE', 'OPTION', 'HOPE', 'POSSIBILITY'], d: 'Moods: giving advice, offering a choice, hoping, or saying what may happen.', f: ['should / could / may / might + V1', 'shouldn’t / might not + V1', 'Should / Could / Might + subject + V1 …?'] }
};

export const PATTERNS: Record<string, [string, string, string]> = {
  can: ['can + V1', 'can’t + V1', 'Can + subject + V1 …?'],
  request: ['Please + V1 …', 'Please don’t + V1 …', 'Can / Could you + V1 …?'],
  possess: ['have / has …', 'don’t / doesn’t have …', 'Do / Does + subject + have …?'],
  must: ['must / have to / has to + V1', 'mustn’t + V1, or don’t / doesn’t have to + V1', 'Must / Do / Does + subject (have to) + V1 …?'],
  goingto: ['am / is / are going to + V1', 'am / is / are not going to + V1', 'Am / Is / Are + subject + going to + V1 …?'],
  will: ['will + V1', 'won’t + V1', 'Will + subject + V1 …?'],
  should: ['should + V1', 'shouldn’t + V1', 'Should + subject + V1 …?'],
  option: ['could + V1', 'don’t have to + V1; could + V1', 'Could + subject + V1 …?'],
  hope: ['hope(s) to + V1, or hope … will + V1', 'hope … won’t + V1, or hope not to + V1', 'Do / Does + subject + hope to + V1 …?'],
  might: ['may / might + V1', 'may not / might not + V1', 'Might + subject + V1 …?']
};

const MODAL: Record<string, string> = {
  should: 'should + V1',
  option: 'could + V1',
  might: 'may / might + V1',
  hope: 'hope to + V1, or hope … will + V1'
};

export function pattern(sit: Situation, type: SentenceType): string {
  const T = TENSES[sit.t];
  const P = PATTERNS[sit.k];
  return P ? P[type === '-' ? 1 : type === '?' ? 2 : 0] : T.f[type === '-' ? 1 : type === '?' ? 2 : 0];
}

function finish(r: ReadingCandidate, issues: CheckIssue[], tips: string[], type: SentenceType): ScoredReading {
  const neg = r.not || r.never;
  let typeOK: boolean;
  if (type === '+') {
    typeOK = !neg && !r.q;
    if (neg) issues.push({ k: 'type', msg: 'This card asks for a statement (+): leave out not.' });
    else if (r.q) issues.push({ k: 'type', msg: 'This card asks for a statement (+), not a question.' });
  } else if (type === '-') {
    typeOK = !!neg;
    if (!neg) issues.push({ k: 'type', msg: 'This card asks for a negative (−): add not, as in don’t, isn’t, haven’t, won’t.' });
  } else if (type === '?') {
    typeOK = !!r.q;
    if (!r.q) {
      issues.push({
        k: 'type',
        msg: r.rawQ
          ? 'For a question, put the helping verb before the subject: “Is she coming?”, “Did you go?”'
          : 'This card asks for a question (?): start with the helping verb, like “Did you…?” or “Has she…?”'
      });
    }
  } else {
    typeOK = !!(r.exclaim || r.rawEx || r.emph || (r.q && r.not));
    if (!typeOK) issues.push({ k: 'type', msg: 'This card asks for an expression (!): say it with feeling, starting with Oh!, Wow or So….' });
  }
  const hasSubj = r.subj.length > 0 || r.q === 'wh' || !!r.imperative;
  const sense = hasSubj && r.ntok >= 3;
  if (!hasSubj) issues.push({ k: 'sense', msg: 'Say a full sentence with a subject (I, she, my team…).' });
  else if (r.ntok < 3) issues.push({ k: 'sense', msg: 'Say a full sentence: at least three words.' });
  const parts = { tense: r.tenseOK ? 4 : 0, form: r.formOK ? 2 : 0, type: typeOK ? 2 : 0, sense: sense ? 2 : 0 };
  return { ...r, parts, issues, tips, score: parts.tense + parts.form + parts.type + parts.sense };
}

function scoreNormal(
  r: Omit<ReadingCandidate, 'person' | 'tenseOK' | 'formOK' | 'alt' | 'imperative'>,
  verb: VerbInput,
  sit: Situation,
  type: SentenceType,
  sp: SpecRule
): ScoredReading {
  const f = verb.f;
  const person = personOf(r.subj);
  const issues: CheckIssue[] = [];
  const tips: string[] = [];
  const negQ = r.not || !!r.q;
  let pats = (sp.all || []).concat(negQ ? sp.nq || [] : sp.aff || []);
  if (r.not && sp.neg) pats = pats.concat(sp.neg);
  if (r.q && sp.q) pats = pats.concat(sp.q);
  if (sit.k === 'request') pats = pats.filter(([c]) => (c === '' || c === 'do' ? !r.subj.length && !r.q : !!r.q));
  let hit = pats.find(([c]) => c === r.chain);
  let alt = false;
  if (!hit && sp.alt) {
    hit = sp.alt.find(([c]) => c === r.chain);
    if (hit) {
      alt = true;
      if (sp.tip) tips.push(sp.tip);
    }
  }
  const tenseOK = !!hit;
  let formOK = false;
  if (tenseOK && hit) {
    const fk = hit[1];
    if (r.form === 'x' || !formFits(fk, r.form)) {
      const w = want(fk, f, person);
      issues.push({
        k: 'form',
        msg: r.chain
          ? `Right tense, but after “${r.chain}” use the ${FN[fk]}: “${w}”, not “${r.word}”.`
          : `Right tense, but use the ${FN[fk]}: “${w}”, not “${r.word}”.`
      });
    } else {
      const ag = agreement(r.first, person, r.form, f, r.subj, r.chain);
      if (ag && !(sit.k === 'request')) issues.push({ k: 'form', msg: ag.msg });
      else formOK = true;
    }
  } else {
    const used = USED[r.chain + '|' + r.form];
    const T = TENSES[sit.t];
    if (r.form === 'x') issues.push({ k: 'tense', msg: `“${r.word}” is not a form of “${f[0]}”. ${sit.c} needs the ${T.n.toLowerCase()}: ${pattern(sit, type)}.` });
    else if ((sit.k === 'simple' || sit.k === 'past') && negQ && r.chain === '')
      issues.push({
        k: 'tense',
        msg:
          sit.k === 'past'
            ? 'Negatives and questions in the past simple use did + V1: “She didn’t call”, “Did she call?”'
            : 'Negatives and questions here use do / does + V1: “She doesn’t walk”, “Does she walk?”'
      });
    else if (r.subj.length && isW(r.subj[r.subj.length - 1], 'to'))
      issues.push({ k: 'tense', msg: `“to ${r.word}” is not a tense. Make “${f[0]}” the main verb. Pattern: ${pattern(sit, type)}.` });
    else if (sit.k === 'request' && r.subj.length && !r.q)
      issues.push({ k: 'tense', msg: 'A request starts with Please or Kindly + V1: “Please close the door.”' });
    else if (used)
      issues.push({
        k: 'tense',
        msg: `That is the ${used}. ${sit.c} needs ${sit.t === 8 ? MODAL[sit.k] : 'the ' + T.n.toLowerCase()}: ${pattern(sit, type)}.`
      });
    else if (!r.chain && r.i > 0 && r.subj.length === 0)
      issues.push({ k: 'tense', msg: `Make “${f[0]}” the main verb of the sentence. Pattern: ${pattern(sit, type)}.` });
    else issues.push({ k: 'tense', msg: `The verb phrase doesn’t fit ${sit.c}. Pattern: ${pattern(sit, type)}.` });
  }
  const imperative = sit.k === 'request' && !r.subj.length && !r.q;
  return finish({ ...r, person, tenseOK, formOK, alt, imperative }, issues, tips, type);
}

function readNormal(toks: Token[], verb: VerbInput, sit: Situation, type: SentenceType): ScoredReading[] {
  const f = verb.f;
  const parts = verb.p ? verb.p.split(' ') : [];
  const sp = SPEC[sit.k];
  const res: ScoredReading[] = [];
  for (let i = 0; i < toks.length; i++) {
    let forms: (FormKey | 'x')[] = formsAt(toks[i], f);
    const bad = !forms.length && badForm(toks[i], f);
    if (!forms.length && !bad) continue;
    if (!particleOK(toks, i, parts)) continue;
    if (bad) forms = ['x'];
    const fr = frame(toks, i);
    const variants: Token[][] = [fr.front ? [fr.front, ...fr.chainToks] : fr.chainToks];
    if (fr.front) variants.push(fr.chainToks);
    for (const v of variants) {
      for (const combo of expand(v)) {
        for (const form of forms) {
          res.push(
            scoreNormal(
              { ...fr, chain: combo.join(' '), first: combo[0] || null, form, word: toks[i][0], i, ntok: toks.length },
              verb,
              sit,
              type,
              sp
            )
          );
        }
      }
    }
  }
  return res;
}

const HAVE = { f: ['have', 'has', 'had', 'had', 'having'], p: '' };

function readPossess(toks: Token[], verb: VerbInput, _sit: Situation, type: SentenceType): ScoredReading[] {
  const res: ScoredReading[] = [];
  const f = verb.f;
  const used = toks.some(
    t => formsAt(t, f).length || t.some(w => w.startsWith(f[0].replace(/e$/, '')) && w.length > 2)
  );
  for (let i = 0; i < toks.length; i++) {
    const forms = formsAt(toks[i], HAVE.f).filter(k => k === 'v1' || k === 's');
    if (!forms.length) continue;
    let n = i + 1;
    while (n < toks.length && inS(toks[n], ADV)) n++;
    const nx = toks[n] || [];
    if (n < toks.length && (isW(nx, 'been') || (formsAt(nx, f).includes('v3') && f[0] !== 'have') || isW(nx, 'to'))) continue;
    const fr = frame(toks, i);
    const variants: Token[][] = [fr.front ? [fr.front, ...fr.chainToks] : fr.chainToks];
    for (const v of variants) {
      for (const combo of expand(v)) {
        for (const form of forms) {
          const r = { ...fr, chain: combo.join(' '), first: combo[0] || null, form, word: toks[i][0], i, ntok: toks.length };
          const person = personOf(r.subj);
          const issues: CheckIssue[] = [];
          const negQ = r.not || !!r.q;
          const pats: [string, SpecFormKey][] = negQ
            ? [['do', 'v1'], ['does', 'v1']]
            : [['', 'v1s'], ['do', 'v1'], ['does', 'v1']];
          const hit = pats.find(([c]) => c === r.chain);
          let formOK = false;
          if (!hit) {
            issues.push({
              k: 'tense',
              msg: negQ
                ? 'POSSESSION negatives and questions use do / does + have: “She doesn’t have…”, “Do they have…?”'
                : 'POSSESSION uses have / has in the present indefinite: “They have a big house.”'
            });
          } else {
            const ag = agreement(r.first, person, form, HAVE.f, r.subj, r.chain);
            if (!formFits(hit[1], form)) issues.push({ k: 'form', msg: `After “${r.chain}”, use “have”, not “has”.` });
            else if (ag) issues.push({ k: 'form', msg: ag.msg });
            else if (!used)
              issues.push({ k: 'form', msg: `Use the card verb “${verb.w}” too. Stretch it if you need to: “They have a ${f[4]} club.”` });
            else formOK = true;
          }
          res.push(finish({ ...r, person, tenseOK: !!hit, formOK }, issues, [], type));
        }
      }
    }
  }
  return res;
}

function readHope(toks: Token[], verb: VerbInput, _sit: Situation, type: SentenceType): ScoredReading[] {
  const res: ScoredReading[] = [];
  const f = verb.f;
  const parts = verb.p ? verb.p.split(' ') : [];
  for (let h = 0; h < toks.length; h++) {
    const hk = formsAt(toks[h], ['hope', 'hopes', 'hoped', 'hoped', 'hoping']).filter(k => k === 'v1' || k === 's');
    if (!hk.length) continue;
    const fr = frame(toks, h);
    const chain = expand(fr.front ? [fr.front, ...fr.chainToks] : fr.chainToks)[0] || [];
    const chainStr = chain.join(' ');
    for (let i = h + 1; i < toks.length; i++) {
      let forms: (FormKey | 'x')[] = formsAt(toks[i], f);
      const bad = !forms.length && badForm(toks[i], f);
      if (!forms.length && !bad) continue;
      if (!particleOK(toks, i, parts)) continue;
      if (bad) forms = ['x'];
      const mid = toks.slice(h + 1, i);
      const not = fr.not || mid.some(t => isW(t, 'not')) || toks.slice(i + 1).some(t => isW(t, 'not'));
      for (const form of forms) {
        const issues: CheckIssue[] = [];
        const person = personOf(fr.subj);
        let ok = false;
        let need: SpecFormKey = 'v1';
        let inner: '1s' | '3s' | 'pl' | null = null;
        const midNoAdv = mid.filter(t => !(inS(t, ADV) && !inS(t, AUX)) && !isW(t, 'not') && !isW(t, 'that'));
        const last = midNoAdv[midNoAdv.length - 1];
        if (last && isW(last, 'to') && midNoAdv.length === 1) { ok = true; need = 'v1'; }
        else if (last && inS(last, W('will shall can could might may would'))) { ok = true; need = 'v1'; }
        else if (last && inS(last, W('do does')) && not) { ok = true; need = 'v1'; }
        else if (midNoAdv.length && !inS(last, AUX) && !isW(last, 'to')) { ok = true; inner = personOf(midNoAdv); need = 'v1s'; }
        let formOK = false;
        const hopeForm = hk[0];
        const ag =
          chainStr === ''
            ? agreement(null, person, hopeForm, ['hope', 'hopes'], fr.subj, '')
            : agreement(chain[0], person, 'v1', ['hope', 'hopes'], fr.subj, chainStr);
        const innerAg = need === 'v1s' && inner ? agreement(null, inner, form, f, midNoAdv, '') : null;
        if (!ok) {
          issues.push({
            k: 'tense',
            msg: 'HOPE needs hope to + V1, or hope … will + V1: “She hopes to get the job.”, “I hope you will come.”'
          });
        } else if (form === 'x' || !formFits(need, form)) {
          issues.push({
            k: 'form',
            msg: `Right pattern, but use the ${FN[need]} of “${f[0]}”: “${want(need, f, inner)}”, not “${toks[i][0]}”.`
          });
        } else if (innerAg) {
          issues.push({ k: 'form', msg: innerAg.msg });
        } else if (ag) {
          issues.push({ k: 'form', msg: ag.msg });
        } else {
          formOK = true;
        }
        res.push(
          finish(
            {
              ...fr,
              not,
              chain: chainStr,
              first: chain[0] || null,
              form,
              word: toks[i][0],
              i,
              ntok: toks.length,
              person,
              tenseOK: ok,
              formOK
            },
            issues,
            [],
            type
          )
        );
      }
    }
  }
  if (!res.length && toks.some(t => formsAt(t, f).length)) {
    const i = toks.findIndex(t => formsAt(t, f).length);
    const fr = frame(toks, i);
    res.push(
      finish(
        {
          ...fr,
          chain: '',
          first: null,
          form: 'v1',
          word: toks[i][0],
          i,
          ntok: toks.length,
          person: personOf(fr.subj),
          tenseOK: false,
          formOK: false
        },
        [{ k: 'tense', msg: 'A HOPE card needs the word hope: “I hope to …” or “I hope … will …”.' }],
        [],
        type
      )
    );
  }
  return res;
}

export function checkOne(text: string, verb: VerbInput, sit: Situation, type: SentenceType): CheckResult {
  const toks = tokenize(text);
  const raw = String(text || '');
  const extra = { rawQ: /\?\s*!?\s*$/.test(raw.trim()), rawEx: /!/.test(raw), emph: toks.some(t => inS(t, EMPH)) };
  let rs =
    sit.k === 'possess'
      ? readPossess(toks, verb, sit, type)
      : sit.k === 'hope'
        ? readHope(toks, verb, sit, type)
        : readNormal(toks, verb, sit, type);
  rs = rs.map(r => {
    const base: ReadingCandidate = { ...r, ...extra };
    const issues = r.issues.filter(x => x.k !== 'type' && x.k !== 'sense');
    return finish(base, issues, r.tips, type);
  });
  if (!rs.length) {
    return {
      heard: raw.trim(),
      found: false,
      score: 0,
      parts: { tense: 0, form: 0, type: 0, sense: 0 },
      issues: [
        {
          k: 'verb',
          msg: raw.trim() ? `I didn’t hear the verb “${verb.w}”. Use the verb on the card.` : 'I didn’t catch anything. Try again.'
        }
      ],
      tips: []
    };
  }
  rs.sort((a, b) => b.score - a.score || b.chain.length - a.chain.length);
  const b = rs[0];
  return { heard: raw.trim(), found: true, score: b.score, parts: b.parts, issues: b.issues, tips: b.tips, word: b.word };
}

export function check(
  texts: string | string[],
  verb: VerbInput,
  sit: Situation,
  type: SentenceType,
  opt: { two?: number | boolean; follow?: string } = {}
): CheckResult {
  const alts = (Array.isArray(texts) ? texts : [texts]).filter(x => x && String(x).trim());
  let best: CheckResult | null = null;
  for (const t of alts) {
    const r = checkOne(t, verb, sit, type);
    if (!best || r.score > best.score) best = r;
  }
  if (!best) best = checkOne('', verb, sit, type);
  if (opt.two) {
    const fu = String(opt.follow || '').trim();
    const n = tokenize(fu).length;
    const s1 = best.parts.sense ? 1 : 0;
    const s2 = n >= 3 ? 1 : 0;
    best = { ...best, parts: { ...best.parts, sense: best.found ? s1 + s2 : 0 }, follow: fu };
    if (best.found && !s2) {
      best.issues = best.issues.concat({
        k: 'sense',
        msg: fu ? 'Make the follow-up a full question or a reason: at least three words.' : 'Star Speaker turns need a follow-up: a question or a reason.'
      });
    }
    best.score = best.parts.tense + best.parts.form + best.parts.type + best.parts.sense;
  }
  const order: Record<CheckIssue['k'], number> = { verb: 0, tense: 1, form: 2, type: 3, sense: 4 };
  best.issues = best.issues.slice().sort((a, b) => order[a.k] - order[b.k]);
  const good: string[] = [];
  if (best.parts.tense) good.push('right tense');
  if (best.parts.form) good.push('right verb form');
  if (best.parts.type) good.push('right sentence type');
  best.praise = good;
  return best;
}

export const SU = { tokenize, check, checkOne, pattern, TENSES, PATTERNS, personOf };
