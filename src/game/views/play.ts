import { CLEAR, LV, LVN, TAGS, TCOL, TN, TY, lvSum, sym, tnum } from '../data/levels';
import { SITS } from '../data/situations';
import { VS, full } from '../data/verbs';
import { SU } from '../engine/answerEngine';
import { TSYM, micSVG, model, watch } from '../engine/graphics';
import { NativeSR, hasTTS } from '../engine/speech';
import { lvHist, lvProg, store, total } from '../engine/storage';
import { $, esc, pkey } from '../engine/utils';
import type { CardInPlay, GameState, Situation, Verb } from '../types';

let dealtAt: number | null = null;

export function resetDealtAt(): void {
  dealtAt = null;
}

export function curLimit(G: GameState): number {
  const isLv = G.mode === 'level';
  const curP = G.players[G.cur];
  return isLv ? LV[curP.lv || 1].limit : G.limit;
}

export function finalScore(k: CardInPlay, G: GameState): number {
  let s = k.score == null ? 0 : k.score;
  if (k.help) s -= 2;
  if (store.pace && (k.prep ?? 0) > curLimit(G)) s -= 1;
  return Math.max(0, s);
}

function helpCard(v: Verb): string {
  const fv = full(v);
  return `<div class="helpcard"><div class="hh"><b>${esc(fv[0])}</b>${v.irr ? '<span class="irr">Irregular</span>' : ''}<span class="vpic" aria-hidden="true">${v.pic}</span></div>
  <div class="fx">${(
    [
      ['V1', 0],
      ['s / es', 1],
      ['V2', 2],
      ['V3', 3]
    ] as const
  )
    .map(([l, i]) => `<div><span>${l}</span><b>${esc(fv[i])}</b><em>${esc(v.ex[i])}</em></div>`)
    .join('')}${v.obj ? `<div><span>Object</span><b>${esc(v.obj)}</b></div>` : ''}</div>
  <ol>${v.mean.map(([m, e]) => `<li>${esc(m)}<span class="ex">${esc(e)}</span></li>`).join('')}</ol></div>`;
}

function resultHTML(k: CardInPlay, c: Situation, v: Verb, G: GameState): string {
  const r = k.res!;
  const ok = r.score >= 8;
  const fv = full(v);
  const T = SU.TENSES[c.t];
  const top = r.issues[0];
  const lim = curLimit(G);
  const row = (lab: string, got: number, max: number) =>
    `<li class="${got === max ? 'y' : got ? 'h' : 'n'}"><span>${got === max ? '✓' : got ? '½' : '✗'}</span>${lab}<b>${got}/${max}</b></li>`;
  const over = k.prep != null && k.prep > lim;
  return `<div class="result ${r.found ? (ok ? 'ok' : 'no') : 'no'}" role="status">
  <div class="rhead"><div><h3>${!r.found ? 'Not heard' : r.score === 10 ? 'Well said!' : ok ? 'Nearly perfect' : r.score >= 5 ? 'Good try' : 'Not this time'}</h3>${r.heard ? `<p class="said">“${esc(r.heard)}”${k.follow ? `<br>“${esc(k.follow)}”` : ''}</p>` : ''}</div><div class="bigscore">${r.score}<small>/10</small></div></div>
  ${r.found ? `<ul class="rub">${row('Right tense for the situation', r.parts.tense, 4)}${row('Correct verb form', r.parts.form, 2)}${row('Right sentence type', r.parts.type, 2)}${row('Grammar and sense', r.parts.sense, 2)}</ul>` : ''}
  ${top ? `<p class="fb">${esc(top.msg)}</p>` : `<p class="fb">${r.praise?.length === 3 ? 'Right tense, right form and the right kind of sentence.' : ''}</p>`}
  ${r.praise?.length && top && r.found ? `<p class="small" style="margin:4px 0 0;opacity:.9">Good: ${r.praise.join(', ')}.</p>` : ''}
  ${r.tips.length ? `<p class="small" style="margin:4px 0 0;opacity:.9">${esc(r.tips.join(' '))}</p>` : ''}
  <p class="small" style="margin:6px 0 0;opacity:.85">Prep ${k.prep ?? '–'} s of ${lim} s (${over ? '&gt;' : '&lt;'})${k.help ? ' · Help used: −2' : ''}${store.pace && over ? ' · over time: −1' : ''}</p>
  ${!r.found && !k.retried ? '<div class="row" style="margin-top:12px"><button class="btn" data-act="retry">Try again</button></div>' : ''}
  </div>
  ${k.rev ? `<div class="answer"><b>${tnum(c.t)} · ${c.t === 8 ? 'Modal verbs' : T.n}</b> ${TSYM(c.t, 66, 22, '#fff', '#ffd88a')}<div class="small">${esc(SU.pattern(c, k.type))}</div><div class="mod">${esc(model(c, k.type, fv, k.subj))}</div><div class="small">Verb forms: ${fv.slice(0, 4).map(esc).join(', ')}</div></div>` : ''}
  <div class="tools"><button class="btn ghost" data-act="reveal">${k.rev ? 'Hide answer' : 'Show answer'}</button>${hasTTS && k.rev ? '<button class="btn ghost" data-act="listen">Listen</button>' : ''}</div>
  <div class="scorebox"><div class="small" style="margin-bottom:6px">Score out of 10. The trainer can change it.</div><div class="scores">${[...Array(11).keys()].map(n => `<button data-act="score" data-v="${n}" aria-pressed="${k.score === n}">${n}</button>`).join('')}</div>
  <div class="chips light">${TAGS.map(g => `<button data-act="tag" data-v="${g}" aria-pressed="${k.tags.includes(g)}">${g}</button>`).join('')}</div>
  <button class="btn block" data-act="save" style="margin-top:12px">Save turn: ${finalScore(k, G)} point${finalScore(k, G) === 1 ? '' : 's'}</button></div>`;
}

export function tick(G: GameState | null): void {
  if (!G) return;
  const k = G.card;
  const b = $('#sandI');
  const x = $('#ttxt');
  if (!k || !b || !x) return;
  const lim = curLimit(G);
  const sec = k.prep != null ? k.prep : Math.round((Date.now() - k.start) / 1000);
  const over = sec > lim;
  (b as HTMLElement).style.width = Math.max(0, 100 - (sec / lim) * 100) + '%';
  (b.parentNode as HTMLElement).classList.toggle('over', over);
  x.textContent =
    k.prep != null
      ? `Ready in ${sec} s: ${over ? 'over' : 'within'} the ${lim} s prep time (${over ? '>' : '<'})`
      : over
        ? `${sec} s: the sand has run out. Speak now!`
        : `${lim - sec} s of sand left to think`;
}

export function renderPass(G: GameState): void {
  const p = G.players[G.cur];
  const el = $('#view');
  if (!el) return;
  const isLv = G.mode === 'level';
  el.className = 'view felt';
  el.innerHTML = `<div class="pass"><p class="small" style="opacity:.8">Turn ${p.turns.length + 1} of ${G.turnsEach}${isLv && p.lv ? ` · ${LV[p.lv].n}` : ''}</p><h2>Pass the phone to<br><span>${esc(p.name)}</span></h2><button class="btn" data-act="ready2">I'm ready: deal my cards</button></div>`;
}

export function renderPlay(
  G: GameState,
  listening: boolean,
  onTypedSubmit: (text: string) => void
): void {
  const el = $('#view');
  if (!el || !G.card) return;
  el.className = 'view felt';
  const k = G.card;
  const c = SITS[k.si];
  const v = VS[k.vi];
  const P = G.players[G.cur];
  const isLv = G.mode === 'level';
  const L = isLv ? LV[P.lv || 1] : null;
  const fv = full(v);
  const clueOK = !L || L.clue;
  const helpOK = !L || L.help;
  const two = L && L.two;
  const res = k.res;
  const canSpeak = !!NativeSR;
  const deck = isLv
    ? `Set ${v.set}`
    : Array.isArray(G.pile) && G.pileMat === v.set
      ? `Verb ${40 - G.pile.length} of 40, set ${v.set}`
      : `Set ${v.set}`;

  el.innerHTML = `<div class="hud"><span class="pill">${esc(P.name)}${L ? ` · <b style="color:var(--accent)">${L.n}</b>` : ''}</span><span class="pill">Turn ${P.turns.length + 1}/${G.turnsEach}</span><span class="pill">${total(P)} pts</span></div>
  <div class="table">
    <article class="card sit ${dealtAt !== k.start ? 'down' : ''}" aria-label="Situation card: ${c.c}, ${TN[c.tm]}, ${TY[k.type]}">
      <div class="face front" style="background:${TCOL[c.tm]}">
        <div class="sitTop"><span class="sname">${c.c}</span><span class="tybadge" title="${TY[k.type]}">${sym(k.type)}</span></div>
        <div class="sitMid">${watch(c.tm, 50)}<div><b>${TN[c.tm]}</b><span class="tline">${TSYM(c.t, 78, 26, 'rgba(255,255,255,.85)', '#ffd88a')}<small>${c.t === 8 ? 'Modal verbs' : 'Tense ' + c.t}</small></span></div></div>
        <div class="sitFoot"><b>${TY[k.type]}</b> · ${two ? 'two sentences: one for the card, then a follow-up question or a reason' : 'speak a sentence that makes sense, in the right tense'}${L && L === LV[1] ? ' · subjects: I, you, we, they' : ''}</div>
      </div><div class="face back">Speak Up</div>
    </article>
    <article class="card verbc ${dealtAt !== k.start ? 'down' : ''}" aria-label="Verb card: ${esc(fv[0])}">
      <div class="face front"><small>${deck}</small><div class="big">${esc(fv[0])}</div><div class="foot">${k.help ? 'Help used: −2' : helpOK ? 'Turn over for Help: 2 points off' : 'No Help at Star Speaker'}</div></div><div class="face back">Step Up</div>
    </article>
  </div>
  ${k.hint ? `<div class="hintbox">Clue words: ${esc(c.clue)}</div>` : ''}
  ${k.help ? helpCard(v) : ''}
  ${res ? '' : `<div class="sand" aria-hidden="true"><i id="sandI"></i></div><div class="ttxt" id="ttxt"></div>`}
  ${
    res
      ? ''
      : `${canSpeak ? `<button class="mic ${listening ? 'on' : ''}" id="mic" data-act="mic" aria-label="Speak your sentence">${micSVG}</button>` : ''}
  <div class="status" id="status">${two && k.step === 2 ? 'Now your follow-up: ask a question or give a reason' : k.prep == null ? 'Think, then tap the mic and speak' : canSpeak ? 'Tap the mic and say your sentence' : 'Type your sentence'}</div>
  <div class="heard" id="heard">${two && k.step === 2 ? `“${esc(k.said)}”` : ''}</div>
  <form class="typebox" id="typebox" ${canSpeak && !k.typing ? 'hidden' : ''}><input type="text" id="typed" placeholder="${two && k.step === 2 ? 'Type your follow-up' : 'Type your sentence'}" autocomplete="off" aria-label="Your sentence"><button class="btn">Check</button></form>
  <div class="tools">${k.prep == null ? '<button class="btn" data-act="ready">I’m ready to speak</button>' : ''}${canSpeak ? '<button class="btn ghost" data-act="typeit">Type instead</button>' : ''}${clueOK && !k.hint ? '<button class="btn ghost" data-act="hint">Show clue words</button>' : ''}${helpOK && !k.help ? '<button class="btn ghost" data-act="help">Help (−2)</button>' : ''}<button class="btn ghost" data-act="redraw">New card</button></div>`
  }
  <div id="resultArea">${res ? resultHTML(k, c, v, G) : ''}</div>
  ${!isLv ? `<div class="matrow"><span>Verb set in play</span><div class="seg dark">${[1, 2, 3, 4, 5].map(n => `<button data-act="pmat" data-v="${n}" aria-pressed="${(G.mat || 1) === n}" ${n === 5 && !store.bonus ? 'disabled' : ''}>Set ${n}</button>`).join('')}</div></div>` : `<p class="lvline">Step ${P.lv}: ${L!.n} · ${lvSum(P.lv!)}</p>`}`;

  if (dealtAt !== k.start) {
    dealtAt = k.start;
    requestAnimationFrame(() =>
      setTimeout(() => el.querySelectorAll('.card').forEach((x, i) => setTimeout(() => x.classList.remove('down'), i * 160)), 60)
    );
  }
  const tb = $<HTMLFormElement>('#typebox');
  if (tb) {
    tb.onsubmit = e => {
      e.preventDefault();
      const input = $<HTMLInputElement>('#typed');
      const t = (input?.value || '').trim();
      if (!t) return;
      onTypedSubmit(t);
    };
  }
  if (k.typing && k.step === 2 && !res) {
    const ti = $<HTMLInputElement>('#typed');
    if (ti) ti.focus();
  }
  tick(G);
}

export function renderDone(G: GameState): void {
  const el = $('#view');
  if (!el) return;
  const H = lvHist(G);
  const rk = G.players.map(p => ({ p, t: total(p), max: p.turns.length * 10 })).sort((a, b) => b.t - a.t);
  let nc = '';
  if (G.mode === 'level') {
    for (const p of G.players) {
      const h = H.get(pkey(p.name));
      if (!h) continue;
      const ats = new Set(p.turns.map(t => String(t.at)));
      for (const L of LVN) {
        const c = h.cleared[L];
        if (c && ats.has(c.at)) {
          nc += `<div class="newcert" style="border-color:${LV[L].c}"><span class="lvchip" style="background:${LV[L].c}">${LV[L].n}</span><b style="flex:1 1 160px">${esc(p.name)} cleared Step ${L}: ${LV[L].n}!${L < 5 ? ` Next: Step ${L + 1}, ${LV[L + 1].n}.` : ' Top step.'}</b><button class="btn" data-act="cert" data-v="${esc(h.key)}|${L}">View certificate</button></div>`;
        }
      }
      if (p.lv) {
        const pg = lvProg(h, p.lv);
        if (!h.cleared[p.lv] && p.lv > 1 && pg.n10 >= CLEAR.dropTurns && (pg.a10 ?? 0) < CLEAR.drop) {
          nc += `<p class="note warn">${esc(p.name)} is averaging under 5 at ${LV[p.lv].n}. Drop back to ${LV[p.lv - 1].n} for a while.</p>`;
        }
      }
    }
  }
  const solo = G.players.length === 1;
  const p0 = rk[0].p;
  const weak: Record<number, [number, number]> = {};
  p0.turns.forEach(t => {
    weak[t.t] = weak[t.t] || [0, 0];
    weak[t.t][0] += +t.score || 0;
    weak[t.t][1]++;
  });
  const w = Object.entries(weak)
    .map(([t, [s, n]]) => [+t, s / n] as [number, number])
    .sort((a, b) => a[1] - b[1])[0];
  el.innerHTML = `<p class="muted" style="margin:0">${G.mode === 'level' ? 'Step game' : 'Custom game'} · ${G.turnsEach} turns each</p>
  <h2 class="greet">${solo ? `${rk[0].t} of ${rk[0].max} points` : `${esc(rk[0].p.name)} wins with ${rk[0].t} points!`}</h2>
  ${solo && w && w[1] < 8 ? `<p>Practise next: <b>${tnum(w[0])}${w[0] === 8 ? '' : '.'} ${SU.TENSES[w[0]].n}</b> (average ${w[1].toFixed(1)} this game).</p>` : ''}
  ${nc}
  <ul class="rank">${rk.map(x => `<li><span>${esc(x.p.name)}${x.p.lv ? ` <span class="lvdot" style="background:${LV[x.p.lv].c}" title="${LV[x.p.lv].n}"></span>` : ''}</span><span class="meter"><i style="width:${x.max ? (x.t / x.max) * 100 : 0}%"></i></span><span class="num">${x.t} of ${x.max}</span></li>`).join('')}</ul>
  ${
    G.mode === 'level'
      ? G.players
          .map(p => {
            if (!p.lv) return '';
            const h = H.get(pkey(p.name));
            const pg = lvProg(h, p.lv);
            return h && !h.cleared[p.lv]
              ? `<p class="small muted">${esc(p.name)} · ${LV[p.lv].n}: ${pg.n} of 20 turns, average ${pg.avg.toFixed(1)} (needs 8), Help ${pg.h} of 2.</p>`
              : '';
          })
          .join('')
      : ''
  }
  <div class="row" style="margin-top:14px"><a class="btn dark" href="#scores">See score sheet</a><button class="btn" data-act="again">Play again</button><button class="btn ghost" data-act="home">Home</button></div>`;
}
