/* Material sources.
 *
 * The Keep opens on a row of four noughts: ore, essence, herbs, pages. On its
 * own that row says "you have nothing" and stops. Each chip now names where its
 * material is gathered, in the few words a phone has room for, and locks the
 * place while it is still sealed, so the row never sends a knight somewhere
 * they cannot go yet. Essence also drops from chests, which are always open,
 * so it says chests until the Sanctum is reached. These checks read the real
 * Keep on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const chips = t => t.ev(() => [...document.querySelectorAll('#keepBody .mat')].map(e => {
  const r = e.getBoundingClientRect(), w = e.querySelector('.mwhere');
  return { id: e.dataset.mat, where: w ? w.innerText.trim() : null, shut: e.classList.contains('shut'), tip: e.title,
    h: Math.round(r.height), fits: w ? w.scrollWidth <= e.clientWidth + 1 : false };
}));

module.exports = {
  name: 'matwhere',
  title: 'Material sources · each Keep chip names where its material is gathered, locked while sealed',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { Game.s.mats = { ore: 0, essence: 0, herb: 0, page: 0 }; UI.go('s-map'); document.querySelector('#s-map #btnKeep').click(); });
    await sleep(250);
    let c = await chips(t);
    const by = id => c.find(x => x.id === id) || {};
    t.ok('four chips, each with a source line', c.length === 4 && c.every(x => x.where), JSON.stringify(c));
    t.ok('a new knight: the Deep is locked', by('ore').where === '🔒 Deep' && by('ore').shut, JSON.stringify(by('ore')));
    t.ok('and so are the Wilds and the Library', by('herb').where === '🔒 Wilds' && by('page').where === '🔒 Library' && by('herb').shut && by('page').shut, JSON.stringify(c));
    t.ok('essence points at the chests, which are open', by('essence').where === 'chests' && !by('essence').shut, JSON.stringify(by('essence')));
    t.ok('a locked chip says what opens it', /^Found in seams in the Deep\. The Deep is still sealed: Clear the first realm/.test(by('ore').tip), by('ore').tip);
    t.ok('every source fits its chip on a phone', c.every(x => x.fits), JSON.stringify(c));
    t.ok('and the row stays one short line of chips', c.every(x => x.h <= 70) && await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1), JSON.stringify(c));

    await t.ev(() => { REALMS[0].foes.forEach((f, i) => { Game.s.cleared['0:' + i] = 'A'; }); Rooms.renderKeep(); });
    await sleep(150);
    c = await chips(t);
    t.ok('once the first realm falls, ore names the Deep, unlocked', by('ore').where === 'the Deep' && !by('ore').shut && by('ore').tip === 'Found in seams in the Deep.', JSON.stringify(by('ore')));
    t.ok('the others stay as they were', by('herb').where === '🔒 Wilds' && by('essence').where === 'chests', JSON.stringify(c));

    await t.ev(() => { delete Game.s.cleared['0:3']; for (let i = 0; i < 4; i++) delete Game.s.cleared['0:' + i]; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
