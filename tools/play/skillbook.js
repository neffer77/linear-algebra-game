/* Knight skills, kept.
 *
 * Every riddle in a fight ends in a knight skill, a strike that plays its
 * working out, and the Tome now keeps them: one folded line counts the skills
 * learned, and inside, strand by strand, each topic shows its skill, locked
 * until the topic has been met and played again on a fresh riddle at a tap.
 * These checks read the Tome on a phone as a fresh knight, meet the power rule,
 * open the list, play the Exponent Strike under its row to the end, and see
 * that its final blow flies at no foe off screen, then strike it true four
 * times to see it seasoned. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  const d = document.getElementById('skillBook');
  const rows = d ? [...d.querySelectorAll('.skBookRow')] : [];
  const vis = el => !!el && !el.closest('details:not([open])') && el.getBoundingClientRect().height > 0;
  return { here: !!d, open: d ? d.open : null, summary: d ? d.querySelector('summary').innerText : '',
    rows: rows.length, locked: rows.filter(r => r.classList.contains('locked')).length, buttons: d ? d.querySelectorAll('button').length : 0,
    shown: rows.filter(vis).length, strands: d ? d.querySelectorAll('.skBookStrand').length : 0,
    all: SkillBook.tally().all, got: SkillBook.tally().got, topics: Object.keys(GEN).length,
    beforeFold: !!(d && document.getElementById('tomeAll') && (d.compareDocumentPosition(document.getElementById('tomeAll')) & Node.DOCUMENT_POSITION_FOLLOWING)),
    wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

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
    const row = await t.ev(() => { const b = document.querySelector('#skillBook button[data-k="powerRule"]'); return b ? b.innerText : ''; });
    t.ok('the power rule row names the Exponent Strike and its topic', /Exponent Strike/.test(row) && /Power Rule/i.test(row), row);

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

    // a second tap moves the one stage, rather than making another
    await t.ev(() => { Game.s.topicStats.vecAdd = { c: 1, w: 0, seen: 2 }; UI.go('s-map'); UI.go('s-tome'); });
    await sleep(300);
    await t.ev(() => document.querySelector('#skillBook button[data-k="vecAdd"]').click());
    await sleep(300);
    const two = await t.ev(() => ({ stages: document.querySelectorAll('#skillStage').length, open: document.getElementById('skillBook').open,
      under: document.querySelector('#skillBook button[data-k="vecAdd"]').nextElementSibling === document.getElementById('skillStage'),
      head: (document.querySelector('#strike .skTop') || {}).textContent || '' }));
    t.ok('back in the Tome it is still open, and another skill plays under its own row', two.stages === 1 && two.open && two.under && /March/.test(two.head), JSON.stringify(two));

    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
