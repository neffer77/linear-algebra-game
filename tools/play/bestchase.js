/* The Bestiary offers the S nearest to hand.
 *
 * The purse under the Bestiary's count said what S still paid, but finding a
 * foe worth going back for meant scrolling every page. Now one button under
 * the purse starts the fight for the S nearest to hand: the foe beaten at the
 * best grade short of S, the richest of those first. These checks run on a
 * phone. Nothing new is saved.
 */
'use strict';

const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: 'bestchase',
  title: 'The Bestiary offers the S nearest to hand · one tap to the fight',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const look = async (cleared) => {
      await t.ev(c => { ['0:0', '0:1', '0:2', '0:3'].forEach(k => delete Game.s.cleared[k]); Object.assign(Game.s.cleared, c); UI.go('s-map'); }, cleared);
      await t.tap('btnBest');
      await sleep(100);
      return t.ev(() => { const b = document.getElementById('bestChase');
        return b ? { text: b.innerText.trim(), right: b.getBoundingClientRect().right, vw: innerWidth, w: document.documentElement.scrollWidth,
                     f: REALMS[0].foes.map(f => ({ nm: f.nm, gold: f.gold })) } : null; });
    };
    let p = await look({});
    t.ok('no button before a foe is beaten', p === null, JSON.stringify(p));
    const f = await t.ev(() => REALMS[0].foes.map(x => ({ nm: x.nm, gold: x.gold, boss: !!x.boss })));
    const rich = f[3].gold > f[0].gold ? 3 : 0, poor = rich === 3 ? 0 : 3;
    p = await look({ [`0:${poor}`]: 'A', [`0:${rich}`]: 'B' });
    t.ok('the foe at the best grade short of S is chosen over a richer one lower down',
      p && p.text === `⚔️ Go for an S on ${f[poor].boss ? '👑 ' : ''}${f[poor].nm} · 🪙 ${f[poor].gold}`, JSON.stringify(p));
    t.ok('it fits a phone', p && p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    p = await look({ [`0:${poor}`]: 'A', [`0:${rich}`]: 'A' });
    t.ok('at the same grade the richer is chosen',
      p && p.text === `⚔️ Go for an S on ${f[rich].boss ? '👑 ' : ''}${f[rich].nm} · 🪙 ${f[rich].gold}`, JSON.stringify(p));
    await t.ev(() => { Elite.force = null; Elite._odds = Elite.CHANCE; Elite.CHANCE = 0; });
    await t.tap('bestChase');
    await sleep(300);
    const foe = await t.ev(() => ({ screen: document.querySelector('.screen.on').id, nm: Battle.foe.nm, ri: Battle.ri, fi: Battle.fi }));
    t.eq('it starts that very fight', [foe.screen, foe.nm, foe.ri, foe.fi], ['s-battle', f[rich].nm, 0, rich]);
    await t.ev(() => { Elite.CHANCE = Elite._odds; delete Elite._odds; Battle.flee(); });
    p = await look({ '0:0': 'S', '0:1': 'S' });
    t.ok('with every foe beaten at S there is none', p === null, JSON.stringify(p));
    await t.ev(() => { ['0:0', '0:1'].forEach(k => delete Game.s.cleared[k]); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
