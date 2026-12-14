/* Relentless elites.
 *
 * An eighth twist a beaten foe can come back with: once a riddle is missed,
 * every fresh riddle it asks is on that topic until a fresh one is answered
 * right, said above the question. These checks fight a relentless foe on a
 * phone with the topic picker set to dodge the missed topic, miss a riddle,
 * answer the riddle asked again, read that the next fresh riddle keeps on the
 * topic, answer it right, and read that the next is free again. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  const e = document.getElementById('houndTele'), tg = document.getElementById('telegraph');
  return { key: Battle.cur && Battle.cur.key, redo: !!(Battle.cur && Battle.cur.redo), hound: Battle.hound,
    told: e && tg.style.display === 'block' ? e.innerText : null, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});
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
  name: 'relentless',
  title: 'Relentless elites · an eighth twist: a topic missed is asked until a fresh riddle on it is right',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick;
      // the picker never asks the topic last missed, so only the twist can bring it back
      Mastery.pick = p => p.find(k => k !== window.__last) || p[0];
      Elite.force = 'relentless'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back relentless, said on its bar', s.elite === 'relentless' && s.name.includes('⭐ Relentless'), JSON.stringify(s));
    const a = await read(t);
    t.ok('before any miss it keeps on nothing', !a.hound && a.told === null, JSON.stringify(a));
    await t.ev(k => { window.__last = k; }, a.key);
    await answer(t, false);
    const b = await read(t);
    const nm = await t.ev(k => TOPIC_LABEL[k], a.key);
    t.ok('a miss: the riddle comes again, and the twist says it keeps on the topic, on a phone',
      b.redo && b.key === a.key && b.hound === a.key && b.told === `🔂 Relentless: it keeps on ${nm} until you answer a fresh one right.` && b.wide, JSON.stringify(b));
    await answer(t, true);
    const c = await read(t);
    t.ok('the riddle asked again, answered right, does not let it go: the next fresh riddle is on it too',
      !c.redo && c.key === a.key && c.hound === a.key && c.told !== null, JSON.stringify(c));
    await answer(t, true);
    const d = await read(t);
    t.ok('a fresh one right lets it go', d.hound === null && d.key !== a.key && d.told === null, JSON.stringify(d));
    await t.ev(() => { Battle.flee(); Mastery.pick = window.__pick; UI.go('s-map'); });
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
