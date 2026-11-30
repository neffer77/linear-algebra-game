/* How far off the next unlock is.
 *
 * Under the bounties, the bar towards the next blade or plate read only
 * "10/60". Now a line under it says how much gold is still missing and what
 * the next fight on the road pays towards it, naming the foe. These checks
 * run on a phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'unlockreach',
  title: 'How far off the next unlock is · the gold missing and what the next fight pays',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const read = gold => t.ev(g => {
      Game.s.gold = g; UI.go('s-map'); UI.renderMap();
      const el = document.getElementById('unlockReach');
      if (!el) return { text: '', ready: !!document.getElementById('unlockReady') };
      const r = el.getBoundingClientRect();
      return { text: el.innerText.trim(), right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth, ready: false };
    }, gold);
    let p = await read(0);
    t.eq('a knight with nothing is told what the first fight pays of it', p.text, '🪙 60 more · Meadow Slime pays 🪙 22 of it');
    t.ok('it fits a phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    p = await read(40);
    t.eq('when one win covers it, it says so', p.text, '🪙 20 more · beat Meadow Slime (🪙 22) and it is yours');
    await t.ev(() => { Game.s.cleared['0:0'] = 'B'; });
    p = await read(10);
    t.eq('the foe named is the next one on the road', p.text, '🪙 50 more · Bramble Goblin pays 🪙 34 of it');
    p = await read(60);
    t.ok('once it can be paid for there is no line, only the way to the Smithy', !p.text && p.ready, JSON.stringify(p));
    await t.ev(() => { Game.s.cleared = {}; Game.s.gold = 0; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
