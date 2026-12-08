/* Find the slip. The dot product workshop's fifth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: two arrows u and v, and four numbered lines
 * working u's shadow on v: u·v, v·v, the scale and the shadow; a line that
 * holds is shut, told as holding and checked; the slip is found, counted,
 * toasted, named and put right with the shadow and what is left of u, and a
 * new pair follows, and a first find is counted apart. Every button is
 * named, setting the arrows by hand steps aside and comes back, it fits a
 * phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('dtsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => DotSlip.at(DotSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#dtsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#dtTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['dtVecs', 'dtFig', 'dtRead', 'dtReset', 'dtGoalPanel'];
const N = '−?\\d+', PN = '\\(?−?\\d+\\)?', F = '\\(?−?\\d+(?:/\\d+)?\\)?', V = `⟨${F}, ${F}⟩`;

module.exports = {
  name: 'dotslip',
  title: 'Find the slip · the line where a shadow goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Lunete');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see a shadow worked out, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeDot');
    t.eq('the dot product workshop opens', await t.screen(), 's-dot');
    t.eq('setting the arrows is the pressed mode', await pressed(t), 'true,false,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('setting the arrows by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('dtPick').innerText)).startsWith(
      'u’s shadow on v is worked line by line: u·v, then v·v, which is v’s length squared,'));
    const q = await t.ev(() => document.getElementById('dtsUV').innerText.replace(/\s+/g, ' ').trim());
    t.ok('u and v are written out', new RegExp(`^u = ⟨${N}, ${N}⟩, v = ⟨${N}, ${N}⟩$`).test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#dtsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: u·v = ${PN}·${PN} \\+ ${PN}·${PN} = ${N} [−+] \\d+ = ${N}$`).test(labels[0])
      && new RegExp(`^Line 2: v·v = (${PN}² \\+ ${PN}² = \\d+ \\+ \\d+|√\\(${PN}² \\+ ${PN}²\\) = √\\d+) = \\d+$`).test(labels[1])
      && new RegExp(`^Line 3: Scale: (u·v ÷ v·v|v·v ÷ u·v) = ${N}/${PN}( = ${F})?$`).test(labels[2])
      && new RegExp(`^Line 4: Shadow: scale × [uv] = ${F}·⟨${N}, ${N}⟩ = ${V}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#dtsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(DotSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with what is left of u', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the shadow is ${V}\\. What is left of u, u minus its shadow, is ${V}, and it stands square to v: its dot product with v is 0\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new pair with all four lines open', await t.ev(() => [...document.querySelectorAll('#dtsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(DotSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#dtsLines button')[DotSlip.at(DotSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'SHADOW MENDER / 5 slips found');

    // --- every button is named, it fits, and the hand workshop comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#dtTab button, #dtsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Set the arrows/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('setting the arrows by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('dtsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Dot.tab = 'set'; UI.go('s-title'); });
  }
};
