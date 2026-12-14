/* Echoing elites.
 *
 * An eleventh twist a beaten foe can come back with: a topic answered right
 * is asked again two riddles on, with fresh numbers. These checks fight an
 * echoing foe on a phone with the topic picker set to walk the fight's lot
 * in turn, answer right and read that the third riddle is the first one's
 * topic again, said above it, then win and read the line on the victory
 * card. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('echoTele'), b = e && e.getBoundingClientRect();
  return { key: Battle.cur && Battle.cur.key, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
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
  name: 'echoing',
  title: 'Echoing elites · an eleventh twist: a topic just got right is asked again two riddles on',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; window.__n = 0;
      // the picker walks the lot in turn, so only the twist can bring a topic back
      Mastery.pick = p => p[(window.__n++) % p.length];
      Elite.force = 'echoing'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent, lot: Battle.realm.pool.length }));
    t.ok('the foe comes back echoing, said on its bar', s.elite === 'echoing' && s.name.includes('⭐ Echoing') && s.lot > 2, JSON.stringify(s));
    const a = await read(t);
    await answer(t, true);
    const b = await read(t);
    t.ok('the second riddle is not an echo', b.key !== a.key && !b.said, JSON.stringify([a, b]));
    await answer(t, true);
    const c = await read(t);
    t.ok('the third riddle asks the first one\'s topic again, said above it, on a phone', c.key === a.key && c.said.startsWith('🔁 Echoing: ') && c.said.endsWith('again, two riddles on, to see that it stuck.') && c.fits && c.wide, JSON.stringify([a, c]));
    await answer(t, true);
    const d = await read(t);
    t.ok('an echo answered is not echoed again', !d.said, JSON.stringify(d));
    // win it, and read the card
    await t.ev(() => {
      window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null;
      const cs = Combat.strike; Combat.strike = () => 1;
      Battle.rite = null; Battle.lesson = null;
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
      Battle.ehp = 1;
      Battle.answer(null, Battle.cur.a);
      Combat.strike = cs;
    });
    await sleep(1400);
    await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    await sleep(1800);
    const r = await t.ev(() => { const e = document.getElementById('echoLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card reads the echo back, on a phone', r.text === '🔁 The echoing foe asked again on a topic you had just got right, and you got it right again.' && r.fits && r.wide, JSON.stringify(r));
    await t.ev(() => { Mastery.pick = window.__pick; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
