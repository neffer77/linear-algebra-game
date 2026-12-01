/* The rest, reckoned.
 *
 * The campfire offers to mend half the knight's wounds for a right answer.
 * These checks wound a knight on a phone, give them a slip, and read under
 * the offer how many of the next foe's blows fell them now and after the
 * rest, by the fight's own sums; then answer the slip right by the fire and
 * find the promised number true of the health they now have. Nothing new is
 * saved.
 */
'use strict';

module.exports = {
  name: 'campodds',
  title: 'The rest, reckoned · the campfire says how many of the next foe\'s blows fell you now and after the rest',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => UI.go('s-map'));
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const r = await t.ev(() => {
      Game.s.maxHp = Game.maxHp(); Game.s.hp = 40;
      Campfire.slips = [{ key: REALMS[0].pool[0], diff: 1 }];
      let box = document.getElementById('campTest');
      if (!box) { box = document.createElement('div'); box.id = 'campTest'; document.querySelector('.screen.on').appendChild(box); }
      box.innerHTML = Campfire.html({ mode: 'campaign' });
      const e = document.getElementById('campOdds'), nx = UI.nextFoe();
      const hit = Combat.foeHit(nx.f.atk, Reckon.def(), 1), mend = Campfire.mend();
      return { text: e ? e.textContent : null, now: e ? +e.dataset.now : 0, then: e ? +e.dataset.then : 0, foe: nx.f.nm,
        wantNow: Math.ceil(40 / hit), wantThen: Math.ceil(Math.min(Game.s.maxHp, 40 + mend) / hit), hit, max: Game.s.maxHp,
        fits: !!e && e.getBoundingClientRect().right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('the campfire says what the rest does to the next fight', !!r.text && r.text.startsWith(`⚔️ ${r.foe}, next on your road: 💔 ${r.wantNow} of its`)
      && r.text.endsWith(`you now · ${r.wantThen} after the rest`) && r.now === r.wantNow && r.then === r.wantThen && r.then > r.now, JSON.stringify(r));
    t.ok('it fits the phone', r.fits, JSON.stringify(r));

    const after = await t.ev(() => {
      Campfire.ask();
      document.querySelector('#campChoices .choice[data-correct="1"]').click();
      const nx = UI.nextFoe(), hit = Combat.foeHit(nx.f.atk, Reckon.def(), 1);
      return { hp: Game.s.hp, falls: Math.ceil(Math.max(1, Math.round(Game.s.hp)) / hit) };
    });
    t.ok('a right answer by the fire keeps the promise', after.hp > 40 && after.falls === r.then, JSON.stringify([after, r.then]));

    t.ok('a knight at full health is told nothing', await t.ev(() => {
      Game.s.hp = Game.s.maxHp; Campfire.slips = [{ key: REALMS[0].pool[0], diff: 1 }];
      return Campfire.odds() === '';
    }));
    await t.ev(() => { const b = document.getElementById('campTest'); if (b) b.remove(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
