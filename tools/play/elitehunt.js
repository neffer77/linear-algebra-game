/* An elite hunt.
 *
 * Once a campaign foe is beaten the bounty board can ask for elites felled.
 * These checks put the hunt on the board of a knight who has beaten the first
 * foe, read its row on the map, fight that foe as an elite, read the line
 * under it, and fell it: the bounty pays. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'elitehunt',
  title: 'An elite hunt · the board can ask for elites felled',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const map = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      Game.s.bounties = [{ id: 'elite', n: 1, p: 0, gold: 150 }, { id: 'solve', n: 30, p: 0, gold: 210 }, { id: 'crit', n: 9, p: 0, gold: 288 }];
      UI.go('s-map'); UI.renderMap();
      const el = document.querySelector('.bounty[data-bounty="elite"]');
      const row = el && /Fell 1 elite/.test(el.textContent) ? el.textContent.replace(/\s+/g, ' ').trim() : null;
      return { row, wide: document.documentElement.scrollWidth <= innerWidth + 1, rolled: BOUNTY_KINDS.filter(k => !k.when || k.when()).some(k => k.id === 'elite') };
    });
    t.ok('the board names the hunt', !!map.row, JSON.stringify(map));
    t.ok('it can be rolled once a foe is beaten', map.rolled, JSON.stringify(map));
    t.ok('the map fits the phone', map.wide, JSON.stringify(map));
    const w = await t.ev(() => Bounty.where(Game.s.bounties[0]));
    t.ok('its row points at the beaten foe', !!w && w.go === 'Battle.begin(0,0)' && w.ic === '⭐', JSON.stringify(w));
    const fight = await t.ev(() => {
      Elite.force = 'swift';
      Battle.begin(0, 0);
      Battle.lesson = null; Battle.rite = null;
      Game.s.hp = Game.s.maxHp = 1000;
      Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      window.__eliteB = Game.s.bounties.find(b => b.id === 'elite');
      return { elite: Battle.foe.elite, line: document.body.innerText.includes('📜 felling it pays 🪙 150') };
    });
    t.ok('the foe comes back as an elite', fight.elite === 'swift', JSON.stringify(fight));
    t.ok('and the line under it says what felling it pays', fight.line, JSON.stringify(fight));
    const gold0 = await t.ev(() => Game.s.gold);
    await t.ev(() => { Battle.ehp = 1; Battle.answered = false; Battle.answer(null, Battle.step().a); });
    await sleep(500);
    await t.ev(() => { const b = document.getElementById('contBtn'); if (b) b.click(); });
    for (let i = 0; i < 30 && !(await t.ev(() => !!document.getElementById('gradeLet'))); i++) await sleep(250);
    await sleep(300);
    const after = await t.ev(() => ({ left: Game.s.bounties.includes(window.__eliteB), screen: (document.querySelector('.screen.active') || {}).id, gold: Game.s.gold }));
    t.ok('felling it pays the hunt', !after.left && after.gold >= gold0 + 150, JSON.stringify(after));
    await t.ev(() => UI.go('s-title'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
