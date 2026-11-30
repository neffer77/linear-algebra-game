/* Revenge in the fight.
 *
 * A foe that felled the knight holds the gold lost in the retreat, and the map
 * marks it, but in the rematch nothing said what was at stake. Now the line
 * under the scene does. These checks fight on a 320px phone and check nothing
 * new is saved.
 */
'use strict';

module.exports = {
  name: 'fightrevenge',
  title: 'Revenge in the fight · the rematch says the gold a win claims back',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const fight = (fi) => t.ev((fi) => {
      Battle.flee(); Prefs.d.motion = false; Prefs.d.lessons = false;
      const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
      Boon.open = false; Boon.held = null;
      Battle.begin(0, fi); Elite.CHANCE = odds;
      WarPath.n = 4; Battle.updateBars();
      const el = document.getElementById('comboTxt');
      return { text: el.textContent, w: document.documentElement.scrollWidth, vw: innerWidth, right: el.getBoundingClientRect().right };
    }, fi);
    await t.ev(() => { Revenge.owed = {}; Revenge.mark('0:0', 40); });
    let p = await fight(0);
    t.ok('the rematch with the foe that holds the gold names it', p.text.endsWith('  ·  ⚔️ 🪙 40 back on a win'), p.text);
    t.ok('beside the war path, it fits a 320px phone', p.text.includes('🔥 4 in a row') && p.w <= p.vw && p.right <= p.vw + 1, JSON.stringify(p));
    p = await fight(1);
    t.ok('another foe names none', !p.text.includes('back on a win'), p.text);
    // the win claims it, and the next rematch names none
    const after = await t.ev(() => {
      Battle.flee(); Battle.begin(0, 0); const n = Revenge.claim('0:0'); Battle.updateBars();
      return { n, text: document.getElementById('comboTxt').textContent };
    });
    t.ok('once claimed, the line falls quiet', after.n === 40 && !after.text.includes('back on a win'), JSON.stringify(after));
    await t.ev(() => { Battle.flee(); WarPath.n = 0; Revenge.owed = {}; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
