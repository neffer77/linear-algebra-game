/* Boons that change how a run plays.
 *
 * The Arena's ten boons each moved a number. Two more change what a run does:
 * 🌊 Momentum carries the streak a wave ended on into the next instead of
 * starting it over, and is not offered again once held; 🦇 Leech heals 3% of
 * maximum health on every right answer, never past full. Every cleared wave's
 * card names the boons taken, a repeat counted. These checks run a real Arena
 * on a phone: take both boons, answer right at half health, at one short of
 * full and at full, clear a wave on a streak and start the next on it, and
 * run again without them. A draft can be drawn again once a run, and 💎 Glass
 * Edge trades a fifth of maximum health for half again the blade. Nothing new
 * is saved. A run's end card names the boons it held and its longest streak.
 * Five clean waves in a row, each without a miss, earn the Unbroken title.
 * One draft in four gilds a boon, taken twice over and counted twice.
 * A boon that moves a number says on its button where the run's number goes.
 * Five pairs of boons add a bonus once a run; Momentum and Leech make Bloodtide.
 * The next wave can be taken down the weakest topic for half again the gold.
 * A stake on the next wave pays twice if it falls clean, is lost on a miss, and comes back on walking out.
 * 📖 Lore opens each wave on the weakest topic, and the first right answer on it strikes double.
 * Under every draft a folded book lists every boon, the held ones counted, and every pair.
 * 🎓 Tuition pays 8 gold for a right answer on a topic held under half.
 * The breather after each champion folds the rule for the weakest topic met.
 * The end card names what the run moved, each topic from its first wave to its last.
 * It says how close the wave that ended the run came to falling.
 * A drill on what the whole run lost sits beside the last wave's, and opens the Training Grounds on it.
 * Its way back in names the wave to beat.
 * Lore's button names the topic it would open on, and Tuition's how many topics it would pay on.
 * The end card says what Leech, Lore and Tuition came to over the run.
 * Momentum's button names the streak it would carry.
 */
'use strict';

const { sleep } = require('./harness');

// a right answer with every blow fixed, at the health given; what it healed
const right = async (t, hp, max) => {
  const r = await t.ev(([hp, max]) => {
    // a riddle with a right answer to press: if the last one was put away and
    // none stands yet, the next is asked before the health is set
    const rightOne = () => [...document.querySelectorAll('#choices .choice')].find(b => b.dataset.correct === '1' && !b.disabled);
    if (!rightOne()) { Battle.over = null; Battle.nextQuestion(); }
    // some riddles are worked rather than chosen, with no right button to press, and the
    // Arena can keep to such a topic: then set a plain chosen riddle in its place
    // A lesson rung or a rite can stand in the riddle's place too (a build rung shows a keypad and
    // no choices), so those are put away as the other fight suites do before a plain riddle is set
    if (!rightOne()) { Battle.lesson = null; Battle.rite = null; Battle.over = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.answered = false; Battle.renderStep(); }
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10; Combat.foeHit = () => 0;
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = max; Game.s.hp = hp; Battle.emax = 3000; Battle.ehp = 2000;
    try { const b = rightOne(); if (b) b.click(); else Battle.answer(null, Battle.step().a); }
    finally { Combat.strike = cs; Combat.foeHit = fh; }
    return { hp: Game.s.hp, max: Game.s.maxHp };
  }, [hp, max]);
  await sleep(1300);
  await t.ev(() => { const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
  await t.ev(() => Battle.nextQuestion && document.querySelectorAll('#choices .choice').length === 0 ? Battle.nextQuestion() : null);
  return r;
};

module.exports = {
  name: 'arenaboons',
  title: 'Boons that change how a run plays · Momentum carries the streak, Leech heals on a right answer',
  viewport: { width: 360, height: 760 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const took = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      const r = Mastery.rec('dot'); r.m = 0.6; r.seen = 8; r.c = 1; r.w = 1;
      Arena.start();
      const B = n => BOONS.find(b => b.nm === n);
      Arena.pending = [B('Momentum'), B('Whetstone'), B('Fury')]; Arena.take(0);
      Arena.pending = [B('Leech'), B('Whetstone'), B('Fury')]; Arena.take(0);
      Battle.beastLeft = 0; Battle.nextQuestion();
      return { taken: Arena.taken.join(), pairs: Arena.pairs.join(), keep: Arena.mods.keep, leech: Arena.mods.leech, wave: Arena.wave, mode: Battle.mode };
    });
    t.ok('both boons are taken and held for the run, and together make the Bloodtide pair', took.taken === 'Momentum,Leech' && took.pairs === 'Bloodtide' && took.keep === true && Math.abs(took.leech - .05) < 1e-9 && took.mode === 'arena', JSON.stringify(took));

    const line = await t.ev(() => { const e = document.getElementById('comboTxt'); return { text: e ? e.textContent : '', fits: !!e && e.getBoundingClientRect().right <= innerWidth + 1 }; });
    t.ok('the line under the fight shows the boons held by their marks', line.text.includes('  ·  🎁 🌊 🦇') && line.fits, JSON.stringify(line));
    let h = await right(t, 100, 200);
    t.ok('a right answer at half health heals 3% of maximum health, and 2% more with Bloodtide', h.hp === 110 && h.max === 200, JSON.stringify(h));
    h = await right(t, 199, 200);
    t.ok('one short of full heals only to full', h.hp === 200, JSON.stringify(h));
    h = await right(t, 200, 200);
    t.ok('at full it heals nothing', h.hp === 200, JSON.stringify(h));

    const card = await t.ev(() => {
      Battle.combo = 5; const odds = R.chance; R.chance = () => false;
      const bump = Bounty.bump; Bounty.bump = () => {};
      Game.s.hp = Game.s.maxHp; Arena.wave = 3;
      Arena.cleared(Battle.foe); R.chance = odds; Bounty.bump = bump;
      const e = document.getElementById('arenaBoons'), b = e && e.getBoundingClientRect();
      let held = 0; for (let i = 0; i < 40; i++) if (R.shuffle(ArenaBoon.offer(Arena.taken)).slice(0, 3).some(x => x.nm === 'Momentum')) held++;
      return { text: e ? e.innerText.trim() : null, fits: !!e && b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1,
        draft: (Arena.pending || []).map(x => x.nm), held, leechOffered: ArenaBoon.offer(Arena.taken).some(x => x.nm === 'Leech') };
    });
    t.ok('the cleared card names the boons taken and the streak Momentum carries, on a phone', card.text === '🎁 Your boons this run: 🌊 Momentum, 🦇 Leech · 🔗 🌙 Bloodtide · 🌊 a streak of 5 carries into the next wave' && card.fits && card.wide, JSON.stringify(card));
    t.ok('Momentum is not offered again once held, and Leech is', card.draft.length === 3 && !card.draft.includes('Momentum') && card.held === 0 && card.leechOffered, JSON.stringify(card));
    const next = await t.ev(() => { Arena.pending = null; Arena.nextWave(); return { combo: Battle.combo, wave: Arena.wave }; });
    t.ok('the next wave starts on the streak the last one ended on', next.combo === 5 && next.wave === 4, JSON.stringify(next));

    const plain = await t.ev(() => {
      Arena.start(); Battle.combo = 5; const odds = R.chance; R.chance = () => false;
      const bump = Bounty.bump; Bounty.bump = () => {};
      Arena.cleared(Battle.foe); R.chance = odds; Bounty.bump = bump;
      const said = !!document.getElementById('arenaBoons');
      Arena.nextWave();
      return { said, combo: Battle.combo, hp0: Game.s.hp };
    });
    t.ok('a run with no boons names none and starts each wave on no streak', !plain.said && plain.combo === 0, JSON.stringify(plain));
    h = await right(t, 100, 200);
    t.ok('and a right answer heals nothing without Leech', h.hp === 100, JSON.stringify(h));

    const re = await t.ev(() => {
      Arena.start(); Arena.wave = 3; const odds = R.chance; R.chance = () => false;
      const bump = Bounty.bump; Bounty.bump = () => {};
      Arena.cleared(Battle.foe); R.chance = odds; Bounty.bump = bump;
      const before = Arena.pending.map(b => b.nm), btn = document.getElementById('arenaReroll'), r = btn && btn.getBoundingClientRect();
      const fits = !!btn && r.right <= innerWidth + 1 && r.height >= 32;
      btn.click();
      const after = Arena.pending.map(b => b.nm), drawn = [...document.querySelectorAll('#arenaDraft b')].map(e => e.textContent);
      return { before, after, drawn, fits, gone: !document.getElementById('arenaReroll'), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('a draft can be drawn again once: three others, drawn on the card, on a phone', re.fits && re.wide && re.after.length === 3 && !re.after.some(n => re.before.includes(n)) && re.drawn.join() === re.after.join(), JSON.stringify(re));
    t.ok('and then the way is spent', re.gone, JSON.stringify(re));
    const glass = await t.ev(() => {
      const max0 = Game.s.maxHp, d0 = Arena.mods.dmg;
      Arena.pending = [BOONS.find(b => b.nm === 'Glass Edge')]; Arena.take(0);
      return { max0, max: Game.s.maxHp, hp: Game.s.hp, d0, d: Arena.mods.dmg, taken: Arena.taken.join(), again: !!document.getElementById('arenaReroll') };
    });
    t.ok('Glass Edge trades a fifth of maximum health for half again the blade', glass.max === Math.round(glass.max0 * .8) && glass.hp <= glass.max && Math.abs(glass.d - glass.d0 - .5) < 1e-9 && glass.taken === 'Glass Edge', JSON.stringify(glass));
    const fresh = await t.ev(() => { Arena.start(); return Arena.rerolled; });
    t.ok('a new run can draw again', fresh === false, String(fresh));

    const end = await t.ev(() => {
      Arena.start(); Arena.pending = [BOONS.find(b => b.nm === 'Leech')]; Arena.take(0);
      Battle.runBest = 4; Battle.combo = 0; Arena.ended(Battle.foe);
      const b = document.getElementById('arenaRunBoons'), k = document.getElementById('arenaRunStreak');
      return { boons: b ? b.innerText.trim() : null, streak: k ? k.innerText.trim() : null, fits: !!b && !!k && b.getBoundingClientRect().right <= innerWidth + 1 && k.getBoundingClientRect().right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok("a run's end card names the boons it held and its longest streak, on a phone", end.boons === '🎁 The run held: 🦇 Leech' && end.streak === '🔥 Longest streak this run: 4 right in a row' && end.fits && end.wide, JSON.stringify(end));

    // clean waves: five in a row, each without a miss, earn Unbroken; a wave with a miss starts the count over
    const clean = await t.ev(() => {
      Arena.start(); const odds = R.chance; R.chance = () => false;
      const bump = Bounty.bump; Bounty.bump = () => {}; const out = [];
      for (const m of [0, 0, 1, 0, 0, 0, 0, 0]) {
        Battle.missed = m; Arena.pending = null; Arena.cleared(Battle.foe);
        const e = document.getElementById('arenaClean');
        out.push({ text: e ? e.innerText.trim() : null, fits: !e || e.getBoundingClientRect().right <= innerWidth + 1, title: !!(Game.s.titles && Game.s.titles.unbroken) });
        Arena.pending = null; Arena.nextWave();
      }
      R.chance = odds; Bounty.bump = bump;
      return out;
    });
    t.ok('a clean wave says so, with how many more for Unbroken, on a phone', clean[0].text === '🎯 A clean wave, not one miss · 4 more for 🎯 Unbroken' && clean[1].text === '🎯 2 clean waves in a row · 3 more for 🎯 Unbroken' && clean.every(c => c.fits), JSON.stringify(clean));
    t.ok('a wave with a miss says nothing and starts the count over', clean[2].text === null && clean[3].text === '🎯 A clean wave, not one miss · 4 more for 🎯 Unbroken' && !clean[6].title, JSON.stringify(clean));
    t.ok('five in a row earn the Unbroken title, and the line then counts on', clean[7].text === '🎯 5 clean waves in a row' && clean[7].title, JSON.stringify(clean));

    // a golden boon: a gilded draft shows one boon twice over, and taking it counts it twice
    const gold = await t.ev(() => {
      const odds = R.chance, bump = Bounty.bump; R.chance = p => p === ArenaBoon.GOLD; Bounty.bump = () => {};   // only the gilding comes up
      Arena.start(); Arena.wave = 3; Battle.missed = 0; Arena.cleared(Battle.foe);
      const e = document.getElementById('arenaGolden'), i = (Arena.pending || []).findIndex(b => b.golden), b = Arena.pending && Arena.pending[i];
      const out = { n: (Arena.pending || []).filter(x => x.golden).length, text: e ? e.innerText.replace(/\s+/g, ' ').trim() : null, nm: b && b.nm, ds: b && b.ds,
        fits: !!e && e.getBoundingClientRect().right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      R.chance = odds;
      if (e) e.click();
      out.taken = (Arena.taken || []).slice(); out.wave = Arena.wave;
      Bounty.bump = bump;
      return out;
    });
    t.ok('a gilded draft shows one golden boon, twice over, on a phone', gold.n === 1 && gold.text && gold.text.includes('✨ Golden ' + gold.nm) && gold.text.includes('Twice over: ' + gold.ds) && gold.fits && gold.wide, JSON.stringify(gold));
    // each boon that moves a number says where it goes, off the run's own numbers
    const after = await t.ev(() => {
      Arena.start(); Arena.mods.dmg = 1.5; Arena.pending = ['Whetstone', 'Supplies', 'Bulwark'].map(n => BOONS.find(b => b.nm === n));
      document.getElementById('resultBody').innerHTML = Arena.draftHtml(Arena.pending); UI.go('s-result');
      const ls = [...document.querySelectorAll('#arenaDraft .arenaAfter')];
      return { lines: ls.map(e => e.innerText.trim()), fits: ls.every(e => e.getBoundingClientRect().right <= innerWidth + 1), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('each boon that moves a number says where it goes, from the run as it stands, on a phone', after.lines.join('|') === 'blade ×1.50 → ×1.75|defence +0 → +7' && after.fits && after.wide, JSON.stringify(after));
    // Momentum names the streak it would carry
    const mo = await t.ev(() => {
      Arena.start(); Arena.wave = 3; Arena.carry = 5; Arena.pending = ['Momentum', 'Whetstone', 'Supplies'].map(n => BOONS.find(b => b.nm === n));
      document.getElementById('resultBody').innerHTML = Arena.draftHtml(Arena.pending); UI.go('s-result');
      const ls = [...document.querySelectorAll('#arenaDraft .arenaFor')];
      return { lines: ls.map(e => e.innerText.trim()), fits: ls.every(e => e.getBoundingClientRect().right <= innerWidth + 1) };
    });
    t.ok("Momentum's button names the streak it would carry into the next wave, on a phone", mo.lines.join('|') === '🌊 your streak of 5 would carry into wave 4' && mo.fits, JSON.stringify(mo));
    // Lore and Tuition say what they would do for this knight in this Arena
    const forYou = await t.ev(() => {
      Arena.start(); Arena.pending = ['Lore', 'Tuition', 'Whetstone'].map(n => BOONS.find(b => b.nm === n));
      document.getElementById('resultBody').innerHTML = Arena.draftHtml(Arena.pending); UI.go('s-result');
      const ls = [...document.querySelectorAll('#arenaDraft .arenaFor')];
      const want = Arena.pending.map(b => ArenaBoon.forText(b)).filter(Boolean);
      return { lines: ls.map(e => e.innerText.trim()), want, road: Arena.roadTopic(), label: TOPIC_LABEL[Arena.roadTopic()], fits: ls.every(e => e.getBoundingClientRect().right <= innerWidth + 1), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok("Lore names the topic it would open on and Tuition how many of this Arena's topics it would pay on, on a phone", forYou.lines.join('|') === forYou.want.join('|') && forYou.lines.some(l => /^🎓 (\d+ of this Arena's \d+ topics are|none of this Arena's topics is) under half for you$/.test(l)) && (!forYou.road || forYou.lines[0] === `📖 it would open each wave on ${forYou.label}`) && forYou.fits && forYou.wide, JSON.stringify(forYou));
    t.ok('taking a golden boon counts it twice and starts the next wave', gold.taken.join() === [gold.nm, gold.nm].join() && gold.wave === 4, JSON.stringify(gold));

    // the hard road: the next wave down the weakest topic, two riddles in three, for half again the gold
    const road = await t.ev(() => {
      const odds = R.chance, bump = Bounty.bump; R.chance = p => p === Arena.ROAD_ODDS; Bounty.bump = () => {};
      const best = Game.s.arenaBest; Game.s.arenaBest = 99;
      const ks = Object.keys(TOPIC_LABEL).filter(k => k !== 'dot' && GEN[k]).slice(0, 1), weak = ks[0];
      Game.s.topicStats[weak] = { c: 0, w: 4, seen: 4 }; const r = Mastery.rec(weak); r.m = 0.1; r.seen = 4; r.c = 0; r.w = 4;
      Arena.start(); Arena.realm.pool = ['dot', weak]; Arena.pending = null; Battle.missed = 1; Arena.cleared(Battle.foe);
      const box = id => { const e = document.getElementById(id); return e ? { text: e.innerText.trim(), fits: e.getBoundingClientRect().right <= innerWidth + 1 } : null; };
      const out = { weak, label: TOPIC_LABEL[weak], w: Arena.ahead.w, offer: box('arenaRoad') };
      document.getElementById('arenaRoad').click();
      out.taken = box('arenaRoaded'); out.button = !!document.getElementById('arenaRoad');
      Arena.pending = null; Arena.nextWave();
      const keys = []; for (let i = 0; i < 4; i++) { Battle.redo = null; Battle.nextQuestion(); keys.push(Battle.cur.key); }
      out.keys = keys;
      const pay = Math.round(Battle.foe.gold * Arena.mods.gold * (Battle.foe.elite ? Arena.ELITE_PAY : 1) * 1.5);
      const g0 = Game.s.gold; Battle.missed = 1; Arena.cleared(Battle.foe);
      out.paid = Game.s.gold - g0 - pay; out.line = box('arenaRoadPaid'); out.left = Arena.road;
      R.chance = odds; Bounty.bump = bump; Game.s.arenaBest = best;
      Arena.pending = null; Arena.nextWave();
      return out;
    });
    t.ok('the card offers the next wave down the weakest topic, named, on a phone', road.offer && road.offer.text === `🧭 Take wave ${road.w} down your weakest topic, ${road.label} · +50% gold` && road.offer.fits, JSON.stringify(road));
    t.ok('taking it says so in its place', road.taken && road.taken.text === `🧭 Wave ${road.w} keeps to ${road.label}: two riddles in three, for half again the gold` && !road.button, JSON.stringify(road));
    t.ok('the wave keeps to that topic', road.keys.length === 4 && road.keys.every(k => k === road.weak), JSON.stringify(road.keys));
    t.ok('and pays half again the gold, said on its card', road.paid === 0 && road.line && road.line.text === '🧭 The hard road paid half again the gold' && road.left === null, JSON.stringify(road));

    // the boon book: folded under the draft, every boon and pair, fitting a phone
    const book = await t.ev(() => {
      const odds = R.chance; R.chance = () => false; const bump = Bounty.bump; Bounty.bump = () => {};
      Arena.start(); Arena.taken = ['Whetstone']; Arena.wave = 3; Battle.missed = 0; Arena.cleared(Battle.foe);
      const e = document.getElementById('arenaBook'), closed = e && !e.open;
      if (e) e.open = true;
      const out = { found: !!e, closed, boons: e ? e.querySelectorAll('[data-boon]').length : 0, pairs: e ? e.querySelectorAll('[data-pair]').length : 0, all: BOONS.length,
        held: e ? e.querySelector('[data-boon="Whetstone"]').innerText.trim() : '', wide: document.documentElement.scrollWidth <= innerWidth + 1,
        fits: e ? e.getBoundingClientRect().right <= innerWidth + 1 : false, drawn: [...document.querySelectorAll('#arenaDraft b')].length };
      R.chance = odds; Bounty.bump = bump; Arena.pending = null;
      return out;
    });
    t.ok('under the draft, a folded book lists every boon and the five pairs, on a phone', book.found && book.closed && book.boons === book.all && book.pairs === 5 && book.held.startsWith('⚔️ Whetstone held:') && book.wide && book.fits && book.drawn === 3, JSON.stringify(book));

    // a breather's study: a champion wave's card folds the rule for the weakest topic met; other waves do not
    const study = await t.ev(() => {
      const odds = R.chance; R.chance = () => false; const bump = Bounty.bump; Bounty.bump = () => {}; const kept = Battle.learned;
      const ks = Object.keys(TOPIC_LABEL).filter(k => k !== 'dot' && GEN[k] && FellRule.of(k)).slice(0, 1), weak = ks[0];
      Game.s.topicStats[weak] = { c: 0, w: 4, seen: 4 }; const r = Mastery.rec(weak); r.m = 0.1; r.seen = 4; r.c = 0; r.w = 4;
      const read = () => { const e = document.querySelector('#resultBody #arenaStudy'); return e ? { k: e.dataset.k, open: e.open, sum: e.querySelector('summary').innerText.trim(), fits: e.getBoundingClientRect().right <= innerWidth + 1 } : null; };
      Arena.start(); Arena.realm.pool = ['dot', weak]; Arena.wave = 5; Arena.pending = null; Battle.missed = 0; Battle.learned = {}; Arena.cleared(Battle.foe);
      const five = read(), top = Arena.roadTopic();
      Arena.pending = null; Arena.nextWave(); Battle.learned = {}; Arena.cleared(Battle.foe);
      const six = read();
      Battle.learned = kept; R.chance = odds; Bounty.bump = bump; Arena.pending = null;
      return { five, six, weak, top, label: TOPIC_LABEL[weak] };
    });
    t.ok('the breather after a champion folds the rule for the weakest topic met, closed, on a phone', study.five && study.top === study.weak && study.five.k === study.weak && !study.five.open && study.five.sum === `📜 A breather: the rule for ${study.label}, your weakest here` && study.five.fits, JSON.stringify(study));
    t.ok('and a wave with no breather folds none', study.six === null, JSON.stringify(study));

    // Tuition: a right answer on a topic held under half pays 8 gold into the run; on a topic held well, nothing
    const tuit = [];
    for (const weak of [true, false]) {
      await t.ev(w => {
        Arena.start(); BOONS.find(b => b.nm === 'Tuition').go(); Arena.pending = null; Arena.nextWave();
        const k = Battle.cur.key; Game.s.topicStats[k] = Object.assign(Game.s.topicStats[k] || {}, { seen: 6, c: w ? 0 : 6, w: w ? 6 : 0, last: Game.s.qCount });
        const r = Mastery.rec(k); r.m = w ? 0.1 : 0.95; r.seen = 6; window.__e0 = Arena.earned; window.__g0 = Game.s.gold;
      }, weak);
      await right(t, 50, 100);
      tuit.push(await t.ev(() => ({ earned: Arena.earned - window.__e0, gold: Game.s.gold - window.__g0 })));
    }
    t.ok('with Tuition held, a right answer on a topic held under half pays 8 gold into the run', tuit[0].earned === 8 && tuit[0].gold >= 8, JSON.stringify(tuit));
    t.ok('and one on a topic held well pays nothing extra', tuit[1].earned === 0, JSON.stringify(tuit));
    await t.ev(() => { Arena.mods.tuition = 0; });

    // Lore: each wave opens on the weakest topic, and the first right answer on it strikes double
    const lore = await t.ev(() => {
      const odds = R.chance, bump = Bounty.bump; R.chance = () => false; Bounty.bump = () => {};
      const ks = Object.keys(TOPIC_LABEL).filter(k => k !== 'dot' && GEN[k]).slice(0, 1), weak = ks[0];
      Game.s.topicStats[weak] = { c: 0, w: 4, seen: 4 }; const r = Mastery.rec(weak); r.m = 0.1; r.seen = 4; r.c = 0; r.w = 4;
      Game.s.topicStats.dot = Game.s.topicStats.dot || { c: 4, w: 0, seen: 4 }; Game.s.topicStats.dot.seen = Math.max(4, Game.s.topicStats.dot.seen || 0);
      Arena.start(); Arena.realm.pool = ['dot', weak]; BOONS.find(b => b.nm === 'Lore').go(); Arena.pending = null; Arena.nextWave();
      const chip = document.querySelector('#qtopic .rev.lore');
      const out = { weak, key: Battle.cur.key, live: !!(Battle.lore && Battle.lore.live), held: Arena.mods.lore, chip: chip ? chip.textContent.trim() : null, bonus: ArenaBoon.loreBonus({ cur: { key: weak }, lore: { key: weak, live: true } }) };
      R.chance = odds; Bounty.bump = bump;
      return out;
    });
    t.ok('with Lore held, a wave opens on the weakest topic, its riddle marked Lore ×2', lore.held === true && lore.key === lore.weak && lore.live && lore.bonus === 2 && lore.chip === '📖 Lore ×2', JSON.stringify(lore));
    await right(t, 50, 100);
    const loreAfter = await t.ev(() => ({ lore: Battle.lore, keyNow: Battle.cur && Battle.cur.key, chip: !!document.querySelector('#qtopic .rev.lore') }));
    t.ok('and the first right answer on it spends the double strike', loreAfter.lore && loreAfter.lore.live === false && loreAfter.lore.said === true && !loreAfter.chip, JSON.stringify(loreAfter));
    await t.ev(() => { Arena.mods.lore = false; Battle.lore = null; });

    // a stake on a clean wave: offered on the card from the run's winnings, paid twice on a clean wave, lost on a miss, given back on walking out
    const stake = await t.ev(() => {
      const odds = R.chance; R.chance = () => false; const bump = Bounty.bump; Bounty.bump = () => {};
      const pay = () => Math.round(Battle.foe.gold * Arena.mods.gold * (Battle.foe.elite ? Arena.ELITE_PAY : 1));
      const box = id => { const e = document.getElementById(id); return e ? { text: e.innerText.trim(), fits: e.getBoundingClientRect().right <= innerWidth + 1 } : null; };
      const out = {};
      for (const clean of [true, false]) {
        Arena.start(); Arena.pending = null; Battle.missed = 0; Arena.earned = 100; Game.s.gold = 300;
        Arena.cleared(Battle.foe);
        const w = Arena.ahead.w, n = Arena.stakeFor(w), offer = box('arenaStake'), pre = Game.s.gold;
        document.getElementById('arenaStake').click();
        const placed = { took: pre - Game.s.gold, staked: box('arenaStaked'), button: !!document.getElementById('arenaStake') };
        Arena.pending = null; Arena.nextWave(); Battle.missed = clean ? 0 : 1;
        const g0 = Game.s.gold; Arena.cleared(Battle.foe);
        out[clean ? 'won' : 'lost'] = { w, n, offer, placed, line: box(clean ? 'arenaStakeWon' : 'arenaStakeLost'), paid: Game.s.gold - g0 - pay(), left: Arena.stake };
        Arena.pending = null; Arena.nextWave();
      }
      Arena.start(); Arena.pending = null; Battle.missed = 0; Arena.earned = 100; Game.s.gold = 300; Arena.cleared(Battle.foe);
      const before = Game.s.gold; Arena.placeStake(); const mid = Game.s.gold; Arena.retire();
      out.retired = { before, mid, after: Game.s.gold, left: Arena.stake };
      R.chance = odds; Bounty.bump = bump;
      return out;
    });
    const sw = stake.won, sl = stake.lost;
    t.ok('the card offers a stake of five gold a wave, paying twice, on a phone', sw.offer && sw.offer.text === `🎲 Stake ${sw.n} gold on a clean wave ${sw.w} · pays ${2 * sw.n}` && sw.n === 5 * sw.w && sw.offer.fits, JSON.stringify(sw));
    t.ok('pressing it takes the gold and says the stake in its place', sw.placed.took === sw.n && sw.placed.staked && sw.placed.staked.text === `🎲 Staked ${sw.n} gold: a clean wave ${sw.w} pays ${2 * sw.n}` && !sw.placed.button, JSON.stringify(sw.placed));
    t.ok('a clean wave pays the stake back twice', sw.line && sw.line.text === `🎲 Your stake won: a clean wave pays +${2 * sw.n} gold` && sw.paid === 2 * sw.n && sw.left === null && sw.line.fits, JSON.stringify(sw));
    t.ok('a wave with a miss keeps the stake', sl.line && sl.line.text === `🎲 Your stake of ${sl.n} gold is lost: the wave had a miss` && sl.paid === 0 && sl.left === null && sl.line.fits, JSON.stringify(sl));
    t.ok('walking out gives a stake back', stake.retired.mid < stake.retired.before && stake.retired.after === stake.retired.before && stake.retired.left === null, JSON.stringify(stake.retired));

    // the rule after a slip: a wave cleared with a topic falling folds its rule, closed; a wave with nothing falling folds none
    const slip = await t.ev(() => {
      const odds = R.chance; R.chance = () => false; const bump = Bounty.bump; Bounty.bump = () => {}; const kept = Battle.learned;
      const read = () => { const e = document.querySelector('#resultBody #winRule'); return e ? { k: e.dataset.k, open: e.open, sum: e.querySelector('summary').innerText.trim(), fits: e.getBoundingClientRect().right <= innerWidth + 1 } : null; };
      Arena.start(); Arena.pending = null; Battle.missed = 1; Battle.learned = { dot: { from: .6, to: .4 }, mag: { from: .5, to: .7 } }; Arena.cleared(Battle.foe);
      const fell = read();
      Arena.pending = null; Arena.nextWave(); Battle.missed = 0; Battle.learned = { mag: { from: .5, to: .7 } }; Arena.cleared(Battle.foe);
      const none = read();
      Battle.learned = kept; R.chance = odds; Bounty.bump = bump;
      return { fell, none, label: TOPIC_LABEL.dot };
    });
    t.ok('a wave cleared with a slip folds the rule for the topic that fell, closed, on a phone', slip.fell && slip.fell.k === 'dot' && !slip.fell.open && slip.fell.sum === `📜 The rule for ${slip.label}, while the slip is fresh` && slip.fell.fits, JSON.stringify(slip));
    t.ok('a wave where nothing fell folds no rule', slip.none === null, JSON.stringify(slip));

    // what the run taught: two waves, then the end card names each topic that moved, from its first wave to its last
    const taught = await t.ev(() => {
      const odds = R.chance; R.chance = () => false; const bump = Bounty.bump; Bounty.bump = () => {}; const kept = Battle.learned;
      Arena.start(); Arena.pending = null; Battle.missed = 0; Battle.learned = { dot: { from: .4, to: .5 }, mag: { from: .7, to: .6 } }; Arena.cleared(Battle.foe);
      Arena.pending = null; Arena.nextWave(); Battle.learned = { dot: { from: .5, to: .65 } };
      const hp0 = Battle.ehp, max0 = Battle.emax; Battle.ehp = 20; Battle.emax = 400;
      ArenaBoon.tally('leech', 12); ArenaBoon.tally('lore', 1); ArenaBoon.tally('lore', 1);
      Battle.runBest = 3; Battle.combo = 0; Arena.ended(Battle.foe);
      Battle.ehp = hp0; Battle.emax = max0;
      const c = document.getElementById('fellClose'), close = c ? { text: c.innerText.trim(), fits: c.getBoundingClientRect().right <= innerWidth + 1 } : null;
      const lg = document.getElementById('arenaLedger'), ledger = lg ? { text: lg.innerText.trim(), fits: lg.getBoundingClientRect().right <= innerWidth + 1 } : null;
      const ag = document.getElementById('arenaAgain'), again = ag ? { text: ag.innerText.trim(), best: Game.s.arenaBest, fits: ag.getBoundingClientRect().right <= innerWidth + 1 } : null;
      const rd = document.getElementById('arenaRunDrill'), drill = rd ? { text: rd.innerText.trim(), fits: rd.getBoundingClientRect().right <= innerWidth + 1, last: !!document.getElementById('arenaDrill') } : null;
      const e = document.getElementById('arenaTaught');
      const out = e ? { text: e.innerText.trim(), keys: [...e.querySelectorAll('[data-k]')].map(x => x.dataset.k).join(), fits: e.getBoundingClientRect().right <= innerWidth + 1 } : null;
      Battle.learned = kept; R.chance = odds; Bounty.bump = bump;
      if (rd) { rd.click(); drill.pool = (Train.pool || []).join(); drill.title = Train.title; drill.screen = (document.querySelector('.screen.on') || {}).id; }
      return { out, close, drill, again, ledger, nm: Battle.foe && Battle.foe.nm, dot: TOPIC_LABEL.dot, mag: TOPIC_LABEL.mag, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok("a run's end card names what the run moved, first wave to last, on a phone", taught.out && taught.out.keys === 'dot,mag' && taught.out.text === `📚 This run moved: ${taught.dot} 40% → 65%, ${taught.mag} 70% → 60%` && taught.out.fits && taught.wide, JSON.stringify(taught));
    t.ok('and offers a drill on what the whole run lost, beyond the last wave, which opens the Training Grounds on it', taught.drill && taught.drill.text === `📉 Drill what the run lost · ${taught.mag}` && !taught.drill.last && taught.drill.fits && taught.drill.pool === 'mag' && taught.drill.title === 'What the run lost' && taught.drill.screen === 's-train', JSON.stringify(taught));
    t.ok('and says what the boons did through the run, on a phone', taught.ledger && taught.ledger.text === '📒 What the boons did: 🦇 Leech healed 12 · 📖 Lore struck double 2 times' && taught.ledger.fits, JSON.stringify(taught));
    t.ok('and its way back in names the wave to beat, on a phone', taught.again && (taught.again.best > 0 ? taught.again.text === `↻ Enter again · 🏅 clear wave ${taught.again.best + 1} for a new best` : taught.again.text === '↻ Enter again') && taught.again.fits, JSON.stringify(taught));
    t.ok('and says how close the wave that ended it came to falling, on a phone', taught.close && taught.close.text.startsWith(`So close: ${taught.nm} had only ❤️ 20 of 400 left.`) && taught.close.fits, JSON.stringify(taught));

    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; Arena.active = false; Arena.ahead = null; Game.s.arenaBest = 0; Game.s.gold = 0; Game.s.maxHp = Game.maxHp(); Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
    await t.ev(() => { delete Game.s.titles.unbroken; Game.save(); });
  }
};
