import { LV, sym, tnum } from '../data/levels';
import { TSYM } from '../engine/graphics';
import { sheetGame, store, total } from '../engine/storage';
import { esc } from '../engine/utils';
import type { GameState, PlayerState } from '../types';

export function rSheet(G: GameState | null, copyMsg: string): string {
  const g = sheetGame(G);
  if (!g) {
    return `<h2 class="greet">Score sheet</h2><div class="panel"><p class="muted" style="margin:0">No game yet. Play a game and every saved turn appears here.</p></div>`;
  }
  if (store.sp >= g.players.length) store.sp = 0;
  const P = g.players[store.sp] as PlayerState;
  const live = g === G;
  return `<div class="shead"><div><h2 class="greet">Score sheet</h2><div class="muted small">${g.mode === 'level' ? 'Step game' : 'Custom game'}, ${g.players.length} player${g.players.length > 1 ? 's' : ''}, ${g.turnsEach} turns each. Scores are kept on this device.</div></div><button class="btn ghost" data-act="copy">Copy sheet</button></div>
  ${copyMsg ? `<p class="note">${esc(copyMsg)}</p>` : ''}
  ${g.players.length > 1 ? `<div class="chips">${g.players.map((p, i) => `<button data-act="pl" data-v="${i}" aria-pressed="${i == store.sp}">${esc(p.name)}</button>`).join('')}</div>` : ''}
  <div class="scroll"><table class="sheet"><thead><tr><th>#</th><th>Tense</th><th>Situation</th><th>Type</th><th>Verb</th><th>Prep</th><th class="num">Score</th></tr></thead><tbody>
  ${
    P.turns.length
      ? P.turns
          .map((t, i) => {
            const extra = [t.help && 'Help used (−2)', t.said && `“${t.said}”`, t.follow && `“${t.follow}”`, t.tags && t.tags.join(', '), t.fb]
              .filter(Boolean)
              .join('  ·  ');
            return `<tr class="${extra ? 'has' : ''}"><td class="num">${i + 1}</td><td style="white-space:nowrap">${tnum(t.t)} ${TSYM(t.t, 34, 12)}</td><td>${esc(t.c)}</td><td>${sym(t.type)}</td><td>${esc(t.v)}</td><td>${t.over ? '&gt;' : '&lt;'} ${esc(t.prep)}s</td><td class="num"><b>${esc(t.score)}</b></td></tr>${extra ? `<tr class="said"><td></td><td colspan="6">${esc(extra)}</td></tr>` : ''}`;
          })
          .join('')
      : `<tr><td colspan="7" class="muted">No turns yet for ${esc(P.name)}.</td></tr>`
  }
  </tbody><tfoot><tr><td colspan="6">Total for ${esc(P.name)}${P.lv ? ` (Step ${P.lv}: ${LV[P.lv].n})` : ''}</td><td class="num">${total(P)} / ${P.turns.length * 10}</td></tr></tfoot></table></div>
  <label for="pnote">Trainer feedback: what ${esc(P.name)} should practise next</label><textarea id="pnote" rows="3" ${live ? '' : 'data-old="1"'}>${esc(P.note || '')}</textarea>`;
}
