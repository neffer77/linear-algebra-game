/* Find the slip. The growth integral workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: an exponential a·e^(kx) and four numbered lines: the
 * chain rule's k, the number in front, F, and the lift that makes F(0) = 0; a
 * line that holds is shut, told as holding and checked; the slip is found,
 * counted, toasted, named and put right with the true F checked by its slope
 * and its value at 0, and a new exponential follows, and a first find is
 * counted apart. Every button is named, fitting by hand steps aside and comes
 * back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('xslRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => GrowSlip.at(GrowSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#xslLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#xiTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['xiSets', 'xiFig', 'xiStep', 'xiForms', 'xiRead', 'xiGoalPanel'];
const FR = '−?\\d+(?:\\/\\d+)?';

module.exports = {
  name: 'growslip',
  title: 'Find the slip · the line where an exponential\'s antiderivative goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Gawain');
    const before = await t.ev(() => JSON.stringify(Game.s));

    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see an exponential's antiderivative worked in four lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeExpInt');
    t.eq('the growth integral workshop opens', await t.screen(), 's-expint');
    t.eq('fitting it by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('fitting by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('gwBox').innerText)).startsWith(
      'An antiderivative of an exponential, worked in four lines: find the slope of e^(kx), find the number in front, write F, and lift it so that F(0) = 0.'));
    const q = await t.ev(() => document.getElementById('xslQ').innerText.trim());
    t.ok('the exponential is shown', /^Find F with F′\(x\) = −?\d*e\^\(−?\dx\) and F\(0\) = 0\.$/.test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#xslLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    const PN = '(?:\\(−\\d+\\)|\\d+)', CF = `(?:\\(${FR}\\)|−?\\d*)`;
    t.ok('each is named by its number and what it says',
      /^Line 1: The slope of e\^\(−?\dx\) is (?:−?\d·e\^\(−?\dx\): the chain rule brings the −?\d out in front|e\^\(−?\dx\) itself, as the slope of eˣ is eˣ)$/.test(labels[0])
      && new RegExp(`^Line 2: So c × ${PN} must be −?\\d+, and c = −?\\d+ [×÷] ${PN} = ${FR}$`).test(labels[1])
      && new RegExp(`^Line 3: So F\\(x\\) = ${CF}e\\^\\(−?\\dx\\) \\+ C: the exponent (?:stays −?\\dx|goes up by one, as a power's would)$`).test(labels[2])
      && new RegExp(`^Line 4: F\\(0\\) = ${CF}e⁰ \\+ C = ${FR} \\+ C = 0, so C = ${FR}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#xslLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(GrowSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and the true F checked by its slope and its value at 0', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, F\\(x\\) = (?:\\(${FR}\\)|−?\\d*)e\\^\\(−?\\dx\\) \\+ C with C = ${FR}\\. Check it: its slope is \\(?${FR}\\)? × \\(?−?\\d\\)? · e\\^\\(−?\\dx\\) = −?\\d*e\\^\\(−?\\dx\\), and F\\(0\\) = ${FR} \\+ \\(?${FR}\\)? = 0\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new exponential with all four lines open', await t.ev(() => [...document.querySelectorAll('#xslLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(GrowSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#xslLines button')[GrowSlip.at(GrowSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'EXPONENT MENDER / 5 slips found');

    // --- every button is named, it fits, and sliding by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#xiTab button, #xslLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Fit it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('fitting by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('xslLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); ExpInt.tab = 'hand'; UI.go('s-title'); });
  }
};
