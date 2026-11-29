/* The Arena says what it takes to beat your best.
 *
 * A run in the Arena told you your best wave only in small print, and its end
 * called a run a record whenever it tied the best, so a run level with the
 * old best was cheered as new. Now each cleared wave says how many more beat
 * the best the run began with, in gold, and says so in green the moment it
 * does. The end judges the run against that same best: a record only past it,
 * else how far short, or level. These checks run on a phone. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'arenachase',
  title: 'The Arena says what it takes to beat your best · each wave counts down to it, the end judges against it',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    // a wave cleared, with the run's best set as it began
    const clear = (arg) => t.ev(([best, w]) => {
      Prefs.d.motion = false;
      Game.s.arenaBest = best; Arena.start();
      Arena.wave = w; const odds = R.chance; R.chance = () => false;
      Arena.cleared(Battle.foe); R.chance = odds;
      const c = document.getElementById('arenaChase'), r = document.getElementById('resultBody');
      return { text: c ? c.innerText.trim() : null, n: r.querySelectorAll('#arenaChase').length,
        green: c ? /green/.test(c.getAttribute('style')) : false, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, arg);
    let c = await clear([5, 2]);
    t.ok('a cleared wave counts the waves still to beat the best', c.text === '4 more waves to beat your best of 5.' && c.n === 1 && !c.green && c.wide, JSON.stringify(c));
    c = await clear([5, 5]);
    t.ok('one wave from it is said as one', c.text === 'One more wave and it is a new best.' && !c.green, JSON.stringify(c));
    c = await clear([5, 6]);
    t.ok('and passing it is said, in green', c.text === '🏅 A new best: 6 waves, past your 5.' && c.green, JSON.stringify(c));
    c = await clear([0, 3]);
    t.ok('a first run has nothing to chase and says nothing', c.text === null && c.n === 0, JSON.stringify(c));
    // the end of a run, judged against the best it set out to
    const end = (arg) => t.ev(([best, w]) => {
      Game.s.arenaBest = best; Arena.start();
      for (let i = 1; i < w; i++) if (i > (Game.s.arenaBest || 0)) Game.s.arenaBest = i;
      Arena.wave = w; Arena.ended(Battle.foe);
      const v = document.getElementById('arenaVerdict');
      return { text: v ? v.innerText.trim() : null, n: document.querySelectorAll('#arenaVerdict').length, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, arg);
    await sleep(200);
    let v = await end([5, 6]);
    t.ok('a run that ties the best is not cheered as a record', v.text === 'Best: wave 5 · level with it' && v.n === 1, JSON.stringify(v));
    v = await end([5, 4]);
    t.ok('a run that falls short says by how many', v.text === 'Best: wave 5 · 2 short of it', JSON.stringify(v));
    v = await end([5, 8]);
    t.ok('a run past the best is a record, with how far', v.text === '🏅 A new record! 7 waves, past your 5.' && v.wide, JSON.stringify(v));
    await t.ev(() => { Arena.active = false; Game.s.arenaBest = 0; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
