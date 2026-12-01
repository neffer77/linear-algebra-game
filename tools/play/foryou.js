/* What a draught gives you.
 *
 * The Smithy's Healing Draught and Phoenix Feather said a share of "your
 * maximum health". These checks open the Smithy on a phone and read what
 * they come to in health, then put on heavier plate and read again.
 * Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'foryou',
  title: 'What a draught gives you · the Smithy says a draught and a feather in your own health',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => {
      UI.go('s-shop'); UI.renderShop();
      const max = Game.maxHp(), rows = [...document.querySelectorAll('#shopList .forYou')];
      const row = nm => rows.find(el => el.closest('.item').querySelector('.nm').textContent.startsWith(nm));
      const p = row('Healing Draught'), f = row('Phoenix Feather');
      const fits = rows.every(el => el.getBoundingClientRect().right <= innerWidth + 1) && document.documentElement.scrollWidth <= innerWidth + 1;
      return { max, n: rows.length, heal: p ? +p.dataset.hp : null, back: f ? +f.dataset.hp : null,
               ptext: p ? p.textContent : '', ftext: f ? f.textContent : '', fits };
    });

    let r = await read();
    t.ok('the draught says what it heals, in your health', r.heal === Math.round(r.max * .45) && r.ptext === `❤️ +${r.heal} for you, of your ${r.max}`, JSON.stringify(r));
    t.ok('the feather says the health it brings you back at', r.back === Math.round(r.max * .5) && r.ftext === `❤️ back up at ${r.back} of your ${r.max}`, JSON.stringify(r));
    t.ok('only those two rows speak of health', r.n === 2, JSON.stringify(r));
    t.ok('the lines fit the phone', r.fits, JSON.stringify(r));
    const was = r.max;

    await t.ev(() => { Game.s.armor = 'a3'; });
    r = await read();
    t.ok('in heavier plate, both grow with the health', r.max > was && r.heal === Math.round(r.max * .45) && r.back === Math.round(r.max * .5), JSON.stringify(r));

    await t.ev(() => { Game.s.armor = 'a0'; UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
