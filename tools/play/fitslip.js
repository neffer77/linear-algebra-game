/* Find the slip. The best fit workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: three points, and four numbered lines working out
 * the slope of the best line through them; a line that holds is shut, told
 * as holding and checked; the slip is found, counted, toasted, named and put
 * right with the middle point and the best line's slope, and new points
 * follow, and a first find is counted apart. Every button is named, setting
 * the line by hand steps aside and comes back, it fits a phone, and nothing
 * is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('fslRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => FitSlip.at(FitSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#fslLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#ftTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['ftSets', 'ftAmts', 'ftFig', 'ftRead', 'ftGoalPanel'];
const I = '−?\\d+', P = '(?:\\(−\\d+\\)|\\d+)', F = '−?\\d+(?:/\\d+)?';

module.exports = {
  name: 'fitslip',
  title: 'Find the slip · the line where the best line through three points, worked out, goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enide');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip in the best line worked out\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeFit');
    t.eq('the best fit workshop opens', await t.screen(), 's-fit');
    t.eq('setting it by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7424));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('setting it by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('fpBox').innerText)).startsWith(
      'The best line through three points is worked out line by line:'));
    t.ok('the three points are shown', new RegExp(`^Through \\(${I}, ${I}\\), \\(${I}, ${I}\\), \\(${I}, ${I}\\), what is the slope of the best line\\?$`).test(await t.ev(() => document.getElementById('fslQ').innerText.trim())),
      await t.ev(() => document.getElementById('fslQ').innerText));
    const labels = await t.ev(() => [...document.querySelectorAll('#fslLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: \\(x̄, ȳ\\) = (?:the point in the middle of the list|\\(\\(.+\\) ÷ 3, \\(.+\\) ÷ 3\\) = \\(${I} ÷ 3, ${I} ÷ 3\\)) = \\(${I}, ${I}\\)$`).test(labels[0])
      && new RegExp(`^Line 2: (?:Σxy|Σ\\(x − x̄\\)\\(y − ȳ\\)) = ${P}·${P} \\+ ${P}·${P} \\+ ${P}·${P} = ${I} \\+ ${P} \\+ ${P} = ${I}$`).test(labels[1])
      && new RegExp(`^Line 3: Σ\\((?:x − x̄|y − ȳ)\\)² = ${P}² \\+ ${P}² \\+ ${P}² = \\d+ \\+ \\d+ \\+ \\d+ = \\d+$`).test(labels[2])
      && new RegExp(`^Line 4: m = (?:top ÷ bottom|bottom ÷ top) = ${I} ÷ ${P} = ${F}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#fslLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(FitSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with the middle point and the slope', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the best line goes through the middle point \\(${I}, ${I}\\) with slope ${F}\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and new points with all four lines open', await t.ev(() => [...document.querySelectorAll('#fslLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(FitSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#fslLines button')[FitSlip.at(FitSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'FIT MENDER / 5 slips found');

    // --- every button is named, it fits, and setting it by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#ftTab button, #fslLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Set it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('setting it by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('fslLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Fit.tab = 'hand'; UI.go('s-title'); });
  }
};
