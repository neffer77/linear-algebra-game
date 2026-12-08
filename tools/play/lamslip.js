/* Find the slip. The eigenvalue detective's fourth mode.
 *
 * These checks open the detective from the Tome, switch to the mode, and play
 * it through its buttons: a matrix A, read out, and four numbered lines
 * working out its eigenvalues; a line that holds is shut, told as holding and
 * checked; the slip is found, counted, toasted, named and put right with the
 * true eigenvalues, and a new matrix follows, and a first find is counted
 * apart. Every button is named, the hunt steps aside and comes back, it fits
 * a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('dlsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => LamSlip.at(LamSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#dlsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#dcTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['cpSets', 'cpMat', 'cpFig', 'cpStep', 'cpRead', 'cpGoalPanel'];
const I = '−?\\d+', P = '(?:\\(−\\d+\\)|\\d+)';

module.exports = {
  name: 'lamslip',
  title: 'Find the slip · the line where a matrix\'s eigenvalues, worked out, go wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enide');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip in the eigenvalues of a matrix worked out\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeDetect');
    t.eq('the eigenvalue detective opens', await t.screen(), 's-detect');
    t.eq('hunting them down is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7423));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('the hunt steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('dcPick').innerText)).startsWith(
      'The eigenvalues of a 2×2 matrix A are worked out line by line:'));
    t.ok('A is shown and read out, and the question asked', await t.ev(() => /^A has rows −?\d, −?\d and −?\d, −?\d$/.test(document.querySelector('#dlsQ [aria-label]').getAttribute('aria-label'))
      && /What are its eigenvalues\?$/.test(document.getElementById('dlsQ').innerText.trim())), await t.ev(() => document.getElementById('dlsQ').innerText));
    const labels = await t.ev(() => [...document.querySelectorAll('#dlsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: trace = (?:a \\+ d|b \\+ c) = ${I} \\+ ${P} = ${I}$`).test(labels[0])
      && new RegExp(`^Line 2: det A = ad [+−] bc = ${P}·${P} [+−] ${P}·${P} = ${I} [+−] ${P} = ${I}$`).test(labels[1])
      && new RegExp(`^Line 3: det\\(A − λI\\) = λ² [+−] ${P}λ \\+ ${P}$`).test(labels[2])
      && new RegExp(`^Line 4: λ = \\(?${I} ± √\\(${P}² − 4·${P}\\)(?:\\) ÷ 2)? = \\(?${I} ± √\\d+(?:\\) ÷ 2)? = \\(?${I} ± \\d+(?:\\) ÷ 2)? = ${I} and ${I}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#dlsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(LamSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with the true eigenvalues', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the eigenvalues are ${I} and ${I}: they add up to the trace, ${I}, and multiply to det A, ${I}\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new matrix with all four lines open', await t.ev(() => [...document.querySelectorAll('#dlsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(LamSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#dlsLines button')[LamSlip.at(LamSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'TRACE MENDER / 5 slips found');

    // --- every button is named, it fits, and the hunt comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#dcTab button, #dlsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Hunt them down/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('the hunt comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('dlsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Detect.tab = 'hunt'; UI.go('s-title'); });
  }
};
