import { TCOL, TN, sym, tnum } from '../data/levels';
import { SITS } from '../data/situations';
import { VS, full } from '../data/verbs';
import { SU } from '../engine/answerEngine';
import { TSYM, model, watch } from '../engine/graphics';
import { hasTTS } from '../engine/speech';
import { store } from '../engine/storage';
import { esc } from '../engine/utils';
import type { SentenceType } from '../types';

export function rChart(): string {
  const cell = (id: number | 'm') => {
    if (id === 'm') {
      return `<button class="cell md" data-act="cell" data-v="8" aria-pressed="${store.cs === 8}"><span class="n">+</span><span class="asp">Bonus</span><span class="nm">Modal verbs</span>${TSYM(8, 78, 26, 'currentColor', 'var(--bad)')}<span class="use">ADVICE, OPTION, HOPE, POSSIBILITY</span></button>`;
    }
    const t = SU.TENSES[id];
    return `<button class="cell" style="background:${TCOL[t.tm]}" data-act="cell" data-v="${id}" aria-pressed="${store.cs == id}"><span class="n">${id}</span><span class="asp">${t.a}</span><span class="nm">${t.n}</span>${TSYM(id, 78, 26, '#efe6d2', '#ffd88a')}<span class="use">${t.u.slice(0, 3).join(', ')}${t.u.length > 3 ? '…' : ''}</span></button>`;
  };
  const t = SU.TENSES[store.cs] || SU.TENSES[1];
  const sits = SITS.map((s, i) => [s, i] as const).filter(([s]) => s.t === store.cs);
  const v = VS[store.cv] || VS[0];
  const fv = full(v);
  const sel = `<label for="cverb">Try it with a verb</label><select id="cverb">${[1, 2, 3, 4, 5]
    .map(
      m =>
        `<optgroup label="Verb set ${m}${m === 5 ? ': phrasal verbs' : ''}">${VS.map((x, i) => (x.set === m ? `<option value="${i}" ${i == store.cv ? 'selected' : ''}>${esc(full(x)[0])}</option>` : '')).join('')}</optgroup>`
    )
    .join('')}</select>`;
  const ex = (['+', '-', '?', '!'] as SentenceType[]).map(y => [y, model(sits[0][0], y, fv, 'She')] as const);
  return `<h2 class="greet">The 7 tenses on one time line</h2><p class="muted" style="margin:4px 0 14px">The watch tells you when. The symbol tells you which tense. Tap a box to see how it is built.</p>
  <div class="axis"><div>${watch(-1, 26)} ← Past</div><div>${watch(0, 26)} Present</div><div>Future → ${watch(1, 26)}</div></div><div class="tl"><span></span><em>now</em></div>
  <div class="grid7">${([2, 1, 3, 5, 4, 'm', 7, 6] as const).map(cell).join('')}</div>
  <div class="panel det"><div class="dh"><span class="n">${tnum(store.cs)}</span><div><h3>${store.cs === 8 ? 'Modal verbs' : t.n}</h3><div class="muted small">${store.cs === 8 ? 'Moods: advice, options, hopes, possibility' : TN[t.tm] + ' time, ' + t.a.toLowerCase() + ' aspect'}</div></div>${TSYM(store.cs, 90, 30, 'currentColor', 'var(--bad)')}</div>
  <p>${esc(t.d)}</p>
  <table class="ft">${(['+', '-', '?'] as const).map((y, i) => `<tr><th>${sym(y)}</th><td>${esc(t.f[i])}</td></tr>`).join('')}</table>
  ${sits.map(([s]) => `<div class="sitex"><div class="sxh">${watch(s.tm, 30)}<b>${s.c}</b><span class="small muted">${TN[s.tm]} · clue words: ${esc(s.clue)}</span></div><ul>${(['+', '-', '?', '!'] as SentenceType[]).map(y => `<li><i>${sym(y)}</i>${esc(s.ex[y][0])}</li>`).join('')}</ul></div>`).join('')}
  <div style="margin-top:14px">${sel}<ul class="ex">${ex.map(([y, s]) => `<li><i>${sym(y)}</i>${esc(s)}</li>`).join('')}</ul>${hasTTS ? `<button class="btn ghost" data-act="chlisten" data-v="${esc(ex.map(e => e[1]).join(' '))}">Listen</button>` : ''}</div></div>
  <div class="panel"><h3>How to get it right most of the time</h3><ul class="small"><li>Learn the time line first, then the three aspects: simple, progressive, perfect.</li><li>Don’t cram the tables. Use them while you speak, turn after turn.</li><li>Listen for s/es: “she go” and “he don’t” are the commonest slips.</li><li>Bring in new verbs and use them in speech, not only in reading.</li></ul></div>`;
}
