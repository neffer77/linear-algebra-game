/* The boon in the fight.
 *
 * A boon chosen at a level-up waits for the next campaign win, and the knight
 * saw it only on the victory card. Now the line under the scene names it while
 * they fight. These checks fight on a 320px phone and check nothing new is
 * saved.
 */
'use strict';

module.exports = {
  name: 'fightboon',
  title: 'The boon in the fight · the line under the scene names the boon a win brings',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const fight = (held, arena) => t.ev(([held, arena]) => {
      Battle.flee(); Prefs.d.motion = false; Prefs.d.lessons = false;
      const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
      Boon.open = false; Boon.held = held;
      Battle.begin(0, 0); Elite.CHANCE = odds;
      if (arena) Battle.mode = 'arena';
      WarPath.n = 4; Battle.updateBars();
      const el = document.getElementById('comboTxt');
      const out = { text: el.textContent, w: document.documentElement.scrollWidth, vw: innerWidth, right: el.getBoundingClientRect().right };
      Battle.mode = 'campaign';
      return out;
    }, [held, arena]);
    let p = await fight(null, false);
    t.ok('with no boon held the line names none', !p.text.includes('on a win'), p.text);
    p = await fight('purse', false);
    t.ok('a fat purse held, the line says the win brings it', p.text.endsWith('  ·  💰 a fat purse on a win'), p.text);
    t.ok('beside the war path, it fits a 320px phone', p.text.includes('🔥 4 in a row') && p.w <= p.vw && p.right <= p.vw + 1, JSON.stringify(p));
    p = await fight('find', false);
    t.ok('a lucky find held, the line says so', p.text.endsWith('  ·  🎁 a lucky find on a win'), p.text);
    p = await fight('find', true);
    t.ok('the arena spends no boon and names none', !p.text.includes('on a win'), p.text);
    // a win spends the boon, and the next fight names none
    const after = await t.ev(() => {
      Battle.flee(); Boon.held = 'purse';
      Battle.begin(0, 0); const k = Boon.take(Battle); Battle.updateBars();
      return { k, text: document.getElementById('comboTxt').textContent };
    });
    t.ok('once the win spends it, the line falls quiet', after.k === 'purse' && !after.text.includes('on a win'), JSON.stringify(after));
    await t.ev(() => { Battle.flee(); WarPath.n = 0; Boon.held = null; Boon.open = false; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
