/* Find the slip. The Taylor workshop's fifth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a·e^(kx), and the number c in front of xⁿ worked in
 * three numbered lines: (kx)ⁿ, n!, and c; a line that holds is shut, told as
 * holding and checked; the slip is found, counted, toasted, named and put
 * right with c × n! checked to be the slope taken n times at 0, and a new
 * term follows, and a first find is counted apart. Every button is named,
 * building by hand steps aside and comes back, it fits a phone, and nothing
 * is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('srsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => SeriesSlip.at(SeriesSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#srsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#tyTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['tyCurves', 'tyFig', 'tyStep', 'tyRead', 'tyGoalPanel'];

module.exports = {
  name: 'seriesslip',
  title: 'Find the slip · the line where a series term goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ysolde');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see a coefficient worked out in three lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeTaylor');
    t.eq('the Taylor workshop opens', await t.screen(), 's-taylor');
    t.eq('building it by hand is the pressed mode', await pressed(t), 'true,false,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('building by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('srBox').innerText)).startsWith(
      'To find c, the number in front of xⁿ in a·e^(kx), put kx in place of x and raise it to the power n, multiply out n!, and take c = a × kⁿ ÷ n!: three lines.'));
    const q = await t.ev(() => document.getElementById('srsQ').innerText.trim());
    t.ok('the term is shown', /^\d?e\^\(−?[23]x\) = … \+ c·x[²³⁴] \+ …$/.test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#srsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('three lines are offered', labels.length, 3);
    t.ok('each is named by its number and what it says',
      /^Line 1: \(−?[23]x\)[²³⁴] = .+ · x[²³⁴] = −?\d+x[²³⁴]$/.test(labels[0])
      && /^Line 2: [234]! = .*\d$/.test(labels[1])
      && /^Line 3: So c = .+ = −?\d+(\/\d+)?$/.test(labels[2]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#srsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(SeriesSlip.round.S));
    const wave = await t.ev(() => SeriesPick.wave(SeriesSlip.round.S));
    const W = wave.replace(/[()^]/g, '\\$&');
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and c × n! is the slope at 0', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, c = \\d × .+ ÷ \\d+ = .+, and .+ × \\d+ = −?\\d+, the slope of ${W} taken (twice|three times|four times) at 0\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new term with all three lines open', await t.ev(() => [...document.querySelectorAll('#srsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(SeriesSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#srsLines button')[SeriesSlip.at(SeriesSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'SERIES MENDER / 5 slips found');

    // --- every button is named, it fits, and undoing by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#tyTab button, #srsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Build it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('building by hand comes back', back);
    t.ok('and the three lines are put away', await t.ev(() => !document.getElementById('srsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Taylor.tab = 'hand'; UI.go('s-title'); });
  }
};
