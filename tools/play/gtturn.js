/* More or less? The growth integral workshop's third mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and
 * play it through its buttons: four exponentials f = a·e^(kx) are shown,
 * each with an antiderivative F = c·e^(kx) tried for it, and the rule
 * stated first; each F′ is called more than f, exactly f, or less, and the
 * check stays shut until all four are called; a check with a slip rings
 * just that pane and works c·k through; fixing it and checking again draws
 * each F′ in green with its number written in; first checks are counted and
 * the goals found with toasts and a banner. Every button is named, fitting
 * by hand steps aside and comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('gwtRead').innerText.replace(/\s+/g, ' ').trim());
const found = t => t.ev(() => [...document.querySelectorAll('#gwtGoals .wsGoal.done')].map(g => g.dataset.goal).sort());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const pressed = t => t.ev(() => [...document.querySelectorAll('#xiTab button')].map(b => b.getAttribute('aria-pressed')).join());
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const check = t => t.ev(() => document.getElementById('gwtCheck').click());
const next = t => t.ev(() => document.getElementById('gwtNext').click());
// tap the named button for each exponential, the way a player would: M more, E exactly, L less
const NAME = { M: 'F′ is more than f', E: 'F′ is exactly f', L: 'F′ is less than f' };
const callAs = (t, calls) => t.ev(([calls, NAME]) => {
  calls.split('').forEach((c, i) => { if (c !== '.') document.querySelector(`#gwtStops button[aria-label="${'ABCD'[i]}: ${NAME[c]}"]`).click(); });
}, [calls, NAME]);
const texts = (t, k) => t.ev(k => [...document.querySelectorAll(`#gwtFig [data-k="${k}"]`)].map(x => x.textContent).join(' | '), k);
const AWAY = ['xiSets', 'xiFig', 'xiStep', 'xiForms', 'xiRead', 'xiGoalPanel'];
// each round called right, in the order the rounds come round
const ANS = ['MELL', 'MELL', 'MLEM', 'MLEL'];

module.exports = {
  name: 'gtturn',
  title: 'More or less? · call whether the slope of a tried antiderivative is more than the exponential, exactly it, or less',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Isolde');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says each slope can be weighed', await t.ev(() =>
      /Or call it: see four exponentials, each with an antiderivative tried for it, and say whether its slope is more than the exponential, exactly it, or less\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeExpInt');
    t.eq('the growth integral workshop opens', await t.screen(), 's-expint');
    await t.tapText(/More or less\?/);
    t.eq('more or less is now the pressed mode', await pressed(t), 'false,false,true,false');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('fitting by hand steps aside', away);

    // --- the first round, before anything is called ---
    t.ok('the task is stated', (await t.ev(() => document.getElementById('gwBox').innerText)).startsWith('Round 1 of 6: four exponentials, each with an antiderivative F tried for it. Is F′ more than f, exactly f, or less?'));
    let r = await read(t);
    t.ok('the rule comes before anything is called', r.startsWith('The slope of F = c·e^(kx) is F′ = c·k·e^(kx): the k inside comes out in front, and the exponent stays as it is.'), r);
    t.ok('nothing is called yet', /0 of 4 called\./.test(r), r);
    t.eq('four panes are lettered and written with f and the F tried', await t.ev(() =>
      [...document.querySelectorAll('#gwtFig text[font-size="14"]')].map(x => x.textContent).join('')) + ' ' + await texts(t, 'given') + ' ' + await texts(t, 'try'),
      'ABCD f = 6e^(2x) | f = 6e^(2x) | f = −4e^(2x) | f = 3e^(−3x) F = 12e^(2x) | F = 3e^(2x) | F = −8e^(2x) | F = e^(−3x)');
    t.eq('each pane draws f alone', await t.ev(() => document.querySelectorAll('#gwtFig [data-k="f"]').length), 4);
    t.ok('nothing gives the answer away', await t.ev(() => !document.querySelector('#gwtFig [data-k="dF"], #gwtFig [data-k="val"], #gwtFig [data-k="more"], #gwtFig [data-k="exactly"], #gwtFig [data-k="less"]')));
    t.ok('the check is shut until all four are called', await t.ev(() => { const b = document.getElementById('gwtCheck'); return b.disabled && b.getAttribute('aria-label') === 'Call all four to check them'; }));

    // --- a slip: B, which fits, called more ---
    await callAs(t, 'MMLL');
    t.ok('the taps show as pressed', await t.ev(() => document.querySelector('#gwtStops button[aria-label="B: F′ is more than f"]').getAttribute('aria-pressed') === 'true'));
    t.ok('the check opens', await t.ev(() => !document.getElementById('gwtCheck').disabled));
    await check(t);
    r = await read(t);
    t.ok('the slip is caught and c·k worked', r.startsWith('3 of 4 right. Fix the ones in red and check again. In B, F′ = 3 × 2 · e^(2x) = 6e^(2x), and 6 is equal to 6, so F′ is exactly f at every x. You had it as more than f.'), r);
    t.eq('only that pane is ringed', await t.ev(() => document.querySelectorAll('#gwtFig [data-k="miss"]').length), 1);
    t.ok('F′ is not given away', await t.ev(() => !document.querySelector('#gwtFig [data-k="dF"]')));
    t.eq('nothing is found for a slip', await found(t), []);

    // --- fixed and checked again ---
    await callAs(t, '.E..');
    t.eq('changing the call clears its ring', await t.ev(() => document.querySelectorAll('#gwtFig [data-k="miss"]').length), 0);
    await check(t);
    r = await read(t);
    t.ok('the calls are explained', r.startsWith('Yes: all four are called right. In B, c = 6/2 = 3, so c·k = 6 and F fits: F′ is f. In A, c = 6 × 2 multiplies by k where it should divide, so c·k = a × k² = 24, more than 6: that differentiates again instead of undoing it. In D, c = 1 has the wrong sign, so c·k = −3, the opposite of a = 3. Each F′: A 24e^(2x), B 6e^(2x), C −16e^(2x), D −3e^(−3x).'), r);
    t.ok('a fix is not a first check', /0 called right on the first check this visit\.$/.test(r), r);
    t.eq('each F′ is drawn, its number written in, and each pane marked', await t.ev(() =>
      document.querySelectorAll('#gwtFig [data-k="dF"]').length + ' ' +
      [...document.querySelectorAll('#gwtFig [data-k="val"]')].map(x => x.textContent).join(' | ') + ' ' +
      [...document.querySelectorAll('#gwtFig [data-k="more"], #gwtFig [data-k="exactly"], #gwtFig [data-k="less"]')].map(c => c.dataset.k + ' ' + c.textContent).join()),
      '4 F′ = 24e^(2x) | F′ = 6e^(2x) | F′ = −16e^(2x) | F′ = −3e^(−3x) more ▲ more,exactly = exactly,less ▼ less,less ▼ less');
    t.ok('where F fits, F′ runs along f', await t.ev(() => {
      const p = i => document.querySelectorAll(`#gwtFig [data-k="${i}"]`)[1].getAttribute('points');
      return p('f') === p('dF'); }));
    t.ok('the calls are shut', await t.ev(() => [...document.querySelectorAll('#gwtStops button')].every(b => b.disabled)));
    t.eq('a multiplied k, a lost sign and a fix are found', await found(t), ['fix', 'mult', 'sign']);
    t.ok('with a toast', /✓ That differentiates again · The minus comes along · A slip caught and fixed/.test(await toast(t)), await toast(t));

    // --- three first checks in a row ---
    const banners = [];
    for (let i = 1; i <= 3; i++) {
      await next(t);
      t.ok(`round ${i + 1} is dealt fresh`, (await t.ev(() => document.getElementById('gwBox').innerText)).startsWith(`Round ${i + 1} of 6:`) && /0 of 4 called\./.test(await read(t)));
      await callAs(t, ANS[i]);
      banners.push(...await t.ev(() => {
        const seen = [], real = Celebrate.banner;
        Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
        try { document.getElementById('gwtCheck').click(); } finally { Celebrate.banner = real; }
        return seen;
      }));
      r = await read(t);
      if (i === 1) t.ok('the power rule slip is named', /In C, raising the exponent as the power rule does gives c = 2\/5, and c·k = 8\/5 is not 2: an exponential keeps its exponent, so divide by k alone\./.test(r), r);
      if (i === 2) t.ok('a lost minus turns a fall into a rise', /In A, c = 3 has the wrong sign, so c·k = 9, the opposite of a = −9\./.test(r), r);
    }
    t.ok('the run is counted', /3 called right on the first check this visit, 3 in a row\.$/.test(r), r);
    t.eq('every goal can be found with the buttons', await found(t), ['fix', 'mult', 'one', 'sign', 'three', 'up']);
    t.eq('the last one found brings a banner', banners.join(), 'FRONT WEIGHER / every F′ weighed');

    // --- named, fits, comes back ---
    await next(t);
    const unnamed = await t.ev(() => [...document.querySelectorAll('#xiTab button, #gwtStops button, #gwtCheck')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    t.ok('the drawing is named for a screen reader', /^Four exponentials, each with an antiderivative tried for it: A, f = −2e\^\(−3x\) and F = 6e\^\(−3x\); B, f = 9e\^\(−3x\) and F = \(−9\/2\)e\^\(−3x\)/.test(await t.ev(() => document.querySelector('#gwtFig svg').getAttribute('aria-label'))));
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    await t.tapText(/Fit it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('fitting by hand comes back', back);
    t.ok('and the calls are put away', await t.ev(() => !document.getElementById('gwtStops')));
    t.ok('calling changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { ExpInt.tab = 'hand'; UI.go('s-title'); });
  }
};
