/* Over or under? The Simpson workshop's third mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: four curves, each a polynomial of degree four at
 * most cut into strips, and the rule stated first; each is called over the
 * area, exact, or under, and the check stays shut until all four are called;
 * a check with a slip rings just that pane and works it through, the bend
 * set beside f⁗; fixing it and checking again gives S and the area in every
 * pane and marks each; first checks are counted and the goals found with
 * toasts and a banner. Every button is named, cutting by hand steps aside
 * and comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('sotRead').innerText.replace(/\s+/g, ' ').trim());
const found = t => t.ev(() => [...document.querySelectorAll('#sotGoals .wsGoal.done')].map(g => g.dataset.goal).sort());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const pressed = t => t.ev(() => [...document.querySelectorAll('#spwTab button')].map(b => b.getAttribute('aria-pressed')).join());
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const check = t => t.ev(() => document.getElementById('sotCheck').click());
const next = t => t.ev(() => document.getElementById('sotNext').click());
// tap the named button for each curve, the way a player would: O over, E exact, U under
const NAME = { O: 'S is over the area', E: 'S is the area exactly', U: 'S is under the area' };
const callAs = (t, calls) => t.ev(([calls, NAME]) => {
  calls.split('').forEach((c, i) => { if (c !== '.') document.querySelector(`#sotStops button[aria-label="${'ABCD'[i]}: ${NAME[c]}"]`).click(); });
}, [calls, NAME]);
const texts = (t, k) => t.ev(k => [...document.querySelectorAll(`#sotFig [data-k="${k}"]`)].map(x => x.textContent).join(' | '), k);
const AWAY = ['spwSets', 'spwFig', 'spwMoveRow', 'spwRead', 'spwGoalPanel'];
// each round called right, in the order the rounds come round
const ANS = ['OEOU', 'UEOE', 'OUEU', 'OEUE'];

module.exports = {
  name: 'simpturn',
  title: 'Over or under? · call whether Simpson’s estimate comes out over the area, exact, or under',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Isolde');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says each estimate can be called', await t.ev(() =>
      /Or call it: see four curves in strips and say whether S comes out over the area, exact, or under\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeSimp');
    t.eq('the Simpson workshop opens', await t.screen(), 's-simpson');
    t.eq('cutting by hand is the pressed mode', await pressed(t), 'true,false,false,false');
    await t.tapText(/Over or under\?/);
    t.eq('over or under is now the pressed mode', await pressed(t), 'false,false,true,false');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('cutting by hand steps aside', away);

    // --- the first round, before anything is called ---
    t.ok('the task is stated', (await t.ev(() => document.getElementById('spqBox').innerText)).startsWith('Round 1 of 6: four curves, each cut into strips. Is Simpson’s S over the area, exact, or under?'));
    let r = await read(t);
    t.ok('the rule comes before anything is called', r.startsWith('Simpson’s rule fits a parabola over each pair of strips. On a curve of degree four at most, S − area = (b − a)h⁴ × f⁗/180'), r);
    t.ok('nothing is called yet', /0 of 4 called\./.test(r), r);
    t.eq('four panes are lettered and written with the curve, its stretch and its strips', await t.ev(() =>
      [...document.querySelectorAll('#sotFig text[font-size="14"]')].map(x => x.textContent).join('')) + ' ' + await texts(t, 'given') + ' ' + await texts(t, 'at'),
      'ABCD y = x⁴ | y = x³ | y = x⁴ − 12x² + 12 | y = −x⁴ + 20 on [1, 2], n = 2 | on [1, 3], n = 2 | on [0, 1], n = 2 | on [1, 2], n = 2');
    t.eq('each curve is drawn with a dot at each strip edge', await t.ev(() =>
      document.querySelectorAll('#sotFig [data-k="curve"]').length + ' ' + document.querySelectorAll('#sotFig [data-k="dot"], #sotFig [data-k="odd"]').length), '4 12');
    t.ok('nothing gives the answer away', await t.ev(() => !document.querySelector('#sotFig [data-k="val"], #sotFig [data-k="over"], #sotFig [data-k="exact"], #sotFig [data-k="under"]')));
    t.ok('the check is shut until all four are called', await t.ev(() => { const b = document.getElementById('sotCheck'); return b.disabled && b.getAttribute('aria-label') === 'Call all four to check them'; }));

    // --- a slip: B, a cubic that bends up, called over ---
    await callAs(t, 'OOOU');
    t.ok('the taps show as pressed', await t.ev(() => document.querySelector('#sotStops button[aria-label="B: S is over the area"]').getAttribute('aria-pressed') === 'true'));
    t.ok('the check opens', await t.ev(() => !document.getElementById('sotCheck').disabled));
    await check(t);
    r = await read(t);
    t.ok('the slip is caught, and the bend set beside f⁗', r.startsWith('3 of 4 right. Fix the ones in red and check again. In B, f⁗ = 0 on a cubic, so S is the area exactly: each parabola takes in on one strip just what it misses on the other. It bends up on [1, 3], with f″(x) = 6x above 0 inside, and that is what would put the trapezoids over, not S. You had it as over.'), r);
    t.eq('only that pane is ringed', await t.ev(() => document.querySelectorAll('#sotFig [data-k="miss"]').length), 1);
    t.ok('S and the area are not given away', await t.ev(() => !document.querySelector('#sotFig [data-k="val"]')));
    t.eq('nothing is found for a slip', await found(t), []);

    // --- fixed and checked again ---
    await callAs(t, '.E..');
    t.eq('changing the call clears its ring', await t.ev(() => document.querySelectorAll('#sotFig [data-k="miss"]').length), 0);
    await check(t);
    r = await read(t);
    t.ok('the calls are worked out', r.startsWith('Yes: all four are called right. In A, f⁗ = 24, so S = 149/24 is over the area, 31/5, by 1/120. In B, f⁗ = 0, so S = 20 is the area exactly. In C, f⁗ = 24, so S = 197/24 is over the area, 41/5, by 1/120. In D, f⁗ = −24, so S = 331/24 is under the area, 69/5, by 1/120. C bends down and S still comes out over: the trapezoids follow f″, Simpson’s rule follows f⁗.'), r);
    t.ok('a fix is not a first check', /0 called right on the first check this visit\.$/.test(r), r);
    t.eq('S and the area are written in, and each pane marked', await texts(t, 'val') + ' ' +
      await t.ev(() => [...document.querySelectorAll('#sotFig [data-k="over"], #sotFig [data-k="exact"], #sotFig [data-k="under"]')].map(c => c.dataset.k + ' ' + c.textContent).join()),
      'S 149/24, area 31/5 | S 20, area 20 | S 197/24, area 41/5 | S 331/24, area 69/5 over ▲ over,exact = exact,over ▲ over,under ▼ under');
    t.ok('the calls are shut', await t.ev(() => [...document.querySelectorAll('#sotStops button')].every(b => b.disabled)));
    t.eq('a bent curve landed, an over frown and a fix are found', await found(t), ['bent', 'fix', 'frown']);
    t.ok('with a toast', /✓ Bent, and still exact · Over a frown · A slip caught and fixed/.test(await toast(t)), await toast(t));

    // --- three first checks in a row ---
    const banners = [];
    for (let i = 1; i <= 3; i++) {
      await next(t);
      t.ok(`round ${i + 1} is dealt fresh`, (await t.ev(() => document.getElementById('spqBox').innerText)).startsWith(`Round ${i + 1} of 6:`) && /0 of 4 called\./.test(await read(t)));
      await callAs(t, ANS[i]);
      banners.push(...await t.ev(() => {
        const seen = [], real = Celebrate.banner;
        Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
        try { document.getElementById('sotCheck').click(); } finally { Celebrate.banner = real; }
        return seen;
      }));
      r = await read(t);
      if (i === 1) t.ok('a curve that bends up still leaves S under', /In A, f⁗ = −24, so S = 91\/24 is under the area, 19\/5, by 1\/120\..* A bends up and S still comes out under: the trapezoids follow f″, Simpson’s rule follows f⁗\./.test(r), r);
    }
    t.ok('the run is counted', /3 called right on the first check this visit, 3 in a row\.$/.test(r), r);
    t.eq('every goal can be found with the buttons', await found(t), ['bent', 'fix', 'frown', 'one', 'smile', 'three']);
    t.eq('the last one found brings a banner', banners.join(), 'PARABOLA JUDGE / every S weighed');

    // --- named, fits, comes back ---
    await next(t);
    const unnamed = await t.ev(() => [...document.querySelectorAll('#spwTab button, #sotStops button, #sotCheck')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    t.ok('the drawing is named for a screen reader', /^Four curves, each cut into strips: A, y = −x⁴ \+ 4x³ on \[0, 2\], n = 4; B, y = 2x⁴ on \[0, 1\], n = 4/.test(await t.ev(() => document.querySelector('#sotFig svg').getAttribute('aria-label'))));
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    await t.tapText(/Cut by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('cutting by hand comes back', back);
    t.ok('and the calls are put away', await t.ev(() => !document.getElementById('sotStops')));
    t.ok('calling changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { Simp.tab = 'hand'; UI.go('s-title'); });
  }
};
