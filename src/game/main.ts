import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/space-grotesk';
import './styles.css';
import { LV, TALL } from './data/levels';
import { SITS } from './data/situations';
import { VS, full } from './data/verbs';
import { SU } from './engine/answerEngine';
import { rCert, saveCert } from './engine/certificate';
import { model } from './engine/graphics';
import { beep, createSpeechController, speak } from './engine/speech';
import { archive, lvHist, save, sheetGame, sheetText, store, suggestLv } from './engine/storage';
import { $, localDay, pkey, rnd, shuffle, toast } from './engine/utils';
import type { CertRequest, GameState, PlayerState, ScreenName, SentenceType, SetupDraft, ViewName } from './types';
import { rChart } from './views/chart';
import { rLeaders } from './views/leaders';
import { finalScore, renderDone, renderPass, renderPlay, resetDealtAt, tick } from './views/play';
import { rSheet } from './views/sheet';
import { grabSetup, renderHome, renderSettings, renderSetup, renderWelcome } from './views/welcome';

let G: GameState | null = store.game;
let screen: ScreenName = G && !G.done ? 'resume' : 'home';
let copyMsg = '';
let certNow: CertRequest | null = null;
let setupDraft: SetupDraft | null = null;

const VIEWS: ViewName[] = ['play', 'chart', 'scores', 'leaders'];
let view: ViewName = 'play';

const isLv = (): boolean => !!(G && G.mode === 'level');
const curP = (): PlayerState => G!.players[G!.cur];
const curLv = () => (isLv() ? LV[curP().lv || 1] : null);
const curTenses = (): number[] => (isLv() ? curLv()!.tenses : G!.tenses);
const curTypes = (): SentenceType[] => (isLv() ? curLv()!.types : G!.types);

function nextVerb(): number {
  if (!G) return 0;
  if (isLv()) {
    const L = curP().lv || 1;
    const sets = LV[L].sets;
    G.vp = G.vp || {};
    let p = G.vp[L];
    if (!Array.isArray(p) || !p.length) {
      p = shuffle(VS.map((_, i) => i).filter(i => sets.includes(VS[i].set)));
      G.vp[L] = p;
    }
    let vi = p.pop()!;
    if (G.card && vi === G.card.vi && p.length) {
      p.unshift(vi);
      vi = p.pop()!;
    }
    return vi;
  }
  const m = G.mat || 1;
  if (!Array.isArray(G.pile) || !G.pile.length || G.pileMat !== m) {
    G.pile = shuffle(VS.map((_, i) => i).filter(i => VS[i].set === m));
    G.pileMat = m;
  }
  let vi = G.pile.pop()!;
  if (G.card && vi === G.card.vi && G.pile.length) {
    G.pile.unshift(vi);
    vi = G.pile.pop()!;
  }
  return vi;
}

function nextSituation(): [number, SentenceType] {
  const ten = curTenses();
  const tys = curTypes();
  const key = ten.join(',') + '|' + tys.join(',');
  G!.cps = G!.cps || {};
  let p = G!.cps[key];
  if (!Array.isArray(p) || !p.length) {
    const deck: [number, SentenceType][] = [];
    SITS.forEach((c, i) => {
      if (ten.includes(c.t)) tys.forEach(t => deck.push([i, t]));
    });
    p = shuffle(deck);
    G!.cps[key] = p;
  }
  return p.pop()!;
}

function deal(): void {
  if (!G) return;
  const [si, type] = nextSituation();
  const vi = nextVerb();
  const sj = isLv() ? curLv()!.subj : LV[2].subj;
  G.card = {
    si,
    type,
    vi,
    subj: sj[rnd(sj.length)],
    start: Date.now(),
    prep: null,
    said: '',
    follow: '',
    step: 1,
    res: null,
    score: null,
    tags: [],
    rev: false,
    hint: false,
    help: false,
    retried: false
  };
}

function go(v: ViewName): void {
  if (location.hash !== '#' + v) location.hash = v;
  else render();
}

function newGame(o: Partial<GameState>): void {
  G = Object.assign(
    {
      gid: 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      started: new Date().toISOString(),
      cur: 0,
      card: null,
      pile: null,
      pileMat: null,
      vp: {},
      cps: {},
      done: false,
      mode: 'level' as const,
      solo: false,
      turnsEach: 12,
      limit: 20,
      tenses: TALL.slice(),
      types: ['+', '-', '?', '!'] as SentenceType[],
      mat: 1,
      players: []
    },
    o
  );
  store.game = G;
  store.sp = 0;
  deal();
  screen = G.players.length > 1 ? 'pass' : 'play';
  save();
  go('play');
}

function nextPlayer(): boolean {
  if (!G) return false;
  const n = G.players.length;
  for (let j = 1; j <= n; j++) {
    const i = (G.cur + j) % n;
    if (G.players[i].turns.length < G.turnsEach) {
      G.cur = i;
      return true;
    }
  }
  return false;
}

function stopPrep(): void {
  const k = G && G.card;
  if (k && k.prep == null) {
    k.prep = Math.round((Date.now() - k.start) / 1000);
    save();
  }
}

function setMic(): void {
  const m = $('#mic');
  if (m) {
    m.classList.toggle('on', speech.isListening());
    m.setAttribute('aria-label', speech.isListening() ? 'Stop and check' : 'Speak your sentence');
  }
}

function setStatus(t: string): void {
  const s = $('#status');
  if (s) s.textContent = t;
}

function showHeard(t: string, live?: boolean): void {
  const h = $('#heard');
  if (h) {
    h.textContent = t ? `“${String(t).trim()}”` : '';
    (h as HTMLElement).style.opacity = live ? '0.75' : '1';
  }
}

function speechFail(code?: string): void {
  setStatus(
    code === 'not_granted'
      ? 'The microphone is blocked here. Type your sentence below.'
      : 'Speech isn’t available here. Type your sentence below.'
  );
  const tb = $('#typebox');
  if (tb) {
    (tb as HTMLElement).hidden = false;
    const i = $<HTMLInputElement>('#typed');
    if (i) i.focus();
  }
}

function evaluate(): void {
  if (!G || !G.card) return;
  const k = G.card;
  const c = SITS[k.si];
  const v = VS[k.vi];
  const two = !!(isLv() && curLv()!.two);
  const r = SU.check(
    k.alts && k.alts.length ? k.alts : [k.said],
    { w: full(v)[0], f: v.f, p: v.p },
    c,
    k.type,
    { two, follow: k.follow }
  );
  k.said = r.heard || k.said;
  k.res = r;
  k.score = r.score;
  save();
  beep(r.score >= 8);
  renderPlayView();
  const ra = $('#resultArea');
  if (ra && ra.scrollIntoView) ra.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function heard(alts: string[]): void {
  if (!G || !G.card || G.card.res) return;
  const k = G.card;
  const two = !!(isLv() && curLv()!.two);
  if (two && k.step === 1) {
    k.said = alts[0];
    k.alts = alts;
    k.step = 2;
    save();
    renderPlayView();
    setStatus('Now your follow-up: ask a question or give a reason');
    return;
  }
  if (two) k.follow = alts[0];
  else {
    k.said = alts[0];
    k.alts = alts;
  }
  evaluate();
}

const speech = createSpeechController({
  onStartPrep: stopPrep,
  onShowHeard: showHeard,
  onSetStatus: setStatus,
  onFail: speechFail,
  onHeard: heard,
  onListeningChange: () => setMic()
});

function saveTurn(): void {
  if (!G || !G.card) return;
  const k = G.card;
  const c = SITS[k.si];
  const v = VS[k.vi];
  stopPrep();
  const limit = isLv() ? curLv()!.limit : G.limit;
  const over = (k.prep ?? 0) > limit;
  const fin = finalScore(k, G);
  const before = lvHist(G).get(pkey(curP().name));
  const had = before ? { ...before.cleared } : {};
  curP().turns.push({
    si: k.si,
    t: c.t,
    c: c.c,
    type: k.type,
    v: full(v)[0],
    set: v.set,
    prep: k.prep,
    over,
    lv: isLv() ? curP().lv || 1 : null,
    said: k.said,
    follow: k.follow || '',
    score: fin,
    base: k.score,
    auto: k.res ? k.res.score : null,
    help: !!k.help,
    pace: !!(store.pace && over),
    tags: k.tags,
    fb: k.res && k.res.issues[0] ? k.res.issues[0].msg : '',
    at: new Date().toISOString(),
    day: localDay(new Date())
  });
  archive(G);
  const after = lvHist(G).get(pkey(curP().name));
  const L = curP().lv;
  if (isLv() && L && after && after.cleared[L] && !had[L]) {
    toast(`${curP().name} cleared Step ${L}: ${LV[L].n}!`);
    beep(true);
  }
  if (nextPlayer()) {
    deal();
    screen = G.players.length > 1 ? 'pass' : 'play';
  } else {
    G.done = true;
    G.card = null;
    screen = 'done';
  }
  save();
  render();
  if (window.scrollTo) window.scrollTo(0, 0);
}

function renderPlayView(): void {
  if (!store.name) return renderWelcome(render);
  if (screen === 'settings') return renderSettings();
  if (screen === 'setup' && setupDraft) return renderSetup(setupDraft);
  if (G && !G.done && (screen === 'play' || screen === 'pass')) {
    if (screen === 'pass') return renderPass(G);
    return renderPlay(G, speech.isListening(), text => {
      if (!G?.card) return;
      G.card.typing = true;
      stopPrep();
      showHeard(text);
      heard([text]);
    });
  }
  if (G && G.done && screen === 'done') return renderDone(G);
  renderHome(G);
}

function render(): void {
  const hash = location.hash.slice(1) as ViewName;
  view = VIEWS.includes(hash) ? hash : 'play';
  document.querySelectorAll<HTMLAnchorElement>('.tabs a').forEach(a => {
    if (a.getAttribute('href') === '#' + view) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const el = $('#view');
  if (!el) return;
  el.className = 'view';
  if (view === 'chart') el.innerHTML = rChart();
  else if (view === 'scores') el.innerHTML = rSheet(G, copyMsg);
  else if (view === 'leaders') el.innerHTML = rLeaders(G);
  else renderPlayView();
  rCert(certNow, G);
}

document.addEventListener('click', e => {
  const target = e.target as HTMLElement | null;
  const b = target?.closest<HTMLButtonElement | HTMLElement>('[data-act]');
  if (!b || (b as HTMLButtonElement).disabled) return;
  const a = b.dataset.act;
  const v = b.dataset.v ?? '';
  const k = G && G.card;
  switch (a) {
    case 'sel':
      store.sel = +v;
      break;
    case 'soloT':
      store.soloTurns = +v;
      break;
    case 'solo':
      newGame({
        mode: 'level',
        solo: true,
        turnsEach: store.soloTurns,
        players: [{ name: store.name, lv: store.sel || 1, note: '', turns: [] }]
      });
      return;
    case 'resume':
      if (!G || !G.card) break;
      screen = G.players.length > 1 ? 'pass' : 'play';
      if (screen === 'play') G.card.start = Date.now();
      break;
    case 'setup': {
      const H = lvHist(G);
      setupDraft = {
        mode: 'level',
        rows: [
          { name: store.name, lv: suggestLv(store.name, G, H) },
          { name: '', lv: 1 }
        ],
        names: store.name + '\n',
        turns: 12,
        limit: 20,
        tenses: [1, 2, 3, 4, 5, 6, 7, 8],
        types: ['+', '-', '?', '!'],
        mat: 1
      };
      screen = 'setup';
      break;
    }
    case 'mode':
      if (!setupDraft) break;
      grabSetup(setupDraft);
      setupDraft.mode = v as 'level' | 'custom';
      if (v === 'custom') {
        setupDraft.names = setupDraft.rows.map(r => r.name.trim()).filter(Boolean).join('\n');
      }
      break;
    case 'addp':
      if (!setupDraft) break;
      grabSetup(setupDraft);
      setupDraft.rows.push({ name: '', lv: 1 });
      break;
    case 'delp':
      if (!setupDraft) break;
      grabSetup(setupDraft);
      setupDraft.rows.splice(+v, 1);
      if (!setupDraft.rows.length) setupDraft.rows.push({ name: '', lv: 1 });
      break;
    case 'tz':
    case 'ty': {
      if (!setupDraft) break;
      grabSetup(setupDraft);
      if (a === 'tz') {
        const val = +v;
        const arr = setupDraft.tenses;
        if (arr.includes(val)) {
          if (arr.length > 1) setupDraft.tenses = arr.filter(x => x !== val);
        } else {
          setupDraft.tenses = [...arr, val].sort((x, y) => x - y);
        }
      } else {
        const val = v as SentenceType;
        const arr = setupDraft.types;
        if (arr.includes(val)) {
          if (arr.length > 1) setupDraft.types = arr.filter(x => x !== val);
        } else {
          setupDraft.types = [...arr, val].sort();
        }
      }
      break;
    }
    case 'mt':
      if (!setupDraft) break;
      grabSetup(setupDraft);
      setupDraft.mat = +v;
      break;
    case 'start': {
      if (!setupDraft) break;
      grabSetup(setupDraft);
      const u = setupDraft;
      if (u.mode === 'level') {
        const rows = u.rows.filter(r => r.name.trim()).slice(0, 6);
        if (rows.length < 2) { toast('Add at least two players'); return; }
        newGame({
          mode: 'level',
          turnsEach: u.turns,
          players: rows.map(r => ({ name: r.name.trim(), lv: +r.lv || 1, note: '', turns: [] }))
        });
      } else {
        const names = u.names.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 6);
        if (names.length < 2) { toast('Add at least two players'); return; }
        newGame({
          mode: 'custom',
          turnsEach: u.turns,
          limit: u.limit,
          tenses: u.tenses,
          types: u.types,
          mat: u.mat,
          players: names.map(n => ({ name: n, lv: null, note: '', turns: [] }))
        });
      }
      return;
    }
    case 'bonus':
      if (!store.bonus) {
        store.bonus = true;
        toast('Set 5 unlocked: 40 phrasal verbs');
      } else {
        newGame({
          mode: 'custom',
          solo: true,
          turnsEach: 6,
          limit: 20,
          tenses: TALL.slice(),
          types: ['+', '-', '?', '!'],
          mat: 5,
          players: [{ name: store.name, lv: null, note: '', turns: [] }]
        });
        return;
      }
      break;
    case 'ready2':
      if (!G || !G.card) break;
      screen = 'play';
      G.card.start = Date.now();
      break;
    case 'ready':
      stopPrep();
      break;
    case 'mic':
      if (!k || k.res) return;
      if (speech.isListening()) speech.stop();
      else speech.start();
      return;
    case 'typeit': {
      if (k) k.typing = true;
      const tb = $('#typebox');
      if (tb) {
        (tb as HTMLElement).hidden = false;
        $<HTMLInputElement>('#typed')?.focus();
      }
      return;
    }
    case 'hint':
      if (k) k.hint = true;
      break;
    case 'help':
      if (k) k.help = true;
      break;
    case 'redraw':
      deal();
      resetDealtAt();
      break;
    case 'retry':
      if (!k) break;
      k.res = null;
      k.score = null;
      k.said = '';
      k.follow = '';
      k.step = 1;
      k.alts = null;
      k.retried = true;
      break;
    case 'reveal':
      if (k) k.rev = !k.rev;
      break;
    case 'listen':
      if (k) speak(model(SITS[k.si], k.type, full(VS[k.vi]), k.subj));
      return;
    case 'chlisten':
      speak(v);
      return;
    case 'score':
      if (k) k.score = +v;
      break;
    case 'tag':
      if (k) k.tags = k.tags.includes(v) ? k.tags.filter(x => x !== v) : [...k.tags, v];
      break;
    case 'save':
      saveTurn();
      return;
    case 'pmat':
      if (G && k && +v !== (G.mat || 1)) {
        G.mat = +v;
        G.pile = null;
        k.vi = nextVerb();
        k.help = false;
      }
      break;
    case 'again': {
      if (!G) return;
      const g = G;
      if (g.mode === 'level') {
        newGame({
          mode: 'level',
          solo: g.solo,
          turnsEach: g.turnsEach,
          players: g.players.map(p => ({ name: p.name, lv: suggestLv(p.name, G), note: '', turns: [] }))
        });
      } else {
        newGame({
          mode: 'custom',
          solo: g.solo,
          turnsEach: g.turnsEach,
          limit: g.limit,
          tenses: g.tenses,
          types: g.types,
          mat: g.mat,
          players: g.players.map(p => ({ name: p.name, lv: null, note: '', turns: [] }))
        });
      }
      return;
    }
    case 'home':
      screen = 'home';
      store.sel = null;
      if (view !== 'play') {
        save();
        go('play');
        return;
      }
      break;
    case 'gear':
      screen = 'settings';
      if (view !== 'play') {
        save();
        go('play');
        return;
      }
      break;
    case 'sset': {
      const sn = $<HTMLInputElement>('#sn');
      const sl = $<HTMLSelectElement>('#sl');
      const ss = $<HTMLInputElement>('#ss');
      const sp = $<HTMLInputElement>('#sp');
      store.name = (sn?.value || '').trim() || store.name;
      if (sl) store.lang = sl.value;
      if (ss) store.sound = ss.checked;
      if (sp) store.pace = sp.checked;
      screen = G && !G.done ? 'play' : 'home';
      toast('Saved');
      break;
    }
    case 'reset':
      if (b.dataset.sure) {
        store.games = [];
        store.game = null;
        G = null;
        store.sel = null;
        screen = 'home';
        toast('This device’s scores are cleared');
      } else {
        b.dataset.sure = '1';
        b.textContent = 'Tap again to confirm';
        return;
      }
      break;
    case 'cell':
      store.cs = +v;
      break;
    case 'pl':
      store.sp = +v;
      copyMsg = '';
      break;
    case 'copy': {
      const txt = sheetText(G);
      navigator.clipboard
        .writeText(txt)
        .then(() => {
          copyMsg = 'Copied. Paste it into WhatsApp or email.';
          render();
        })
        .catch(() => {
          copyMsg = 'Copy was blocked here. Select the sheet and copy it by hand.';
          render();
        });
      return;
    }
    case 'lper':
      store.lper = v as 'week' | 'all';
      break;
    case 'lflt':
      store.lflt = +v;
      break;
    case 'lk':
      store.lk = v;
      break;
    case 'cert': {
      const [kk, L] = String(v).split('|');
      certNow = { key: kk, L: +L };
      save();
      rCert(certNow, G);
      return;
    }
    case 'cclose':
      certNow = null;
      rCert(certNow, G);
      return;
    case 'cpdf':
      saveCert('pdf', certNow, G);
      return;
    case 'cpng':
      saveCert('png', certNow, G);
      return;
    default:
      return;
  }
  if (G) store.game = G;
  save();
  render();
});

document.addEventListener('input', e => {
  const target = e.target as HTMLTextAreaElement | null;
  if (target && target.id === 'pnote') {
    const g = sheetGame(G);
    if (!g) return;
    const p = g.players[store.sp];
    p.note = target.value;
    if (g === G) {
      store.game = G;
      archive(G);
    } else {
      const i = store.games.indexOf(g as (typeof store.games)[number]);
      if (i >= 0) store.games[i] = g as (typeof store.games)[number];
    }
    save();
  }
});

document.addEventListener('change', e => {
  const target = e.target as HTMLSelectElement | HTMLInputElement | null;
  if (!target) return;
  if (target.id === 'cverb') {
    store.cv = +target.value;
    save();
    render();
  } else if (target.classList.contains('plv') && setupDraft) {
    const r = setupDraft.rows[+target.dataset.i!];
    if (r) {
      r.lv = +target.value;
      r.man = true;
    }
  } else if (target.classList.contains('pname') && setupDraft) {
    const r = setupDraft.rows[+target.dataset.i!];
    if (r) {
      r.name = target.value;
      if (!r.man && r.name.trim()) {
        r.lv = suggestLv(r.name, G);
        const s = document.querySelector<HTMLSelectElement>(`.plv[data-i="${target.dataset.i}"]`);
        if (s) s.value = String(r.lv);
      }
    }
  }
});

window.addEventListener('hashchange', render);
setInterval(() => {
  if (view === 'play' && screen === 'play' && G && G.card && G.card.prep == null && !G.card.res) tick(G);
}, 250);

if (screen === 'resume' && G) screen = G.players.length > 1 ? 'pass' : 'play';
render();
