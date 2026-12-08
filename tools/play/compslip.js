/* Find the slip. Order Matters' fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: A done first, then B, and four numbered lines
 * working the matrix P that does both: the order, where î lands, where ĵ
 * lands, and det P; a line that holds is shut, told as holding and checked;
 * the slip is found, counted, toasted, named and put right with det P equal
 * to det B × det A, and a new pair follows, and a first find is counted
 * apart. Every button is named, the moves step aside and come back, it fits a
 * phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('cpsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => CompSlip.at(CompSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#cpsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#cmTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['cmFirstL', 'cmFirst', 'cmThenL', 'cmThen', 'cmFig', 'cmRead', 'cmGoalPanel'];
const N = '−?\\d+', P = '(?:\\(−\\d+\\)|\\d+)', DOT = `${N}·${P} \\+ ${P}·${P}`;
const COL = n => `Column ${n} of P: [AB]·⟨${N}, ${N}⟩ = ⟨${DOT}, ${DOT}⟩ = ⟨${N}, ${N}⟩`;

module.exports = {
  name: 'compslip',
  title: 'Find the slip · the line where two moves, worked out together, go wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Percival');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip in two moves worked out together\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeCompose');
    t.eq('Order Matters opens', await t.screen(), 's-compose');
    t.eq('trying the moves is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7411));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('the moves step aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('oqBox').innerText)).startsWith(
      'A is done first, then B, and the matrix P that does both is worked line by line:'));
    t.ok('A and B are drawn and named by their rows', await t.ev(() => {
      const q = document.getElementById('cpsQ');
      return q.querySelectorAll('.mtx').length === 2 && /^First A, with rows −?\d, −?\d and −?\d, −?\d, then B, with rows −?\d, −?\d and −?\d, −?\d$/.test(q.getAttribute('aria-label'));
    }));
    const labels = await t.ev(() => [...document.querySelectorAll('#cpsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      /^Line 1: Both together: P = [AB]·[AB]$/.test(labels[0])
      && new RegExp(`^Line 2: ${COL(1)}$`).test(labels[1])
      && new RegExp(`^Line 3: ${COL(2)}$`).test(labels[2])
      && new RegExp(`^Line 4: det P = ${N}·${P} [+−] ${P}·${P} = ${N}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#cpsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(CompSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with det P = det B × det A', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, P = \\[${N} ${N}; ${N} ${N}\\], and det P = ${N} = det B × det A = ${N} × ${P}: the two determinants multiply\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new pair with all four lines open', await t.ev(() => [...document.querySelectorAll('#cpsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(CompSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#cpsLines button')[CompSlip.at(CompSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'ORDER MENDER / 5 slips found');

    // --- every button is named, it fits, and the moves come back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#cmTab button, #cpsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Try the moves/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('the moves come back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('cpsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Compose.tab = 'moves'; UI.go('s-title'); });
  }
};
