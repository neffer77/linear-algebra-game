/* Wary elites.
 *
 * A fortieth twist a beaten foe can come back with: it is wary of the knight
 * skills you have seasoned (the Tome's ⚡), so a right answer on one lands a
 * quarter softer, and a right answer on a skill not yet seasoned lands a
 * quarter harder. These checks fight a wary foe on a phone with every blow
 * fixed, on a topic struck true three times: it comes back said on its bar;
 * the first riddle's skill is not seasoned yet and a right answer lands a
 * quarter harder; that answer seasons it, so the second says it is braced and
 * a right answer lands a quarter softer; a miss lands its blow as usual; the
 * victory card counts the right answers that landed harder and softer.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteWaryTele'), b = e && e.getBoundingClientRect();
  const st = Battle.step(), k = st && st.strike && st.strike.kind;
  return { said: e ? e.innerText : '', skill: k ? Strike.KINDS[k] : null, c: ((Game.s.topicStats || {}).dot || {}).c, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong with every blow fixed at ten, times the twist's own weight on a right answer; on to the next riddle.
// It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, last) => {
  const r = await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.wary(Battle); Combat.foeHit = () => 10;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    Battle.emax = 3000; Battle.ehp = last ? 1 : 2000;
    const e0 = Battle.ehp;
    try { [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click(); }
    finally { Combat.strike = cs; Combat.foeHit = fh; }
    return { foe: e0 - Battle.ehp, knight: 1000 - Game.s.hp, redo: !!Battle.cur.redo };
  }, [right, last]);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'wary',
  title: 'Wary elites · a fortieth twist: a right answer on a seasoned skill lands a quarter softer, on one not yet seasoned a quarter harder',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Gawain');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      const r = Mastery.rec('dot'); r.m = 0.5; r.seen = 8; r.c = 3; r.w = 1;
      Elite.force = 'wary'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back wary, said on its bar', s.elite === 'wary' && s.name.includes('Wary'), JSON.stringify(s));
    const RAW = sk => `🦔 Wary: this riddle's skill, ${sk}, is not seasoned yet, so it will not see it coming: a right answer lands a quarter harder.`;
    const SEA = sk => `🦔 Wary: this riddle's skill, ${sk}, is seasoned ⚡ and it is braced for it: a right answer lands a quarter softer.`;
    let r = await read(t);
    t.ok('the first riddle says its skill is not seasoned yet, on a phone', !!r.skill && r.said === RAW(r.skill) && r.fits && r.wide && r.c === 3, JSON.stringify(r));

    const first = await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer on it lands a quarter harder', Math.abs(first.foe - 12.5) <= 1 && first.knight === 0 && r.c === 4, JSON.stringify([first, r]));
    t.ok('that answer seasons the skill, and the next riddle says it is braced, on a phone', !!r.skill && r.said === SEA(r.skill) && r.fits && r.wide, JSON.stringify(r));

    const second = await answer(t, true, false);
    t.ok('and a right answer on it lands a quarter softer', Math.abs(second.foe - 7.5) <= 1 && second.foe < first.foe && second.knight === 0, JSON.stringify(second));

    const miss = await answer(t, false, false);
    r = await read(t);
    t.ok('a miss lands its blow as usual', miss.knight > 0 && miss.foe <= 0, JSON.stringify([miss, r]));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteWaryLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card counts the answers that landed harder and softer, on a phone', c.text === '🦔 It was wary of your seasoned skills: one right answer on a skill not yet seasoned landed a quarter harder, and 2 right answers on a seasoned one landed a quarter softer.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
