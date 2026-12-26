/* A purse for bringing back what was fading.
 *
 * Review is ground already won, and nothing in the game paid for it, so the
 * Fading card was the one card on the map a knight had no reason to tap. The
 * card now says each topic brought back pays 🪙 10, and the yard pays it on the
 * right answer that brings it back, with 🪙 25 more for emptying the list. A
 * miss pays nothing and keeps the topic in. These checks play the review on a
 * phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'rekindle',
  title: 'Rekindle · each fading topic brought back pays gold, the last one more',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const card = await t.ev(() => {
      window.__fad = Mastery.fading;
      const ks = Object.keys(TOPIC_LABEL).slice(0, 2);
      ks.forEach(k => { Game.s.topicStats[k] = { c: 5, w: 0, m: 0.9, seen: 5, last: 0, t: Date.now() - 40 * 864e5 }; });
      window.__ks = ks;
      Mastery.fading = () => window.__ks.slice();
      Prefs.d.motion = false; Prefs.d.lessons = false;
      UI.go('s-map');
      const n = document.getElementById('fadingNode'), tags = n ? [...n.querySelectorAll('.nm .tag')].map(x => x.innerText.trim()) : [];
      return { tags, wide: document.documentElement.scrollWidth <= innerWidth + 1, gold: Game.s.gold };
    });
    t.ok('the Fading card says what each topic brought back pays', card.tags.length === 2 && card.tags[0] === '2 topics' && card.tags[1] === 'earn 🪙 10 each', JSON.stringify(card));
    t.ok('and fits the phone', card.wide, 'the map scrolls sideways');

    // the yard says so too: it used to say no gold was earned there at all
    const yard = await t.ev(() => {
      UI.go('s-train'); Train.renderPick();
      const b = document.getElementById('trainFading'), sub = document.getElementById('trainSub');
      return { sub: sub ? sub.innerText : '', tag: b ? (b.querySelector('.tag.purse') || {}).textContent || '' : '',
               wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('the Training Grounds say what pays there', /no gold earned, except 🪙 10 for each fading topic you bring back/.test(yard.sub), yard.sub);
    t.ok('and the fading button carries its purse', yard.tag === 'earn 🪙 10 each' && yard.wide, JSON.stringify(yard));
    await t.ev(() => UI.go('s-map'));

    // tap the card: straight into the review
    await t.ev(() => document.getElementById('fadingNode').click());
    await sleep(300);
    const step = (right) => t.ev((right) => {
      const before = Game.s.gold, key = Train.cur.key;
      Train.answer(null, right ? Train.step().a : '__not it__');
      const e = document.getElementById('tExplain');
      return { gold: Game.s.gold - before, key, note: (e.querySelector('.back') || {}).innerText || '', left: Train.pool.length,
               button: (e.querySelector('button') || {}).innerText || '' };
    }, right);

    const first = await step(true);
    t.eq('the right answer that brings a topic back pays 🪙 10', first.gold, 10);
    t.ok('and says so beside the topic it brought back', /is back, at \d+%\. 🪙 \+10\. 1 more to bring back\./.test(first.note), first.note);
    await t.ev(() => Train.next()); await sleep(200);

    const miss = await step(false);
    t.ok('a miss pays nothing and keeps the topic in', miss.gold === 0 && miss.left === 1 && !miss.note, JSON.stringify(miss));
    await t.ev(() => Train.next()); await sleep(200);

    const last = await step(true);
    t.eq('the last one brought back pays 🪙 10 and 🪙 25 for the lot', last.gold, 35);
    t.ok('and says what the lot was worth', /🪙 \+35, 25 of it for the lot\. That was the last one: nothing is fading now\./.test(last.note) && /Back to the yard/.test(last.button), JSON.stringify(last));

    // the gold is the knight's, and nothing new is saved
    const kept = await t.ev(() => Game.s.gold);
    t.eq('the purse is the knight\'s', kept - card.gold, 45);
    await t.ev(() => { Mastery.fading = window.__fad; window.__ks.forEach(k => { delete Game.s.topicStats[k]; }); Train.renderPick(); UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
