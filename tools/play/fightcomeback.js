/* The comeback in the fight.
 *
 * A campaign win from a quarter of the knight's health pays a quarter more
 * gold, and the knight heard of it only on the victory card. Now the line
 * under the scene says it the moment it is earned. These checks fight on a
 * 320px phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'fightcomeback',
  title: 'The comeback in the fight · the line under the scene says a win now is a comeback',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const fight = (hp, arena) => t.ev(([hp, arena]) => {
      Battle.flee(); Prefs.d.motion = false; Prefs.d.lessons = false;
      const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
      Battle.begin(0, 0); Elite.CHANCE = odds;
      if (arena) Battle.mode = 'arena';
      WarPath.n = 4;
      Game.s.maxHp = 400; Game.s.hp = hp; Comeback.note(Battle); Battle.updateBars();
      const el = document.getElementById('comboTxt');
      const out = { text: el.textContent, w: document.documentElement.scrollWidth, vw: innerWidth, right: el.getBoundingClientRect().right };
      Battle.mode = 'campaign';
      return out;
    }, [hp, arena]);
    let p = await fight(400, false);
    t.ok('a knight in good health hears nothing of a comeback', !p.text.includes('💪'), p.text);
    p = await fight(90, false);
    t.ok('at a quarter of their health, the line says a win is a comeback', p.text.endsWith('  ·  💪 comeback +25%'), p.text);
    t.ok('beside the war path, it fits a 320px phone', p.text.includes('🔥 4 in a row') && p.w <= p.vw && p.right <= p.vw + 1, JSON.stringify(p));
    p = await fight(90, true);
    t.ok('the arena pays no comeback and says none', !p.text.includes('💪'), p.text);
    await t.ev(() => { Battle.flee(); WarPath.n = 0; Game.s.maxHp = Game.s.hp = 100; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
