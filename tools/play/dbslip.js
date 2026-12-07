/* Find the slip. The doubling workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: y(0) doubling or tripling every few days, hours or
 * minutes, and four numbered lines working y later: the rule y(t), the
 * stretches, the power, and y; a line that holds is shut, told as holding
 * and checked; the slip is found, counted, toasted, named and put right with
 * y set beside the straight line through its first stretch, and a new story
 * follows, and a first find is counted apart. Every button is named, walking
 * by hand steps aside and comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('dbsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => DoubleSlip.at(DoubleSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#dbsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#dbTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['dbSets', 'dbFig', 'dbWalkRow', 'dbRead', 'dbGoalPanel'];

module.exports = {
  name: 'dbslip',
  title: 'Find the slip · the line where y worked out goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enora');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see y worked out, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeDoubling');
    t.eq('the doubling workshop opens', await t.screen(), 's-double');
    t.eq('walking by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('walking by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('ypBox').innerText)).startsWith(
      'y(t) is worked line by line: the rule, then how many stretches t is, then the power, then y.'));
    t.ok('the story is shown', /^y\(0\) = \d, and y (doubles|triples) every \d (days|hours|minutes)\. Find y\(\d+\)\.$/.test(
      await t.ev(() => document.getElementById('dbsQ').innerText.trim())));
    const labels = await t.ev(() => [...document.querySelectorAll('#dbsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      /^Line 1: y is ×\d every \d (days|hours|minutes), so y\(t\) = \d · \d\^(t|\(t\/\d\))$/.test(labels[0])
      && /^Line 2: t = \d+ (days|hours|minutes)(,| is \d+ [×÷] \d = \d+ stretches,) so the power is \d+$/.test(labels[1])
      && /^Line 3: \d\^\d+ = .+ = \d+$/.test(labels[2])
      && /^Line 4: y\(\d+\) = \d [+×] \d+ = \d+$/.test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#dbsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(DoubleSlip.round.S));
    const st = await t.ev(() => { const S = DoubleSlip.round.S;
      return { X: S.n * S.T, Y: S.y0 * S.r ** S.n, n: S.n, r: S.r, y0: S.y0, y1: S.y0 * S.r, T: S.T, L: S.y0 + S.n * (S.y0 * S.r - S.y0) }; });
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, beside the straight line', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, y\\(${st.X}\\) = ${st.Y}, ${st.n} stretches of ×${st.r}\\. A straight line through y\\(0\\) = ${st.y0} and y\\(${st.T}\\) = ${st.y1} would say only ${st.L}: growth like this multiplies, so it leaves any straight line behind\\. Here is a new one\\.`).test(r), r);
    t.ok('the straight line falls short', st.L < st.Y, JSON.stringify(st));
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new story with all four lines open', await t.ev(() => [...document.querySelectorAll('#dbsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(DoubleSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#dbsLines button')[DoubleSlip.at(DoubleSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'GROWTH MENDER / 5 slips found');

    // --- every button is named, it fits, and walking by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#dbTab button, #dbsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Walk it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('walking by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('dbsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Doubling.tab = 'hand'; UI.go('s-title'); });
  }
};
