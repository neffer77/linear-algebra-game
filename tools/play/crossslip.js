/* Find the slip. The cross product workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: u and v, and four numbered lines working u × v slot
 * by slot and then its square test with u, which comes out other than 0; a
 * line that holds is shut, told as holding and checked; the slip is found,
 * counted, toasted, named, put right and seen square to both u and v, and a
 * new pair follows, and a first find is counted apart. Every button is
 * named, the hands-on workshop steps aside and comes back, it fits a phone,
 * and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('crsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => CrossSlip.at(CrossSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#crsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#crTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['crSets', 'crFig', 'crSteps', 'crSwapRow', 'crRead', 'crGoalPanel'];
const N = '−?\\d+', PN = '\\(?−?\\d+\\)?';

module.exports = {
  name: 'crossslip',
  title: 'Find the slip · the line where u × v goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Elfrida');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see u × v worked out, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeCross');
    t.eq('the cross product workshop opens', await t.screen(), 's-cross');
    t.eq('turning v by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(6131));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('the pairs, the drawing, the steps, the swap, the readout and the goals step aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('ckBox').innerText)).startsWith(
      'u × v is worked line by line: the three slots u₂v₃ − u₃v₂, u₃v₁ − u₁v₃ and u₁v₂ − u₂v₁,'));
    t.ok('u and v are written out', new RegExp(`^u = ⟨${N}, ${N}, ${N}⟩, v = ⟨${N}, ${N}, ${N}⟩$`).test(await t.ev(() => document.getElementById('crsUV').innerText.trim())),
      await t.ev(() => document.getElementById('crsUV').innerText.trim()));
    const labels = await t.ev(() => [...document.querySelectorAll('#crsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    const slot = (n, nm) => new RegExp(`^Line ${n}: ${nm} slot: u.v. [−+] u.v. = ${PN}·${PN} [−+] ${PN}·${PN} = ${N} [−+] ${PN} = ${N}$`);
    t.ok('each is named by its number and what it says',
      slot(1, 'First').test(labels[0]) && slot(2, 'Middle').test(labels[1]) && slot(3, 'Last').test(labels[2])
      && new RegExp(`^Line 4: Square test: \\(u × v\\)·u = .+ = (−?[1-9]\\d*)$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#crsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(CrossSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and seen square to both', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, u × v = ⟨${N}, ${N}, ${N}⟩, and it is square to both: \\(u × v\\)·u = .+ = 0 and \\(u × v\\)·v = .+ = 0\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new pair with all four lines open', await t.ev(() => [...document.querySelectorAll('#crsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(CrossSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#crsLines button')[CrossSlip.at(CrossSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'CROSS MENDER / 5 slips found');

    // --- every button is named, it fits, and the hand workshop comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#crTab button, #crsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Turn v by hand/);
    let back = true; for (const id of ['crSets', 'crFig', 'crSteps', 'crGoalPanel']) back = back && !(await hidden(t, id));
    t.ok('turning v by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('crsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Cross.tab = 'hand'; UI.go('s-title'); });
  }
};
