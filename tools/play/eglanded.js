'use strict';

const ask = (t, key, right) => t.ev(([key, right]) => {
  Battle.answered = false; Battle.shownWork = false;
  Battle.charge = 0; Battle.slamNext = false;
  Battle.nextQuestion();
  Battle.lesson = null; Battle.rite = null;
  Battle.cur = buildQuestion(key, 1);
  Battle.renderStep();
  Game.s.hp = Game.s.maxHp;
  Battle.unassisted = false; Battle.perfect = false; Battle.finisher = null; Battle.diceUp = false; Battle.nudged = false;
  Battle.answer(null, right ? (Battle.step ? Battle.step() : Battle.cur).a : '✗');
  const e = document.getElementById('explain'), r = e.querySelector('.cxinline'), eg = document.getElementById('ruleEg');
  return { rule: r ? r.innerText : null, eg: eg ? eg.innerText : null, inRule: !!(eg && eg.closest('.cxinline')),
    right: e.getBoundingClientRect().right, vw: innerWidth, sw: document.documentElement.scrollWidth };
}, [key, !!right]);
const miss = (t, key) => ask(t, key, false);
const start = t => t.ev(() => {
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, 0); Elite.CHANCE = o;
  Game.s.maxHp = Game.s.hp = 99999; Battle.ehp = Battle.emax = 99999;
  return true;
});

module.exports = {
  name: 'eglanded',
  eglanded: true,
  title: 'The example, landed · a right answer after a worked example is kept by topic and told',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { window.__toasts = []; const o = UI.toast; window.__toast = o; UI.toast = function (m) { window.__toasts.push(m); return o.apply(this, arguments); }; });
    const [k1, k2] = await t.ev(() => REALMS[0].pool.filter(k => { const q = buildQuestion(k, 1); return q.codex && q.codex.eg; }).slice(0, 2));
    const landed = () => t.ev(() => JSON.stringify([Game.s.egLanded || null, Game.s.egLandedN || 0]));
    await start(t);
    await miss(t, k1);
    await ask(t, k1, true);
    t.eq('a right answer after the rule alone lands no example', await landed(), '[null,0]');
    await miss(t, k1);
    const b = await miss(t, k1);
    t.ok('the worked example shows, with nothing yet said of it helping', b.eg !== null && !/helped/.test(b.eg), JSON.stringify(b));
    await ask(t, k2, true);
    t.eq('a right answer on another topic does not land it', await landed(), '[null,0]');
    await ask(t, k1, true);
    t.eq('the next right answer on its topic lands it, kept by topic', await landed(), JSON.stringify([{ [k1]: 1 }, 1]));
    t.ok('and a toast says so', await t.ev(() => window.__toasts.some(m => m.startsWith('💡 The worked example landed:') && m.includes('🪙 2'))), JSON.stringify(await t.ev(() => window.__toasts)));
    const c = await miss(t, k1);
    t.ok('the next worked example says examples have helped once', (c.eg || '').includes('examples have helped you once on this'), JSON.stringify(c));
    t.ok('and fits a 320px phone', c.sw <= c.vw && c.right <= c.vw + 0.5, JSON.stringify(c));
    await ask(t, k1, true);
    t.eq('landing again counts on', await landed(), JSON.stringify([{ [k1]: 2 }, 2]));
    t.ok('and the toast says how many times now', await t.ev(() => window.__toasts.some(m => m.includes('right after it, 2 times now'))), JSON.stringify(await t.ev(() => window.__toasts)));
    await t.ev(() => { Battle.flee(); UI.toast = window.__toast; UI.go('s-title'); });
  },
};
