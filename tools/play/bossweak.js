/* The champion's weak point.
 *
 * A campaign victory says how many fights stand between the next one and the
 * realm's boss. These checks win real fights on a phone and read, under that
 * line, the topic the boss cannot stand and the knight's mastery of it; raise
 * the mastery and the number follows; Practise it starts a drill of that
 * topic; with the boss itself next, nothing is said. Nothing new is saved.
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

const weak = (t) => t.ev(() => {
  const e = document.getElementById('bossWeak'), tb = document.getElementById('toBoss'), go = document.getElementById('bossWeakGo');
  return { text: e ? e.textContent.trim() : null, k: e ? e.dataset.k : null, pct: e ? +e.dataset.pct : null,
    under: !!(e && tb && tb.compareDocumentPosition(e) & 4), go: !!go,
    fits: !!e && e.getBoundingClientRect().right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'bossweak',
  title: 'The champion\'s weak point · a victory names the topic the realm\'s boss cannot stand, your mastery of it, and a drill',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Odo');
    await t.ev(() => UI.go('s-map'));
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const foes = await t.ev(() => REALMS[0].foes.map(f => ({ nm: f.nm, boss: !!f.boss })));
    const n = foes.length, boss = foes[n - 1];
    const k = await t.ev(nm => Weak.OF[nm], boss.nm), label = await t.ev(k => TOPIC_LABEL[k], k);
    await t.ev(() => { WarPath.n = 0; });

    await win(t, 0, []);
    let w = await weak(t);
    const pct0 = await t.ev(k => Math.round(Mastery.eff(k) * 100), k);
    t.ok('under the champion ahead, the topic it cannot stand and your mastery of it', boss.boss && w.k === k && w.under && w.go
      && w.text.startsWith(`🎯 ${boss.nm} cannot stand ${label}: you are at ${pct0}%`) && w.pct === pct0, JSON.stringify([w, pct0]));
    t.ok('it fits the phone', w.fits, JSON.stringify(w));

    await t.ev(k => { Game.s.topicStats[k] = Object.assign(Game.s.topicStats[k] || { c: 0, w: 0 }, { m: 0.62, seen: 9, last: Game.s.qCount, t: Date.now() }); }, k);
    await win(t, 0, []);
    w = await weak(t);
    const pct1 = await t.ev(k => Math.round(Mastery.eff(k) * 100), k);
    t.ok('raise the mastery and the number follows', pct1 > pct0 && w.pct === pct1 && w.text.includes(`you are at ${pct1}%`), JSON.stringify([w, pct0, pct1]));

    const drill = await t.ev(() => { document.getElementById('bossWeakGo').click(); return { screen: document.querySelector('.screen.on').id }; });
    await new Promise(r => setTimeout(r, 600));
    const on = await t.ev(() => ({ screen: document.querySelector('.screen.on').id, pool: Train.pool, mode: Train.mode }));
    t.ok('Practise it starts a drill of that topic', on.screen !== 's-result' && on.mode === k && JSON.stringify(on.pool) === JSON.stringify([k]), JSON.stringify([drill, on]));

    await t.ev(() => { try { Battle.flee(); } catch (e) {} UI.go('s-map'); });
    await win(t, n - 2, [...Array(n - 2).keys()]);
    w = await weak(t);
    t.ok('with the boss itself next, nothing is said', w.text === null, JSON.stringify(w));

    await t.ev(k => { delete Game.s.topicStats[k]; }, k);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => UI.go('s-title'));
  }
};
