/* A hunt for topics lifted.
 *
 * The bounty board can ask for topics carried up a band (weak, shaky, steady,
 * solid) in fights won. These checks put one for one on the board, read its
 * row on a phone's map and where it points, win a fight that moves a topic
 * inside its band (which leaves the hunt where it was), then win one that
 * carries it over a line (which pays it). Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

// win a fight on the first realm's first topic, starting it at mastery m
const win = async (t, m) => {
  const r = await t.ev(m => {
    document.getElementById('resultBody').innerHTML = '';
    window.__lift = Game.s.bounties.find(b => b.id === 'lift');   // the hunt on the board as the fight begins
    const k = REALMS[0].pool[0];
    Game.s.topicStats[k] = { c: 3, w: 1, m, seen: 4, last: Game.s.qCount, t: Date.now() };
    Battle.begin(0, 0);
    Battle.lesson = null; Battle.rite = null; Battle.shownWork = false;
    Game.s.hp = Game.s.maxHp = 1000;
    Battle.cur = buildQuestion(k, 1); Battle.renderStep();
    const c = document.getElementById('liftChip'), chip = c ? c.textContent : null;
    const fl = Anim.float, said = []; Anim.float = function (x, y, txt) { said.push(txt); return fl.apply(this, arguments); };
    Battle.ehp = 1; Battle.answered = false; Battle.answer(null, Battle.step().a);
    Anim.float = fl;
    const d = Battle.learned[k];
    return { k, chip, up: said.filter(s => /^UP TO /.test(s)), from: d && d.from, to: d && d.to };
  }, m);
  await sleep(500);
  await t.ev(() => { const b = document.getElementById('contBtn'); if (b) b.click(); });
  for (let i = 0; i < 30 && !(await t.ev(() => !!document.getElementById('gradeLet'))); i++) await sleep(250);
  await sleep(300);
  // a paid hunt leaves the board, and the board may roll a fresh one of the same kind in its place
  return Object.assign(r, await t.ev(() => ({ hunt: Game.s.bounties.find(b => b.id === 'lift') || null, paid: !Game.s.bounties.includes(window.__lift), gold: Game.s.gold,
    band: (document.querySelector('#learned .band') || {}).textContent || null })));
};

module.exports = {
  name: 'lifthunt',
  title: 'A hunt for topics lifted · the board can ask for topics carried up a band in fights won',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const map = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__eliteChance = Elite.CHANCE; Elite.CHANCE = 0;
      Game.s.topicStats[REALMS[0].pool[0]] = { c: 3, w: 1, m: 0.4, seen: 4, last: Game.s.qCount, t: Date.now() };
      Game.s.bounties = [{ id: 'lift', n: 1, p: 0, gold: 90 }, { id: 'solve', n: 30, p: 0, gold: 210 }, { id: 'crit', n: 9, p: 0, gold: 288 }];
      UI.go('s-map'); UI.renderMap();
      const el = document.querySelector('.bounty[data-bounty="lift"]');
      return { row: el ? el.textContent.replace(/\s+/g, ' ').trim() : null, wide: document.documentElement.scrollWidth <= innerWidth + 1,
        rolls: BOUNTY_KINDS.find(k => k.id === 'lift').when() };
    });
    t.ok('the board names the hunt, on a phone', !!map.row && map.row.includes('Lift 1 topics up a band in fights you win') && map.wide, JSON.stringify(map));
    t.ok('and it can be rolled once a topic is met', map.rolls === true, JSON.stringify(map));
    const w = await t.ev(() => Bounty.where(Game.s.bounties[0]));
    t.ok('its row points at the next fight and says what a band is', !!w && w.ic === '📈' && /^Battle\.begin\(\d+,\d+\)$/.test(w.go) && w.tip.startsWith('A topic goes up a band (weak, shaky, steady, solid)'), JSON.stringify(w));
    const a = await win(t, 0.4);
    t.ok('a win that moves a topic inside its band leaves the hunt, and its riddle said nothing', a.chip === null && a.up.length === 0 && a.from === 0.4 && a.to > 0.4 && a.to < 0.6 && !!a.hunt && a.hunt.p === 0 && !a.paid && a.band === null, JSON.stringify(a));
    const b = await win(t, 0.58);
    t.ok('a riddle whose right answer lifts its topic says so', b.chip === '📈 a right answer lifts it to steady', JSON.stringify(b));
    t.ok('and the answer that lifts it says UP TO STEADY over the knight', b.up.join() === 'UP TO STEADY', JSON.stringify(b));
    t.ok('a win that carries it over a line pays the hunt, and the card says the new band', b.from === 0.58 && b.to >= 0.6 && b.paid && (!b.hunt || b.hunt.p === 0) && b.gold >= a.gold + 90 && !!b.band && b.band.includes('now steady'), JSON.stringify(b));
    await t.ev(() => { Elite.CHANCE = window.__eliteChance; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
