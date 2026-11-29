/* The Smithy says what the purse reaches.
 *
 * Every price in the Smithy was a gold button, whether the knight could pay it
 * or not, and a tap on one out of reach said only "Not enough gold". A price
 * in reach is still gold; one out of reach is plain and says how far short
 * ("🪙 520 / 140 short"), and a tap on it says the same. These checks shop on
 * a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'shopshort',
  title: 'The Smithy says what the purse reaches · prices out of reach say how far short',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => [...document.querySelectorAll('#shopList .item')].map(r => {
      const b = r.querySelector('button[onclick^="Shop.buy"]');
      return { nm: r.querySelector('.nm').childNodes[0].textContent.trim(), price: b ? b.innerText.replace(/\n+/g, ' / ').trim() : null,
        gold: !!(b && b.classList.contains('gold')), fits: r.getBoundingClientRect().right <= innerWidth + 1 && (!b || b.getBoundingClientRect().right <= innerWidth + 1) };
    }).filter(r => r.price));
    await t.ev(() => { const g = Game.s; g.gold = 380; UI.go('s-shop'); UI.renderShop(); });
    await sleep(300);
    const rows = await read();
    const blade = await t.ev(() => WEAPONS.filter(w => !w.forge && w.cost > 380)[0]);
    const row = rows.find(r => r.nm === blade.nm);
    t.ok('a blade out of reach is plain and says how far short', row && !row.gold && row.price === `🪙 ${blade.cost} / ${blade.cost - 380} short`, JSON.stringify(row));
    const cheap = rows.filter(r => /^🪙 \d+$/.test(r.price));
    t.ok('a price in reach is gold, as it was', cheap.length > 0 && cheap.every(r => r.gold), JSON.stringify(cheap));
    t.ok('every price says one or the other', rows.every(r => /^🪙 \d+( \/ \d+ short)?$/.test(r.price) && r.gold === !/short/.test(r.price)), JSON.stringify(rows.map(r => r.price)));
    t.ok('and every row fits the phone', rows.every(r => r.fits), JSON.stringify(rows.filter(r => !r.fits)));

    await t.ev((id) => { window.__toasts = []; const o = UI.toast; window.__toast = o; UI.toast = m => { window.__toasts.push(m); o.call(UI, m); }; document.querySelector(`#shopList button[onclick^="Shop.buy('w','${id}'"]`).click(); }, blade.id);
    const said = await t.ev(() => { UI.toast = window.__toast; return { toasts: window.__toasts, gold: Game.s.gold }; });
    t.ok('a tap on it says how far short, and buys nothing', said.toasts.includes(`Not enough gold, knight: ${blade.cost - 380} short.`) && said.gold === 380, JSON.stringify(said));

    await t.ev(() => { Game.s.gold = 99999; UI.renderShop(); });
    await sleep(200);
    t.ok('with a full purse every price is gold', (await read()).every(r => r.gold && !/short/.test(r.price)), 'a price still says short');
    await t.ev(() => { Game.s.gold = 0; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
