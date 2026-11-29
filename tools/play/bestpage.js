/* A Bestiary page says its best grade.
 *
 * A beaten foe's page in the Bestiary showed its numbers and a Fight again
 * button, with no reason to press it. Now each page says the best grade won
 * on that foe and, short of S, what the first S still pays, so the Bestiary
 * is a list of fights worth going back for. These checks run on a phone.
 * Nothing new is saved.
 */
'use strict';

const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: 'bestpage',
  title: 'A Bestiary page says its best grade · and what the first S still pays',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    await t.ev(() => { Object.assign(Game.s.cleared, { '0:0': 'A', '0:1': 'S', '0:2': true }); UI.go('s-map'); });
    await t.tap('btnBest');
    await sleep(100);
    const p = await t.ev(() => {
      const line = id => { const r = document.getElementById(id), g = r && r.querySelector('.bestGrade');
        return g ? { text: g.innerText.trim(), grade: g.dataset.grade, right: g.getBoundingClientRect().right } : null; };
      return { a: line('best-0-0'), s: line('best-0-1'), old: line('best-0-2'), shade: line('best-0-3'),
               gold: REALMS[0].foes[0].gold, w: document.documentElement.scrollWidth, vw: innerWidth };
    });
    t.ok('a foe beaten at A says so and what an S pays',
      p.a && p.a.grade === 'A' && p.a.text === `Best grade A · ⭐ an S pays 🪙 ${p.gold} more`, JSON.stringify(p.a));
    t.ok('a foe beaten at S says it holds the top grade',
      p.s && p.s.grade === 'S' && p.s.text === 'Best grade S · the top grade', JSON.stringify(p.s));
    t.ok('a foe beaten before grades were kept says its next win sets one',
      p.old && p.old.grade === '' && /No grade kept yet/.test(p.old.text), JSON.stringify(p.old));
    t.ok('a foe still in the shadow says nothing', p.shade === null, JSON.stringify(p.shade));
    t.ok('it fits a phone', p.w <= p.vw && [p.a, p.s, p.old].every(x => x.right <= p.vw), JSON.stringify(p));
    await t.ev(() => { ['0:0', '0:1', '0:2'].forEach(k => delete Game.s.cleared[k]); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
