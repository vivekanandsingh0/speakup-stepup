import { LV, LVN, TALL, tnum } from '../data/levels';
import { SU } from '../engine/answerEngine';
import { TSYM } from '../engine/graphics';
import { type LeaderEntry, type LevelHistoryRecord, agg, allGames, lvHist, lvProg, store } from '../engine/storage';
import { esc, fmtDay } from '../engine/utils';
import type { GameState } from '../types';

function insight(r: LeaderEntry, H: Map<string, LevelHistoryRecord>): string {
  const avg = (t: number) => (r.pt[t] ? r.pt[t][0] / r.pt[t][1] : null);
  const tried = TALL.filter(t => avg(t) != null);
  const untried = TALL.filter(t => avg(t) == null);
  const weak = tried.slice().sort((a, b) => (avg(a) ?? 0) - (avg(b) ?? 0))[0];
  const next = untried.length ? untried[0] : weak;
  const badges = [
    r.streak > 1 && `${r.streak}-day streak`,
    tried.length === 8 && 'All tenses and moods',
    r.tens >= 3 && `${r.tens} perfect 10s`,
    r.n >= 5 && r.inTime / r.n >= 0.8 && 'Quick thinker',
    r.n >= 5 && !r.helps && 'No help needed'
  ].filter(Boolean) as string[];
  const h = H.get(r.key);
  let lvb = '';
  if (h && h.lastLv) {
    const L = h.lastLv;
    const pg = lvProg(h, L);
    const done = h.cleared[L];
    lvb = `<div class="lvbox" style="border-color:${LV[L].c}"><span class="lvchip" style="background:${LV[L].c}">Step ${L}: ${LV[L].n}</span>
    ${done ? `<p>Cleared on ${fmtDay(done.day)}.${L < 5 ? ` Next: Step ${L + 1}, ${LV[L + 1].n}.` : ' Top step.'}</p>` : `<p>To clear: ${pg.n} of 20 turns, average ${pg.n ? pg.avg.toFixed(1) : '–'} (needs 8), Help ${pg.h} of 2.</p><span class="meter"><i style="width:${(pg.n / 20) * 100}%;background:${LV[L].c}"></i></span>`}
    ${!done && L > 1 && pg.n10 >= 10 && (pg.a10 ?? 0) < 5 ? `<p class="note warn">Averaging under 5 over 10 turns: drop back to ${LV[L - 1].n} for a while.</p>` : ''}
    ${Object.keys(h.cleared).length ? `<div class="chips" style="margin-top:8px">${LVN.filter(x => h.cleared[x]).map(x => `<button data-act="cert" data-v="${esc(r.key)}|${x}" style="border-color:${LV[x].c}">${LV[x].n} certificate</button>`).join('')}</div>` : ''}</div>`;
  }
  return `<div class="panel ins"><h3 class="iname">${esc(r.name)}</h3><div class="muted small">${r.n} turn${r.n > 1 ? 's' : ''} · ${r.acc}% accuracy · ${r.verbs.size} verbs used${r.helps ? ` · Help ${r.helps}×` : ''}</div>${lvb}
  <h3 style="margin-top:14px">Score on each tense</h3><ul class="mast">${TALL.map(t => {
    const a = avg(t);
    return `<li><span>${TSYM(t, 38, 13)} ${tnum(t)}${t === 8 ? '' : '.'} ${SU.TENSES[t].n}</span><span class="meter"><i style="width:${a == null ? 0 : a * 10}%"></i></span><span class="num">${a == null ? 'not tried' : a.toFixed(1)}</span></li>`;
  }).join('')}</ul>
  <p style="margin:0"><b>Practise next:</b> ${tnum(next)}${next === 8 ? '' : '.'} ${SU.TENSES[next].n}${untried.includes(next) ? ' (not tried yet)' : ''}</p>
  ${badges.length ? `<div class="badges">${badges.map(b => `<span>${b}</span>`).join('')}</div>` : ''}</div>`;
}

export function rLeaders(G: GameState | null): string {
  const H = lvHist(G);
  const lf = +store.lflt || 0;
  const list = agg(allGames(G), store.lper).filter(r => !lf || (H.get(r.key) || {}).lastLv === lf);
  const sel = list.find(r => r.key === store.lk) || list[0];
  const top = list[0] ? list[0].pts : 0;
  return `<div class="shead"><div><h2 class="greet">Leaderboard</h2><div class="muted small">Scores are kept on this device.</div></div><div class="seg"><button data-act="lper" data-v="week" aria-pressed="${store.lper !== 'all'}">This week</button><button data-act="lper" data-v="all" aria-pressed="${store.lper === 'all'}">All time</button></div></div>
  <div class="seg lvf" role="group" aria-label="Show step"><button data-act="lflt" data-v="0" aria-pressed="${!lf}">All</button>${LVN.map(L => `<button data-act="lflt" data-v="${L}" aria-pressed="${lf === L}" aria-label="${LV[L].n}">${L}</button>`).join('')}</div>
  ${
    list.length
      ? `<ol class="board">${list
          .map((r, i) => {
            const lastLv = (H.get(r.key) || {}).lastLv;
            return `<li><button data-act="lk" data-v="${esc(r.key)}" aria-pressed="${r === sel}"><span class="rk ${i < 3 ? 'r' + (i + 1) : ''}">${i + 1}</span><span class="lname"><b>${esc(r.name)}${lastLv ? ` <span class="lvdot" style="background:${LV[lastLv].c}"></span>` : ''}</b><small>${r.n} turns · ${r.acc}%${r.streak > 1 ? ` · ${r.streak}-day streak` : ''}</small><span class="meter"><i style="width:${top ? (r.pts / top) * 100 : 0}%"></i></span></span><span class="pts">${r.pts}<small>pts</small></span></button></li>`;
          })
          .join('')}</ol>${insight(sel, H)}`
      : `<div class="panel"><h3>No scores ${lf ? `at ${LV[lf].n} ` : ''}${store.lper === 'all' ? 'yet' : 'this week'}</h3><p class="muted small" style="margin:0">Every saved turn adds points here.</p></div>`
  }
  <p class="note">Players are matched by name across games, so use the same spelling every time.</p>`;
}
