/* A bounty one short of paying says so.
 *
 * The map's bounties all read as counts, so the one a single win or answer
 * from its purse looked like the rest. Now it says "· 1 to go" in gold beside
 * its count. These checks run on a small phone. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'bountynear',
  title: 'A bounty one short of paying says so · "1 to go" on the map',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const r = await t.ev(() => {
      const was = Game.s.bounties;
      const k0 = REALMS[0].pool[0], k1 = REALMS[0].pool[1] || k0;
      Game.s.bounties = [{ id: 'wins', n: 3, p: 2, gold: 210 }, { id: 'topic', k: k0, n: 5, p: 0, gold: 90 }, { id: 'topic', k: k1, n: 4, p: 2, gold: 72 }];
      UI.go('s-map');
      const rows = [...document.querySelectorAll('#mapList .bounty')].map(el => {
        const n = el.querySelector('.bnear'), c = el.querySelector('.coin');
        return { near: n ? n.innerText.trim() : null, count: c ? c.querySelector('.small').innerText.trim() : '', right: c ? c.getBoundingClientRect().right : 0 };
      });
      const out = { rows, vw: innerWidth, w: document.documentElement.scrollWidth };
      Game.s.bounties = was; UI.go('s-map');
      return out;
    });
    t.ok('a bounty one short says 1 to go beside its count', r.rows[0].near === '· 1 to go' && r.rows[0].count === '2/3 · 1 to go', JSON.stringify(r.rows[0]));
    t.ok('one not begun, or further off, says nothing', r.rows[1].near === null && r.rows[2].near === null && r.rows[2].count === '2/4', JSON.stringify(r.rows.slice(1)));
    t.ok('it fits a small phone', r.w <= r.vw && r.rows.every(x => x.right <= r.vw), JSON.stringify(r));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
