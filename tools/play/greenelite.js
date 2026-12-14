/* Green elites.
 *
 * A thirty-ninth twist a beaten foe can come back with: it is green to the
 * knight skills, and a right answer on a topic whose skill is seasoned (struck
 * true more than three times, the Tome's ⚡) lands half again as hard. These
 * checks fight a green foe on a phone with every blow fixed, on a topic struck
 * true twice: it comes back said on its bar; the first riddle names its skill
 * and says two more true strikes will season it, and a right answer lands as
 * usual; the second says one more; from the third the skill is seasoned and a
 * right answer lands half again as hard; a miss on it lands its blow as usual;
 * the victory card counts the riddles with a seasoned skill and the right
 * answers that landed harder, and names the skill the fight seasoned. Nothing
 * new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteGreenTele'), b = e && e.getBoundingClientRect();
  const st = Battle.step(), k = st && st.strike && st.strike.kind;
  return { said: e ? e.innerText : '', skill: k ? Strike.KINDS[k] : null, c: ((Game.s.topicStats || {}).dot || {}).c, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong with every blow fixed at ten, times the twist's own weight on a right answer; on to the next riddle.
// It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, last) => {
  const r = await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.green(Battle); Combat.foeHit = () => 10;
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
  name: 'greenelite',
  title: 'Green elites · a thirty-ninth twist: a right answer on a seasoned knight skill lands half again as hard',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Gawain');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      const r = Mastery.rec('dot'); r.m = 0.5; r.seen = 8; r.c = 2; r.w = 1;
      Elite.force = 'green'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back green, said on its bar', s.elite === 'green' && s.name.includes('Green'), JSON.stringify(s));
    const NOT = (sk, m) => `🌱 Green: this riddle's skill, ${sk}, is not seasoned yet: ${m} on its topic will season it. A right answer lands as usual.`;
    const SEA = sk => `🌱 Green: this riddle's skill, ${sk}, is seasoned ⚡: a right answer lands half again as hard.`;
    let r = await read(t);
    t.ok('the first riddle names its skill and says two more true strikes season it, on a phone', !!r.skill && r.said === NOT(r.skill, '2 more true strikes') && r.fits && r.wide && r.c === 2, JSON.stringify(r));

    const first = await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer on it lands as usual', first.foe > 0 && first.knight === 0 && r.c === 3, JSON.stringify([first, r]));
    t.ok('the second riddle says one more true strike seasons it', !!r.skill && r.said === NOT(r.skill, 'one more true strike'), JSON.stringify(r));

    const second = await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer on it lands as usual too', Math.abs(second.foe - first.foe) <= 1 && r.c === 4, JSON.stringify([first, second, r]));
    t.ok('the third riddle says its skill is seasoned, on a phone', !!r.skill && r.said === SEA(r.skill) && r.fits && r.wide, JSON.stringify(r));

    const third = await answer(t, true, false);
    r = await read(t);
    t.ok('and a right answer on it lands half again as hard', Math.abs(third.foe - first.foe * 1.5) <= 2 && third.knight === 0, JSON.stringify([first, third, r]));

    const miss = await answer(t, false, false);
    r = await read(t);
    t.ok('a miss on a seasoned skill lands its blow as usual', miss.knight > 0 && miss.foe <= 0, JSON.stringify([miss, r]));
    t.ok('the riddle asked again still says its skill is seasoned', r.said === SEA(r.skill), JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteGreenLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card counts the seasoned skills it met, on a phone', c.text === '🌱 It met 3 riddles with a seasoned skill, and 2 right answers on them landed half again as hard.' && c.fits && c.wide, JSON.stringify(c));
    const sz = await t.ev(() => { const e = document.getElementById('skSeasoned'), b = e && e.getBoundingClientRect(), g = document.getElementById('skWonGo');
      return { text: e ? e.innerText : null, go: g ? g.innerText : null, fits: !e || b.right <= innerWidth + 1 }; });
    t.ok('the card names the skill this fight seasoned, and the Tome counts it, on a phone', sz.text === `⚡ Seasoned: ${r.skill}. It now opens on the final blow.` && /1 seasoned · replay it in the Tome/.test(sz.go || '') && sz.fits, JSON.stringify([sz, r.skill]));
    const fd = await t.ev(() => { const e = document.getElementById('skFind'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !!e && b.right <= innerWidth + 1, rar: Chest.pending ? Chest.pending.rar : (Battle.lastDrop || {}).rar || null }; });
    t.ok('and says the seasoned skill makes the find a sure chest, rare at the least, on a phone', fd.text === '⚡ A knight skill seasoned in this fight: a sure chest, rare at the least.' && fd.fits, JSON.stringify(fd));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
