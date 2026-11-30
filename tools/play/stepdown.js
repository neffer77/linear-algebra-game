/* The Smithy says when a piece is a step down.
 *
 * A knight in a Vector Saber was offered the Iron Shortsword at a gold "🪙 60"
 * button, the colour that says "buy this", though it is weaker in every way.
 * A piece not owned that is worse than the one worn in every way and better
 * in none now has a plain price that says "a step down". It still buys on a
 * tap. These checks shop on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'stepdown',
  title: 'The Smithy says when a piece is a step down · weaker gear has a plain price, not a gold one',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => [...document.querySelectorAll('#shopList .item')].map(r => {
      const b = r.querySelector('button[onclick^="Shop.buy"]');
      return { nm: r.querySelector('.nm').childNodes[0].textContent.trim(), price: b ? b.innerText.replace(/\n+/g, ' / ').trim() : null,
        gold: !!(b && b.classList.contains('gold')), down: !!(b && b.dataset.down),
        fits: r.getBoundingClientRect().right <= innerWidth + 1 && (!b || b.getBoundingClientRect().right <= innerWidth + 1) };
    }));
    // a new knight in the trainer and the tunic: nothing in the Smithy is a step down
    await t.ev(() => { Game.s.gold = 99999; UI.go('s-shop'); UI.renderShop(); });
    await sleep(300);
    let rows = await read();
    t.ok('for a new knight nothing is a step down, and every price in reach is gold', rows.filter(r => r.price).every(r => !r.down && r.gold), JSON.stringify(rows.filter(r => r.down)));

    // in a Vector Saber, the Shortsword is a step down; the Cleaver is not
    await t.ev(() => { const g = Game.s; g.gold = 731; g.owned.w2 = 1; g.weapon = 'w2'; UI.renderShop(); });
    await sleep(200);
    rows = await read();
    const by = n => rows.find(r => r.nm === n);
    t.ok('the Shortsword under a Saber has a plain price that says so', by('Iron Shortsword').down && !by('Iron Shortsword').gold && by('Iron Shortsword').price === '🪙 60 / a step down', JSON.stringify(by('Iron Shortsword')));
    t.ok('the Cleaver over it is still a gold price', !by('Determinant Cleaver').down && by('Determinant Cleaver').gold && by('Determinant Cleaver').price === '🪙 300', JSON.stringify(by('Determinant Cleaver')));
    t.ok('the Saber worn has no price at all', by('Vector Saber').price === null, JSON.stringify(by('Vector Saber')));
    t.ok('every row fits the phone', rows.every(r => r.fits), JSON.stringify(rows.filter(r => !r.fits)));

    // it still buys on a tap, for a knight who wants it anyway
    await t.ev(() => document.querySelector(`#shopList button[onclick^="Shop.buy('w','w1'"]`).click());
    await sleep(200);
    const after = await t.ev(() => ({ gold: Game.s.gold, own: !!Game.s.owned.w1, weapon: Game.s.weapon }));
    t.ok('a tap still buys it', after.own && after.gold === 671 && after.weapon === 'w1', JSON.stringify(after));
    rows = await read();
    t.ok('and in the Shortsword the Saber, owned, has no price to step down', rows.every(r => !r.down || r.nm === 'Rusted Trainer'), JSON.stringify(rows.filter(r => r.down)));

    // a coat: in Chainmail, the Jerkin is a step down
    await t.ev(() => { const g = Game.s; g.owned.a2 = 1; g.armor = 'a2'; UI.renderShop(); });
    await sleep(200);
    rows = await read();
    t.ok('the Jerkin under Chainmail says it is a step down', rows.find(r => r.nm === 'Leather Jerkin').down && rows.find(r => r.nm === 'Leather Jerkin').price === '🪙 70 / a step down', JSON.stringify(rows.find(r => r.nm === 'Leather Jerkin')));
    await t.ev(() => { Game.s.gold = 0; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
