/* One true strike from seasoned.
 *
 * A fight that learns and seasons nothing new, but leaves a topic's skill
 * one true strike from seasoned, says so on the victory card with a way to
 * practise it. These checks win a plain fight on a phone with one right
 * answer on the dot product, struck true twice before it: the answer makes
 * three, the card names its skill one true strike from seasoned, and its
 * button opens the Training Grounds on that topic. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'skilledge',
  title: 'One true strike from seasoned · a fight that leaves a skill one true strike short says so, with a way to practise it',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Enid');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      const r = Mastery.rec('dot'); r.m = 0.5; r.seen = 6; r.c = 2; r.w = 1;
      window.__odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.nextQuestion();
    });
    const before = await t.ev(() => ({ elite: Battle.foe.elite || null, c: Game.s.topicStats.dot.c }));
    t.ok('a plain foe, on a topic struck true twice', !before.elite && before.c === 2, JSON.stringify(before));
    await t.ev(() => {
      window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null;
      Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
      Battle.emax = 3000; Battle.ehp = 1;
      [...document.querySelectorAll('#choices .choice')].find(b => b.dataset.correct === '1').click();
    });
    await sleep(1400);
    await t.ev(() => { const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the right answer wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('skEdge'), g = document.getElementById('skEdgeGo'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, go: g ? g.innerText : null, c: Game.s.topicStats.dot.c, seasoned: !!document.getElementById('skSeasoned'), tome: !!document.getElementById('skWonGo'),
        skill: SkillBook.kinds('dot').map(x => Strike.KINDS[x]).join(', '), fits: !!b && b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the card says its skill is one true strike from seasoned, with a way to practise it, on a phone',
      c.c === 3 && c.text === `⚡ One true strike from seasoned: ${c.skill}, on Dot Product.` && /^⚔️ Practise Dot Product$/.test(c.go || '') && !c.seasoned && !c.tome && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => document.getElementById('skEdgeGo').click());
    await sleep(400);
    const tr = await t.ev(() => ({ screen: UI.cur || (document.querySelector('.screen.on') || {}).id, key: Train.cur && Train.cur.key }));
    t.ok('its button opens the Training Grounds on the dot product', await t.screen() === 's-train' && tr.key === 'dot', JSON.stringify(tr));
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
