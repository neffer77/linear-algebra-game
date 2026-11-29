/* The level bar says what it is.
 *
 * The thin bar in the bar along the top is a level's progress. Tapped, it
 * says how far the next level is and what it adds; a screen reader hears the
 * same. These checks run on a phone and check nothing new is saved.
 */
'use strict';

const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: 'hudxp',
  title: 'The level bar says what it is · tapped, the next level and what it adds',
  viewport: { width: 320, height: 568 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const p = await t.ev(() => {
      const b = document.querySelector('#hud .xpwrap'), r = b.getBoundingClientRect(), hud = document.getElementById('hud').getBoundingClientRect();
      return { tag: b.tagName, label: b.getAttribute('aria-label'), h: r.height, right: hud.right, vw: innerWidth, w: document.documentElement.scrollWidth,
               want: `⭐ Level ${Game.s.lvl + 1} in ${Game.xpNeeded() - Game.s.xp} XP · +18 health` };
    });
    t.ok('the bar is a button a screen reader hears', p.tag === 'BUTTON' && p.label === p.want, JSON.stringify(p));
    t.ok('the bar along the top still fits a small phone', p.right <= p.vw && p.w <= p.vw && p.h >= 20, JSON.stringify(p));
    await t.ev(() => document.querySelector('#hud .xpwrap').click());
    await sleep(150);
    const toast = await t.ev(() => [...document.querySelectorAll('#toasts .toast')].map(x => x.innerText.trim()));
    t.ok('tapped, it says how far the next level is and what it adds', toast.includes(p.want), JSON.stringify(toast));
    await t.ev(() => { Game.gainXp(25); UI.renderMap(); });
    const q = await t.ev(() => document.querySelector('#hud .xpwrap').getAttribute('aria-label'));
    t.eq('and it keeps count as XP comes in', q, `⭐ Level 2 in ${60 - 25} XP · +18 health`);
    await t.ev(() => UI.go('s-title'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
