/* Find the slip. The limit workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a ratio that reads 0/0 at x = a, and four numbered
 * lines: the top factored, the bottom factored, x − a cancelled, and x = a
 * put into what is left; a line that holds is shut, told as holding and
 * checked; the slip is found, counted, toasted, named and put right with the
 * limit checked against the factors, and a new ratio follows, and a first
 * find is counted apart. Every button is named, closing in by hand steps
 * aside and comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('lmsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => LimSlip.at(LimSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#lmsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#lmTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['lmFns', 'lmSide', 'lmFig', 'lmMoveRow', 'lmRead', 'lmGoalPanel'];

module.exports = {
  name: 'limslip',
  title: 'Find the slip · the line where a 0/0 limit goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enide');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see a 0\/0 limit worked in four lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeLimit');
    t.eq('the limit workshop opens', await t.screen(), 's-limit');
    t.eq('closing in by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('closing in by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('lmqBox').innerText)).startsWith(
      'A ratio that reads 0/0 at x = a: factor the top, factor the bottom, cancel x − a, and put x = a into what is left: four lines.'));
    const q = await t.ev(() => document.getElementById('lmsQ').innerText.trim());
    t.ok('the ratio is shown', /^The limit of \(.+\)\/\(.+\) as x closes in on −?\d$/.test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#lmsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      /^Line 1: The top is 0 at x = −?\d, so it factors as \d?\(x [−+] \d\)\(x [−+] \d\)$/.test(labels[0])
      && /^Line 2: The bottom is 0 there too, so it factors as \(x [−+] \d\)\(x [−+] \d\)$/.test(labels[1])
      && /^Line 3: Cancel \(x [−+] \d\): away from x = −?\d, the ratio is .+$/.test(labels[2])
      && /^Line 4: Put x = −?\d into that: .+ = −?\d+(\/\d+)?, the limit$/.test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#lmsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(LimSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and the limit is checked against the factors', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the ratio is .+ away from x = −?\\d, and the limit is .+ = −?\\d+(/\\d+)?\\. Check: at x = −?\\d, \\(x [−+] \\d\\) is −?\\d+ and .+ is −?\\d+, and .+ = −?\\d+\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new ratio with all four lines open', await t.ev(() => [...document.querySelectorAll('#lmsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(LimSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#lmsLines button')[LimSlip.at(LimSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'HOLE MENDER / 5 slips found');

    // --- every button is named, it fits, and covering up by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#lmTab button, #lmsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Close in by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('closing in by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('lmsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Limit.tab = 'hand'; UI.go('s-title'); });
  }
};
