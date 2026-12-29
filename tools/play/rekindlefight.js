/* Brought back in a fight.
 *
 * Only the yard paid for bringing a fading topic back. Now a right answer in
 * a fight that brings one back pays the same 🪙 10, said at once and listed on
 * the victory card; a miss pays nothing. These checks fight the first foe on a
 * phone with one topic made to fade.
 */
'use strict';

const answer = (t, right, k) => t.ev(([right, k]) => {
  Battle.answered = false; Battle.shownWork = false; Battle.lesson = null; Battle.rite = null;
  Battle.cur = buildQuestion(k, 1); Battle.renderStep();
  const g0 = Game.s.gold;
  Battle.answer(null, right ? Battle.step().a : '__wrong__');
  return { gold: Game.s.gold - g0, toasts: window.__toasts.slice(), list: (Battle.rekindled || []).slice(), fading: Mastery.fading().includes(k) };
}, [right, k]);

module.exports = {
  name: 'rekindlefight',
  title: 'Rekindle · a fading topic brought back in a fight pays as the yard does',
  viewport: { width: 390, height: 844 },
  rekindlefight: true,
  async run(t) {
    await t.newKnight('Ash');
    const k = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const odds = Elite.CHANCE; Elite.CHANCE = 0;
      const k = REALMS[0].pool[0], k2 = REALMS[0].pool[1];
      for (const x of [k, k2]) Game.s.topicStats[x] = { c: 5, w: 0, m: 0.9, seen: 5, last: 0, t: Date.now() - 40 * 864e5 };
      window.__toasts = [];
      const u = UI.toast; UI.toast = function (m) { window.__toasts.push(m); return u.apply(this, arguments); };
      Battle.begin(0, 0); Elite.CHANCE = odds;
      Game.s.maxHp = Game.s.hp = 99999; Battle.ehp = Battle.emax = 99999;
      return { k, k2, fading: Mastery.fading().includes(k) && Mastery.fading().includes(k2), label: TOPIC_LABEL[k] };
    });
    t.ok('two topics are fading as the fight begins', k.fading, JSON.stringify(k));
    const miss = await answer(t, false, k.k2);
    t.ok('a miss on one pays nothing and brings nothing back', miss.gold === 0 && !miss.list.length && !miss.toasts.some(m => /is back/.test(m)), JSON.stringify(miss));
    const hit = await answer(t, true, k.k);
    t.ok('a right answer brings it back and pays 🪙 10, said at once', hit.list.join() === k.k && !hit.fading && hit.gold >= 10 && hit.toasts.some(m => m === `⟳ ${k.label} is back, brought back in the fight. 🪙 +10` || m === `⟳ ${k.label} is back, brought back in the fight. 🪙 +10. Nothing is fading now.`), JSON.stringify(hit));
    const line = await t.ev(() => Rekindle.fightLine(Battle));
    t.ok('and the victory card will list it', line.includes(`⟳ Brought back in this fight: ${k.label}, 🪙 +10.`), line);
  }
};
