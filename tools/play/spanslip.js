/* Find the slip. The span workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: w, u and v, and four numbered lines finding a and
 * b by Cramer's rule and checking the mix; a line that holds is shut, told
 * as holding and checked; the slip is found, counted, toasted, named and put
 * right with the mix landing on w, and a new mix follows, and a first find
 * is counted apart. Every button is named, mixing by hand steps aside and
 * comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('spnRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => SpanSlip.at(SpanSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#spnLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#spTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['spPairs', 'spAmts', 'spFig', 'spRead', 'spGoalPanel'];
const N = '−?\\d+', P = '(?:\\(−\\d+\\)|\\d+)', V = `⟨${N}, ${N}⟩`, PR = `${N}·${P} − ${P}·${P}`;

module.exports = {
  name: 'spanslip',
  title: 'Find the slip · the line where a mix, worked out by Cramer’s rule, goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ector');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip in a mix worked out by Cramer’s rule\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeSpan');
    t.eq('the span workshop opens', await t.screen(), 's-span');
    t.eq('mixing the arrows is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7414));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('mixing by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('spPick').innerText)).startsWith(
      'w is reached as a·u + b·v, and Cramer’s rule finds a and b line by line:'));
    t.ok('w, u and v are shown', new RegExp(`^Reach w = ${V} as a·u \\+ b·v, with u = ${V} and v = ${V}$`).test(await t.ev(() => document.getElementById('spnQ').innerText.trim())),
      await t.ev(() => document.getElementById('spnQ').innerText));
    const labels = await t.ev(() => [...document.querySelectorAll('#spnLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: D = det\\[u v\\] = ${PR} = ${N}$`).test(labels[0])
      && new RegExp(`^Line 2: a = det\\[(?:w v|u w)\\] ÷ D = \\(${PR}\\) ÷ ${P} = ${N}$`).test(labels[1])
      && new RegExp(`^Line 3: b = det\\[u w\\] (?:÷ D = \\(${PR}\\) ÷ ${P}|= ${PR}) = ${N}$`).test(labels[2])
      && new RegExp(`^Line 4: Check: a·u \\+ b·v = ${N}·${V} \\+ ${P}·${V} = ${V}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#spnLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(SpanSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with the mix landing on w', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, a = ${N} and b = ${N}, and ${N}·${V} \\+ ${P}·${V} lands on w = ${V}\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new mix with all four lines open', await t.ev(() => [...document.querySelectorAll('#spnLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(SpanSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#spnLines button')[SpanSlip.at(SpanSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'SPAN MENDER / 5 slips found');

    // --- every button is named, it fits, and mixing by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#spTab button, #spnLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Mix the arrows/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('mixing by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('spnLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Span.tab = 'mix'; UI.go('s-title'); });
  }
};
