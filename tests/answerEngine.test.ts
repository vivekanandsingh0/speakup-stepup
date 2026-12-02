import { describe, expect, it } from 'vitest';
import { SITS } from '../src/game/data/situations';
import { VS, full } from '../src/game/data/verbs';
import { SU } from '../src/game/engine/answerEngine';
import { model } from '../src/game/engine/graphics';

const findVerb = (word: string, particle = '') => {
  const v = VS.find(x => x.w === word && x.p === particle);
  if (!v) throw new Error(`Verb not found: ${word} ${particle}`);
  return { w: full(v)[0], f: v.f, p: v.p };
};

const findSit = (code: string) => {
  const s = SITS.find(x => x.c === code);
  if (!s) throw new Error(`Situation not found: ${code}`);
  return s;
};

describe('Datasets', () => {
  it('contains all 200 verbs across 5 sets and 17 situations', () => {
    expect(VS).toHaveLength(200);
    expect(SITS).toHaveLength(17);
  });
});

describe('SU.tokenize', () => {
  it('expands contractions cleanly', () => {
    expect(SU.tokenize("She won't go")).toEqual([['she'], ['will'], ['not'], ['go']]);
    expect(SU.tokenize("I'm gonna eat")).toEqual([['i'], ['am'], ['going'], ['to'], ['eat']]);
    expect(SU.tokenize("They haven't slept")).toEqual([['they'], ['have'], ['not'], ['slept']]);
  });
});

describe('SU.check', () => {
  it('scores valid present simple HABIT statement 10/10 and catches s/es error', () => {
    const verb = findVerb('walk');
    const sit = findSit('HABIT');
    expect(SU.check('She walks to work every day.', verb, sit, '+').score).toBe(10);

    const badAg = SU.check('She walk to work every day.', verb, sit, '+');
    expect(badAg.score).toBe(8);
    expect(badAg.issues[0].msg).toContain('walks');
  });

  it('scores PAST EVENT negative and question correctly', () => {
    const verb = findVerb('call');
    const sit = findSit('EVENT');
    expect(SU.check("He didn't call me yesterday.", verb, sit, '-').score).toBe(10);
    expect(SU.check('Did you call him?', verb, sit, '?').score).toBe(10);
    expect(SU.check('He called me.', verb, sit, '?').parts.type).toBe(0);
  });

  it('supports phrasal verb splitting', () => {
    const verb = findVerb('switch', 'on');
    const sit = findSit('NOW');
    expect(SU.check('She is switching the fan on right now.', verb, sit, '+').score).toBe(10);
  });

  it('catches made-up irregular verb forms', () => {
    const verb = findVerb('go');
    const sit = findSit('EVENT');
    const res = SU.check('They goed home yesterday.', verb, sit, '+');
    expect(res.found).toBe(true);
    expect(res.parts.form).toBe(0);
  });

  it('handles POSSESSION and HOPE special situation rules', () => {
    const sitPoss = findSit('POSSESSION');
    const verbPlay = findVerb('play');
    expect(SU.check('They have a playing club.', verbPlay, sitPoss, '+').score).toBe(10);

    const sitHope = findSit('HOPE');
    const verbWin = findVerb('win');
    expect(SU.check('They hope to win the match.', verbWin, sitHope, '+').score).toBe(10);
  });

  it('evaluates Star Speaker two-sentence follow-up', () => {
    const verb = findVerb('speak');
    const sit = findSit('EXPERIENCE');
    const missingFollow = SU.check('I have spoken to her.', verb, sit, '+', { two: true, follow: '' });
    expect(missingFollow.score).toBe(9);

    const withFollow = SU.check('I have spoken to her.', verb, sit, '+', {
      two: true,
      follow: 'Why did you ask?'
    });
    expect(withFollow.score).toBe(10);
  });

  it('generates valid model answers for every situation', () => {
    const v = VS[0];
    const fv = full(v);
    for (const sit of SITS) {
      expect(model(sit, '+', fv, 'She').length).toBeGreaterThan(3);
      expect(model(sit, '-', fv, 'They').length).toBeGreaterThan(3);
      expect(model(sit, '?', fv, 'He').endsWith('?')).toBe(true);
      expect(model(sit, '!', fv, 'I').endsWith('!')).toBe(true);
    }
  });
});
