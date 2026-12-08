/* Find the slip. The trig integral workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a wave a·cos(kx) or a·sin(kx) to undo, and three
 * numbered lines: the slope of the swapped wave, the c in front, and the
 * integral; a line that holds is shut, told as holding and checked; the slip
 * is found, counted, toasted, named and put right with the slope of the
 * right F checked to be the wave, and a new wave follows, and a first find
 * is counted apart. Every button is named, undoing a wave by hand steps
 * aside and comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('tqsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => TrigSlip.at(TrigSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#tqsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#itTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['itSets', 'itFig', 'itF', 'itFun', 'itStep', 'itRead', 'itGoalPanel'];

module.exports = {
  name: 'trigslip',
  title: 'Find the slip · the line where undoing a wave goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ysolde');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see a wave undone in three lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeTrigInt');
    t.eq('the trig integral workshop opens', await t.screen(), 's-trigint');
    t.eq('undoing a wave by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('undoing a wave by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('iqBox').innerText)).startsWith(
      'To undo a wave, take the slope of the swapped wave, find the c in front that makes it the wave, and write F: three lines.'));
    const q = await t.ev(() => document.getElementById('tqsQ').innerText.trim());
    t.ok('the wave is shown', /^∫ −?\d*(sin|cos)\(\dx\) dx = \?$/.test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#tqsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('three lines are offered', labels.length, 3);
    t.ok('each is named by its number and what it says',
      /^Line 1: The slope of (sin|cos)\(\dx\) is −?\d*(sin|cos)\(\dx\)$/.test(labels[0])
      && /^Line 2: So c × .+ has to make −?\d+: c = .+ = .+$/.test(labels[1])
      && /^Line 3: So ∫ −?\d*(sin|cos)\(\dx\) dx = .*·(sin|cos)\(\d?x\) \+ C$/.test(labels[2]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#tqsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(TrigSlip.round.S));
    const wave = await t.ev(() => { const S = TrigSlip.round.S; return TrigPick.wave(S.a, S.g, S.k); });
    const W = wave.replace(/[()]/g, '\\$&');
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and the slope of F is the wave', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, c = .+ = .+, so ∫ ${W} dx = .+ \\+ C, and its slope is .+ = ${W}, the wave itself\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new wave with all three lines open', await t.ev(() => [...document.querySelectorAll('#tqsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(TrigSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#tqsLines button')[TrigSlip.at(TrigSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'WAVE MENDER / 5 slips found');

    // --- every button is named, it fits, and undoing by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#itTab button, #tqsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Undo it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('undoing a wave by hand comes back', back);
    t.ok('and the three lines are put away', await t.ev(() => !document.getElementById('tqsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); TrigInt.tab = 'hand'; UI.go('s-title'); });
  }
};
