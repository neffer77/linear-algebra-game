/* The way out says what it carries.
 *
 * The Arena's retire button read "Retire with your winnings" whatever the
 * purse. Now it names the gold the run has earned, in a fight and between
 * waves. These checks run a real Arena on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'arenaout',
  title: "The way out says what it carries · the Arena's retire button names the run's purse",
  viewport: { width: 360, height: 760 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    let r = await t.ev(() => { Prefs.d.motion = false; Game.s.gold = 0; Arena.start(); const b = document.getElementById('fleeBtn'); return { text: b ? b.textContent : null, earned: Arena.earned }; });
    await sleep(300);
    r = await t.ev(() => { const b = document.getElementById('fleeBtn'); return { text: b ? b.textContent : null, earned: Arena.earned }; });
    t.ok('the first fight, with nothing earned, just retires', r.text === '🚪 Retire' && r.earned === 0, JSON.stringify(r));

    // a wave falls: the card's way out names the purse
    r = await t.ev(() => {
      const odds = R.chance; R.chance = () => false;
      Arena.cleared(Battle.foe); R.chance = odds;
      const b = document.getElementById('arenaOut');
      return { text: b ? b.innerText.trim() : null, earned: Arena.earned, pending: !!Arena.pending,
        fits: b ? b.getBoundingClientRect().right <= innerWidth + 1 : false, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('between waves the way out names the gold earned', r.earned > 0 && r.text === `🚪 Retire with ${r.earned} gold`, JSON.stringify(r));
    t.ok('and fits the phone', r.fits && r.wide, JSON.stringify(r));

    // the next wave's fight says the same
    await t.ev(() => Arena.nextWave());
    await sleep(400);
    r = await t.ev(() => { const b = document.getElementById('fleeBtn'); return { text: b ? b.textContent : null, earned: Arena.earned, gold: Game.s.gold }; });
    t.ok('the next fight says it too', r.text === `🚪 Retire with ${r.earned} gold`, JSON.stringify(r));

    // walking out keeps exactly that
    const before = r.gold, earned = r.earned;
    await t.ev(() => document.getElementById('fleeBtn').click());
    await sleep(300);
    r = await t.ev(() => ({ gold: Game.s.gold, active: Arena.active, toast: [...document.querySelectorAll('.toast')].map(x => x.innerText).join(' | ') }));
    t.ok('walking out keeps the gold it named', !r.active && r.gold === before && r.toast.includes(`with ${earned} gold`), JSON.stringify(r));
    await t.ev(() => { Game.s.arenaBest = 0; Game.s.gold = 0; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
