/* The satchel names itself.
 *
 * On the Gear screen each item the knight carries names itself and its
 * count, one with none left is dimmed, and a tap says what it does. These
 * checks run on a small phone and check nothing new is saved.
 */
'use strict';

const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: 'gearsatchel',
  title: 'The satchel names itself · each item on the Gear screen, and what it does',
  viewport: { width: 320, height: 568 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const p = await t.ev(() => {
      Game.s.items.potion = 3; Game.s.items.feather = 0;
      UI.go('s-gear');
      const ps = [...document.querySelectorAll('#gearList .satPill')];
      return { n: ps.length, items: Object.keys(ITEMS).length, texts: ps.map(x => x.innerText.trim()), none: ps.filter(x => x.classList.contains('none')).map(x => x.dataset.item),
               potion: `${ITEMS.potion.ic} ${ITEMS.potion.nm} ×3`, right: Math.max(...ps.map(x => x.getBoundingClientRect().right)), h: Math.min(...ps.map(x => x.getBoundingClientRect().height)),
               vw: innerWidth, w: document.documentElement.scrollWidth, empty: Object.keys(ITEMS).filter(k => !Game.s.items[k]) };
    });
    t.ok('every item names itself and its count', p.n === p.items && p.texts.includes(p.potion), JSON.stringify(p));
    t.ok('one with none left is dimmed, and only those', p.none.includes('feather') && p.none.join() === p.empty.join(), JSON.stringify(p));
    t.ok('they wrap on a small phone and are big enough to tap', p.right <= p.vw && p.w <= p.vw && p.h >= 30, JSON.stringify(p));
    await t.ev(() => document.querySelector('#gearList .satPill[data-item="potion"]').click());
    await sleep(150);
    const toast = await t.ev(() => [...document.querySelectorAll('#toasts .toast')].map(x => x.innerText.trim()));
    t.ok('a tap says what it does', toast.some(x => x.includes('Healing Draught') && x.includes('Restores 45% of your maximum health.')), JSON.stringify(toast));
    await t.ev(() => UI.go('s-title'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
