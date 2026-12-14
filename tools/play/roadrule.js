/* The rule off the road.
 *
 * A wayfarer's question or a dicer's throw missed shows the topic's rule
 * under the answer, with its worked example; one answered right shows
 * neither. These checks win real fights and answer real questions on a
 * phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

// a fourth victory of a sitting, with a wayfarer sure to meet it and both meetings on a topic with a worked example
const win = async (t) => {
  await t.ev(() => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Elite.force = null;
    const e = Elite.CHANCE; Elite.CHANCE = 0;
    Battle.begin(0, 0);
    Elite.CHANCE = e;
    Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
    Battle.beastLeft = 0; Battle.wardUp = false;
    Satchel.n = 0; Boon.open = false; Boon.held = null;
    Sitting.wins = 3; Dicer.played = 0; Road.open = true;
    window.__wc = Wayfarer.CHANCE; Wayfarer.CHANCE = 1;
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = 1;
    // a first fight may open as a ladder; answer a plain question
    Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(1200);
  await t.ev(() => { Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let j = 0; j < 30 && await t.screen() !== 's-result'; j++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
  return t.ev(() => {
    Wayfarer.CHANCE = window.__wc;
    const k = REALMS[0].pool.find(k => { const q = buildQuestion(k, 1); return q.codex && q.codex.rule && q.codex.eg; });
    if (Dicer.cur && k) Dicer.cur.key = k;
    if (Wayfarer.cur && k) Wayfarer.cur.key = k;
    return { dicer: !!document.getElementById('dicerGo'), way: !!document.getElementById('wayGo'), k };
  });
};
// ask, then answer right or wrong; what the meeting says after
const meet = async (t, id, right) => {
  const want = await t.ev(([id, right]) => {
    document.getElementById(id === 'dicer' ? 'dicerGo' : 'wayGo').click();
    const M = id === 'dicer' ? Dicer : Wayfarer, c = M.q && M.q.codex;
    const plain = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.innerText.trim().slice(0, 24); };
    const b = [...document.querySelectorAll(`#${id}Choices .choice`)].find(x => (x.dataset.correct === '1') === right);
    b.click();
    return c ? { rule: plain(c.rule), eg: plain(c.eg) } : null;
  }, [id, right]);
  await sleep(400);
  return t.ev(([id, want]) => {
    const $ = x => document.getElementById(x), out = $(id === 'dicer' ? 'dicerDone' : 'wayDone'), r = $(id + 'Rule'), e = $(id + 'Eg');
    const txt = out ? out.innerText : '';
    return { want, out: txt, rule: r ? r.innerText : null, eg: e ? e.innerText : null,
      // the label is drawn in capitals, and innerText reads it as drawn
      under: !!r && txt.indexOf('The answer was') >= 0 && txt.indexOf('The answer was') < txt.toLowerCase().indexOf('the rule'),
      fits: $('resultBody').scrollWidth <= innerWidth + 1 && (!r || r.getBoundingClientRect().right <= innerWidth + 1) };
  }, [id, want]);
};

module.exports = {
  name: 'roadrule',
  title: 'The rule off the road · a missed wayfarer\'s question or dicer\'s throw shows the topic\'s rule',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
      Campfire.slips = []; Game.s.cleared['0:0'] = 'A';
    });
    // misses
    let c = await win(t);
    t.ok('a fourth victory meets a dicer and a wayfarer, on a topic with a worked example', c.dicer && c.way && !!c.k, JSON.stringify(c));
    for (const id of ['dicer', 'way']) {
      const r = await meet(t, id, false);
      t.ok(`a missed ${id} question shows the answer`, r.out.includes('The answer was'), JSON.stringify(r));
      t.ok(`and the topic's rule under it`, !!r.rule && r.rule.toLowerCase().includes('the rule') && !!r.want && r.rule.includes(r.want.rule) && r.under, JSON.stringify(r));
      t.ok(`with its worked example`, !!r.eg && r.eg.toLowerCase().includes('a worked example') && r.eg.includes(r.want.eg), JSON.stringify(r));
      t.ok(`inside a 360px phone`, r.fits, JSON.stringify(r));
    }
    // right answers
    c = await win(t);
    for (const id of ['dicer', 'way']) {
      const r = await meet(t, id, true);
      t.ok(`a ${id} question answered right shows no rule`, !r.out.includes('The answer was') && r.rule === null && r.eg === null, JSON.stringify(r));
    }
    await t.ev(() => { Battle.flee(); Sitting.wins = 0; Road.open = false; [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
