/* More or less? The doubling workshop's third mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and
 * play it through its buttons: four stories under y′ = ky are shown, each
 * with y(0), y one stretch on and a number at a later time, and the rule
 * stated first; each y is called more than its number, exactly it, or
 * less, and the check stays shut until all four are called; a check with a
 * slip rings just that pane and works y through as a power of r; fixing it
 * and checking again draws each curve in green with y written in; first
 * checks are counted and the goals found with toasts and a banner. Every
 * button is named, walking by hand steps aside and comes back, it fits a
 * phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('dbtRead').innerText.replace(/\s+/g, ' ').trim());
const found = t => t.ev(() => [...document.querySelectorAll('#dbtGoals .wsGoal.done')].map(g => g.dataset.goal).sort());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const pressed = t => t.ev(() => [...document.querySelectorAll('#dbTab button')].map(b => b.getAttribute('aria-pressed')).join());
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const check = t => t.ev(() => document.getElementById('dbtCheck').click());
const next = t => t.ev(() => document.getElementById('dbtNext').click());
// tap the named button for each story, the way a player would: M more, E exactly it, L less
const NAME = { M: 'y is more', E: 'y is exactly it', L: 'y is less' };
const callAs = (t, calls) => t.ev(([calls, NAME]) => {
  calls.split('').forEach((c, i) => { if (c !== '.') document.querySelector(`#dbtStops button[aria-label="${'ABCD'[i]}: ${NAME[c]}"]`).click(); });
}, [calls, NAME]);
const texts = (t, k) => t.ev(k => [...document.querySelectorAll(`#dbtFig [data-k="${k}"]`)].map(x => x.textContent).join(' | '), k);
const AWAY = ['dbSets', 'dbFig', 'dbWalkRow', 'dbRead', 'dbGoalPanel'];
// each round called right, in the order the rounds come round
const ANS = ['MELM', 'EMLM', 'MMEL', 'LELM'];

module.exports = {
  name: 'dbturn',
  title: 'More or less? · call whether y under y′ = ky is more than a number, exactly it, or less',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enid');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says each story can be weighed', await t.ev(() =>
      /Or call it: see four stories, each with a number at a later time, and say whether y then is more than it, exactly it, or less\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeDoubling');
    t.eq('the doubling workshop opens', await t.screen(), 's-double');
    await t.tapText(/More or less\?/);
    t.eq('more or less is now the pressed mode', await pressed(t), 'false,false,true,false');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('walking by hand steps aside', away);

    // --- the first round, before anything is called ---
    t.ok('the task is stated', (await t.ev(() => document.getElementById('ypBox').innerText)).startsWith('Round 1 of 6: four stories under y′ = ky, each with a number at a later time. Is y then more than the number, exactly it, or less?'));
    let r = await read(t);
    t.ok('the rule comes before anything is called', r.startsWith('y′ = ky multiplies y by the same factor r over every stretch of time of the same length. Read r off y(0) and y one stretch on: each whole stretch multiplies by r again, and half a stretch by √r.'), r);
    t.ok('nothing is called yet', /0 of 4 called\./.test(r), r);
    t.eq('four panes are lettered and written with their values and their number', await t.ev(() =>
      [...document.querySelectorAll('#dbtFig text[font-size="14"]')].map(x => x.textContent).join('')) + ' ' + await texts(t, 'given') + ' ' + await texts(t, 'ask'),
      'ABCD y(0) = 100, y(1) = 200 | y(0) = 3, y(2) = 12 | y(0) = 1, y(2) = 4 | y(0) = 16, y(3) = 8 y(1.5) against 250? | y(3) against 24? | y(1) against 2.5? | y(6) against 0?');
    t.eq('each pane runs the straight line and marks its number', await t.ev(() =>
      document.querySelectorAll('#dbtFig [data-k="line"][stroke-dasharray]').length + ' ' + document.querySelectorAll('#dbtFig [data-k="mark"]').length + ' ' + document.querySelectorAll('#dbtFig [data-k="pt"]').length), '4 4 8');
    t.ok('nothing gives the answer away', await t.ev(() => !document.querySelector('#dbtFig [data-k="curve"], #dbtFig [data-k="y"], #dbtFig [data-k="val"], #dbtFig [data-k="more"], #dbtFig [data-k="exactly"], #dbtFig [data-k="less"]')));
    t.eq('each pane says what t is counted in', await t.ev(() => [...document.querySelectorAll('#dbtStops b span')].map(s => s.textContent).join(', ')), 't in hours, t in days, t in minutes, t in hours');
    t.ok('the check is shut until all four are called', await t.ev(() => { const b = document.getElementById('dbtCheck'); return b.disabled && b.getAttribute('aria-label') === 'Call all four to check them'; }));

    // --- a slip: A, the straight line's 250, called less ---
    await callAs(t, 'LELM');
    t.ok('the taps show as pressed', await t.ev(() => document.querySelector('#dbtStops button[aria-label="A: y is less"]').getAttribute('aria-pressed') === 'true'));
    t.ok('the check opens', await t.ev(() => !document.getElementById('dbtCheck').disabled));
    await check(t);
    r = await read(t);
    t.ok('the slip is caught and y worked', r.startsWith('3 of 4 right. Fix the ones in red and check again. In A, r = 200 ÷ 100 = 2, and t = 1.5 hours is one and a half stretches of 1 hour: y(1.5) = 100 × 2^(3/2) ≈ 282.8427, which is more than 250. You had it as less.'), r);
    t.eq('only that pane is ringed', await t.ev(() => document.querySelectorAll('#dbtFig [data-k="miss"]').length), 1);
    t.ok('y is not given away', await t.ev(() => !document.querySelector('#dbtFig [data-k="curve"]')));
    t.eq('nothing is found for a slip', await found(t), []);

    // --- fixed and checked again ---
    await callAs(t, 'M...');
    t.eq('changing the call clears its ring', await t.ev(() => document.querySelectorAll('#dbtFig [data-k="miss"]').length), 0);
    await check(t);
    r = await read(t);
    t.ok('the calls are explained', r.startsWith('Yes: all four are called right. In A, 250 is where the straight line through y(0) and y(1) stands at t = 1.5. Past y(1) a growing y pulls away above the line, so y ≈ 282.8427 is more. In B, 4 = 2², so half a stretch multiplies by 2 and y lands exactly on 24. In D, the straight line reaches 0 at t = 6, but a fading y keeps a share of itself every stretch and never reaches 0: y = 4. Each y: A ≈ 282.8427, B = 24, C = 2, D = 4.'), r);
    t.ok('a fix is not a first check', /0 called right on the first check this visit\.$/.test(r), r);
    t.eq('each curve is drawn, y written in, and each pane marked', await t.ev(() =>
      document.querySelectorAll('#dbtFig [data-k="curve"]').length + ' ' + document.querySelectorAll('#dbtFig [data-k="y"]').length + ' ' +
      [...document.querySelectorAll('#dbtFig [data-k="val"]')].map(x => x.textContent).join(' | ') + ' ' +
      [...document.querySelectorAll('#dbtFig [data-k="more"], #dbtFig [data-k="exactly"], #dbtFig [data-k="less"]')].map(c => c.dataset.k + ' ' + c.textContent).join()),
      '4 4 y ≈ 282.8427 | y = 24 | y = 2 | y = 4 more ▲ more,exactly = exactly,less ▼ less,more ▲ more');
    t.ok('where y is exactly its number, the dot sits on the mark', await t.ev(() => {
      const p = document.querySelectorAll('#dbtFig [data-k="pane"]')[1], g = [...document.querySelectorAll('#dbtFig [data-k="y"]')][1], m = [...document.querySelectorAll('#dbtFig [data-k="mark"]')][1];
      return !!p && Math.abs(g.getAttribute('cy') - m.getAttribute('cy')) < 0.02 && g.getAttribute('cx') === m.getAttribute('cx'); }));
    t.ok('the calls are shut', await t.ev(() => [...document.querySelectorAll('#dbtStops button')].every(b => b.disabled)));
    t.eq('a straight line, a square, a line at 0 and a fix are found', await found(t), ['fix', 'line', 'never', 'root']);
    t.ok('with a toast', /✓ The straight line weighed · √r, exactly · A share, never the whole · A slip caught and fixed/.test(await toast(t)), await toast(t));

    // --- three first checks in a row ---
    const banners = [];
    for (let i = 1; i <= 3; i++) {
      await next(t);
      t.ok(`round ${i + 1} is dealt fresh`, (await t.ev(() => document.getElementById('ypBox').innerText)).startsWith(`Round ${i + 1} of 6:`) && /0 of 4 called\./.test(await read(t)));
      await callAs(t, ANS[i]);
      banners.push(...await t.ev(() => {
        const seen = [], real = Celebrate.banner;
        Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
        try { document.getElementById('dbtCheck').click(); } finally { Celebrate.banner = real; }
        return seen;
      }));
      r = await read(t);
      if (i === 2) t.ok('a line below zero is weighed', /In B, the straight line runs below zero, to −18, at t = 2, but a fading y keeps a share of itself every stretch and never reaches 0: y = 6\./.test(r), r);
      if (i === 3) t.ok('between the two values y sags below the line', /In C, 9 is where the straight line through y\(0\) and y\(1\) stands at t = 0\.5\. Between those two values y′ = ky sags below the line, so y ≈ 8\.4853 is less\./.test(r), r);
    }
    t.ok('the run is counted', /3 called right on the first check this visit, 3 in a row\.$/.test(r), r);
    t.eq('every goal can be found with the buttons', await found(t), ['fix', 'line', 'never', 'one', 'root', 'three']);
    t.eq('the last one found brings a banner', banners.join(), 'GROWTH WEIGHER / every y weighed');

    // --- named, fits, comes back ---
    await next(t);
    const unnamed = await t.ev(() => [...document.querySelectorAll('#dbTab button, #dbtStops button, #dbtCheck')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    t.ok('the drawing is named for a screen reader', /^Four stories under y′ = ky: A, y\(0\) = 32 and y = 16 at 5 hours, weighed against −16 at 15 hours; B, y\(0\) = 2 and y = 8 at 1 day, weighed against 16 at 1\.5 days/.test(await t.ev(() => document.querySelector('#dbtFig svg').getAttribute('aria-label'))));
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    await t.tapText(/Walk it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('walking by hand comes back', back);
    t.ok('and the calls are put away', await t.ev(() => !document.getElementById('dbtStops')));
    t.ok('calling changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { Doubling.tab = 'hand'; UI.go('s-title'); });
  }
};
