import { store } from './storage';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

const win = typeof window !== 'undefined' ? (window as unknown as Record<string, unknown>) : {};

export const NativeSR: SpeechRecognitionCtor | undefined =
  (win.SpeechRecognition as SpeechRecognitionCtor | undefined) ||
  (win.webkitSpeechRecognition as SpeechRecognitionCtor | undefined);

export const hasTTS =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof SpeechSynthesisUtterance !== 'undefined';

let actx: AudioContext | null = null;

export function beep(ok: boolean): void {
  if (!store.sound || typeof window === 'undefined') return;
  try {
    const Ctx = (win.AudioContext || win.webkitAudioContext) as typeof AudioContext | undefined;
    if (!Ctx) return;
    actx = actx || new Ctx();
    (ok ? [523, 659, 784] : [330, 262]).forEach((f, i) => {
      if (!actx) return;
      const o = actx.createOscillator();
      const g = actx.createGain();
      const t = actx.currentTime + i * 0.11;
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g).connect(actx.destination);
      o.start(t);
      o.stop(t + 0.25);
    });
  } catch {
    // ignore audio errors
  }
}

export function speak(text: string): void {
  if (!hasTTS) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/…/g, 'something'));
    u.lang = store.lang || 'en-IN';
    window.speechSynthesis.speak(u);
  } catch {
    // ignore speech synthesis errors
  }
}

export interface SpeechControllerHandlers {
  onStartPrep: () => void;
  onShowHeard: (text: string, live?: boolean) => void;
  onSetStatus: (text: string) => void;
  onFail: (code?: string) => void;
  onHeard: (alts: string[]) => void;
  onListeningChange: (listening: boolean) => void;
}

export function createSpeechController(handlers: SpeechControllerHandlers) {
  let rec: SpeechRecognitionInstance | null = null;
  let listening = false;

  const setListening = (next: boolean) => {
    listening = next;
    handlers.onListeningChange(next);
  };

  return {
    isListening: () => listening,
    start: () => {
      handlers.onStartPrep();
      if (NativeSR) {
        try {
          rec = new NativeSR();
          rec.lang = store.lang;
          rec.interimResults = true;
          rec.maxAlternatives = 3;
          rec.continuous = false;
          let alts: string[] = [];
          rec.onresult = ev => {
            const r = ev.results[ev.results.length - 1];
            const a = Array.from({ length: r.length }, (_, idx) => r[idx].transcript);
            handlers.onShowHeard(a[0], !r.isFinal);
            if (r.isFinal) alts = a;
          };
          rec.onerror = ev => {
            setListening(false);
            if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') handlers.onFail('not_granted');
            else {
              handlers.onSetStatus(
                ev.error === 'no-speech' ? 'I didn’t hear anything. Tap the mic and speak.' : 'Speech error. You can type instead.'
              );
            }
          };
          rec.onend = () => {
            if (listening) {
              setListening(false);
              if (alts.length) handlers.onHeard(alts);
              else handlers.onSetStatus('Tap the mic and say your sentence.');
            } else {
              handlers.onListeningChange(false);
            }
          };
          setListening(true);
          handlers.onSetStatus('Listening… speak now');
          rec.start();
        } catch {
          handlers.onFail();
        }
        return;
      }
      handlers.onFail();
    },
    stop: () => {
      if (rec) {
        try {
          rec.stop();
        } catch {
          // ignore stop error
        }
      }
    }
  };
}
