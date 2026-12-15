/* What ended the descent.
 *
 * A fall on the road keeps the rule for the topic that slipped furthest and
 * offers a drill of what slipped. A fall in a descent ends the same way, on a
 * fight lost to questions, and now its card does both too. These checks fall
 * in the Deep on a phone and tap the drill. Nothing new is saved. The card
 * also says how close the foe that ended it came to falling, and which
 * topics the whole descent moved; walking out names the one it moved most.
 * The fork names a clean stretch of fights, and the fall's card the longest.
 * The fork says what the room just cleared added to the gold and experience.
 */
'use strict';

const { sleep } = require('./harness');

const fall = (t, learned) => t.ev(learned => {
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Game.s.metRoom = { monster: 1, lock: 1, seam: 1, wager: 1 };
  Dungeon.descend('deep');
  Dungeon.resolve({ status: 'cleared', quality: 1, topics: [], yield: { gold: 10, xp: 2 } }); Dungeon.nextRoom();
  Battle.learned = learned;
  Dungeon.died({ status: 'failed' });
  const b = document.getElementById('deepDrill'), r = document.getElementById('fellRule');
  return { screen: document.querySelector('.screen.on').id, drill: b ? b.textContent.trim() : null, rule: r ? r.querySelector('summary').textContent.trim() : null,
    fits: b ? b.getBoundingClientRect().right <= innerWidth + 1 : true, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
}, learned);

module.exports = {
  name: 'deepslip',
  title: 'What ended the descent · a fall in a descent keeps the rule for what slipped and a drill of it',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const label = await t.ev(() => ({ dot: TOPIC_LABEL.dot, vecAdd: TOPIC_LABEL.vecAdd }));

    const one = await fall(t, { dot: { from: 0.6, to: 0.42 }, mag: { from: 0.3, to: 0.5 } });
    t.ok('a fall with a topic down keeps its rule', one.screen === 's-result' && one.rule === `📜 The rule for ${label.dot}, before you go back in`, JSON.stringify(one));
    t.eq('and offers to drill it, by name', one.drill, `🎯 Drill what slipped · ${label.dot}`);
    t.ok('it fits a phone', one.fits && one.wide, JSON.stringify(one));
    await t.ev(() => document.getElementById('deepDrill').click());
    await sleep(200);
    const yard = await t.ev(() => ({ screen: document.querySelector('.screen.on').id, pool: Train.pool.join(), mode: Train.mode }));
    t.ok('tapping it drills that topic in the yard', yard.screen === 's-train' && yard.pool === 'dot' && yard.mode === 'fell', JSON.stringify(yard));

    const two = await fall(t, { dot: { from: 0.6, to: 0.5 }, vecAdd: { from: 0.7, to: 0.3 } });
    t.ok('two topics down: the rule is the furthest fall\'s, and both are counted', two.rule === `📜 The rule for ${label.vecAdd}, before you go back in` && two.drill === '🎯 Drill what slipped · 2 topics', JSON.stringify(two));
    await t.ev(() => document.getElementById('deepDrill').click());
    await sleep(200);
    t.eq('and drilled together, the biggest fall first', await t.ev(() => Train.pool.join()), 'vecAdd,dot');

    const none = await fall(t, { dot: { from: 0.4, to: 0.6 } });
    t.ok('a fall where nothing slipped offers neither', none.screen === 's-result' && none.drill === null && none.rule === null, JSON.stringify(none));

    // how close the foe that ended it came to falling
    const close = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Dungeon.descend('deep'); Dungeon.resolve({ status: 'cleared', quality: 1, topics: [], yield: { gold: 10, xp: 2 } }); Dungeon.nextRoom();
      Battle.learned = {}; const hp0 = Battle.ehp, max0 = Battle.emax, nm = Dungeon.cur && Dungeon.cur.spec && Dungeon.cur.spec.foe && Dungeon.cur.spec.foe.nm;
      Battle.ehp = 9; Battle.emax = 120;
      Dungeon.died({ status: 'failed' });
      Battle.ehp = hp0; Battle.emax = max0;
      const c = document.getElementById('fellClose');
      return { nm, text: c ? c.innerText.trim() : null, fits: c ? c.getBoundingClientRect().right <= innerWidth + 1 : false };
    });
    t.ok('a fall in the Deep says how close the foe came to falling, on a phone', !!close.text && /^So close: .+ had only ❤️ 9 of 120 left\./.test(close.text) && (!close.nm || close.text.startsWith(`So close: ${close.nm} `)) && close.fits, JSON.stringify(close));

    // what the descent taught, fight by fight, on the fall's card
    const taught = await t.ev(() => {
      Dungeon.descend('deep'); Dungeon.resolve({ status: 'cleared', quality: 1, topics: [], yield: { gold: 10, xp: 2 } }); Dungeon.nextRoom();
      Dungeon.noteTaught({ dot: { from: 0.4, to: 0.55 } }); Dungeon.noteTaught({ dot: { from: 0.55, to: 0.62 }, mag: { from: 0.7, to: 0.6 } });
      Battle.learned = {}; Dungeon.died({ status: 'failed' });
      const d = document.getElementById('deepTaught');
      return { text: d ? d.innerText.trim() : null, keys: d ? [...d.querySelectorAll('[data-k]')].map(s => s.dataset.k).join() : '', fits: d ? d.getBoundingClientRect().right <= innerWidth + 1 : false };
    });
    t.ok('a fall in the Deep names what the descent moved, biggest move first, on a phone', taught.keys === 'dot,mag' && /^📚 This descent moved: .+ 40% → 62%, .+ 70% → 60%$/.test(taught.text) && taught.fits, JSON.stringify(taught));
    const fresh = await t.ev(() => { Dungeon.descend('deep'); return JSON.stringify(Dungeon.taught); });
    t.eq('a new descent starts with nothing taught', fresh, '{}');

    // a clean stretch: named on the fork from two fights, and the longest on the fall's card
    const clean = await t.ev(() => {
      Dungeon.descend('deep');
      Dungeon.noteClean(true, 0); Dungeon.noteClean(true, 0);
      Game.s.hp -= 15;   // the fight took 15 health
      Dungeon.resolve({ status: 'cleared', quality: 1, topics: [], yield: { gold: 10, xp: 2 } });
      const f = document.getElementById('deepClean'), hc = document.querySelector('[data-cost]');
      const g = [...document.querySelectorAll('[data-gain]')].map(e => e.dataset.gain + ':' + e.textContent.trim());
      const fork = { text: f ? f.textContent.trim() : null, fits: f ? f.getBoundingClientRect().right <= innerWidth + 1 : false, gain: g.join(), gfits: [...document.querySelectorAll('[data-gain]')].every(e => e.getBoundingClientRect().right <= innerWidth + 1), cost: hc ? hc.dataset.cost + ':' + hc.textContent.trim() : null, cfits: hc ? hc.getBoundingClientRect().right <= innerWidth + 1 : false };
      Dungeon.nextRoom(); Dungeon.noteClean(true, 0); Dungeon.noteClean(false, 2);
      Battle.learned = {}; Dungeon.died({ status: 'failed' });
      const c = document.getElementById('deepCleanBest');
      return { fork, card: c ? c.textContent.trim() : null, cfits: c ? c.getBoundingClientRect().right <= innerWidth + 1 : false };
    });
    t.ok('the fork in the Deep names a clean stretch of fights, on a phone', clean.fork.text === '✨ 2 fights running with every answer right' && clean.fork.fits, JSON.stringify(clean));
    t.ok('the fork says what the room just cleared added, beside what is carried, on a phone', clean.fork.gain === 'gold:+10 this room,xp:+2 this room' && clean.fork.gfits, JSON.stringify(clean));
    t.ok('the fork says what health the room took, beside the health left, on a phone', clean.fork.cost === 'hp:−15 this room' && clean.fork.cfits, JSON.stringify(clean));
    t.ok('a fall in the Deep names the cleanest stretch of the descent, on a phone', clean.card === '✨ Cleanest stretch this descent: 3 fights running with every answer right' && clean.cfits, JSON.stringify(clean));
    // the richest room: marked on the fork when it out-pays every room before it, and not on the first to pay
    const rich = await t.ev(() => {
      const tag = () => { const e = document.querySelector('[data-rich]'); return e ? e.textContent.trim() + (e.getBoundingClientRect().right <= innerWidth + 1 ? '' : ' (overflows)') : ''; };
      const seen = [];
      Dungeon.descend('deep');
      for (const g of [10, 25, 5, 25]) { Game.s.hp = Game.s.maxHp; Dungeon.resolve({ status: 'cleared', quality: 1, topics: [], yield: { gold: g, xp: 1 } }); seen.push(tag()); Dungeon.nextRoom(); }
      return { seen, rich: JSON.stringify(Dungeon.rich) };
    });
    t.ok('the fork marks a room that out-pays every room before it, and only that room, on a phone', rich.seen.join('|') === '|🏆 richest room yet||' && rich.rich === '{"gold":25,"depth":2}', JSON.stringify(rich));
    t.eq('a new descent starts with no stretch and no richest room', await t.ev(() => { Dungeon.descend('deep'); return Dungeon.clean + ',' + Dungeon.cleanBest + ',' + Dungeon.rich; }), '0,0,null');

    // walking out says it too, in the toast
    const out = await t.ev(() => {
      Dungeon.resolve({ status: 'cleared', quality: 1, topics: [], yield: { gold: 10, xp: 2 } }); Dungeon.nextRoom();
      Dungeon.noteTaught({ vecAdd: { from: 0.3, to: 0.45 } });
      Dungeon.noteClean(true, 0); Dungeon.noteClean(true, 0);
      Dungeon.leave(false);
      const ts = [...document.querySelectorAll('#toasts .toast')], last = ts[ts.length - 1];
      return { screen: document.querySelector('.screen.on').id, text: last ? last.textContent.trim() : null, active: Dungeon.active };
    });
    t.ok('walking out of the Deep names the topic the descent moved most', out.screen === 's-map' && !out.active && !!out.text && out.text.startsWith('🚪 ') && out.text.endsWith(`📚 ${label.vecAdd} 30% → 45%.`), JSON.stringify(out));
    t.ok('and the cleanest stretch of fights and the richest room, before the topic', !!out.text && out.text.endsWith(` ✨ Cleanest stretch: 2 fights with every answer right. 🏆 Richest room: +10 gold at depth 1. 📚 ${label.vecAdd} 30% → 45%.`), JSON.stringify(out));

    await t.ev(() => { Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
