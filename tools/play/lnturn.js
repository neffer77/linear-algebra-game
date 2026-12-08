/* Up, flat or down? The log slope workshop's third mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and
 * play it through its buttons: four curves y = xᵃ·(mx + b)ᶜ ÷ (x + d)ᵉ are
 * shown, each at a point with its three insides, and the rule stated first;
 * each y is called rising there, level, or falling, and the check stays
 * shut until all four are called; a check with a slip rings just that pane
 * and works the slope of ln y through; fixing it and checking again draws y
 * near its point in blue with its tangent in green; first checks are
 * counted and the goals found with toasts and a banner. Every button is
 * named, working by hand steps aside and comes back, it fits a phone, and
 * nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('lntRead').innerText.replace(/\s+/g, ' ').trim());
const found = t => t.ev(() => [...document.querySelectorAll('#lntGoals .wsGoal.done')].map(g => g.dataset.goal).sort());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const pressed = t => t.ev(() => [...document.querySelectorAll('#lgTab button')].map(b => b.getAttribute('aria-pressed')).join());
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const check = t => t.ev(() => document.getElementById('lntCheck').click());
const next = t => t.ev(() => document.getElementById('lntNext').click());
// tap the named button for each curve, the way a player would: R rising, L level, F falling
const NAME = { R: 'y is rising', L: 'y is level', F: 'y is falling' };
const callAs = (t, calls) => t.ev(([calls, NAME]) => {
  calls.split('').forEach((c, i) => { if (c !== '.') document.querySelector(`#lntStops button[aria-label="${'ABCD'[i]}: ${NAME[c]}"]`).click(); });
}, [calls, NAME]);
const texts = (t, k) => t.ev(k => [...document.querySelectorAll(`#lntFig [data-k="${k}"]`)].map(x => x.textContent).join(' | '), k);
const AWAY = ['lgSets', 'lgFig', 'lgXRow', 'lgModes', 'lgRead', 'lgGoalPanel'];
// each round called right, in the order the rounds come round
const ANS = ['RRFL', 'FFRR', 'LRFL', 'LRRF'];

module.exports = {
  name: 'lnturn',
  title: 'Up, flat or down? · call whether a product of powers is rising at a point, level, or falling, from the slope of ln y',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Isolde');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says each curve can be called', await t.ev(() =>
      /Or call it: see four products of powers, each at a point, and say whether y is rising there, level, or falling\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeLogDiff');
    t.eq('the log slope workshop opens', await t.screen(), 's-logdiff');
    await t.tapText(/Up, flat or down\?/);
    t.eq('up, flat or down is now the pressed mode', await pressed(t), 'false,false,true,false');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('working by hand steps aside', away);

    // --- the first round, before anything is called ---
    t.ok('the task is stated', (await t.ev(() => document.getElementById('lqBox').innerText)).startsWith('Round 1 of 6: four curves, each at a point. Is y rising there, level, or falling?'));
    let r = await read(t);
    t.ok('the rule comes before anything is called', r.startsWith('Take ln: ln y = a·ln x + c·ln(mx + b) − e·ln(x + d), so the slope of ln y is a/x + c·m/(mx + b) − e/(x + d), with a minus for the piece that divides.'), r);
    t.ok('nothing is called yet', /0 of 4 called\./.test(r), r);
    t.eq('four panes are lettered and written with y and its point', await t.ev(() =>
      [...document.querySelectorAll('#lntFig text[font-size="14"]')].map(x => x.textContent).join('')) + ' ' + await texts(t, 'given') + ' ' + await texts(t, 'at'),
      'ABCD y = x³·(3x − 1)⁴ ÷ (x − 1)³ | y = x³·(x + 1) ÷ (x + 2)⁴ | y = x²·(x + 4) ÷ (x + 1)⁴ | y = x⁴·(x + 2)⁴ ÷ (x − 1)³ ' +
      'at x = 3: insides 3, 8 and 2 | at x = 1: insides 1, 2 and 3 | at x = 2: insides 2, 6 and 3 | at x = 2: insides 2, 4 and 1');
    t.ok('nothing gives the answer away', await t.ev(() => !document.querySelector('#lntFig [data-k="y"], #lntFig [data-k="tan"], #lntFig [data-k="val"], #lntFig [data-k="rising"], #lntFig [data-k="level"], #lntFig [data-k="falling"]')));
    t.ok('the check is shut until all four are called', await t.ev(() => { const b = document.getElementById('lntCheck'); return b.disabled && b.getAttribute('aria-label') === 'Call all four to check them'; }));

    // --- a slip: B, which rises, called falling ---
    await callAs(t, 'RFFL');
    t.ok('the taps show as pressed', await t.ev(() => document.querySelector('#lntStops button[aria-label="B: y is falling"]').getAttribute('aria-pressed') === 'true'));
    t.ok('the check opens', await t.ev(() => !document.getElementById('lntCheck').disabled));
    await check(t);
    r = await read(t);
    t.ok('the slip is caught and the slope of ln y worked', r.startsWith('3 of 4 right. Fix the ones in red and check again. In B, the slope of ln y at x = 1 is 3/1 + 1/2 − 4/3 = 3 + 1/2 − 4/3 = 13/6, above 0, so y is rising there. You had it as falling.'), r);
    t.eq('only that pane is ringed', await t.ev(() => document.querySelectorAll('#lntFig [data-k="miss"]').length), 1);
    t.ok('y is not given away', await t.ev(() => !document.querySelector('#lntFig [data-k="y"]')));
    t.eq('nothing is found for a slip', await found(t), []);

    // --- fixed and checked again ---
    await callAs(t, '.R..');
    t.eq('changing the call clears its ring', await t.ev(() => document.querySelectorAll('#lntFig [data-k="miss"]').length), 0);
    await check(t);
    r = await read(t);
    t.ok('the calls are explained', r.startsWith('Yes: all four are called right. In D, the three pieces cancel: 4/2 + 4/4 − 3/1 = 0, so y is level at x = 2: its tangent is flat. In A, the m inside counts: 4 × 3/8, not 4/8. Left out, the slope of ln y would be 0, and y would look level; with it, 1, rising. In C, the piece that divides comes off: − 4/3. Added, the slope of ln y would be 5/2, and y would look rising; taken off, −1/6, falling. In B, each piece is over its inside. Without the ÷, 3 + 1 − 4 = 0 would say y is level; over the insides, 3/1 + 1/2 − 4/3 = 3 + 1/2 − 4/3 = 13/6, rising. Each slope of ln y: A 1, B 13/6, C −1/6, D 0.'), r);
    t.ok('a fix is not a first check', /0 called right on the first check this visit\.$/.test(r), r);
    t.eq('y is drawn with its tangent, the slope of ln y written in, and each pane marked', await t.ev(() =>
      document.querySelectorAll('#lntFig [data-k="y"]').length + ' ' + document.querySelectorAll('#lntFig [data-k="tan"]').length + ' ' +
      [...document.querySelectorAll('#lntFig [data-k="val"]')].map(x => x.textContent).join(' | ') + ' ' +
      [...document.querySelectorAll('#lntFig [data-k="rising"], #lntFig [data-k="level"], #lntFig [data-k="falling"]')].map(c => c.dataset.k + ' ' + c.textContent).join()),
      '4 4 (ln y)′ = 1 | (ln y)′ = 13/6 | (ln y)′ = −1/6 | (ln y)′ = 0 rising ▲ rising,rising ▲ rising,falling ▼ falling,level = level');
    t.eq('each tangent tilts the way y goes: up, up, down, flat', await t.ev(() =>
      [...document.querySelectorAll('#lntFig [data-k="tan"]')].map(l => { const d = +l.getAttribute('y2') - +l.getAttribute('y1'); return Math.abs(d) < 0.02 ? 'flat' : d < 0 ? 'up' : 'down'; }).join()), 'up,up,down,flat');
    t.ok('the calls are shut', await t.ev(() => [...document.querySelectorAll('#lntStops button')].every(b => b.disabled)));
    t.eq('a level curve, an m inside, a divisor and a fix are found', await found(t), ['chain', 'fix', 'flat', 'plus']);
    t.ok('with a toast', /✓ Three pieces, no slope · The m inside counts · The divisor pulls down · A slip caught and fixed/.test(await toast(t)), await toast(t));

    // --- three first checks in a row ---
    const banners = [];
    for (let i = 1; i <= 3; i++) {
      await next(t);
      t.ok(`round ${i + 1} is dealt fresh`, (await t.ev(() => document.getElementById('lqBox').innerText)).startsWith(`Round ${i + 1} of 6:`) && /0 of 4 called\./.test(await read(t)));
      await callAs(t, ANS[i]);
      banners.push(...await t.ev(() => {
        const seen = [], real = Celebrate.banner;
        Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
        try { document.getElementById('lntCheck').click(); } finally { Celebrate.banner = real; }
        return seen;
      }));
      r = await read(t);
      if (i === 2) t.ok('a left-out m turns a rise into a fall', /In B, the m inside counts: 3 × 3\/6, not 3\/6\. Left out, the slope of ln y would be −1\/2, and y would look falling; with it, 1\/2, rising\./.test(r), r);
      if (i === 3) t.ok('dropping the ÷ turns a rise into a fall', /In B, each piece is over its inside\. Without the ÷, 1 \+ 2 − 4 = −1 would say y is falling; over the insides, 1\/2 \+ 2\/1 − 4\/4 = 1\/2 \+ 2 − 1 = 3\/2, rising\./.test(r), r);
    }
    t.ok('the run is counted', /3 called right on the first check this visit, 3 in a row\.$/.test(r), r);
    t.eq('every goal can be found with the buttons', await found(t), ['chain', 'fix', 'flat', 'one', 'plus', 'three']);
    t.eq('the last one found brings a banner', banners.join(), 'SLOPE SENSE / every ln y weighed');

    // --- named, fits, comes back ---
    await next(t);
    const unnamed = await t.ev(() => [...document.querySelectorAll('#lgTab button, #lntStops button, #lntCheck')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    t.ok('the drawing is named for a screen reader', /^Four curves, each at a point: A, y = x²·\(2x \+ 1\)⁴ ÷ \(x − 1\)² at x = 2; B, y = x·\(3x \+ 4\) ÷ \(x − 1\)³ at x = 2/.test(await t.ev(() => document.querySelector('#lntFig svg').getAttribute('aria-label'))));
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    await t.tapText(/Work it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('working by hand comes back', back);
    t.ok('and the calls are put away', await t.ev(() => !document.getElementById('lntStops')));
    t.ok('calling changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { LogDiff.tab = 'hand'; UI.go('s-title'); });
  }
};
