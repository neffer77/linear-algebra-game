/* The Bestiary adds up what S still pays.
 *
 * Each Bestiary page says what its own S would pay, but nothing said what the
 * whole book was worth. Now one line under the count adds up the gold the
 * first S still pays across every foe beaten short of S, or says that every
 * foe beaten is already at S. These checks run on a phone. Nothing new is saved.
 */
'use strict';

const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: 'bestpurse',
  title: 'The Bestiary adds up what S still pays · one purse for the whole book',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const look = async (cleared) => {
      await t.ev(c => { ['0:0', '0:1', '0:2', '0:3'].forEach(k => delete Game.s.cleared[k]); Object.assign(Game.s.cleared, c); UI.go('s-map'); }, cleared);
      await t.tap('btnBest');
      await sleep(100);
      return t.ev(() => { const e = document.getElementById('bestS');
        return { text: (e.firstElementChild || { innerText: '' }).innerText.trim(), n: (e.firstElementChild || { dataset: {} }).dataset.sleft, right: e.getBoundingClientRect().right,
                 vw: innerWidth, w: document.documentElement.scrollWidth, gold: REALMS[0].foes.map(f => f.gold) }; });
    };
    let p = await look({});
    t.ok('a knight who has beaten nothing sees no line', p.text === '', JSON.stringify(p));
    p = await look({ '0:0': 'A', '0:1': true, '0:2': 'S' });
    t.ok('foes short of S are counted with the gold their first S pays',
      p.n === '2' && p.text === `⭐ 2 foes beaten short of S · their first S pays 🪙 ${p.gold[0] + p.gold[1]} in all`, JSON.stringify(p));
    t.ok('it fits a phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    p = await look({ '0:0': 'B' });
    t.ok('one foe reads as one', p.text === `⭐ 1 foe beaten short of S · its first S pays 🪙 ${p.gold[0]}`, JSON.stringify(p));
    p = await look({ '0:0': 'S', '0:1': 'S' });
    t.ok('with every foe beaten at S it says so', p.n === '0' && p.text === '⭐ Every foe you have beaten is at S.', JSON.stringify(p));
    await t.ev(() => { ['0:0', '0:1'].forEach(k => delete Game.s.cleared[k]); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
