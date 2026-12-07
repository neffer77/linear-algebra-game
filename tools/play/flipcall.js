/* Kept or flipped? The matrix workshop's fifth mode.
 *
 * These checks open the matrix workshop from the Tome, switch to the mode,
 * and play it through its buttons: four matrices, each drawn as the shape the
 * dashed unit square lands on with the arrows î and ĵ land on, and the rule
 * stated first; each matrix is called kept, flipped or flat, and the check
 * stays shut until all four are; a check with a slip rings that matrix and
 * works its ad − bc; fixing it and checking again gives every pane its call;
 * the drawing puts ĵ on î's left for each keep and on its right for each
 * flip; first checks are counted and the goals found with toasts and a
 * banner. Every button is named, the steppers step aside and come back, it
 * fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('fcpRead').innerText.replace(/\s+/g, ' ').trim());
const found = t => t.ev(() => [...document.querySelectorAll('#fcpGoals .wsGoal.done')].map(g => g.dataset.goal).sort());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const pressed = t => t.ev(() => [...document.querySelectorAll('#wsMode button')].map(b => b.getAttribute('aria-pressed')).join());
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const check = t => t.ev(() => document.getElementById('fcpCheck').click());
const next = t => t.ev(() => document.getElementById('fcpNext').click());
// tap a call for each matrix, k kept, f flipped, 0 flat, the way a player would; '.' leaves a matrix as it is
const callAs = (t, calls) => t.ev(calls => {
  const K = { k: 'keep', f: 'flip', 0: 'flat' };
  calls.split('').forEach((c, i) => { if (c !== '.') document.querySelector(`#fcpStops .fcpStop[data-i="${i}"] button[data-k="${K[c]}"]`).click(); });
}, calls);
// which side of î each pane draws ĵ on: 1 its left, −1 its right, 0 on its line
const sides = t => t.ev(() => {
  const end = l => [+l.getAttribute('x2') - +l.getAttribute('x1'), -(+l.getAttribute('y2') - +l.getAttribute('y1'))];
  const is = [...document.querySelectorAll('#fcpFig [data-k="i"]')].map(end), js = [...document.querySelectorAll('#fcpFig [data-k="j"]')].map(end);
  return is.map((a, n) => Math.sign(Math.round(a[0] * js[n][1] - a[1] * js[n][0]))).join();
});
const AWAY = ['wsMat', 'wsBtns', 'wsTask', 'wsGoalPanel'];
// each round called right, in the order the rounds come round
const ANS = ['kfkf', 'f0kk', 'fkkf', '0fkf', 'fkk0'];

module.exports = {
  name: 'flipcall',
  title: 'Kept or flipped? · call four matrices kept, flipped or flat',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Isolde');
    const before = await t.ev(() => JSON.stringify(Game.s));

    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the sides can be called', await t.ev(() =>
      /Or call each of four matrices kept, flipped or flat\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeWorkshop');
    t.eq('the matrix workshop opens', await t.screen(), 's-workshop');
    await t.tapText(/Kept or flipped\?/);
    t.eq('kept or flipped is now the pressed mode', await pressed(t), 'false,false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('the steppers, buttons, task and goals step aside', away);

    // --- the first round, before anything is called ---
    t.ok('the task is stated', (await t.ev(() => document.getElementById('wsPick').innerText)).startsWith('Round 1 of 6: four matrices. Call each one kept, flipped or flat.'));
    let r = await read(t);
    t.ok('the rule comes before anything is called', r.startsWith('A matrix keeps the square\'s side when ad − bc is above 0, flips it over when it is below 0, and presses it flat when it is 0.'), r);
    t.ok('nothing is called yet', /0 of 4 called\./.test(r), r);
    t.eq('four panes, each with the unit square, its shape, î and ĵ', await t.ev(() => ['pane', 'unit', 'shape', 'i', 'j'].map(k => document.querySelectorAll(`#fcpFig [data-k="${k}"]`).length).join()), '4,4,4,4,4');
    t.eq('the drawing puts ĵ on î\'s left for a keep and on its right for a flip', await sides(t), '1,-1,1,-1');
    t.ok('no call gives the answer away', await t.ev(() => !document.querySelector('#fcpFig [data-k="call"]')));
    t.ok('the check is shut until all four are called', await t.ev(() => { const b = document.getElementById('fcpCheck'); return b.disabled && b.getAttribute('aria-label') === 'Call all four matrices to check them'; }));

    // --- a slip: the flip with no minus sign called kept ---
    await callAs(t, 'kkkf');
    t.ok('the taps show as pressed and say what they call', await t.ev(() => { const b = document.querySelector('#fcpStops .fcpStop[data-i="0"] button[data-k="keep"]');
      return b.getAttribute('aria-pressed') === 'true' && b.getAttribute('aria-label') === 'Matrix A, rows 2, 1 and 1, 2, keeps the square\'s side'; }));
    await check(t);
    r = await read(t);
    t.ok('the slip is caught and worked', r.startsWith('3 of 4 right. Fix the ones in red and check again. B, [1 2 ; 2 1]: ad − bc = 1·1 − 2·2 = 1 − 4 = −3, below 0, so it flips the square over: ĵ lands on î\'s right. You called it kept.'), r);
    t.eq('only that matrix is ringed', await t.ev(() => document.querySelectorAll('#fcpFig [data-k="miss"]').length), 1);
    t.eq('nothing is found for a slip', await found(t), []);

    // --- fixed and checked again ---
    await callAs(t, '.f');
    t.eq('changing a call clears its ring', await t.ev(() => document.querySelectorAll('#fcpFig [data-k="miss"]').length), 0);
    await check(t);
    r = await read(t);
    t.ok('a flip with no minus sign is explained', r.startsWith('Yes: all four are called right. B has no minus sign in it, yet ad − bc = 1·1 − 2·2 = 1 − 4 = −3: 2·2 outweighs 1·1, so ĵ crosses to î\'s right and the square is flipped over.'), r);
    t.ok('and a square turned right round', /C sends î to \(−1, 0\), pointing left, yet ad − bc = \(−1\)·\(−1\) − 0·0 = 1 − 0 = 1, above 0: the square is turned round, not flipped, and ĵ is still on î's left\. The calls: A kept, 3; B flipped, −3; C kept, 1; D flipped, −2\./.test(r), r);
    t.ok('a fix is not a first check', /0 called right on the first check this visit\.$/.test(r), r);
    t.eq('each pane gets its call', await t.ev(() => [...document.querySelectorAll('#fcpFig [data-k="call"]')].map(x => x.textContent).join(' | ')), 'kept · 3 | flipped · −3 | kept · 1 | flipped · −2');
    t.ok('the calls are shut', await t.ev(() => [...document.querySelectorAll('#fcpStops button')].every(b => b.disabled)));
    t.eq('a fix, a flip with no minus sign and a turn are found', await found(t), ['fix', 'plus', 'turn']);
    t.ok('with a toast', /✓ A flip needs no minus sign · Turned round, not flipped · A slip caught and fixed/.test(await toast(t)), await toast(t));

    // --- four first checks in a row, the first with a square pressed flat ---
    const banners = [];
    for (let i = 1; i <= 4; i++) {
      await next(t);
      t.ok(`round ${i + 1} is dealt fresh`, (await t.ev(() => document.getElementById('wsPick').innerText)).startsWith(`Round ${i + 1} of 6:`) && /0 of 4 called\./.test(await read(t)));
      await callAs(t, ANS[i]);
      banners.push(...await t.ev(() => {
        const seen = [], real = Celebrate.banner;
        Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
        try { document.getElementById('fcpCheck').click(); } finally { Celebrate.banner = real; }
        return seen;
      }));
      if (i === 1) {
        r = await read(t);
        t.ok('a square pressed flat by a matrix with no 0 is explained', /B has no 0 in it, yet ad − bc = 1·3 − 3·1 = 3 − 3 = 0: its columns \(1, 1\) and \(3, 3\) lie on one line, so the square is pressed flat\./.test(r), r);
        t.eq('and drawn with î and ĵ on one line', (await sides(t)).split(',')[1], '0');
      }
      if (i === 3) t.ok('three in a row are counted', /3 called right on the first check this visit, 3 in a row\.$/.test(await read(t)), await read(t));
    }
    t.eq('every goal can be found with the buttons', await found(t), ['fix', 'flat', 'one', 'plus', 'three', 'turn']);
    t.eq('the last one found brings a banner', banners.join(), 'SIDE KEEPER / every side called');

    // --- named, fits, comes back ---
    await next(t);
    const unnamed = await t.ev(() => [...document.querySelectorAll('#fcpStops button, #fcpCheck, #wsMode button')]
      .filter(b => !(b.getAttribute('aria-label') || b.textContent || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    t.ok('the drawing is named for a screen reader', /^Four matrices, each with the shape the unit square lands on and the arrows î and ĵ land on: A, rows −1, 2 and −2, −1, î to \(−1, −2\) and ĵ to \(2, −1\);/.test(await t.ev(() => document.querySelector('#fcpFig svg').getAttribute('aria-label'))));
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    await t.tapText(/Free play/);
    let back = true; for (const id of ['wsMat', 'wsBtns', 'wsGoalPanel']) back = back && !(await hidden(t, id));
    t.ok('the steppers come back', back);
    t.ok('and the calls are put away', await t.ev(() => !document.getElementById('fcpStops')));
    t.ok('calling changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { Workshop.mode = 'free'; UI.go('s-title'); });
  }
};
