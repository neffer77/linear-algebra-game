/* The champion ahead.
 *
 * A campaign victory names the next fight on the road. These checks win real
 * fights with real answers on a phone and assert that, under it, the card says
 * how many unbeaten foes of the realm stand between that fight and its boss,
 * skipping a foe already beaten out of order, says "right after it" at the
 * last step, says nothing when the boss itself is next, fits a phone, and adds
 * nothing to the save.
 */
'use strict';

const { sleep } = require('./harness');

const win = async (t, fi, cleared) => {
  await t.ev(([fi, cleared]) => {
    const path = WarPath.n; Battle.flee(); WarPath.n = path;
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Elite.force = null;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    Game.s.cleared = Object.fromEntries(cleared.map(i => ['0:' + i, 1]));
    Battle.begin(0, fi);
    Elite.CHANCE = odds;
    Battle.lesson = null; Battle.rite = null;
    Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    Game.s.maxHp = 1000; Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0; Game.s.gold = 5000;
    Battle.beastLeft = 0; Battle.wardUp = false;
    const cs = Combat.strike; Combat.strike = () => 5;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  }, [fi, cleared]);
  await sleep(1400);
  await t.ev(() => { const c = document.getElementById('contBtn') || document.querySelector('#explain button'); if (c) c.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(400);
  return t.ev(() => {
    const e = document.getElementById('toBoss'), nf = document.getElementById('nextFight');
    const r = e && e.getBoundingClientRect();
    return { line: e ? e.textContent.trim() : null, k: e ? +e.dataset.k : null, next: nf ? nf.textContent : null,
             under: !!(e && nf && nf.compareDocumentPosition(e) & 4),
             fits: !e || (r.left >= 0 && r.right <= innerWidth + 1), sw: document.documentElement.scrollWidth, w: innerWidth };
  });
};

module.exports = {
  name: 'toboss',
  title: 'The champion ahead · a victory says how far past the next fight the realm\'s boss waits',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Odo');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const foes = await t.ev(() => REALMS[0].foes.map(f => ({ nm: f.nm, boss: !!f.boss })));
    const n = foes.length, boss = foes[n - 1];
    t.ok('the first realm ends in its boss, with at least three foes before it', boss.boss && n >= 4, JSON.stringify(foes));
    await t.ev(() => { WarPath.n = 0; });

    let r = await win(t, 0, []);
    const k0 = n - 3;
    t.ok('the first win names the next fight', r.next && r.next.includes(foes[1].nm), r.next);
    t.eq('and under it, how many foes stand between it and the boss',
      r.line, `👑 ${boss.nm} waits ${k0} ${k0 === 1 ? 'fight' : 'fights'} after it.`);
    t.ok('drawn under the next fight, inside the phone', r.under && r.fits && r.sw <= r.w, JSON.stringify(r));

    // a foe beaten out of order is not counted again
    r = await win(t, 0, [2]);
    t.eq('a foe already beaten further on is not counted', r.k, k0 - 1);

    // the last step before the boss
    const before = [...Array(n - 3).keys()];
    r = await win(t, n - 3, before);
    t.eq('the last fight before the boss says it waits right after it', r.line, `👑 ${boss.nm} waits right after it.`);

    // the boss itself is next
    r = await win(t, n - 2, [...Array(n - 2).keys()]);
    t.ok('with the boss next, nothing more is said', r.line === null && r.next && r.next.includes(boss.nm), JSON.stringify(r));

    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => UI.go('s-title'));
  }
};
