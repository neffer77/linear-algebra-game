/* Blows left.
 *
 * The foe's health said how much was left but not what that meant in right
 * answers. A line under it now says about how many more fell the foe, at the
 * streak the next blow lands at. These checks fight on a 320px phone, land a
 * real blow, and check nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  Battle.updateBars();
  const el = document.getElementById('eBlows'), bars = [...document.querySelectorAll('#s-battle .bars > .bar')];
  const per = Combat.strike(Battle.wStats().dmg, 1, Battle.combo + 1, false, false, 1, 1);
  return { text: el.textContent, ehp: Battle.ehp, combo: Battle.combo, per, want: Math.ceil(Battle.ehp / per),
    tops: bars.map(b => Math.round(b.querySelector('.track').getBoundingClientRect().top)),
    right: el.getBoundingClientRect().right, vw: innerWidth, w: document.documentElement.scrollWidth };
});

module.exports = {
  name: 'blowsleft',
  title: "Blows left · under the foe's health, about how many more right answers fell it",
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    await t.ev(() => {
      Battle.flee(); Prefs.d.motion = false; Prefs.d.lessons = false;
      const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
      Battle.begin(0, 0); Elite.CHANCE = odds;
      Battle.lesson = null; Battle.rite = null; Battle.combo = 0;
      Game.s.maxHp = Game.s.hp = 1000;
    });
    let p = await read(t);
    t.ok('a fresh fight says how many blows the foe has left', p.want >= 1 && p.text === `🗡️ about ${p.want} ${p.want === 1 ? 'blow' : 'blows'} left`, JSON.stringify(p));
    t.ok('the line sits under the foe, the bars stay level and it fits a phone', p.tops[0] === p.tops[1] && p.right <= p.vw + 1 && p.w <= p.vw, JSON.stringify(p));
    const before = p.want;
    // a right answer lands a blow, and the count comes down
    await t.ev(() => {
      Battle.ehp = Battle.emax; Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
      const cs = Combat.strike; Combat.strike = (d, s, c) => cs.call(Combat, d, 1, c, false, false, 1, 1);
      Battle.answer(null, Battle.step().a);
      Combat.strike = cs;
    });
    await sleep(800);
    p = await read(t);
    t.ok('a blow that lands brings the count down', p.ehp > 0 ? p.want < before && p.text.includes(`about ${p.want} `) : p.text === '', JSON.stringify(p) + ' before ' + before);
    // a streak makes each blow bigger, so fewer are left
    const streak = await t.ev(() => {
      Battle.ehp = 200; Battle.combo = 0; Battle.updateBars(); const a = document.getElementById('eBlows').textContent;
      Battle.combo = 6; Battle.updateBars(); const b = document.getElementById('eBlows').textContent;
      Battle.ehp = 0; Battle.updateBars(); const c = document.getElementById('eBlows').textContent;
      return { a, b, c };
    });
    const num = s => +(s.match(/about (\d+)/) || [0, 0])[1];
    t.ok('a streak shortens it, and a fallen foe has none', num(streak.b) < num(streak.a) && streak.c === '', JSON.stringify(streak));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
