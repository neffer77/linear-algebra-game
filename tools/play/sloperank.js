/* Rank the slopes: the slope workshop's fourth mode.
 *
 * These checks open the slope workshop from the Tome, switch to the mode,
 * and play it through its buttons: four curves, each with a point, are drawn
 * to one scale with a level line through each point and the rule stated
 * first; each is ranked by its slope there, from the steepest climb to the
 * steepest fall, and the check stays shut until all four are ranked; a
 * ranking with a slip rings just that pane and works f′(a) by the power
 * rule; fixing it and checking again draws each tangent with its rank;
 * first checks are counted and the goals found with toasts and a banner.
 * Every button is named, closing in by hand steps aside and comes back, it
 * fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('srkRead').innerText.replace(/\s+/g, ' ').trim());
const found = t => t.ev(() => [...document.querySelectorAll('#srkGoals .wsGoal.done')].map(g => g.dataset.goal).sort());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const pressed = t => t.ev(() => [...document.querySelectorAll('#slTab button')].map(b => b.getAttribute('aria-pressed')).join());
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const check = t => t.ev(() => document.getElementById('srkCheck').click());
const next = t => t.ev(() => document.getElementById('srkNext').click());
// tap the rank buttons for each curve, the way a player would: '1' for 1st and so on, '.' to leave one as it is
const rankAs = (t, ranks) => t.ev(ranks => {
  ranks.split('').forEach((c, i) => { if (c !== '.') document.querySelectorAll(`#srkStops .srkStop[data-i="${i}"] button`)[+c - 1].click(); });
}, ranks);
const AWAY = ['slCurves', 'slFig', 'slStep', 'slSide', 'slRead', 'slGoalPanel'];
// each round ranked right, in the order the rounds come round
const ANS = ['2341', '3124', '3214', '4312'];

module.exports = {
  name: 'sloperank',
  title: 'Rank the slopes · rank four curves by their slope at a point, from the steepest climb to the steepest fall',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Isolde');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slopes can be ranked', await t.ev(() =>
      /Or rank them: see four curves, each with a point, and rank them from the steepest climb to the steepest fall\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeSlope');
    t.eq('the slope workshop opens', await t.screen(), 's-slope');
    await t.tapText(/Rank the slopes/);
    t.eq('rank the slopes is now the pressed mode', await pressed(t), 'false,false,false,true,false');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('closing in by hand steps aside', away);

    // --- the first round, before anything is ranked ---
    t.ok('the task is stated', (await t.ev(() => document.getElementById('sqBox').innerText)).startsWith('Round 1 of 6: four curves, each with a point. Rank them by the slope there, from the steepest climb to the steepest fall.'));
    let r = await read(t);
    t.ok('the rule comes before anything is ranked', r.startsWith('The slope at x = a is f′(a), and the power rule gives f′:'), r);
    t.ok('nothing is ranked yet', /0 of 4 ranked\./.test(r), r);
    t.eq('four curves are drawn and lettered, each with its point and a level line', await t.ev(() =>
      document.querySelectorAll('#srkFig [data-k="f"]').length + ' ' + document.querySelectorAll('#srkFig [data-k="dot"]').length + ' ' +
      document.querySelectorAll('#srkFig [data-k="level"]').length + ' ' +
      [...document.querySelectorAll('#srkFig text[font-size="14"]')].map(x => x.textContent).join('') + ' ' +
      [...document.querySelectorAll('#srkFig [data-k="eq"]')].map(x => x.textContent).join(' | ')),
      '4 4 4 ABCD f(x) = x² | f(x) = x² | f(x) = x³ − 3x | f(x) = x³');
    t.ok('no tangent gives the answer away', await t.ev(() => !document.querySelector('#srkFig [data-k="tan"], #srkFig [data-k="rank"]')));
    t.ok('the check is shut until all four are ranked', await t.ev(() => { const b = document.getElementById('srkCheck'); return b.disabled && b.getAttribute('aria-label') === 'Rank all four slopes to check them'; }));

    // --- a slip: B ranked 1st with A ---
    await rankAs(t, '2141');
    t.ok('the taps show as pressed', await t.ev(() => document.querySelector('#srkStops .srkStop[data-i="1"] button[data-k="0"]').getAttribute('aria-pressed') === 'true'));
    t.ok('the check opens', await t.ev(() => !document.getElementById('srkCheck').disabled));
    await check(t);
    r = await read(t);
    t.ok('the slip is caught and worked', r.startsWith('3 of 4 right. Fix the ones in red and check again. In B, f(x) = x², so f′(x) = 2x, and f′(0) = 2(0) = 0. Ranked from the steepest climb down, 12, 2, 0, −3, it comes 3rd. You had it 1st.'), r);
    t.eq('only that pane is ringed', await t.ev(() => document.querySelectorAll('#srkFig [data-k="miss"]').length), 1);
    t.ok('the tangents are not given away', await t.ev(() => !document.querySelector('#srkFig [data-k="tan"]')));
    t.eq('nothing is found for a slip', await found(t), []);

    // --- fixed and checked again ---
    await rankAs(t, '.3');
    t.eq('changing the rank clears its ring', await t.ev(() => document.querySelectorAll('#srkFig [data-k="miss"]').length), 0);
    await check(t);
    r = await read(t);
    t.ok('a higher point ranked lower is explained', r.startsWith('Yes: all four are ranked right. A\'s point sits higher, at f = 1, than D\'s at f = −8, yet A ranks below: height is not slope, and A\'s slope is 2 against D\'s 12.'), r);
    t.ok('one curve met twice and a level tangent are explained', /A and B are one curve, f\(x\) = x², at x = 1 and x = 0: a curve has a slope of its own at every point, 2 at one and 0 at the other\. B's slope is 0: its tangent lies level, so it ranks below every point that climbs and above every point that falls\. The slopes: A 2, B 0, C −3, D 12\./.test(r), r);
    t.ok('a fix is not a first check', /0 ranked right on the first check this visit\.$/.test(r), r);
    t.eq('each tangent is drawn with its rank', await t.ev(() => document.querySelectorAll('#srkFig [data-k="tan"]').length + ' ' +
      [...document.querySelectorAll('#srkFig [data-k="rank"]')].map(x => x.textContent).join()), '4 2nd · f′ = 2,3rd · f′ = 0,4th · f′ = −3,1st · f′ = 12');
    t.ok('the ranks are shut', await t.ev(() => [...document.querySelectorAll('#srkStops button')].every(b => b.disabled)));
    t.eq('a fix, a higher point ranked lower, one curve twice and a level tangent are found', await found(t), ['fix', 'flat', 'high', 'same']);
    t.ok('with a toast', /✓ Height is not slope · One curve, two slopes · Level sits in the middle · A slip caught and fixed/.test(await toast(t)), await toast(t));

    // --- three first checks in a row ---
    const banners = [];
    for (let i = 1; i <= 3; i++) {
      await next(t);
      t.ok(`round ${i + 1} is dealt fresh`, (await t.ev(() => document.getElementById('sqBox').innerText)).startsWith(`Round ${i + 1} of 6:`) && /0 of 4 ranked\./.test(await read(t)));
      await rankAs(t, ANS[i]);
      banners.push(...await t.ev(() => {
        const seen = [], real = Celebrate.banner;
        Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
        try { document.getElementById('srkCheck').click(); } finally { Celebrate.banner = real; }
        return seen;
      }));
      if (i === 1) t.ok('a fall ranks below a level tangent, however high', /The slopes: A −2, B 2, C 0, D −4\./.test(await read(t)), await read(t));
    }
    r = await read(t);
    t.ok('the run is counted', /3 ranked right on the first check this visit, 3 in a row\.$/.test(r), r);
    t.eq('every goal can be found with the buttons', await found(t), ['fix', 'flat', 'high', 'one', 'same', 'three']);
    t.eq('the last one found brings a banner', banners.join(), 'STEEPEST CLIMB / every slope ranked');

    // --- named, fits, comes back ---
    await next(t);
    const unnamed = await t.ev(() => [...document.querySelectorAll('#slTab button, #srkStops button, #srkCheck')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    t.ok('the drawing is named for a screen reader', /^Four curves, each with a point: A, f\(x\) = 4 − x² at a = −1; B/.test(await t.ev(() => document.querySelector('#srkFig svg').getAttribute('aria-label'))));
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    await t.tapText(/Close in by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('closing in by hand comes back', back);
    t.ok('and the ranks are put away', await t.ev(() => !document.getElementById('srkStops')));
    t.ok('ranking changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { Slope.tab = 'hand'; UI.go('s-title'); });
  }
};
