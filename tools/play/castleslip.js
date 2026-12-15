/* Find the slip. The two castles workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: two castles with their riders and four numbered
 * lines: the riders balanced, N − A put for B and the As gathered, the
 * division, and the other eigenvalue; a line that holds is shut, told as
 * holding and checked; the slip is found, counted, toasted, named and put
 * right with the true split checked by the riders each way, and new castles
 * follow, and a first find is counted apart. Every button is named, running
 * the nights by hand steps aside and comes back, it fits a phone, and
 * nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('cslRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => CastleSlip.at(CastleSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#cslLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#csTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['csRules', 'csFig', 'csStep', 'csRead', 'csGoalPanel'];
const DEC = '−?\\d+(?:\\.\\d)?';

module.exports = {
  name: 'castleslip',
  title: 'Find the slip · the line where a steady split of two castles goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Gawain');
    const before = await t.ev(() => JSON.stringify(Game.s));

    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see a steady split worked in four lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeCastles');
    t.eq('the two castles workshop opens', await t.screen(), 's-castles');
    t.eq('running the nights by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('running the nights by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('kpBox').innerText)).startsWith(
      'The steady split of two castles, worked in four lines: balance the riders each way, put in what B is and gather the As, divide, and name the other eigenvalue.'));
    const q = await t.ev(() => document.getElementById('cslQ').innerText.trim());
    t.ok('the castles are shown', /^\d+ knights in two castles\. Each night \d0% of those in A ride to B, and \d0% of those in B ride to A\. What is the steady split\?$/.test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#cslLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: In the steady split as many ride each way: ${DEC} × A = ${DEC} × B$`).test(labels[0])
      && new RegExp(`^Line 2: B = \\d+ − A, so ${DEC} × A = ${DEC} × \\(\\d+ − A\\), and \\(${DEC} [+−] ${DEC}\\) × A = ${DEC} × \\d+ = \\d+$`).test(labels[1])
      && new RegExp(`^Line 3: So A = \\d+ ÷ ${DEC} = \\d+$`).test(labels[2])
      && new RegExp(`^Line 4: Each night A's gap from \\d+ is multiplied by the other eigenvalue, 1 − ${DEC} [+−] ${DEC} = ${DEC}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#cslLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(CastleSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and the split checked by the riders each way', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the steady split is \\d+ in A and \\d+ in B, and each night the gap from it is multiplied by ${DEC}\\. Check it: ${DEC} × \\d+ = \\d+ ride from A to B, and ${DEC} × \\d+ = \\d+ ride back, the same, so the split never changes\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and new castles with all four lines open', await t.ev(() => [...document.querySelectorAll('#cslLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(CastleSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#cslLines button')[CastleSlip.at(CastleSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'CASTLE MENDER / 5 slips found');

    // --- every button is named, it fits, and the nights by hand come back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#csTab button, #cslLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Run the nights by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('running the nights by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('cslLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Castles.tab = 'hand'; UI.go('s-title'); });
  }
};
