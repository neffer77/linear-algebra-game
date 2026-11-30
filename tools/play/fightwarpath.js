/* The war path in the fight.
 *
 * Once a fight began the war path was out of sight, just when a careless
 * answer could end it. Now a campaign fight counts it on the line under the
 * scene. These checks fight on a 320px phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'fightwarpath',
  title: 'The war path in the fight · the line under the scene counts it',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const fight = n => t.ev(n => {
      Battle.flee(); Prefs.d.motion = false; Prefs.d.lessons = false;
      const odds = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = odds;
      WarPath.n = n; Battle.updateBars();
      const el = document.getElementById('comboTxt');
      return { text: el.textContent, w: document.documentElement.scrollWidth, vw: innerWidth };
    }, n);
    let p = await fight(0);
    t.ok('a first fight says nothing of a war path', !p.text.includes('🔥'), p.text);
    p = await fight(3);
    t.ok('three victories behind it: the line counts them', p.text.endsWith('  ·  🔥 3 in a row'), p.text);
    t.ok('it fits a 320px phone', p.w <= p.vw, JSON.stringify(p));
    await t.ev(() => { WarPath.n = 0; Battle.flee(); WarPath.n = 0; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
