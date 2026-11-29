/* The way to the Keep reads plainly.
 *
 * The Smithy's door to the Keep read "Forge · Rune Bench · Apothecary ·
 * Scriptorium · Crucible — they take ore, essence, herbs and pages, not
 * gold", and the lines after a gathering broke on a dash too. They read in
 * plain words now. These checks shop on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'keepwords',
  title: 'The way to the Keep reads plainly · the Smithy\'s door has no dash, fits a phone and opens the Keep',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => UI.go('s-shop'));
    await sleep(200);
    const d = await t.ev(() => { const e = document.getElementById('shopToKeep'), r = e && e.getBoundingClientRect();
      return e ? { text: e.querySelector('.dt').innerText.replace(/\s+/g, ' ').trim(), fits: r.right <= innerWidth + 1 && r.left >= 0 } : null; });
    t.ok('the door to the Keep says what its rooms take, with no dash', d && d.text === 'Forge · Rune Bench · Apothecary · Scriptorium · Crucible: they take ore, essence, herbs and pages, not gold' && !/—/.test(d.text), JSON.stringify(d));
    t.ok('and it fits a small phone', d && d.fits, JSON.stringify(d));
    const on = await t.ev(() => { document.getElementById('shopToKeep').click(); return document.querySelector('.screen.on').id; });
    t.ok('it still opens the Keep', on === 's-keep', on);
    await t.ev(() => UI.go('s-map'));
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
