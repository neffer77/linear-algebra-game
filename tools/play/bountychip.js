/* A bounty, felt in the fight.
 *
 * A topic bounty on the map ("Solve 6 × Vector Addition") counted quietly in
 * the background. A riddle on that topic now carries a small mark beside its
 * name, "📜 2/6", and "📜 last one · 🪙 108" when a right answer would claim
 * it. These checks set a board of topic bounties for the first realm, start
 * its first fight on a phone, and read the riddle's heading. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'bountychip',
  title: 'Bounties in a fight · a riddle on a bounty\'s topic says how far it has come',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const r = await t.ev(() => {
      const pool = REALMS[0].pool.slice();
      const board = (p, n) => { Game.s.bounties = pool.map(k => ({ id: 'topic', k, n, p, gold: 18 * n })); };
      const read = () => {
        const q = document.getElementById('qtopic'), c = q && q.querySelector('.bchip');
        return { key: Battle.cur && Battle.cur.key, rite: !!Battle.rite, chip: c ? c.textContent.trim() : null, last: !!(c && c.classList.contains('last')),
          tip: c ? c.title : null, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      };
      const out = {};
      board(4, 5);
      Battle.begin(0, 0);
      out.last = read(); out.lastLabel = TOPIC_LABEL[out.last.key];
      // the same riddle, read again with the bounty further back
      board(2, 6); Battle.renderStep(); out.mid = read();
      // and with no bounty on its topic, no mark
      Game.s.bounties = [{ id: 'wins', n: 3, p: 0, gold: 210 }]; Battle.renderStep(); out.none = read();
      // a bounty already met is not shown
      board(6, 6); Battle.renderStep(); out.met = read();
      Battle.flee();
      Game.s.bounties = [];
      return out;
    });
    await sleep(100);
    const live = !r.last.rite;
    t.ok('a riddle on a bounty\'s topic shows how far it has come', !live || r.mid.chip === '📜 2/6', JSON.stringify(r.mid));
    t.ok('and says when this answer would claim it', !live || (r.last.chip === '📜 last one · 🪙 90' && r.last.last), JSON.stringify(r.last));
    t.ok('its tip names the bounty', !live || (r.last.tip && r.last.tip.includes(r.lastLabel) && r.last.tip.includes('🪙 90')), JSON.stringify(r.last));
    t.ok('no bounty on the topic, no mark', r.none.chip === null, JSON.stringify(r.none));
    t.ok('a bounty already met is not shown', r.met.chip === null, JSON.stringify(r.met));
    t.ok('and the fight does not scroll sideways', r.last.wide && r.mid.wide, 'the page scrolls sideways');
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
