/* A matched kit.
 *
 * A blade and a coat of the same rank, past the first, pay a tenth more gold
 * for every campaign victory. These checks give a new knight the Vector Saber
 * and the Orthogonal Plate, read the Gear screen's word on which piece would
 * match, see the Smithy mark the Chainmail Hauberk, wear it, and read the
 * Gear screen again, matched, on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'kit',
  title: 'A matched kit · a blade and a coat of one rank pay a tenth more gold',
  viewport: { width: 390, height: 844 },
  kit: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      Object.assign(Game.s.owned, { w2: true, a3: true });
      Game.s.weapon = 'w2'; Game.s.armor = 'a3'; Game.s.gold = 0; Game.save();
      UI.go('s-gear');
    });
    await sleep(200);
    const to = await t.ev(() => ({ text: (document.getElementById('gearKitTo') || {}).textContent || '', wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('the Gear screen names the pieces that would match', /Match your kit/.test(to.text) && /Chainmail Hauberk/.test(to.text) && /Determinant Cleaver/.test(to.text), JSON.stringify(to));
    t.ok('it fits a phone', to.wide);
    await t.ev(() => { Ware.open.w = 1; Ware.open.a = 1; UI.go('s-shop'); });
    await sleep(200);
    const marks = await t.ev(() => [...document.querySelectorAll('#shopList .item')].filter(el => el.querySelector('.kitMark')).map(el => el.querySelector('.nm').textContent));
    t.ok('the Smithy marks the coat and the blade that would match', marks.includes('Chainmail Hauberk') && marks.includes('Determinant Cleaver') && marks.length === 2, JSON.stringify(marks));
    await t.ev(() => { Game.s.owned.a2 = true; Shop.equip('a', 'a2'); UI.go('s-gear'); });
    await sleep(200);
    const kit = await t.ev(() => ({ text: (document.getElementById('gearKit') || {}).textContent || '', matched: Kit.matched(), to: !!document.getElementById('gearKitTo') }));
    t.ok('worn together, the Gear screen says the kit is matched', kit.matched === '2' && /A matched kit: Vector Saber and Chainmail Hauberk/.test(kit.text) && !kit.to, JSON.stringify(kit));
    t.eq('a campaign victory pays a tenth more', await t.ev(() => Kit.gold({ mode: 'campaign' })), 1.1);
  },
};
