/* Shifting elites.
 *
 * A ninth twist a beaten foe can come back with: it never asks the same topic
 * twice running. These checks fight a shifting foe on a phone with the topic
 * picker set to ask one topic over and over, answer five riddles right and
 * read that no two in a row share a topic, then miss one and read that the
 * riddle asked again is the same riddle, and that the moves are counted for
 * the victory card. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => ({ key: Battle.cur && Battle.cur.key, redo: !!(Battle.cur && Battle.cur.redo), wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
// one answer that leaves both standing
const answer = async (t, right) => {
  await t.ev(right => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 1;
    Battle.rite = null; Battle.lesson = null;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1e6;
    const wrong = (Battle.cur.choices || []).find(c => c !== Battle.cur.a);
    Battle.answer(null, right ? Battle.cur.a : (wrong || '✗'));
    Combat.strike = cs; Combat.foeHit = fh;
  }, right);
  await sleep(900);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};

module.exports = {
  name: 'shifting',
  title: 'Shifting elites · a ninth twist: never the same topic twice running',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick;
      // the picker asks the lot's first topic every time, so only the twist can move it
      Mastery.pick = p => p[0];
      Elite.force = 'shifting'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent, first: Battle.realm.pool[0], lot: Battle.realm.pool.length }));
    t.ok('the foe comes back shifting, said on its bar', s.elite === 'shifting' && s.name.includes('⭐ Shifting') && s.lot > 1, JSON.stringify(s));
    const seen = [(await read(t)).key];
    for (let i = 0; i < 5; i++) { await answer(t, true); seen.push((await read(t)).key); }
    t.ok('six riddles in, no topic came twice running, though the picker asked one', seen.every((k, i) => i === 0 || k !== seen[i - 1]) && seen.includes(s.first), JSON.stringify(seen));
    const a = await read(t);
    await answer(t, false);
    const b = await read(t);
    t.ok('a miss still brings the same riddle back, on a phone', b.redo && b.key === a.key && b.wide, JSON.stringify([a, b]));
    const tally = await t.ev(() => [Battle.shiftN, Battle.shiftRight]);
    t.eq('it counts the topics it moved to, and the first answers on them right, for the card', tally.join(), '3,2');
    await t.ev(() => { Battle.flee(); Mastery.pick = window.__pick; UI.go('s-map'); });
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
