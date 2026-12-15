/* Knight skills, kept.
 *
 * Every riddle in a fight ends in a knight skill, a strike that plays its
 * working out, and the Tome now keeps them: one folded line counts the skills
 * learned, and inside, strand by strand, each topic shows its skill, locked
 * until the topic has been met and played again on a fresh riddle at a tap.
 * These checks read the Tome on a phone as a fresh knight, meet the power rule,
 * open the list, play the Exponent Strike under its row to the end, and see
 * that its final blow flies at no foe off screen, then strike it true four
 * times to see it seasoned, then win a fight on topics never met to see the
 * victory card name the skills it taught. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  const d = document.getElementById('skillBook');
  const rows = d ? [...d.querySelectorAll('.skBookRow')] : [];
  const vis = el => !!el && !el.closest('details:not([open])') && el.getBoundingClientRect().height > 0;
  return { here: !!d, open: d ? d.open : null, summary: d ? d.querySelector('summary').innerText : '',
    rows: rows.length, locked: rows.filter(r => r.classList.contains('locked')).length, buttons: d ? d.querySelectorAll('button.skBookRow').length : 0,
    shown: rows.filter(vis).length, strands: d ? d.querySelectorAll('.skBookStrand').length : 0,
    all: SkillBook.tally().all, got: SkillBook.tally().got, topics: Object.keys(GEN).length,
    beforeFold: !!(d && document.getElementById('tomeAll') && (d.compareDocumentPosition(document.getElementById('tomeAll')) & Node.DOCUMENT_POSITION_FOLLOWING)),
    wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

/* A real fight, won in three answers on a phone, as the ballad's checks win one. */
const fight = t => t.ev(() => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const odds = Elite.CHANCE; Elite.CHANCE = 0;
  WarPath.n = 0;
  Battle.begin(0, 0);
  Elite.CHANCE = odds;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
  Satchel.n = 0; Boon.open = false; Boon.held = null;
});
const answer = async (t, right, last) => {
  await t.ev(([right, last]) => {
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = last ? 1 : 1e6;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    Battle.answer(null, right ? Battle.cur.a : Battle.cur.choices.find(c => c !== Battle.cur.a));
    Combat.strike = cs;
  }, [right, last]).catch(() => null);
  await sleep(1200);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};
const won = async t => {
  await fight(t);
  await answer(t, false, false);
  await answer(t, true, false);
  await answer(t, true, true);
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  const c = await t.ev(() => {
    const el = document.getElementById('skWon'), go = document.getElementById('skWonGo');
    const fresh = Object.keys(Battle.learned || {}).filter(k => Battle.learned[k].fresh);
    return { screen: document.querySelector('.screen.on').id, here: !!el, text: el ? el.innerText : '', go: go ? go.innerText : '',
      want: SkillBook.won(Battle.learned), fresh: fresh.length, met: Object.keys(Battle.learned || {}).length, tally: SkillBook.tally(),
      wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 };
  });
  await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
  return c;
};

module.exports = {
  name: 'skillbook',
  title: 'Knight skills · the Tome counts every skill learned, and plays any learned one again',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { Game.s.topicStats = {}; UI.go('s-tome'); });
    await sleep(300);
    let r = await read(t);
    t.ok('the Tome keeps a folded list of knight skills, above the workshop cards', r.here && r.open === false && r.shown === 0 && r.beforeFold, JSON.stringify(r));
    t.ok('a fresh knight has learned none of them', r.summary === `⚔️ Knight skills: 0 of ${r.all} learned` && r.all >= 80, r.summary);
    t.ok('every topic has a row, every one locked', r.rows === r.topics && r.locked === r.rows && r.buttons === 0 && r.strands === 7, JSON.stringify(r));

    // meet the power rule, and its skill is learned
    await t.ev(() => { Game.s.topicStats.powerRule = { c: 1, w: 0, seen: 1 }; UI.go('s-map'); UI.go('s-tome'); });
    await sleep(300);
    r = await read(t);
    t.ok('meeting a topic learns its skills, and the line counts them', r.got === 1 && r.summary === `⚔️ Knight skills: 1 of ${r.all} learned` && r.buttons === 1 && r.locked === r.rows - 1, JSON.stringify(r));

    await t.ev(() => document.querySelector('#skillBook > summary').click());
    await sleep(200);
    r = await read(t);
    t.ok('opened, every row is in view and the page still fits a phone', r.open === true && r.shown === r.rows && r.wide, JSON.stringify(r));
    const sn = await t.ev(() => { const e = document.querySelector('#skillBook .skBookStrand .skStrandN'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !!b && b.right <= innerWidth + 1 && b.height > 0 }; });
    t.ok('each strand heading counts its own skills, on a phone', /^\d+ of \d+/.test(sn.text || '') && sn.fits, JSON.stringify(sn));
    const row = await t.ev(() => { const b = document.querySelector('#skillBook button[data-k="powerRule"]'); return b ? b.innerText : ''; });
    t.ok('the power rule row names the Exponent Strike and its topic', /Exponent Strike/.test(row) && /Power Rule/i.test(row), row);
    const dots = await t.ev(() => { const e = document.querySelector('#skillBook button[data-k="powerRule"] .skPips'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, label: e ? e.getAttribute('aria-label') : null, fits: !!b && b.right <= innerWidth + 1 && b.height > 0 }; });
    t.ok('struck true once, its row shows one dot lit of four, on a phone', dots.text === '●○○○' && dots.label === '1 of 4 true strikes to season it' && dots.fits, JSON.stringify(dots));
    const nx = await t.ev(() => { const e = document.getElementById('skNext'), b = e && e.getBoundingClientRect(), g = document.getElementById('skNextGo');
      return { text: e ? e.innerText : null, go: g ? g.innerText : null, fits: !!b && b.right <= innerWidth + 1 && b.height > 0 }; });
    t.ok('the Tome names it nearest to seasoned, with three strikes left and a way to practise, on a phone', /^⚡ Nearest to seasoned: .*Exponent Strike.*, 3 more true strikes on Power Rule\./i.test(nx.text || '') && /^⚔️ Practise Power Rule$/i.test(nx.go || '') && nx.fits, JSON.stringify(nx));

    // tap it: a fresh power rule riddle plays its strike under the row
    await t.ev(() => document.querySelector('#skillBook button[data-k="powerRule"]').click());
    await sleep(300);
    const s = await t.ev(() => {
      const st = document.getElementById('skillStage'), b = document.querySelector('#skillBook button[data-k="powerRule"]');
      const box = document.getElementById('strike');
      return { there: !!st && b.nextElementSibling === st, q: st ? (st.querySelector('.skBookQ') || {}).innerText : '', strike: !!box && st.contains(box),
        head: (document.querySelector('#strike .skTop') || {}).textContent || '', n: (Strike.run || { B: [] }).B.length,
        counter: (document.getElementById('skN') || {}).textContent, fits: !box || box.getBoundingClientRect().right <= innerWidth + 1 };
    });
    t.ok('a tap plays the skill on a fresh riddle under its row', s.there && s.strike && /dx/.test(s.q) && /Exponent Strike/.test(s.head) && s.counter === `1 of ${s.n}` && s.fits, JSON.stringify(s));

    // step it through to the end: the final blow flies at no foe off screen
    let flew = 0;
    for (let i = 1; i < s.n; i++) {
      await t.ev(() => document.getElementById('skGo').click());
      await sleep(60);
      flew = Math.max(flew, await t.ev(() => document.querySelectorAll('.skFly').length));
      for (let w = 0; w < 40 && await t.ev(() => Strike.run && Strike.run.busy); w++) await sleep(100);
    }
    const end = await t.ev(() => ({ go: (document.getElementById('skGo') || {}).textContent, i: Strike.run && Strike.run.i, n: Strike.run && Strike.run.B.length,
      fly: document.querySelectorAll('.skFly').length, screen: document.querySelector('.screen.on').id }));
    t.ok('it plays to its last beat in the Tome', end.go === 'Again ↺' && end.i === end.n - 1 && end.screen === 's-tome', JSON.stringify(end));
    t.ok('and its final blow flies at no foe off screen', flew === 0 && end.fly === 0, JSON.stringify([flew, end.fly]));

    // struck true four times, the skill is seasoned, marked and counted
    await t.ev(() => { Game.s.topicStats.powerRule.c = 4; UI.go('s-map'); UI.go('s-tome'); });
    await sleep(300);
    r = await read(t);
    const ripe = await t.ev(() => document.querySelector('#skillBook button[data-k="powerRule"] b').innerText);
    t.ok('four right answers season the skill: the row is marked and the line counts it', /⚡$/.test(ripe) && r.summary === `⚔️ Knight skills: 1 of ${r.all} learned, 1 seasoned ⚡`, JSON.stringify([ripe, r.summary]));
    t.ok('and its dots are gone once it is seasoned', await t.ev(() => !document.querySelector('#skillBook button[data-k="powerRule"] .skPips')), 'the dots stay');
    t.ok('and with no learned skill left to season, none is named nearest', await t.ev(() => !document.getElementById('skNext')), 'a seasoned skill is named nearest');

    // a second tap moves the one stage, rather than making another
    await t.ev(() => { Game.s.topicStats.vecAdd = { c: 1, w: 0, seen: 2 }; UI.go('s-map'); UI.go('s-tome'); });
    await sleep(300);
    await t.ev(() => document.querySelector('#skillBook button[data-k="vecAdd"]').click());
    await sleep(300);
    const two = await t.ev(() => ({ stages: document.querySelectorAll('#skillStage').length, open: document.getElementById('skillBook').open,
      under: document.querySelector('#skillBook button[data-k="vecAdd"]').nextElementSibling === document.getElementById('skillStage'),
      head: (document.querySelector('#strike .skTop') || {}).textContent || '' }));
    t.ok('back in the Tome it is still open, and another skill plays under its own row', two.stages === 1 && two.open && two.under && /March/.test(two.head), JSON.stringify(two));

    // a fight that meets topics for the first time names the skills they teach
    await t.ev(() => { Game.s.topicStats = {}; });
    let c = await won(t);
    t.ok('a fight won on topics never met before ends on the victory card', c.screen === 's-result' && c.fresh >= 1 && c.fresh === c.met, JSON.stringify(c));
    t.ok('which names each new knight skill it taught', c.here && c.want.length >= 1 && c.text.includes('New knight skill') && c.want.every(n => c.text.includes(n)) && c.wide, JSON.stringify(c));
    t.ok('with the new count and a way to replay them in the Tome', c.go === `${c.tally.got} of ${c.tally.all} learned · replay ${c.want.length > 1 ? 'them' : 'it'} in the Tome` && c.tally.got >= c.want.length, JSON.stringify(c));
    await t.ev(() => { SkillBook.open = false; document.getElementById('skWonGo').click(); });
    await sleep(300);
    const tome = await t.ev(() => ({ screen: document.querySelector('.screen.on').id, open: !!(document.getElementById('skillBook') || {}).open }));
    t.ok('the way opens the Tome on its list of skills', tome.screen === 's-tome' && tome.open, JSON.stringify(tome));

    // a fight on topics all met before teaches nothing new, and says nothing
    await t.ev(() => { for (const k of Object.keys(GEN)) Game.s.topicStats[k] = Game.s.topicStats[k] || { c: 1, w: 0, m: 0.3, seen: 2, last: 0 }; });
    c = await won(t);
    t.ok('a fight on topics already met names no new skill', c.screen === 's-result' && c.fresh === 0 && !c.text.includes('New knight skill') && !c.go && c.want.length === 0, JSON.stringify(c));   // a skill one true strike short may still be named, with a way to practise it

    // three topics one or two true strikes short: one drill of them, mixed, nearest first
    await t.ev(() => { Game.s.topicStats = { powerRule: { c: 2, w: 0, seen: 3 }, dot: { c: 3, w: 0, seen: 4 }, det2: { c: 2.5, w: 0, seen: 3 }, vecAdd: { c: 1, w: 0, seen: 1 } }; SkillBook.open = true; UI.go('s-map'); UI.go('s-tome'); });
    await sleep(300);
    const nr = await t.ev(() => { const b = document.getElementById('skNearGo'), r = b && b.getBoundingClientRect(); return { text: b ? b.innerText.trim() : null, fits: !!r && r.right <= innerWidth + 1 && r.height > 0 }; });
    t.ok('the Tome offers the nearly seasoned as one mixed drill, on a phone', nr.text === '⚡ Drill the nearly seasoned · 3 topics, mixed' && nr.fits, JSON.stringify(nr));
    await t.ev(() => document.getElementById('skNearGo').click());
    await sleep(400);
    const dr = await t.ev(() => ({ pool: Train.pool.join(), title: Train.title, key: Train.cur && Train.cur.key }));
    t.ok('it opens the Training Grounds on those three, nearest first', await t.screen() === 's-train' && dr.pool === 'dot,det2,powerRule' && dr.title === 'Nearly seasoned' && ['dot', 'det2', 'powerRule'].includes(dr.key), JSON.stringify(dr));
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
