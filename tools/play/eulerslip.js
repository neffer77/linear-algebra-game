/* Find the slip. The Euler step workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: an equation, y(0) and a step, and four numbered
 * lines taking two of Euler's steps; a line that holds is shut, told as
 * holding and checked; the slip is found, counted, toasted, named and put
 * right with Euler's estimate done right, and a new walk follows, and a
 * first find is counted apart. Every button is named, walking by hand steps
 * aside and comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('eusRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => EulerSlip.at(EulerSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#eusLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#ewTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['ewSets', 'ewHs', 'ewFig', 'ewWalkRow', 'ewRead', 'ewGoalPanel'];
const N = '−?\\d+(?:/\\d+)?', P = `(?:\\(${N}\\)|\\d+(?:/\\d+)?)`;

module.exports = {
  name: 'eulerslip',
  title: 'Find the slip · the line where two of Euler’s steps go wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enide');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip in two of Euler’s steps worked out\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeEulerWalk');
    t.eq('walking by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7415));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('walking by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('euBox').innerText)).startsWith(
      'Euler’s method walks y′ = f(x, y) forward in straight steps:'));
    t.ok('the equation, y(0) and the step are shown', new RegExp(`^y′ = .+, y\\(0\\) = ${N}, two steps of h = ${N} to estimate y\\(${N}\\)$`).test(await t.ev(() => document.getElementById('eusQ').innerText.trim())),
      await t.ev(() => document.getElementById('eusQ').innerText));
    const labels = await t.ev(() => [...document.querySelectorAll('#eusLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: At \\(0, ${N}\\): slope = ${N} × (?:0 \\+ ${P} × ${P}|${P} \\+ ${P} × 0) = ${N}$`).test(labels[0])
      && new RegExp(`^Line 2: y\\(${N}\\) ≈ ${N} \\+ (?:${N} × )?${P} = ${N}$`).test(labels[1])
      && new RegExp(`^Line 3: At \\(${N}, ${N}\\): slope = ${N} × ${P} \\+ ${P} × ${P} = ${N}$`).test(labels[2])
      && new RegExp(`^Line 4: y\\(${N}\\) ≈ (?:${N} \\+ )?${N} × ${P} = ${N}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#eusLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(EulerSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with Euler’s estimate done right', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, Euler’s estimate of y\\(${N}\\) is ${N}\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new walk with all four lines open', await t.ev(() => [...document.querySelectorAll('#eusLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(EulerSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#eusLines button')[EulerSlip.at(EulerSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'WALK MENDER / 5 slips found');

    // --- every button is named, it fits, and walking by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#ewTab button, #eusLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Walk it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('walking by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('eusLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); EulerWalk.tab = 'hand'; UI.go('s-title'); });
  }
};
