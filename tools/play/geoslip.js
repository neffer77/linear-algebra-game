/* Find the slip. The geometric series workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: an endless series, and four numbered lines adding
 * it up; a line that holds is shut, told as holding and checked; the slip is
 * found, counted, toasted, named and put right with the endless sum, and a
 * new series follows, and a first find is counted apart. Every button is
 * named, adding by hand steps aside and comes back, it fits a phone, and
 * nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('gslRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => GeoSlip.at(GeoSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#gslLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#gnTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['gnSets', 'gnFig', 'gnStep', 'gnRead', 'gnGoalPanel'];
const F = '−?\\d+(?:/\\d+)?', B = '(?:\\(−?\\d+(?:/\\d+)?\\)|\\d+)';

module.exports = {
  name: 'geoslip',
  title: 'Find the slip · the line where an endless geometric sum, worked out, goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Lynette');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip in an endless sum worked out\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeGeo');
    t.eq('the geometric series workshop opens', await t.screen(), 's-geo');
    t.eq('adding by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7426));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('adding by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('gqBox').innerText)).startsWith(
      'An endless geometric series is added up line by line:'));
    t.ok('the series is shown', new RegExp(`^What does Σ \\(n = [012] to ∞\\) −?\\d+·\\(${F}\\)ⁿ = ${F}( [+−] \\d+(?:/\\d+)?){2} \\+ ⋯ add up to\\?$`).test(await t.ev(() => document.getElementById('gslQ').innerText.trim())),
      await t.ev(() => document.getElementById('gslQ').innerText));
    const labels = await t.ev(() => [...document.querySelectorAll('#gslLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: a = (?:the number in front = −?\\d+|the term at n = [012] = −?\\d+·\\(${F}\\)[⁰¹²] = ${F})$`).test(labels[0])
      && new RegExp(`^Line 2: r = the (?:second term ÷ the first|first term ÷ the second) = ${F} ÷ ${B} = ${F}$`).test(labels[1])
      && new RegExp(`^Line 3: 1 − r = 1 [+−] ${B} = ${F}$`).test(labels[2])
      && new RegExp(`^Line 4: S = a (?:÷|×) \\(1 − r\\) = ${F} (?:÷|×) ${B} = ${F}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#gslLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(GeoSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with the endless sum', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the endless sum is ${F}\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new series with all four lines open', await t.ev(() => [...document.querySelectorAll('#gslLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(GeoSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#gslLines button')[GeoSlip.at(GeoSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'SUM MENDER / 5 slips found');

    // --- every button is named, it fits, and adding by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#gnTab button, #gslLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Add it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('adding by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('gslLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Geo.tab = 'hand'; UI.go('s-title'); });
  }
};
