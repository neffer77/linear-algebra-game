'use strict';

const answer = (t, right, k) => t.ev(([right, k]) => {
  Battle.answered = false; Battle.shownWork = false; Battle.lesson = null; Battle.rite = null;
  Battle.cur = buildQuestion(k, 1); Battle.renderStep();
  const g0 = Game.s.gold;
  Battle.answer(null, right ? Battle.step().a : '__wrong__');
  return { gold: Game.s.gold - g0, toasts: window.__toasts.slice(), list: (Battle.rekindled || []).slice(), fading: Mastery.fading().includes(k) };
}, [right, k]);

const fade = (t, ks) => t.ev(ks => { for (const x of ks) Game.s.topicStats[x] = { c: 5, w: 0, m: 0.9, seen: 5, last: 0, t: Date.now() - 40 * 864e5 }; return ks.every(x => Mastery.fading().includes(x)); }, ks);

module.exports = {
  name: 'rekindlekept',
  rekkept: true,
  rekindlefight: true,
  title: 'Brought back, kept · each fading topic brought back is counted by topic, the third pays more',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ash');
    const k = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__toasts = [];
      const u = UI.toast; UI.toast = function (m) { window.__toasts.push(m); return u.apply(this, arguments); };
      Battle.begin(0, 0); Elite.CHANCE = odds;
      Game.s.maxHp = Game.s.hp = 99999; Battle.ehp = Battle.emax = 99999;
      return { k: REALMS[0].pool[0], k2: REALMS[0].pool[1], label: TOPIC_LABEL[REALMS[0].pool[0]] };
    });
    t.ok('two topics fade', await fade(t, [k.k, k.k2]));
    let hit = await answer(t, true, k.k);
    t.ok('the first time back says no count', hit.toasts.some(m => m.startsWith(`⟳ ${k.label} is back`) && !/times now/.test(m)), JSON.stringify(hit.toasts));
    t.eq('and is kept by topic', await t.ev(k => JSON.stringify([(Game.s.rekBy || {})[k], Game.s.rekN]), k.k), '[1,1]');
    await fade(t, [k.k]);
    const tome = await t.ev(() => Rekindle.tome(Mastery.fading()));
    t.ok('the Tome marks it brought back before', tome.includes(`${k.label} (back once before)`), tome);
    await t.ev(() => { window.__toasts = []; });
    hit = await answer(t, true, k.k);
    t.ok('the second time back counts it', hit.toasts.some(m => m.includes(`${k.label} is back`) && m.includes('· back 2 times now')), JSON.stringify(hit.toasts));
    await fade(t, [k.k]);
    await t.ev(() => { window.__toasts = []; });
    hit = await answer(t, true, k.k);
    t.ok('the third time pays 🪙 10 more', hit.gold >= 20 && hit.toasts.some(m => m.includes('· back 3 times now, 🪙 10 more')), JSON.stringify(hit));
    t.eq('three kept', await t.ev(k => (Game.s.rekBy || {})[k], k.k), 3);
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
  }
};
