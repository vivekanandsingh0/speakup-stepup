import type { SentenceType, Situation } from '../types';
import { cap } from './utils';

export const TSYMS: Record<number, string> = {
  1: '<line x1="3" y1="20" x2="117" y2="20" stroke="{L}" stroke-width="2.6" stroke-linecap="round"/><line x1="60" y1="4" x2="60" y2="36" stroke="{L}" stroke-width="1.6" stroke-dasharray="3 2.5"/><circle cx="14" cy="20" r="5" fill="{A}"/><circle cx="60" cy="20" r="5" fill="{A}"/><circle cx="106" cy="20" r="5" fill="{A}"/>',
  2: '<line x1="3" y1="20" x2="117" y2="20" stroke="{L}" stroke-width="2.6" stroke-linecap="round"/><line x1="60" y1="4" x2="60" y2="36" stroke="{L}" stroke-width="1.6" stroke-dasharray="3 2.5"/><circle cx="26" cy="20" r="6.5" fill="{A}"/>',
  3: '<line x1="3" y1="20" x2="117" y2="20" stroke="{L}" stroke-width="2.6" stroke-linecap="round"/><line x1="60" y1="4" x2="60" y2="36" stroke="{L}" stroke-width="1.6" stroke-dasharray="3 2.5"/><circle cx="96" cy="20" r="6.5" fill="{A}"/>',
  4: '<line x1="3" y1="20" x2="117" y2="20" stroke="{L}" stroke-width="2.6" stroke-linecap="round"/><line x1="60" y1="4" x2="60" y2="36" stroke="{L}" stroke-width="1.6" stroke-dasharray="3 2.5"/><path d="M38 20 q5.5 -10 11 0 t11 0 t11 0 t11 0" fill="none" stroke="{A}" stroke-width="3.6" stroke-linecap="round"/>',
  5: '<line x1="3" y1="20" x2="117" y2="20" stroke="{L}" stroke-width="2.6" stroke-linecap="round"/><line x1="60" y1="4" x2="60" y2="36" stroke="{L}" stroke-width="1.6" stroke-dasharray="3 2.5"/><path d="M6 20 q5.5 -10 11 0 t11 0 t11 0 t11 0" fill="none" stroke="{A}" stroke-width="3.6" stroke-linecap="round"/>',
  6: '<line x1="3" y1="20" x2="117" y2="20" stroke="{L}" stroke-width="2.6" stroke-linecap="round"/><line x1="60" y1="4" x2="60" y2="36" stroke="{L}" stroke-width="1.6" stroke-dasharray="3 2.5"/><circle cx="17" cy="20" r="5.5" fill="{A}"/><path d="M21 14 Q38 -4 53 13" fill="none" stroke="{A}" stroke-width="3" stroke-linecap="round"/><polygon points="54.7,14.9 46.5,12.0 52.8,6.5" fill="{A}"/>',
  7: '<line x1="3" y1="20" x2="117" y2="20" stroke="{L}" stroke-width="2.6" stroke-linecap="round"/><line x1="60" y1="4" x2="60" y2="36" stroke="{L}" stroke-width="1.6" stroke-dasharray="3 2.5"/><circle cx="8" cy="20" r="5.5" fill="{A}"/><path d="M12 14 Q23 0 33 13" fill="none" stroke="{A}" stroke-width="3" stroke-linecap="round"/><polygon points="34.5,15.0 26.6,11.6 33.3,6.5" fill="{A}"/><line x1="41" y1="10" x2="41" y2="30" stroke="{A}" stroke-width="3.2" stroke-linecap="round"/>',
  8: '<line x1="3" y1="20" x2="60" y2="20" stroke="{L}" stroke-width="2.6" stroke-linecap="round"/><line x1="60" y1="4" x2="60" y2="36" stroke="{L}" stroke-width="1.6" stroke-dasharray="3 2.5"/><path d="M60 20 L99 8" fill="none" stroke="{A}" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/><path d="M60 20 L99 32" fill="none" stroke="{A}" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/><circle cx="106" cy="6.5" r="4.5" fill="none" stroke="{A}" stroke-width="2.6"/><circle cx="106" cy="33.5" r="4.5" fill="none" stroke="{A}" stroke-width="2.6"/>'
};

export const TSYM = (t: number, w = 72, h = 24, l = 'currentColor', a = '#ffb627'): string =>
  `<svg class="tsym" width="${w}" height="${h}" viewBox="0 0 120 40" aria-hidden="true">${TSYMS[t].split('{L}').join(l).split('{A}').join(a)}</svg>`;

function ticks(cx: number, cy: number, r: number): string {
  let s = '';
  for (let i = 0; i < 12; i++) {
    const a = i * 30;
    const big = i % 3 === 0;
    s += `<line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy - r + (big ? 3.6 : 2)}" stroke="#18221f" stroke-width="${big ? 2 : 1}" transform="rotate(${a} ${cx} ${cy})"/>`;
  }
  return s;
}

function hands(cx: number, cy: number): string {
  return `<line x1="${cx}" y1="${cy}" x2="${cx - 7}" y2="${cy - 4.5}" stroke="#18221f" stroke-width="2.6" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${cx + 8}" y2="${cy - 10}" stroke="#18221f" stroke-width="1.9" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="2" fill="#b77d00"/>`;
}

export const WATCH: Record<string, string> = {
  '-1': `<path d="M26 7 C14 5 6 11 3 23" fill="none" stroke="#b08a2e" stroke-width="2.4" stroke-dasharray="3 1.6" stroke-linecap="round"/><circle cx="32" cy="6" r="4.6" fill="none" stroke="#e0b64a" stroke-width="2.4"/><rect x="28.6" y="9.5" width="6.8" height="5" rx="1.4" fill="#e0b64a"/><circle cx="32" cy="38" r="25" fill="#e0b64a" stroke="#9c7a26" stroke-width="1.2"/><circle cx="32" cy="38" r="19.5" fill="#fffaf0"/>${ticks(32, 38, 19.5)}${hands(32, 38)}`,
  '0': `<rect x="22" y="0" width="20" height="15" rx="2" fill="#6b4226"/><rect x="22" y="49" width="20" height="15" rx="2" fill="#6b4226"/><rect x="51" y="29" width="5" height="6" rx="1.2" fill="#2b2b2b"/><circle cx="32" cy="32" r="21" fill="#2b2b2b"/><circle cx="32" cy="32" r="17.5" fill="#ffffff"/>${ticks(32, 32, 17.5)}${hands(32, 32)}`,
  '1': `<rect x="22" y="0" width="20" height="14" rx="3" fill="#3f6c8f"/><rect x="22" y="50" width="20" height="14" rx="3" fill="#3f6c8f"/><rect x="51" y="24" width="4.5" height="9" rx="1.5" fill="#3f6c8f"/><rect x="10" y="10" width="42" height="44" rx="11" fill="#1f2a33"/><rect x="14" y="14" width="34" height="36" rx="8" fill="#08121a"/><path d="M31 18.5 A4 4 0 1 1 27.2 23.8" fill="none" stroke="#7ee0a0" stroke-width="2" stroke-linecap="round"/><text x="31" y="39" text-anchor="middle" font-family="Baloo 2, Nunito, sans-serif" font-weight="800" font-size="11" fill="#5fd3ff">10:10</text>`
};

export const watch = (tm: number, s = 54): string =>
  `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true" style="overflow:visible;flex:none">${WATCH[String(tm)]}</svg>`;

export function model(c: Situation, type: SentenceType, f: string[], S: string): string {
  const [v1, vs, v2, v3, ing] = f;
  const th = S === 'He' || S === 'She';
  const I = S === 'I';
  const s = I ? 'I' : S.toLowerCase();
  const be = I ? 'am' : th ? 'is' : 'are';
  const was = I || th ? 'was' : 'were';
  const has = th ? 'has' : 'have';
  const dd = th ? 'does' : 'do';
  const m = c.m ? ' ' + c.m : '';
  const F = {
    simple: [`${S} ${th ? vs : v1} …${m}`, `${S} ${dd}n't ${v1} …${m}`, `${cap(dd)} ${s} ${v1} …${m}`],
    can: [`${S} can ${v1} …`, `${S} can't ${v1} …`, `Can ${s} ${v1} …`],
    request: [`Please ${v1} …`, `Please don't ${v1} …`, `Can you ${v1} …, please`],
    must: [`${S} ${th ? 'has' : 'have'} to ${v1} …`, `${S} ${dd}n't have to ${v1} …`, `${cap(dd)} ${s} have to ${v1} …`],
    past: [`${S} ${v2} …${m}`, `${S} didn't ${v1} …${m}`, `Did ${s} ${v1} …${m}`],
    goingto: [`${S} ${be} going to ${v1} …${m}`, `${S} ${be} not going to ${v1} …${m}`, `${cap(be)} ${s} going to ${v1} …${m}`],
    will: [`${S} will ${v1} …${m}`, `${S} won't ${v1} …${m}`, `Will ${s} ${v1} …${m}`],
    prog: [`${S} ${be} ${ing} …${m}`, `${S} ${be} not ${ing} …${m}`, `${cap(be)} ${s} ${ing} …${m}`],
    pastprog: [`${S} ${was} ${ing} …${m}`, `${S} ${was} not ${ing} …${m}`, `${cap(was)} ${s} ${ing} …${m}`],
    perfect: [`${S} ${has} already ${v3} …`, `${S} ${has} not ${v3} … yet`, `${cap(has)} ${s} ever ${v3} …`],
    pastperf: [`${S} had ${v3} …${m}`, `${S} had not ${v3} …${m}`, `Had ${s} ${v3} …${m}`],
    possess: [`${S} ${has} a … ${ing} …`, `${S} ${dd}n't have a … ${ing} …`, `${cap(dd)} ${s} have a … ${ing} …`],
    should: [`${S} should ${v1} …`, `${S} shouldn't ${v1} …`, `Should ${s} ${v1} …`],
    option: [`${S} could ${v1} …`, `${S} ${dd}n't have to ${v1} …`, `Could ${s} ${v1} …`],
    hope: [`${S} ${th ? 'hopes' : 'hope'} to ${v1} …`, `${S} ${th ? 'hopes' : 'hope'} not to ${v1} …`, `${cap(dd)} ${s} hope to ${v1} …`],
    might: [`${S} might ${v1} …`, `${S} might not ${v1} …`, `Might ${s} ${v1} …`]
  }[c.k]!;
  const end = (x: string, ch: string) => (x.endsWith('…') && ch === '.' ? x : x + ch);
  if (type === '+') return end(F[0], '.');
  if (type === '-') return end(F[1], '.');
  if (type === '?') return F[2] + '?';
  return c.k === 'request' ? F[0] + '!' : 'Oh! So ' + (I ? F[0] : F[0].charAt(0).toLowerCase() + F[0].slice(1)) + '!';
}

export const micSVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
