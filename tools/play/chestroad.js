/* The find, on the road.
 *
 * A blade or a plate in the victory chest now says on its card what it would
 * do to the next fight on the road, by the Smithy's own sums. These checks
 * open a chest holding the best plate and the best blade for a new knight and
 * read the card, then one holding draughts, which says nothing of the road.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const open = (t, which) => t.ev(which => {
  Prefs.d.motion = false; UI.go('s-result');
  const list = which === 'w' ? WEAPONS : ARMORS, g = list[list.length - 1];
  const it = which === 'd' ? { rar: 'uncommon', ic: '🧪', nm: 'Draughts ×2', ds: 'Two Healing Draughts.', apply() {} }
    : { rar: 'legendary', ic: g.ic, nm: g.nm, ds: g.ds, gear: g, kind: which, apply() {} };
  const want = which === 'w' ? Reckon.vsBlade(g) : which === 'a' ? Reckon.vsPlate(g) : '';
  Chest.open(it);
  const el = document.getElementById('cRoad'), v = el && el.querySelector('.vsfoe'), nx = UI.nextFoe();
  return { has: !!el, html: el ? el.innerHTML : '', want, then: v ? +v.dataset.then : 0, now: v ? +v.dataset.now : 0,
    nm: nx ? nx.f.nm : '', text: el ? el.textContent : '' };
}, which);
const shut = async (t) => { await sleep(400); await t.ev(() => { if (Chest.pending) Chest.close(); }); await sleep(100); };

module.exports = {
  name: 'chestroad',
  title: 'The find, on the road · a blade or plate in the chest says what it does to the next fight',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const a = await open(t, 'a');
    t.ok('a plate says how many of the next foe\'s blows fell you in it', a.has && a.html === a.want && a.then > a.now && a.text.startsWith(`🛡️ ${a.nm}, next on your road, needs ${a.then} `), JSON.stringify(a));
    const fit = await t.ev(() => { const r = document.getElementById('cRoad').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; });
    t.ok('and it fits a phone', fit, 'the line runs off the screen');
    await shut(t);
    const w = await open(t, 'w');
    t.ok('a blade says how many blows fell the next foe with it', w.has && w.html === w.want && w.then < w.now && w.text.startsWith(`🗡️ ${w.then} `) && w.text.includes(`${w.nm}, next on your road`), JSON.stringify(w));
    await shut(t);
    const d = await open(t, 'd');
    t.ok('draughts say nothing of the road', !d.has, JSON.stringify(d));
    await shut(t);
    await t.ev(() => UI.go('s-map'));
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
