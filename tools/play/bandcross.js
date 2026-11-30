/* A band crossed.
 *
 * What a fight taught showed each topic's percent moving. Now a move that
 * carries a topic over a line (weak, shaky, steady, solid) says the new word
 * beside it, and a topic made solid wears a star. These checks end a fight on
 * a phone with topics that moved and read the summary. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const summary = (t, learned) => t.ev(l => {
  Battle.learned = l; Battle.mode = 'map';
  UI.go('s-result');
  document.getElementById('resultBody').innerHTML = `<div class="panel center">${Battle.learnedHtml()}</div>`;
  const rows = {};
  document.querySelectorAll('[data-learned]').forEach(r => {
    const b = r.querySelector('b'), band = r.querySelector('.band');
    rows[r.dataset.learned] = { move: b ? b.innerText.trim() : null, band: band ? band.dataset.band : null, colour: b ? b.getAttribute('style') : '',
      fits: r.getBoundingClientRect().right <= innerWidth + 1 };
  });
  return { rows, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
}, learned);

module.exports = {
  name: 'bandcross',
  title: 'A band crossed · what a fight taught says when a topic crosses a line',
  viewport: { width: 360, height: 760 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const s = await summary(t, {
      vecAdd: { from: 0.58, to: 0.63 }, dot: { from: 0.80, to: 0.88 },
      det2: { from: 0.40, to: 0.50 }, chainRule: { from: 0.62, to: 0.55 }
    });
    const r = s.rows;
    t.ok('a move over a line says the new word', r.vecAdd && r.vecAdd.move === '58% → 63% · now steady' && r.vecAdd.band === 'steady', JSON.stringify(r.vecAdd));
    t.ok('a topic made solid wears a star', r.dot && r.dot.move === '80% → 88% · now solid ⭐' && r.dot.band === 'solid', JSON.stringify(r.dot));
    t.ok('a move within a band says nothing more', r.det2 && r.det2.move === '40% → 50%' && r.det2.band === null, JSON.stringify(r.det2));
    t.ok('a slip under a line says so, in red', r.chainRule && r.chainRule.move === '62% → 55% · now shaky' && /--red/.test(r.chainRule.colour), JSON.stringify(r.chainRule));
    t.ok('every row fits the phone', Object.values(r).every(x => x.fits) && s.wide, JSON.stringify(r));
    await t.ev(() => { Battle.learned = {}; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
