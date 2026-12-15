/* Find the slip. The area workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a curve on an interval cut into rectangles that
 * take their heights at the left edge, the right edge or the middle, and four
 * numbered lines working the Riemann sum; a line that holds is shut, told as
 * holding and checked; the slip is found, counted, toasted, named, put right
 * and set beside the exact area, and a new curve follows, and a first find
 * is counted apart. Every button is named, closing in steps aside and comes
 * back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('arsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => AreaSlip.at(AreaSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#arsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#arMode button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['arCurves', 'arFig', 'arNs', 'arRules', 'arRead', 'arGoalPanel'];

module.exports = {
  name: 'areaslip',
  title: 'Find the slip · the line where a Riemann sum goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enid');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see a Riemann sum worked in four lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeArea');
    t.eq('the area workshop opens', await t.screen(), 's-area');
    t.eq('closing in is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(5171));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('the curves, the figure, the steppers, the rules, the readout and the goals step aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('arPick').innerText)).startsWith(
      'A Riemann sum is worked line by line: the width Δx = (b − a)/n,'));
    t.ok('the curve, its interval, its rectangles and where each takes its height are written out',
      /^f\(x\) = \d?x²( \+ \d)? on \[\d, \d+(\/\d+)?\], \d rectangles, each as tall as f at its (left edge|right edge|middle)$/.test(await t.ev(() => document.getElementById('arsQ').innerText.trim())),
      await t.ev(() => document.getElementById('arsQ').innerText));
    const labels = await t.ev(() => [...document.querySelectorAll('#arsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      /^Line 1: Width: Δx = (\(\d+(\/\d+)? − \d\)\/\d|\d\/\(\d+(\/\d+)? − \d\)) = \d+(\/\d+)?$/.test(labels[0])
      && /^Line 2: The (left edges|right edges|middles): x = [\d\/, ]+$/.test(labels[1])
      && /^Line 3: Heights: f = [\d\/, ]+$/.test(labels[2]) && /^Line 4: Sum: .+ = \d+(\/\d+)?$/.test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#arsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(AreaSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and set beside the exact area', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the sum is \\d+(/\\d+)?\\. The exact area is \\d+(/\\d+)?, so the sum is (over|short) by \\d+(/\\d+)?\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new curve with all four lines open', await t.ev(() => [...document.querySelectorAll('#arsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(AreaSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#arsLines button')[AreaSlip.at(AreaSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'SLAB MENDER / 5 slips found');

    // --- every button is named, it fits, and closing in comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#arMode button, #arsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Close in/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('closing in comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('arsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Area.mode = 'bars'; UI.go('s-title'); });
  }
};
