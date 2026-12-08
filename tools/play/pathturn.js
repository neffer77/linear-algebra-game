/* Climbing or descending? The path chain workshop's third mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and
 * play it through its buttons: four walkers, each on a hill z = k·xᵐ·yⁿ
 * along a path, are shown at a moment, and the rule stated first; each z is
 * called climbing there, level, or descending, and the check stays shut
 * until all four are called; a check with a slip rings just that pane and
 * works dz/dt through; fixing it and checking again draws z against t near
 * the moment in blue with its tangent in green; first checks are counted
 * and the goals found with toasts and a banner. Every button is named,
 * walking by hand steps aside and comes back, it fits a phone, and nothing
 * is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('pctRead').innerText.replace(/\s+/g, ' ').trim());
const found = t => t.ev(() => [...document.querySelectorAll('#pctGoals .wsGoal.done')].map(g => g.dataset.goal).sort());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const pressed = t => t.ev(() => [...document.querySelectorAll('#pcTab button')].map(b => b.getAttribute('aria-pressed')).join());
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const check = t => t.ev(() => document.getElementById('pctCheck').click());
const next = t => t.ev(() => document.getElementById('pctNext').click());
// tap the named button for each walker, the way a player would: C climbing, L level, D descending
const NAME = { C: 'z is climbing', L: 'z is level', D: 'z is descending' };
const callAs = (t, calls) => t.ev(([calls, NAME]) => {
  calls.split('').forEach((c, i) => { if (c !== '.') document.querySelector(`#pctStops button[aria-label="${'ABCD'[i]}: ${NAME[c]}"]`).click(); });
}, [calls, NAME]);
const texts = (t, k) => t.ev(k => [...document.querySelectorAll(`#pctFig [data-k="${k}"]`)].map(x => x.textContent).join(' | '), k);
const AWAY = ['pcSets', 'pcFig', 'pcStep', 'pcModes', 'pcRead', 'pcGoalPanel'];
// each round called right, in the order the rounds come round
const ANS = ['CLDC', 'LCDD', 'LCDC', 'DDLC'];

module.exports = {
  name: 'pathturn',
  title: 'Climbing or descending? · call whether a walker on a hill is climbing at a moment, level, or descending, from dz/dt',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Isolde');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says each walker can be called', await t.ev(() =>
      /Or call it: see four walkers, each on a hill along a path, and say whether z is climbing at that moment, level, or descending\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomePathChain');
    t.eq('the path chain workshop opens', await t.screen(), 's-pathchain');
    await t.tapText(/Climbing or descending\?/);
    t.eq('climbing or descending is now the pressed mode', await pressed(t), 'false,false,true,false');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('walking by hand steps aside', away);

    // --- the first round, before anything is called ---
    t.ok('the task is stated', (await t.ev(() => document.getElementById('rtBox').innerText)).startsWith('Round 1 of 6: four walkers, each on a hill along a path. Is z climbing at that moment, level, or descending?'));
    let r = await read(t);
    t.ok('the rule comes before anything is called', r.startsWith('A walker on a path moves both x and y, so z changes for two reasons: dz/dt = (∂z/∂x)(dx/dt) + (∂z/∂y)(dy/dt).'), r);
    t.ok('nothing is called yet', /0 of 4 called\./.test(r), r);
    t.eq('four panes are lettered and written with the hill, the moment and the path', await t.ev(() =>
      [...document.querySelectorAll('#pctFig text[font-size="14"]')].map(x => x.textContent).join('')) + ' ' + await texts(t, 'given') + ' ' + await texts(t, 'at'),
      'ABCD z = 2x²y at t = 1 | z = 2x²y at t = 1 | z = xy² at t = −1 | z = xy² at t = 1 ' +
      'x = t − 2, y = −t² − 1 | x = −t, y = −t² + 2 | x = −t, y = t² | x = −t + 2, y = 2t² − 1');
    t.ok('nothing gives the answer away', await t.ev(() => !document.querySelector('#pctFig [data-k="z"], #pctFig [data-k="tan"], #pctFig [data-k="val"], #pctFig [data-k="climbing"], #pctFig [data-k="level"], #pctFig [data-k="descending"]')));
    t.ok('the check is shut until all four are called', await t.ev(() => { const b = document.getElementById('pctCheck'); return b.disabled && b.getAttribute('aria-label') === 'Call all four to check them'; }));

    // --- a slip: B, which is level, called climbing ---
    await callAs(t, 'CCDC');
    t.ok('the taps show as pressed', await t.ev(() => document.querySelector('#pctStops button[aria-label="B: z is climbing"]').getAttribute('aria-pressed') === 'true'));
    t.ok('the check opens', await t.ev(() => !document.getElementById('pctCheck').disabled));
    await check(t);
    r = await read(t);
    t.ok('the slip is caught and dz/dt worked', r.startsWith('3 of 4 right. Fix the ones in red and check again. In B, at t = 1, dz/dt = (∂z/∂x)(dx/dt) + (∂z/∂y)(dy/dt) = (−4) × (−1) + 2 × (−2) = 4 + (−4) = 0, exactly 0, so z is level there. You had it as climbing.'), r);
    t.eq('only that pane is ringed', await t.ev(() => document.querySelectorAll('#pctFig [data-k="miss"]').length), 1);
    t.ok('z is not given away', await t.ev(() => !document.querySelector('#pctFig [data-k="z"]')));
    t.eq('nothing is found for a slip', await found(t), []);

    // --- fixed and checked again ---
    await callAs(t, '.L..');
    t.eq('changing the call clears its ring', await t.ev(() => document.querySelectorAll('#pctFig [data-k="miss"]').length), 0);
    await check(t);
    r = await read(t);
    t.ok('the calls are explained', r.startsWith('Yes: all four are called right. In B, the two parts cancel: the x part is 4 and the y part −4, so z is level at t = 1: the walker crosses a contour. In D, the y part wins: the x part alone, −1, would say z is descending; with the y part, 8, dz/dt is 7, climbing. In A, the x part wins: the y part alone, −4, would say z is descending; with the x part, 8, dz/dt is 4, climbing. In C, the speeds count: without them, ∂z/∂x + ∂z/∂y = 1 + 2 = 3 would say z is climbing; with dx/dt = −1 and dy/dt = −2, 1 × (−1) + 2 × (−2) = −1 + (−4) = −5, descending. Each dz/dt: A 4, B 0, C −5, D 7.'), r);
    t.ok('a fix is not a first check', /0 called right on the first check this visit\.$/.test(r), r);
    t.eq('z is drawn with its tangent, dz/dt written in, and each pane marked', await t.ev(() =>
      document.querySelectorAll('#pctFig [data-k="z"]').length + ' ' + document.querySelectorAll('#pctFig [data-k="tan"]').length + ' ' +
      [...document.querySelectorAll('#pctFig [data-k="val"]')].map(x => x.textContent).join(' | ') + ' ' +
      [...document.querySelectorAll('#pctFig [data-k="climbing"], #pctFig [data-k="level"], #pctFig [data-k="descending"]')].map(c => c.dataset.k + ' ' + c.textContent).join()),
      '4 4 dz/dt = 4 | dz/dt = 0 | dz/dt = −5 | dz/dt = 7 climbing ▲ climbing,level = level,descending ▼ descending,climbing ▲ climbing');
    t.eq('each tangent tilts the way z goes: up, flat, down, up', await t.ev(() =>
      [...document.querySelectorAll('#pctFig [data-k="tan"]')].map(l => { const d = +l.getAttribute('y2') - +l.getAttribute('y1'); return Math.abs(d) < 0.02 ? 'flat' : d < 0 ? 'up' : 'down'; }).join()), 'up,flat,down,up');
    t.ok('the calls are shut', await t.ev(() => [...document.querySelectorAll('#pctStops button')].every(b => b.disabled)));
    t.eq('a contour, a tug of war, the speeds and a fix are found', await found(t), ['fix', 'level', 'speed', 'tug']);
    t.ok('with a toast', /✓ Two parts, no climb · A tug of war · The speeds count · A slip caught and fixed/.test(await toast(t)), await toast(t));

    // --- three first checks in a row ---
    const banners = [];
    for (let i = 1; i <= 3; i++) {
      await next(t);
      t.ok(`round ${i + 1} is dealt fresh`, (await t.ev(() => document.getElementById('rtBox').innerText)).startsWith(`Round ${i + 1} of 6:`) && /0 of 4 called\./.test(await read(t)));
      await callAs(t, ANS[i]);
      banners.push(...await t.ev(() => {
        const seen = [], real = Celebrate.banner;
        Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
        try { document.getElementById('pctCheck').click(); } finally { Celebrate.banner = real; }
        return seen;
      }));
      r = await read(t);
      if (i === 2) t.ok('the y part outpulls the x part', /In D, the y part wins: the x part alone, −12, would say z is descending; with the y part, 36, dz\/dt is 24, climbing\./.test(r), r);
      if (i === 3) t.ok('and pulls the other way too', /In B, the y part wins: the x part alone, 6, would say z is climbing; with the y part, −18, dz\/dt is −12, descending\./.test(r), r);
    }
    t.ok('the run is counted', /3 called right on the first check this visit, 3 in a row\.$/.test(r), r);
    t.eq('every goal can be found with the buttons', await found(t), ['fix', 'level', 'one', 'speed', 'three', 'tug']);
    t.eq('the last one found brings a banner', banners.join(), 'CONTOUR READER / every walker weighed');

    // --- named, fits, comes back ---
    await next(t);
    const unnamed = await t.ev(() => [...document.querySelectorAll('#pcTab button, #pctStops button, #pctCheck')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    t.ok('the drawing is named for a screen reader', /^Four walkers, each on a hill along a path: A, z = xy along x = −t − 1, y = −2t² − 1 at t = 1; B, z = 3x²y along x = 2t \+ 1, y = −t² \+ 2 at t = −1/.test(await t.ev(() => document.querySelector('#pctFig svg').getAttribute('aria-label'))));
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    await t.tapText(/Walk it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('walking by hand comes back', back);
    t.ok('and the calls are put away', await t.ev(() => !document.getElementById('pctStops')));
    t.ok('calling changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { PathChain.tab = 'hand'; UI.go('s-title'); });
  }
};
