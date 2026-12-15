/* Find the slip. The slope workshop's fifth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a curve, a point and a step, and four numbered
 * lines: f(a), a + h and f(a + h), the rise, and the rise over the run; a
 * line that holds is shut, told as holding and checked; the slip is found,
 * counted, toasted, named and put right with the slope checked against
 * c(2a + h) + p, and a new curve follows, and a first find is counted apart.
 * Every button is named, closing in by hand steps aside and comes back, it
 * fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('sssRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => SecSlip.at(SecSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#sssLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#slTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['slCurves', 'slFig', 'slStep', 'slSide', 'slRead', 'slGoalPanel'];

module.exports = {
  name: 'secslip',
  title: 'Find the slip · the line where a secant\'s slope goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enide');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see a secant's slope worked in four lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeSlope');
    t.eq('the slope workshop opens', await t.screen(), 's-slope');
    t.eq('closing in by hand is the pressed mode', await pressed(t), 'true,false,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('closing in by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('sqBox').innerText)).startsWith(
      'A secant\'s slope from a to a + h, worked in four lines: f(a), then a + h and f(a + h), then the rise f(a + h) − f(a), then the rise over the run h.'));
    const q = await t.ev(() => document.getElementById('sssQ').innerText.trim());
    t.ok('the curve and the step are shown', /^f\(x\) = .+: the secant's slope from x = −?\d to x = −?\d, a step of h = −?\d$/.test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#sssLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      /^Line 1: f\(−?\d\) = .+ = −?\d+$/.test(labels[0])
      && /^Line 2: a \+ h = −?\d \+ \(?−?\d\)? = −?\d, and f\(−?\d\) = .+ = −?\d+$/.test(labels[1])
      && /^Line 3: The rise: f\(−?\d\) − f\(−?\d\) = −?\d+ − \(?−?\d+\)? = −?\d+$/.test(labels[2])
      && /^Line 4: The slope: (rise ÷ run|run ÷ rise) = −?\d+ ÷ \(?−?\d+\)? = −?\d+(\/\d+)?$/.test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#sssLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(SecSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and the slope is checked against c(2a + h) + p', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, f\\(−?\\d\\) = −?\\d+ and f\\(−?\\d\\) = −?\\d+, the rise is −?\\d+, and the slope is −?\\d+ ÷ \\(?−?\\d\\)? = −?\\d+\\. Check: for f\\(x\\) = cx² \\+ px \\+ q the slope is c\\(2a \\+ h\\) \\+ p, and .+ = −?\\d+\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new curve with all four lines open', await t.ev(() => [...document.querySelectorAll('#sssLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(SecSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#sssLines button')[SecSlip.at(SecSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'RISE MENDER / 5 slips found');

    // --- every button is named, it fits, and covering up by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#slTab button, #sssLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Close in by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('closing in by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('sssLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Slope.tab = 'hand'; UI.go('s-title'); });
  }
};
