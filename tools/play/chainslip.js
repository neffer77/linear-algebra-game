/* Find the slip. The chain rule workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: y and four numbered lines working dy/dx by the
 * chain rule; a line that holds is shut, told as holding and checked; the
 * slip is found, counted, toasted, named, put right and checked with a nudge,
 * and a new y follows, and a first find is counted apart. Every button is
 * named, the two links step aside and come back, it fits a phone, and
 * nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('chsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => ChainSlip.at(ChainSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#chsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#chMode button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['chPairs', 'chFig', 'chRules', 'chXs', 'chRead', 'chGoalPanel'];

module.exports = {
  name: 'chainslip',
  title: 'Find the slip · the line where a chain rule slope goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enid');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see a chain rule slope worked through, and find the line where it goes wrong\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeChain');
    t.eq('the chain rule workshop opens', await t.screen(), 's-chain');
    t.eq('the two links is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(5154));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('the pairs, the figure, the rules, the x stepper, the readout and the goals step aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('chPick').innerText)).startsWith(
      'dy/dx is worked through line by line:'));
    t.ok('y is shown', /^y = \((−?\d*x|x²)( [+−] \d)?\)[²³⁴]$/.test(await t.ev(() => document.getElementById('chsY').innerText.trim())), await t.ev(() => document.getElementById('chsY').innerText));
    const labels = await t.ev(() => [...document.querySelectorAll('#chsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says', /^Line 1: u = .+, so du\/dx = .+$/.test(labels[0]) && /^Line 2: y = u[²³⁴], so dy\/du = \du[²³⁴]?$/.test(labels[1])
      && /^Line 3: dy\/dx = dy\/du × du\/dx = .+$/.test(labels[2]) && /^Line 4: At x = −?\d, u = .+ = −?\d+, so dy\/dx = .+ = −?\d+$/.test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#chsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const a0 = await t.ev(() => JSON.stringify(ChainSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and checked with a nudge', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, dy/dx = −?\\d+ at x = −?\\d, and a nudge agrees: .+ Δy/Δx ≈ −?\\d+(\\.\\d+)?\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new y with all four lines open', await t.ev(() => [...document.querySelectorAll('#chsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(ChainSlip.round.S)) !== a0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#chsLines button')[ChainSlip.at(ChainSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'LINK MENDER / 5 slips found');

    // --- every button is named, it fits, and the workshop comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#chMode button, #chsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth,
      lines: [...document.querySelectorAll('#chsLines button')].every(b => b.getBoundingClientRect().right <= innerWidth + 1) }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw && fit.lines, JSON.stringify(fit));

    await t.tapText(/Two links/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('the two links come back, with their pairs, figure, rules, x stepper, readout and goals', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('chsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Chain.mode = 'link'; UI.go('s-title'); });
  }
};
