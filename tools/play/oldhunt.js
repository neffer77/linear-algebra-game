/* A hunt for old riddles.
 *
 * The bounty board can ask for old riddles remembered: riddles from an
 * earlier realm, asked now and then in a fight past the first. These checks
 * put one for two on the board, read its row on a phone's map and where it
 * points, then fight in the second realm with every fresh riddle an old one:
 * a miss leaves the count, a right answer moves it, and a second pays it.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const answer = async (t, right) => {
  const r = await t.ev(right => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 1;
    Battle.rite = null; Battle.lesson = null;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1e6;
    const old = !!Battle.old, wrong = (Battle.cur.choices || []).find(c => c !== Battle.cur.a);
    Battle.answer(null, right ? Battle.cur.a : (wrong || '✗'));
    Combat.strike = cs; Combat.foeHit = fh;
    const h = window.__oldB;
    return { old, p: h.p, held: Game.s.bounties.includes(h), gold: Game.s.gold };
  }, right);
  await sleep(900);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'oldhunt',
  old: true,
  title: 'A hunt for old riddles · the bounty board can ask for riddles from earlier realms remembered',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const map = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      REALMS[0].foes.forEach((f, fi) => { Game.s.cleared['0:' + fi] = true; });
      Game.s.cleared['1:0'] = true;
      for (const k of REALMS[0].pool) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      Game.s.bounties = [{ id: 'old', n: 2, p: 0, gold: 120 }, { id: 'solve', n: 30, p: 0, gold: 210 }, { id: 'crit', n: 9, p: 0, gold: 288 }];
      window.__oldB = Game.s.bounties[0];
      UI.go('s-map'); UI.renderMap();
      const el = document.querySelector('.bounty[data-bounty="old"]');
      return { row: el ? el.textContent.replace(/\s+/g, ' ').trim() : null, wide: document.documentElement.scrollWidth <= innerWidth + 1,
        rolls: BOUNTY_KINDS.find(k => k.id === 'old').when() };
    });
    t.ok('the board names the hunt, on a phone', !!map.row && map.row.includes('Remember 2 old riddles from earlier realms') && map.wide, JSON.stringify(map));
    t.ok('and it can be rolled once a foe past the first realm is beaten', map.rolls === true, JSON.stringify(map));
    const w = await t.ev(() => { const w = Bounty.where(Game.s.bounties[0]), m = /^Battle\.begin\((\d+),(\d+)\)$/.exec(w && w.go || '');
      return { w, boss: m ? !!REALMS[+m[1]].foes[+m[2]].boss : null, ri: m ? +m[1] : null }; });
    t.ok('its row points at a fight past the first realm, not a boss\'s', !!w.w && w.w.ic === '🕰️' && w.ri >= 1 && w.boss === false && w.w.tip.startsWith('Now and then a riddle past the first realm'), JSON.stringify(w));
    await t.ev(() => {
      Elite.force = null; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      OldRiddle.CHANCE = 1;
      Battle.begin(1, 0); Elite.CHANCE = window.__odds;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
    });
    const a = await answer(t, false);
    t.ok('an old riddle missed leaves the count', a.old && a.p === 0 && a.held, JSON.stringify(a));
    await answer(t, true);   // the riddle asked again, which is not an old one
    const b = await answer(t, true);
    t.ok('an old riddle remembered counts one', b.old && b.p === 1 && b.held, JSON.stringify(b));
    const c = await answer(t, true);
    t.ok('a second pays the hunt', c.old && !c.held && c.gold >= b.gold + 120, JSON.stringify(c));
    await t.ev(() => { Battle.flee(); OldRiddle.CHANCE = 0; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
