/* A hunt for parries.
 *
 * The bounty board can ask for blows a parry turns away. These checks put one
 * for two on the board, read its row on a phone's map and where it points,
 * then fight with real answers: a parry earned says beside it what the blow
 * it turns away makes of the hunt; the miss it turns away moves the hunt; one
 * short, the note says what it pays, and the second parried blow pays it;
 * with no hunt standing a parry says nothing of one. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const hunt = t => t.ev(() => { const b = Game.s.bounties.find(x => x.id === 'parry' && x.gold === 220); return b ? b.p : null; });
const fight = t => t.ev(() => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const odds = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, 0);
  Elite.CHANCE = odds;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
});
/* One answer that leaves the foe standing, with the foe's blow a set size; then what the fight shows. */
const answer = async (t, right) => {
  const r = await t.ev(right => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 30;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1e6;
    Battle.steadyUp = false; Battle.diceUp = false; Battle.beastLeft = 0; Battle.wardUp = false;
    const hp = Game.s.hp;
    const wrong = (Battle.cur.choices || []).find(c => c !== Battle.cur.a);
    Battle.answer(null, right ? Battle.cur.a : (wrong || '✗'));
    Combat.strike = cs; Combat.foeHit = fh;
    return { lost: hp - Game.s.hp };
  }, right);
  await sleep(700);
  const line = await t.ev(() => document.getElementById('parryLine') ? document.getElementById('parryLine').innerText : null);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
  return Object.assign(r, { line }, await t.ev(() => ({ combo: Battle.combo, after: document.getElementById('comboTxt').textContent })));
};
const streak = async (t, n) => { let a; for (let i = 0; i < n; i++) a = await answer(t, true); return a; };

module.exports = {
  name: 'parryhunt',
  title: 'A hunt for parries · the board can ask for blows a parry turns away',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Cadan');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const map = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      Game.s.bounties = [{ id: 'parry', n: 2, p: 0, gold: 220 }, { id: 'solve', n: 300, p: 0, gold: 2100 }, { id: 'crit', n: 90, p: 0, gold: 2880 }];
      UI.go('s-map'); UI.renderMap();
      const el = document.querySelector('.bounty[data-bounty="parry"]');
      return { row: el ? el.textContent.replace(/\s+/g, ' ').trim() : null, wide: document.documentElement.scrollWidth <= innerWidth + 1,
        rolls: BOUNTY_KINDS.find(k => k.id === 'parry').when(), last: BOUNTY_KINDS[BOUNTY_KINDS.length - 1].id, at: BOUNTY_KINDS.findIndex(k => k.id === 'parry') };
    });
    t.ok('the board names the hunt, on a phone', !!map.row && map.row.includes('Parry 2 blows a miss would land') && map.wide, JSON.stringify(map));
    t.ok('and it can be rolled once a foe is beaten, kept last for the save code', map.rolls === true && map.last === 'parry' && map.at === 15, JSON.stringify(map));
    const w = await t.ev(() => Bounty.where(Game.s.bounties[0]));
    t.ok('its row points at the next fight and says how a parry is earned', !!w && w.ic === '🛡️' && /^Battle\.begin\(\d+,\d+\)$/.test(w.go) && w.tip.startsWith('Five right in a row earn a parry'), JSON.stringify(w));

    await fight(t);
    let a = await streak(t, 5);
    t.ok('a parry earned says beside it what the blow it turns away makes of the hunt', a.after.includes('🛡️ parry ready  ·  📜 a parried blow makes 1 of 2'), JSON.stringify(a));
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    a = await answer(t, false);
    t.ok('the miss it turns away costs no health', a.lost === 0 && a.line !== null, JSON.stringify(a));
    t.eq('and moves the hunt', await hunt(t), 1);
    a = await answer(t, false);
    t.ok('a miss with no parry lands, and leaves the hunt', a.lost > 0 && await hunt(t) === 1, JSON.stringify(a));

    a = await streak(t, 5);
    t.ok('one short, the note says what the parried blow pays', a.after.includes('🛡️ parry ready  ·  📜 a parried blow pays 🪙 220'), JSON.stringify(a));
    const gold = await t.ev(() => Game.s.gold);
    a = await answer(t, false);
    await sleep(600);
    const after = await t.ev(() => ({ gold: Game.s.gold, left: Game.s.bounties.filter(b => b.id === 'parry' && b.p > 0).length }));
    t.ok('the second parried blow pays the hunt', a.lost === 0 && after.left === 0 && after.gold >= gold + 220, JSON.stringify(after) + ' from ' + gold);

    await t.ev(() => { Game.s.bounties = Game.s.bounties.filter(b => b.id !== 'parry'); });
    await fight(t);
    await t.ev(() => { Game.s.bounties = Game.s.bounties.filter(b => b.id !== 'parry'); });   // a board refilled after the paid hunt can roll another parry hunt: take it off again
    a = await streak(t, 5);
    t.ok('with no hunt standing a parry says nothing of one', a.after.includes('🛡️ parry ready') && !a.after.includes('parried blow'), JSON.stringify(a));

    await t.ev(() => { Battle.flee(); UI.go('s-map'); });
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => UI.go('s-title'));
  },
};
