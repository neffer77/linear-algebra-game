/* Find the slip. The log slope workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a curve y = xᵃ·(mx + b)ᶜ ÷ (x + d)ᵉ at a whole x,
 * and four numbered lines working y′ by taking ln first: ln y, the slope of
 * ln y, y at the point and y′ there; a line that holds is shut, told as
 * holding and checked; the slip is found, counted, toasted, named and put
 * right with the right y′, and a new curve follows, and a first find is
 * counted apart. Every button is named, working by hand steps aside and
 * comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('lnsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => LnSlip.at(LnSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#lnsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#lgTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['lgSets', 'lgFig', 'lgXRow', 'lgModes', 'lgRead', 'lgGoalPanel'];
const F = '−?\\d+(?:/\\d+)?', P = '(?:\\(−?\\d+(?:/\\d+)?\\)|\\d+)', SP = '[⁰¹²³⁴⁵⁶⁷⁸⁹]*', IN = '\\d?x [−+] \\d';

module.exports = {
  name: 'lnslip',
  title: 'Find the slip · the line where y′ worked out by taking ln first goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ysolde');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip in y′ worked out\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeLogDiff');
    t.eq('the log slope workshop opens', await t.screen(), 's-logdiff');
    t.eq('working by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(6151));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('working by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('lqBox').innerText)).startsWith(
      'y′ is found by taking ln first, worked line by line: ln y as a sum of logs, then the slope of ln y,'));
    const q = await t.ev(() => document.getElementById('lnsQ').innerText.replace(/\s+/g, ' ').trim());
    t.ok('y and its point are written out', new RegExp(`^y = x${SP}·\\(${IN}\\)${SP} ÷ \\(x [−+] \\d\\)${SP}, at x = \\d$`).test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#lnsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: ln y = (\\d·)?ln x \\+ (\\d·)?ln\\(${IN}\\) [−+] (\\d·)?ln\\(x [−+] \\d\\)$`).test(labels[0])
      && new RegExp(`^Line 2: y′/y = \\d/x \\+ \\d(·\\d)?/\\(${IN}\\) [−+] \\d/\\(x [−+] \\d\\)$`).test(labels[1])
      && new RegExp(`^Line 3: At x = \\d: y = \\d${SP}·\\d+${SP}(·| ÷ )\\d+${SP} = ${F}$`).test(labels[2])
      && new RegExp(`^Line 4: y′ = (y·\\(y′/y\\) = ${P}·\\(.+\\) = ${P}·${P}|\\d/\\d \\+ \\d+/\\d+ [−+] \\d/\\d+) = ${F}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#lnsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(LnSlip.round.S));
    const x0 = await t.ev(() => LnSlip.round.S.x);
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with the right y′', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, y′ = ${F} at x = ${x0}, and a nudge of x either way agrees\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new curve with all four lines open', await t.ev(() => [...document.querySelectorAll('#lnsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(LnSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#lnsLines button')[LnSlip.at(LnSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'LOG UNTANGLER / 5 slips found');

    // --- every button is named, it fits, and the hand workshop comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#lgTab button, #lnsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Work it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('working by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('lnsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); LogDiff.tab = 'hand'; UI.go('s-title'); });
  }
};
