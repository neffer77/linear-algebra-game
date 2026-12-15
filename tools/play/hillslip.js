/* Find the slip. The hillwalker workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a hill, a point, a heading and four numbered lines:
 * the gradient, the heading's length and û, the dot product, and whether the
 * hill climbs or drops; a line that holds is shut, told as holding and
 * checked; the slip is found, counted, toasted, named and put right with the
 * true slope checked by a step along û, and a new hill follows, and a first
 * find is counted apart. Every button is named, walking by hand steps aside
 * and comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('hslRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => HillSlip.at(HillSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#hslLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#hwTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['hwSets', 'hwFig', 'hwStep', 'hwRead', 'hwGoalPanel'];
const FR = '−?\\d+(?:\\/\\d+)?';

module.exports = {
  name: 'hillslip',
  title: 'Find the slip · the line where the slope facing a heading goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Gawain');
    const before = await t.ev(() => JSON.stringify(Game.s));

    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see the slope facing a heading worked in four lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeHill');
    t.eq('the hillwalker workshop opens', await t.screen(), 's-hill');
    t.eq('walking it by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('walking by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('dsBox').innerText)).startsWith(
      'The slope of a hill facing a heading, worked in four lines: find the gradient, make the heading length 1, take the dot product, and say whether the hill climbs or drops that way.'));
    const q = await t.ev(() => document.getElementById('hslQ').innerText.trim());
    t.ok('the hill, point and heading are shown', /^f\(x, y\) = −?\d?x² [+−] \d?y² at \(−?\d, −?\d\), facing ⟨−?\d, −?\d⟩\. What is the slope that way\?$/.test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#hslLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    const PN = '(?:\\(−\\d+\\)|\\d+)', PF = `(?:\\(${FR}\\)|\\d+)`;
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: ∇f = ⟨(?:2 × )?${PN} × ${PN}, (?:2 × )?${PN} × ${PN}⟩ = ⟨−?\\d+, −?\\d+⟩$`).test(labels[0])
      && new RegExp(`^Line 2: ⟨−?\\d, −?\\d⟩ has length (?:√\\(\\d+ \\+ \\d+\\) = 5|\\d \\+ \\d = 7), so û = ⟨${FR}, ${FR}⟩$`).test(labels[1])
      && new RegExp(`^Line 3: ∇f · û = −?\\d+ × ${PF} \\+ ${PN} × ${PF} = ${FR}$`).test(labels[2])
      && new RegExp(`^Line 4: So facing ⟨−?\\d, −?\\d⟩ the hill (climbs|drops): its slope that way is ${FR}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#hslLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(HillSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and the true slope checked by a step along û', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the slope that way is ${FR}\\. Check it: five steps along û reach \\(−?\\d+, −?\\d+\\), and f goes from −?\\d+ to −?\\d+, a rise of −?\\d+: 5 × \\(?${FR}\\)? = −?\\d+ from the slope, and −?\\d+ from the hill's bend\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new hill with all four lines open', await t.ev(() => [...document.querySelectorAll('#hslLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(HillSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#hslLines button')[HillSlip.at(HillSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'HILL MENDER / 5 slips found');

    // --- every button is named, it fits, and sliding by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#hwTab button, #hslLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Walk it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('walking by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('hslLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Hill.tab = 'hand'; UI.go('s-title'); });
  }
};
