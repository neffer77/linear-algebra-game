/* A realm counts its foes at S.
 *
 * A realm with every foe beaten at S wears a crown on the map, but until then
 * its heading said nothing of how close it was. Now, on the way, it counts the
 * foes already at S ("⭐2"). These checks run on a small phone. Nothing new is
 * saved.
 */
'use strict';

const head = (t, cleared) => t.ev(c => {
  ['0:0', '0:1', '0:2', '0:3'].forEach(k => delete Game.s.cleared[k]);
  Object.assign(Game.s.cleared, c); UI.go('s-map');
  const h = document.querySelector('#realm-0 .realmhdr'), s = h.querySelector('.rS'), r = h.getBoundingClientRect();
  return { s: s ? s.innerText.trim() : null, label: s ? s.getAttribute('aria-label') : null, crown: !!h.querySelector('.crown'),
           oneLine: r.height < 40, right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth };
}, cleared);

module.exports = {
  name: 'realms',
  title: 'A realm counts its foes at S · the crown as a set being filled',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    let h = await head(t, { '0:0': 'A', '0:1': 'B' });
    t.ok('a realm with no foe at S shows no count', h.s === null && !h.crown, JSON.stringify(h));
    h = await head(t, { '0:0': 'S', '0:1': 'S', '0:2': 'A' });
    t.ok('two at S read ⭐2', h.s === '⭐2' && h.label === '2 of 4 foes beaten at S' && !h.crown, JSON.stringify(h));
    t.ok('the heading fits a small phone', h.right <= h.vw && h.w <= h.vw, JSON.stringify(h));
    h = await head(t, { '0:0': 'S', '0:1': 'S', '0:2': 'S', '0:3': 'S' });
    t.ok('the last S gives way to the crown', h.s === null && h.crown, JSON.stringify(h));
    await t.ev(() => { ['0:0', '0:1', '0:2', '0:3'].forEach(k => delete Game.s.cleared[k]); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
