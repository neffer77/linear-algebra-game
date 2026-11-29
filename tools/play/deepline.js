/* The Deep has a mark to beat.
 *
 * The Deep's card on the map said "Scaling rooms · press-on / leave · your
 * haul is at risk" to every knight. Now a knight with a bank there reads
 * their best bank and what the next room past it pays once banked, and a
 * knight with none reads the rule in plain words. These checks read the map
 * on a 320px phone. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'deepline',
  title: 'The Deep has a mark to beat · the map card names the best bank and what new ground pays',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const read = (best) => t.ev((best) => {
      Game.s.bests = Game.s.bests || {};
      if (best) Game.s.bests.deep = best; else delete Game.s.bests.deep;
      UI.renderMap();
      const node = [...document.querySelectorAll('#mapList .node')].find(n => (n.getAttribute('onclick') || '').indexOf('Dungeon.descend()') >= 0);
      if (!node) return { text: null };
      const dt = node.querySelector('.dt'), r = node.getBoundingClientRect();
      return { text: dt.innerText, right: r.right, vw: innerWidth, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, best);
    await t.ev(() => { window.__keep = JSON.stringify({ c: Game.s.cleared, b: Game.s.bests || null });
      REALMS[0].foes.forEach((f, fi) => Game.s.cleared['0:' + fi] = 1); });

    let r = await read(0);
    t.eq('a knight with no bank in the Deep reads the rule', r.text, 'Each room harder · climb out to keep the haul, a fall loses it');
    r = await read(4);
    t.eq('a best bank at depth 4 names it and what depth 5 pays', r.text, 'Your best bank: depth 4 · new ground pays from 🪙 20 a room');
    t.ok('it fits a 320px phone', r.right <= r.vw && r.wide, JSON.stringify(r));
    r = await read(11);
    t.eq('and moves with the best', r.text, 'Your best bank: depth 11 · new ground pays from 🪙 48 a room');

    await t.ev(() => { const k = JSON.parse(window.__keep); Game.s.cleared = k.c; if (k.b) Game.s.bests = k.b; else delete Game.s.bests; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
