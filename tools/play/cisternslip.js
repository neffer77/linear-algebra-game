/* Find the slip. The cistern workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a spring's flow, the hours, and the total in four
 * numbered lines: F integrated term by term, the empty start, F put in at T,
 * and the parts added; a line that holds is shut, told as holding and
 * checked; the slip is found, counted, toasted, named and put right with the
 * true total checked by F′ = f, and a new spring follows, and a first find is
 * counted apart. Every button is named, stepping by hand steps aside and
 * comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('cnlRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => CisternSlip.at(CisternSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#cnlLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#ciTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['ciSets', 'ciFig', 'ciStep', 'ciRead', 'ciGoalPanel'];
const POLY = '−?\\d*(t³|t²|t)?(/\\d+)?( [+−] \\d*(t³|t²|t)?(/\\d+)?)*';
const FR = '−?\\d+(?:\\/\\d+)?', LIST = `${FR}(?: [+−] \\d+(?:\\/\\d+)?)*`;

module.exports = {
  name: 'cisternslip',
  title: 'Find the slip · the line where a cistern\'s total goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Gawain');
    const before = await t.ev(() => JSON.stringify(Game.s));

    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see a cistern’s total worked in four lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeCistern');
    t.eq('the cistern workshop opens', await t.screen(), 's-cistern');
    t.eq('stepping it by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('stepping by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('cwBox').innerText)).startsWith(
      'The total in a cistern that starts empty is F(T) = ∫₀ᵀ f(t) dt, worked in four lines:'));
    const q = await t.ev(() => document.getElementById('cnlQ').innerText.replace(/\s+/g, ' ').trim());
    t.ok('the spring is shown', new RegExp(`^An empty cistern fills at f\\(t\\) = ${POLY} barrels an hour\\. How much does it hold after \\d hours?\\?$`).test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#cnlLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: Raise each power of t by one(?: and divide by the new power)?: F\\(t\\) = ${POLY}$`).test(labels[0])
      && new RegExp(`^Line 2: (?:The cistern starts empty, and F\\(0\\) = 0 already, so nothing is added to F\\(t\\)|The cistern starts with the flow at t = 0 in it, f\\(0\\) = \\d, so F\\(t\\) = ${POLY} \\+ \\d)$`).test(labels[1])
      && new RegExp(`^Line 3: The total after \\d hours? is (?:the flow then: f|F)\\(\\d\\) = ${LIST}$`).test(labels[2])
      && new RegExp(`^Line 4: (?:Taking each part as water in, the cistern holds|So the cistern holds) ${LIST} = ${FR} barrels?$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#cnlLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(CisternSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and the true total checked by F′ = f', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, F\\(\\d\\) = ${LIST} = ${FR} barrels?\\. Check it: the slope of F\\(t\\) = ${POLY} is ${POLY}, the flow itself, and F\\(0\\) = 0\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new spring with all four lines open', await t.ev(() => [...document.querySelectorAll('#cnlLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(CisternSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#cnlLines button')[CisternSlip.at(CisternSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'CISTERN MENDER / 5 slips found');

    // --- every button is named, it fits, and stepping by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#ciTab button, #cnlLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Step it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('stepping by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('cnlLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Cistern.tab = 'hand'; UI.go('s-title'); });
  }
};
