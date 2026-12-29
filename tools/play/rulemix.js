/* Rule drills, mixed.
 *
 * The rule drills' panel offers Mixed: each round is dealt at random from the
 * drills on offer, never the same one twice running. These checks open it on
 * a phone, answer a round rightly, take Next and read that another drill was
 * dealt with the mix's count, then go back and read that a drill opened on its
 * own asks its own again. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => ({
  tag: (document.getElementById('mixTag') || {}).textContent || '',
  drill: (document.querySelector('#trainPick > .panel') || {}).id || '',
  prev: RuleMix.prev && (Object.entries({ NameRule, FindQ, CheckWork, SizeUp, SignUp, KindUp, MagUp, RankUp, OddOne, MatchUp, SameRule, OrderWork, GapStep, SlipName, HiLo, Squires, LineUp }).find(([, d]) => d === RuleMix.prev) || ['unknown'])[0],
  on: RuleMix.on, wide: document.documentElement.scrollWidth <= innerWidth + 1,
}));

// answer the round shown rightly, whatever drill it is
const right = t => t.ev(() => {
  const qs = [...document.querySelectorAll('#matchQs .matchQ')];
  if (qs.length) { for (const q of qs) { q.click(); document.querySelector(`#matchAs .matchA[data-for="${q.dataset.i}"]`).click(); } return 'match'; }
  const os = [...document.querySelectorAll('#orderOpts .orderStep')];
  if (os.length) { os.sort((a, b) => a.dataset.i - b.dataset.i).forEach(b => b.click()); return 'order'; }
  const at = [...document.querySelectorAll('#rankOpts .rankOpt')];
  if (at.length) { at.sort((a, b) => a.dataset.at - b.dataset.at).slice(0, 2).forEach(b => b.click()); return 'rank'; }
  const lu = [...document.querySelectorAll('#lineUpOpts .lineUpOpt')];
  if (lu.length && typeof LineUp !== 'undefined' && LineUp.cur) { LineUp.cur.order.slice(0, 2).forEach(i => lu[i].click()); return 'lineup'; }
  const b = document.querySelector('#trainPick [data-correct="1"]');
  if (b) { b.click(); return 'pick'; }
  return null;
});

module.exports = {
  name: 'rulemix',
  title: 'Rule drills, mixed · each round dealt from the rule drills at random',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      for (const k of ['dot', 'det2', 'mag']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      Game.s.bounties = [{ id: 'wins', p: 0, n: 3, gold: 210 }, { id: 'crit', p: 0, n: 5, gold: 160 }, { id: 'streak', p: 0, n: 16, gold: 320 }];
      UI.go('s-map'); UI.go('s-train');
    });
    await sleep(300);
    const offered = await t.ev(() => { const b = document.getElementById('trainMix'); return b ? b.closest('#ruleDrills') !== null : false; });
    t.ok('the rule drills offer Mixed', offered, 'not offered');
    await t.ev(() => document.getElementById('trainMix').click());
    await sleep(250);
    const a = await read(t);
    t.ok('it deals a drill, with a line saying it is mixed, on a phone', a.on && a.tag === '🎲 Mixed drills · round 1' && /Drill$/.test(a.drill) && a.wide, JSON.stringify(a));
    const how = await right(t);
    await sleep(250);
    t.ok('its round can be answered', !!how, 'nothing to tap');
    await t.ev(() => { const n = [...document.querySelectorAll('#trainPick button')].find(b => /Next$/.test(b.id)); n.click(); });
    await sleep(250);
    const b = await read(t);
    t.ok('Next deals another drill, counting the mix\'s own calls', b.on && b.prev !== a.prev && b.tag === '🎲 Mixed drills · round 2 · 1 of 1 right so far' && /Drill$/.test(b.drill), JSON.stringify([a, b]));
    await t.ev(() => { const k = [...document.querySelectorAll('#trainPick button')].find(x => /Back$/.test(x.id)); k.click(); });
    await sleep(250);
    const back = await t.ev(() => ({ panel: !!document.getElementById('ruleDrills'), on: RuleMix.on }));
    t.ok('Back ends the mix', back.panel && !back.on, JSON.stringify(back));
    await t.ev(() => document.getElementById('trainSize').click());
    await sleep(200);
    await right(t);
    await sleep(200);
    await t.ev(() => document.getElementById('sizeNext').click());
    await sleep(200);
    const own = await read(t);
    t.ok('a drill opened on its own asks its own again, without the line', own.drill === 'sizeDrill' && !own.tag && !own.on, JSON.stringify(own));
    await t.ev(() => UI.go('s-map'));
    // Higher or lower keeps its calls right by design (toward Sharp Eye), and the mix may deal it
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).filter(k => !/^hilo/.test(k)).sort().join()), keys);
  },
};
