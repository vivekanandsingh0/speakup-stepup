import { CLEAR, LV, LVN, MATN, TALL, TY, lvRange, stepSum, sym, tnum } from '../data/levels';
import { SU } from '../engine/answerEngine';
import { hasTTS, NativeSR } from '../engine/speech';
import { lvHist, lvProg, save, store, suggestLv } from '../engine/storage';
import { $, esc, fmtDay, pkey } from '../engine/utils';
import type { GameState, SetupDraft } from '../types';

export function renderWelcome(onAfterSubmit: () => void): void {
  const el = $('#view');
  if (!el) return;
  el.innerHTML = `<section class="welcome-grid">
    <div class="welcome-copy">
      <span class="kicker">Speak Up Step Up · Interactive Round</span>
      <h2 class="welcome-h2">Draw a situation.<br><span>Say one sentence.</span></h2>
      <p class="welcome-lead">Each turn deals a <b>situation card</b> and a <b>verb card</b>. Read the situation and its watch cue, choose the matching English tense without translating, and speak one complete sentence aloud.</p>
      <div class="welcome-pills" aria-label="Game highlights">
        <span class="wpill">No translation</span>
        <span class="wpill">Help costs 2 points</span>
        <span class="wpill">Works 100% offline</span>
      </div>
      <form id="wf" class="welcome-form">
        <label for="nm">Your name (for your leaderboard &amp; step certificates)</label>
        <div class="welcome-input-row">
          <input type="text" id="nm" maxlength="40" autocomplete="name" placeholder="Enter learner or trainer name" value="${esc(store.name)}" required>
          <button class="btn">Let's play →</button>
        </div>
      </form>
    </div>

    <aside class="welcome-showcase" aria-hidden="true">
      <div class="showcase-head">
        <span class="sc-tag">Live Turn Preview</span>
        <span class="sc-sub">Situation + Verb → Spoken Sentence</span>
      </div>
      <div class="minideck">
        <div class="mc-card mc-sit">
          <span class="mc-badge">SITUATION</span>
          <strong>EXPERIENCE</strong>
          <small>Present Perfect · −</small>
        </div>
        <span class="mc-plus">+</span>
        <div class="mc-card mc-verb">
          <span class="mc-badge">VERB</span>
          <strong>write</strong>
          <small>Recall V1 / V2 / V3</small>
        </div>
      </div>
      <div class="showcase-bubble">
        <span>Speak in English · Up to <strong>10 pts / turn</strong></span>
      </div>
    </aside>
  </section>`;
  const form = $<HTMLFormElement>('#wf');
  if (form) {
    form.onsubmit = e => {
      e.preventDefault();
      const input = $<HTMLInputElement>('#nm');
      store.name = (input?.value || '').trim() || 'Learner';
      save();
      onAfterSubmit();
    };
  }
}

function stepTag(r: ReturnType<ReturnType<typeof lvHist>['get']>, L: number): string {
  if (r && r.cleared[L]) return `<span class="tag ok">Cleared</span>`;
  const p = lvProg(r, L);
  return p.n ? `<span class="tag">${p.n}/20 · avg ${p.avg.toFixed(1)}</span>` : `<span class="tag">Not started</span>`;
}

export function renderHome(G: GameState | null): void {
  const el = $('#view');
  if (!el) return;
  const H = lvHist(G);
  const r = H.get(pkey(store.name));
  const sug = suggestLv(store.name, G, H);
  if (!store.sel) store.sel = sug;
  const sel = store.sel;
  const pg = lvProg(r, sel);
  const done = r && r.cleared[sel];
  const shortLabel = (L: number) => (L === 5 ? 'Star' : LV[L].n);
  el.innerHTML = `<div class="home-head"><h2 class="greet">Namaste, ${esc(store.name)}!</h2><p class="muted small" style="margin:3px 0 0">Pick a step · Clear with 8+ avg over 20 turns (max 2 Helps).</p></div>
  <div class="stairs" role="group" aria-label="Choose speaking step">${LVN.map(L => `<button class="step ${r && r.cleared[L] ? 'done' : ''} ${sel === L ? 'sel' : ''}" data-act="sel" data-v="${L}" style="--lc:${LV[L].c}" aria-pressed="${sel === L}"><span class="num">${r && r.cleared[L] ? '✓' : L}</span><span class="st-name">${shortLabel(L)}</span>${L === sug ? '<span class="you-dot" title="Your current step">★</span>' : ''}</button>`).join('')}</div>
  <div class="panel lvpanel" style="border-color:${LV[sel].c}">
    <div class="row" style="align-items:center;gap:8px"><span class="lvchip" style="background:${LV[sel].c};flex:none">Step ${sel}: ${LV[sel].n} · “${LV[sel].m}”</span><span class="small muted" style="flex:1 1 180px">${stepSum(sel)}</span>${sel === sug ? '<span class="you">Your step</span>' : ''}${done ? '<span class="tag ok">Cleared</span>' : ''}</div>
    <p class="small" style="margin:8px 0 0;color:var(--navy2)">${esc(LV[sel].can)}</p>
    ${
      done
        ? `<p class="small" style="margin:8px 0 0">Cleared on ${fmtDay(done.day)} with avg ${done.avg}. <button class="link" data-act="cert" data-v="${esc(pkey(store.name))}|${sel}">View certificate</button></p>`
        : `<div class="prog"><span class="meter"><i style="width:${(pg.n / CLEAR.turns) * 100}%;background:${LV[sel].c}"></i></span><span class="small muted">${pg.n} of ${CLEAR.turns} turns · avg ${pg.n ? pg.avg.toFixed(1) : '–'} (needs 8) · Help ${pg.h}/2</span></div>`
    }
    ${!done && sel > 1 && pg.n10 >= CLEAR.dropTurns && (pg.a10 ?? 0) < CLEAR.drop ? `<p class="note warn">Averaging under 5 over the last 10 turns here. Drop back to ${LV[sel - 1].n} for a while, then climb again.</p>` : ''}
    <div class="row" style="margin-top:12px;align-items:center"><div class="seg" role="group" aria-label="Turns"><button data-act="soloT" data-v="6" aria-pressed="${store.soloTurns === 6}">6 turns</button><button data-act="soloT" data-v="12" aria-pressed="${store.soloTurns === 12}">12 turns</button></div><button class="btn" data-act="solo" style="flex:2 1 160px">Play Step ${sel} →</button></div>
    ${G && !G.done ? `<button class="btn ghost block" data-act="resume" style="margin-top:10px">Continue game in progress (${esc(G.players.map(p => p.name).join(', '))})</button>` : ''}
  </div>
  <div class="home-actions-grid">
    <div class="panel compact-panel"><div><h3>Play together</h3><p class="small muted" style="margin:4px 0 10px">2–6 players pass one device, each at their own step.</p></div><button class="btn ghost block" data-act="setup">Set up a group game</button></div>
    <div class="panel compact-panel"><div><h3>Set 5: phrasal verbs</h3><p class="small muted" style="margin:4px 0 10px">${store.bonus ? '40 phrasal verbs unlocked for Star Speaker & custom games.' : 'Unlock 40 extra phrasal verb cards (Set 5) for free.'}</p></div><button class="btn ghost block" data-act="bonus">${store.bonus ? 'Practise phrasal verbs' : 'Claim Set 5 gift'}</button></div>
  </div>
  <p class="note">Scores stay saved locally on this device.${stepTag(r, sel) ? '' : ''}</p>`;
}

export function renderSettings(): void {
  const el = $('#view');
  if (!el) return;
  el.innerHTML = `<h2 class="greet">Settings</h2>
  <label for="sn">Your name</label><input type="text" id="sn" maxlength="40" value="${esc(store.name)}">
  <label for="sl">Speech accent</label><select id="sl">${[
    ['en-IN', 'English (India)'],
    ['en-GB', 'English (UK)'],
    ['en-US', 'English (US)']
  ]
    .map(([v, t]) => `<option value="${v}" ${store.lang === v ? 'selected' : ''}>${t}</option>`)
    .join('')}</select>
  <label class="check"><input type="checkbox" id="ss" ${store.sound ? 'checked' : ''}> Sounds</label>
  <label class="check"><input type="checkbox" id="sp" ${store.pace ? 'checked' : ''}> Take 1 point off when a player speaks after the prep time (&gt;)</label>
  <div class="row" style="margin-top:18px"><button class="btn" data-act="sset">Save</button><button class="btn ghost" data-act="reset">Clear this device's scores</button></div>
  <div class="panel small"><b>Listening:</b> ${NativeSR ? 'browser speech recognition' : 'not available here, so type the sentence'}.<br><b>Listen (read aloud):</b> ${hasTTS ? 'browser text-to-speech' : 'not available here'}.<br><b>Scores:</b> kept locally on this device.</div>`;
}

export function renderSetup(setupDraft: SetupDraft): void {
  const el = $('#view');
  if (!el) return;
  const u = setupDraft;
  const lvm = u.mode === 'level';
  const head = `<h2 class="greet">New group game</h2><p class="muted" style="margin:4px 0 12px">Turns go round the players in order. Pass the phone when the app asks.</p>
  <div class="seg" role="group" aria-label="How to set the game"><button data-act="mode" data-v="level" aria-pressed="${lvm}">By step</button><button data-act="mode" data-v="custom" aria-pressed="${!lvm}">Custom</button></div>
  <p class="note" style="margin-top:8px">${lvm ? 'Each player plays at their own step. The step sets the tenses, sentence types, verb sets and prep time.' : 'You choose the tenses, sentence types, verb set and prep time for everyone.'}</p>`;
  const turns = `<label for="turns">Turns each</label><select id="turns">${[4, 6, 8, 10, 12].map(n => `<option ${n == u.turns ? 'selected' : ''}>${n}</option>`).join('')}</select><p class="note" style="margin-top:4px">Twelve fills a score sheet; six suits a short session.</p>`;
  if (lvm) {
    el.innerHTML =
      head +
      `<h3 style="margin-top:16px">Players and steps</h3>${u.rows
        .map(
          (r, i) =>
            `<div class="prow"><input type="text" class="pname" data-i="${i}" value="${esc(r.name)}" placeholder="Player ${i + 1}" maxlength="24" aria-label="Player ${i + 1} name"><select class="plv" data-i="${i}" aria-label="Step for player ${i + 1}">${LVN.map(L => `<option value="${L}" ${L == r.lv ? 'selected' : ''}>Step ${L}: ${LV[L].n}</option>`).join('')}</select><button class="link" data-act="delp" data-v="${i}" aria-label="Remove player ${i + 1}">✕</button></div>`
        )
        .join('')}
    ${u.rows.length < 6 ? '<button class="btn ghost" data-act="addp">+ Add player</button>' : ''}
    <p class="note">A name already on the leaderboard gets its next step suggested.</p>${turns}
    <div class="row" style="margin-top:18px"><button class="btn" data-act="start">Start game</button><button class="btn ghost" data-act="home">Cancel</button></div>`;
    return;
  }
  el.innerHTML =
    head +
    `<label for="names">Players, one per line (2 to 6)</label><textarea id="names" rows="4">${esc(u.names)}</textarea>
  <div class="row"><div>${turns}</div><div><label for="limit">Prep time</label><select id="limit">${[10, 15, 20, 30, 45].map(n => `<option value="${n}" ${n == u.limit ? 'selected' : ''}>${n} seconds</option>`).join('')}</select></div></div>
  <h3 style="margin-top:14px">Tenses in play</h3><div class="chips">${TALL.map(n => `<button data-act="tz" data-v="${n}" aria-pressed="${u.tenses.includes(n)}">${tnum(n)}${n === 8 ? '' : '.'} ${SU.TENSES[n].n}</button>`).join('')}</div>
  <h3 style="margin-top:14px">Sentence types</h3><div class="chips">${(Object.keys(TY) as Array<keyof typeof TY>).map(y => `<button data-act="ty" data-v="${y}" aria-pressed="${u.types.includes(y)}">${sym(y)} ${TY[y]}</button>`).join('')}</div>
  <h3 style="margin-top:14px">Verb set to start with</h3><div class="chips">${[1, 2, 3, 4, 5].map(n => `<button data-act="mt" data-v="${n}" aria-pressed="${u.mat === n}" ${n === 5 && !store.bonus ? 'disabled title="Claim the Set 5 gift first"' : ''}>Set ${n}: ${MATN[n]}</button>`).join('')}</div>
  <p class="note">Switch off what your learners haven’t learnt yet. Custom games don’t count towards clearing a step.</p>
  <div class="row" style="margin-top:18px"><button class="btn" data-act="start">Start game</button><button class="btn ghost" data-act="home">Cancel</button></div>`;
}

export function grabSetup(setupDraft: SetupDraft | null): void {
  if (!setupDraft) return;
  const u = setupDraft;
  const n = $<HTMLTextAreaElement>('#names');
  const t = $<HTMLSelectElement>('#turns');
  const l = $<HTMLSelectElement>('#limit');
  if (n) u.names = n.value;
  if (t) u.turns = +t.value;
  if (l) u.limit = +l.value;
  document.querySelectorAll<HTMLInputElement>('.pname').forEach(i => {
    const r = u.rows[+i.dataset.i!];
    if (r) r.name = i.value;
  });
}

export { lvRange };
