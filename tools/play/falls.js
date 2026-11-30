/* Misses from falling.
 *
 * The foe's health says about how many right answers fell it. Once it is
 * close, the knight's own now says how few wrong ones fell them. These checks
 * fight on a 320px phone, land the foe's real blows, and check nothing new is
 * saved.
 */
'use strict';

const read = t => t.ev(() => {
  Battle.updateBars();
  const el = document.getElementById('pFalls'), foe = document.getElementById('eBlows');
  const hit = Combat.foeHit(Phase.atk(Battle, Battle.foe.atk), Battle.defStat(), 1);
  return { text: el.textContent, hp: Game.s.hp, hit, foe: foe.textContent,
    right: el.getBoundingClientRect().right, vw: innerWidth, w: document.documentElement.scrollWidth,
    clipped: el.scrollWidth > el.clientWidth + 1 };
});

module.exports = {
  name: 'falls',
  title: "Misses from falling · low on health, the knight's bar says how few wrong answers fell them",
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    await t.ev(() => {
      Battle.flee(); Prefs.d.motion = false; Prefs.d.lessons = false;
      const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
      Battle.begin(0, 0); Elite.CHANCE = odds;
      Battle.lesson = null; Battle.rite = null; Battle.winded = true;   // the second wind already spent
      Game.s.maxHp = 1000; Game.s.hp = 1000;
    });
    let p = await read(t);
    // far from falling it counts no misses; it says what one costs instead
    t.ok('in good health the knight\'s bar counts no misses, only what one costs', !p.text.includes('from falling') && p.text.startsWith('💔 a miss: about −'), p.text);
    p = await t.ev(() => { const hit = Combat.foeHit(Phase.atk(Battle, Battle.foe.atk), Battle.defStat(), 1); Game.s.hp = hit * 2; return hit; });
    p = await read(t);
    t.eq('two plain blows from falling, it says two misses', p.text, '💔 2 misses from falling');
    t.ok('both notes fit a 320px phone, unclipped', p.right <= p.vw + 1 && p.w <= p.vw && !p.clipped && p.foe !== '', JSON.stringify(p));
    // the foe's plain blows bring it down, and the count with them
    const after = await t.ev(() => {
      Game.s.hp -= Combat.foeHit(Phase.atk(Battle, Battle.foe.atk), Battle.defStat(), 1);
      Battle.updateBars(); const one = document.getElementById('pFalls').textContent;
      Game.s.hp -= Combat.foeHit(Phase.atk(Battle, Battle.foe.atk), Battle.defStat(), 1);
      return { one, hp: Game.s.hp };
    });
    t.ok('one blow later it says one miss, and the next blow fells', after.one === '💔 one miss from falling' && after.hp <= 0, JSON.stringify(after));
    const wind = await t.ev(() => {
      Game.s.hp = Combat.foeHit(Phase.atk(Battle, Battle.foe.atk), Battle.defStat(), 1); Battle.winded = false;
      Battle.updateBars(); return document.getElementById('pFalls').textContent;
    });
    t.eq('with the second wind still to come, it counts one more', wind, '💔 2 misses from falling');
    await t.ev(() => { Battle.flee(); Game.s.maxHp = Game.s.hp = 100; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
