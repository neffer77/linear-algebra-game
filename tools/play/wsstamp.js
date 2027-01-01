/* The workshop passport.
 *
 * Each workshop opened from the Tome's index is stamped on the save; the
 * first stamp of each pays 🪙 3, said in a toast, and the index counts the
 * workshops stamped. These checks open the Tome on a phone, tap a chip, come
 * back and tap it again.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'wsstamp',
  title: 'The workshop passport · each workshop opened is stamped, the first stamp paid',
  viewport: { width: 390, height: 844 },
  stamps: true,
  async run(t) {
    await t.newKnight('Odile');
    await t.ev(() => UI.go('s-tome'));
    await sleep(200);
    const a = await t.ev(() => ({ line: (document.getElementById('wsStamps') || {}).textContent || '', gold: Game.s.gold }));
    t.ok('the index counts the workshops stamped', /🛠️ 0 of 58 workshops stamped · 🪙 3 for each new one/.test(a.line), a.line);
    const b = await t.ev(async () => {
      window.__toasts = []; const keep = UI.toast; UI.toast = function (m) { window.__toasts.push(m); return keep.apply(this, arguments); };
      document.querySelector('#wsIndex .wiChip[data-ws="Bend"]').click();
      await new Promise(r => setTimeout(r, 300));
      UI.toast = keep;
      return { gold: Game.s.gold, stamps: Game.s.wsStamps, toasts: window.__toasts };
    });
    t.eq('the first stamp pays 🪙 3', b.gold - a.gold, 3);
    t.ok('said in a toast', b.toasts.some(m => /A new stamp: 〰️ Bend · 🪙 3/.test(m)), JSON.stringify(b.toasts));
    t.ok('and kept on the save', b.stamps && b.stamps.Bend === 1, JSON.stringify(b.stamps));
    await t.ev(() => UI.go('s-tome'));
    await sleep(200);
    const c = await t.ev(async () => {
      document.querySelector('#wsIndex .wiChip[data-ws="Bend"]').click();
      await new Promise(r => setTimeout(r, 300));
      UI.go('s-tome'); await new Promise(r => setTimeout(r, 200));
      return { gold: Game.s.gold, line: (document.getElementById('wsStamps') || {}).textContent || '', wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.eq('a workshop stamped again pays nothing more', c.gold, b.gold);
    t.ok('and the index counts it once', /1 of 58 workshops stamped/.test(c.line), c.line);
    t.ok('it fits a phone', c.wide);
    await t.ev(() => UI.go('s-title'));
  },
};
