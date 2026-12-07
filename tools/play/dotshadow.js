/* Rank the shadows: the dot product workshop's fourth mode.
 *
 * These checks open the dot product workshop from the Tome, switch to the
 * mode, and play it through its buttons: four pairs are drawn to one scale
 * with v's line dashed across each and the rule stated first, each pair is
 * ranked by how far u's shadow reaches along v, and the check stays shut
 * until all four are ranked; a ranking with a slip rings just that pair and
 * works its shadow; fixing it and checking again draws each shadow with its
 * rank; first checks are counted and the goals found with toasts and a
 * banner. Every button is named, setting the arrows by hand steps aside and
 * comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('dshRead').innerText.replace(/\s+/g, ' ').trim());
const found = t => t.ev(() => [...document.querySelectorAll('#dshGoals .wsGoal.done')].map(g => g.dataset.goal).sort());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const pressed = t => t.ev(() => [...document.querySelectorAll('#dtTab button')].map(b => b.getAttribute('aria-pressed')).join());
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const check = t => t.ev(() => document.getElementById('dshCheck').click());
const next = t => t.ev(() => document.getElementById('dshNext').click());
// tap the rank buttons for each pair, the way a player would: '1' for 1st and so on, '.' to leave one as it is
const ORD = ['1st', '2nd', '3rd', '4th'];
const rankAs = (t, ranks) => t.ev(([ranks, ORD]) => {
  ranks.split('').forEach((c, i) => { if (c !== '.') document.querySelectorAll(`#dshStops .dshStop[data-i="${i}"] button`)[+c - 1].click(); });
}, [ranks, ORD]);
const AWAY = ['dtVecs', 'dtFig', 'dtRead', 'dtReset', 'dtGoalPanel'];
// each round ranked right, in the order the rounds come round
const ANS = ['2341', '1324', '2413', '1423'];

module.exports = {
  name: 'dotshadow',
  title: 'Rank the shadows · rank four pairs by how far u\'s shadow reaches along v',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enide');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the shadows can be ranked', await t.ev(() =>
      /Or rank the shadows: see four pairs, and rank them by how far each u's shadow reaches along its v\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeDot');
    t.eq('the dot product workshop opens', await t.screen(), 's-dot');
    await t.tapText(/Rank the shadows/);
    t.eq('rank the shadows is now the pressed mode', await pressed(t), 'false,false,false,true,false');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('setting the arrows by hand steps aside', away);

    // --- the first round, before anything is ranked ---
    t.ok('the task is stated', (await t.ev(() => document.getElementById('dtPick').innerText)).startsWith('Round 1 of 6: four pairs u and v. Rank them by how far u\'s shadow reaches along v, from furthest forward to furthest back.'));
    let r = await read(t);
    t.ok('the rule comes before anything is ranked', r.startsWith('u\'s shadow on v is how far u reaches along v\'s line: u·v / ‖v‖,'), r);
    t.ok('nothing is ranked yet', /0 of 4 ranked\./.test(r), r);
    t.eq('four pairs are drawn and lettered, each with v\'s line', await t.ev(() => document.querySelectorAll('#dshFig [data-k="u"]').length + ' ' + document.querySelectorAll('#dshFig [data-k="v"]').length + ' ' +
      document.querySelectorAll('#dshFig [data-k="line"]').length + ' ' + [...document.querySelectorAll('#dshFig text')].map(x => x.textContent).filter(x => /^[A-D]$/.test(x)).join('')), '4 4 4 ABCD');
    t.ok('no shadow gives the answer away', await t.ev(() => !document.querySelector('#dshFig [data-k="shadow"], #dshFig [data-k="drop"], #dshFig [data-k="rank"]')));
    t.ok('the check is shut until all four are ranked', await t.ev(() => { const b = document.getElementById('dshCheck'); return b.disabled && b.getAttribute('aria-label') === 'Rank all four shadows to check them'; }));

    // --- a slip: B ranked 1st with A ---
    await rankAs(t, '2141');
    t.ok('the taps show as pressed', await t.ev(() => document.querySelector('#dshStops .dshStop[data-i="1"] button[data-k="0"]').getAttribute('aria-pressed') === 'true'));
    t.ok('the check opens', await t.ev(() => !document.getElementById('dshCheck').disabled));
    await check(t);
    r = await read(t);
    t.ok('the slip is caught and worked', r.startsWith('3 of 4 right. Fix the ones in red and check again. In B, u = ⟨−2, 4⟩ and v = ⟨−2, 0⟩: u·v = (−2)(−2) + (4)(0) = 4 and ‖v‖ = 2, so the shadow is 4 / 2 = 2. Of the shadows 4, 3, 2 and −3, that is the 3rd furthest along, so it ranks 3rd. You had it 1st.'), r);
    t.eq('only that pair is ringed', await t.ev(() => document.querySelectorAll('#dshFig [data-k="miss"]').length), 1);
    t.ok('the shadows are not given away', await t.ev(() => !document.querySelector('#dshFig [data-k="shadow"]')));
    t.eq('nothing is found for a slip', await found(t), []);

    // --- fixed and checked again ---
    await rankAs(t, '.3');
    t.eq('changing the rank clears its ring', await t.ev(() => document.querySelectorAll('#dshFig [data-k="miss"]').length), 0);
    await check(t);
    r = await read(t);
    t.ok('the ranking is explained', r.startsWith('Yes: all four are ranked right. B\'s u·v is 4, more than A\'s 3, yet B ranks below: its v is 2 long, and 4 / 2 = 2, against A\'s 3 / 1 = 3.'), r);
    t.ok('a long u and a shadow cast back are explained', /C's u·v is −15, below 0: u leans back against v, so its shadow falls behind and ranks below every shadow that reaches forward\. The shadows: A 3, B 2, C −3, D 4\./.test(r), r);
    t.ok('a fix is not a first check', /0 ranked right on the first check this visit\.$/.test(r), r);
    t.eq('each shadow is drawn with its rank', await t.ev(() => document.querySelectorAll('#dshFig [data-k="shadow"]').length + ' ' + document.querySelectorAll('#dshFig [data-k="drop"]').length + ' ' +
      [...document.querySelectorAll('#dshFig [data-k="rank"]')].map(x => x.textContent).join()), '4 4 2nd · 3,3rd · 2,4th · −3,1st · 4');
    t.ok('the ranks are shut', await t.ev(() => [...document.querySelectorAll('#dshStops button')].every(b => b.disabled)));
    t.eq('a fix, a bigger dot, a longer u and a shadow cast back are found', await found(t), ['back', 'dot', 'fix', 'long']);
    t.ok('with a toast', /✓ A long v shares it out · Long arrow, short shadow · A shadow cast backwards · A slip caught and fixed/.test(await toast(t)), await toast(t));

    // --- three first checks in a row ---
    const banners = [];
    for (let i = 1; i <= 3; i++) {
      await next(t);
      t.ok(`round ${i + 1} is dealt fresh`, (await t.ev(() => document.getElementById('dtPick').innerText)).startsWith(`Round ${i + 1} of 6:`) && /0 of 4 ranked\./.test(await read(t)));
      await rankAs(t, ANS[i]);
      banners.push(...await t.ev(() => {
        const seen = [], real = Celebrate.banner;
        Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
        try { document.getElementById('dshCheck').click(); } finally { Celebrate.banner = real; }
        return seen;
      }));
      if (i === 1) t.ok('a shadow worked out of fifths is told exactly', /The shadows: A 4, B 1, C 1\.6, D −2\./.test(await read(t)), await read(t));
    }
    r = await read(t);
    t.ok('the run is counted', /3 ranked right on the first check this visit, 3 in a row\.$/.test(r), r);
    t.eq('every goal can be found with the buttons', await found(t), ['back', 'dot', 'fix', 'long', 'one', 'three']);
    t.eq('the last one found brings a banner', banners.join(), 'LONGEST SHADOW / every shadow ranked');

    // --- named, fits, comes back ---
    await next(t);
    const unnamed = await t.ev(() => [...document.querySelectorAll('#dtTab button, #dshStops button, #dshCheck')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    t.ok('the drawing is named for a screen reader', /^Four pairs of arrows, each with v's line: A, u = ⟨4, −2⟩ and v = ⟨3, 4⟩; B/.test(await t.ev(() => document.querySelector('#dshFig svg').getAttribute('aria-label'))));
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    await t.tapText(/Set the arrows/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('setting the arrows by hand comes back', back);
    t.ok('and the ranks are put away', await t.ev(() => !document.getElementById('dshStops')));
    t.ok('ranking changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { Dot.tab = 'set'; UI.go('s-title'); });
  }
};
