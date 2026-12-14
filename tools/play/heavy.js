/* The heaviest blow.
 *
 * The victory card said how long the fight's streak was and nothing of its
 * biggest hit. Now it names the heaviest blow, a crit or not, the topic that
 * landed it, and past a sitting's first win sets it against the sitting's
 * heaviest. These checks win real fights with real answers on a 320px phone.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

/* A campaign fight won with one blow of n, a crit or not; returns the card's line. */
const win = async (t, n, crit) => {
  await t.ev(([n, crit]) => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Elite.force = null;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    Battle.begin(0, 0);
    Elite.CHANCE = odds;
    Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
    Battle.beastLeft = 0; Battle.wardUp = false;
    WarPath.n = 0; Satchel.n = 0; Boon.open = false; Boon.held = null;
    const cs = Combat.strike, rc = R.chance;
    Combat.strike = () => n; R.chance = () => crit;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.armour = 0;
    Battle.combo = 0; Battle.ehp = n;
    window.__key = Battle.cur.key;
    try { Battle.answer(null, Battle.cur.a); } finally { Combat.strike = cs; R.chance = rc; }
  }, [n, crit]);
  await sleep(1400);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(600);
  const r = await t.ev(() => {
    const l = document.getElementById('heavyLine'), b = l && l.getBoundingClientRect();
    return { text: l ? l.innerText.replace(/\s+/g, ' ').trim() : null, best: l && l.dataset.best, right: b ? b.right : 0, vw: innerWidth,
      w: document.documentElement.scrollWidth, nm: TOPIC_LABEL[window.__key] };
  });
  await t.ev(() => { const b = document.getElementById('cbtn'); if (b) b.click(); else if (Chest.pending) Chest.close(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'heavy',
  title: 'The heaviest blow · the victory card names the biggest hit and sets it against the sitting’s',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { window.__bounty = [Bounty.bump, Bounty.claim]; Bounty.bump = () => {}; Bounty.claim = () => {}; Sitting.wins = 0; Sitting.best = 0; Heaviest.best = 0; });

    let r = await win(t, 40, true);
    t.eq("the sitting's first win names the blow, the crit and the topic", r.text, `💥 Heaviest blow: 40, a crit, on ${r.nm}`);
    r = await win(t, 55, false);
    t.eq('a heavier blow is the heaviest this sitting', r.text, `💥 Heaviest blow: 55, on ${r.nm} · the heaviest this sitting`);
    t.eq('marked as one', r.best, '1');
    t.ok('it fits a 320px phone', r.right <= r.vw + 1 && r.w <= r.vw, JSON.stringify(r));
    r = await win(t, 20, false);
    t.eq('a lighter blow names the heaviest to beat', r.text, `💥 Heaviest blow: 20, on ${r.nm} · heaviest this sitting 55`);
    t.eq('and is not marked', r.best, '0');
    const m = await t.ev(() => { UI.go('s-map'); const e = document.getElementById('sittingTally'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText.replace(/\s+/g, ' ') : '', right: b ? b.right : 0, vw: innerWidth }; });
    t.ok("the map's tally names the sitting's heaviest blow", m.text.includes('💥 heaviest blow 55') && m.right <= m.vw + 1, JSON.stringify(m));

    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim] = window.__bounty; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
