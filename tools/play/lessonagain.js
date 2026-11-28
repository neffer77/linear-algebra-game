/* Back to the rule.
 *
 * A topic met before that slips to the bottom rung of the lesson ladder is
 * taught again from its rule, under a card headed "Back to the rule". The tag
 * beside its name still said "first meeting", which it was not, and which sat
 * oddly beside "⟳ review" in the fading drill. It now says "back to the rule";
 * a topic never met is still a first meeting. These checks read both in the
 * Training Grounds on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'lessonagain',
  title: 'Back to the rule · a slipped topic is not tagged as a first meeting',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = (k, seen) => t.ev(([k, seen]) => {
      Prefs.d.lessons = true;
      if (seen) Game.s.topicStats[k] = { c: 1, w: 5, m: 0.05, seen: 6, last: Game.s.qCount || 0, t: Date.now() };
      else delete Game.s.topicStats[k];
      UI.go('s-train'); Train.startPool(k);
      const tag = document.querySelector('#tTopic .lsn'), head = document.querySelector('#tCard .lk');
      return { tag: tag ? tag.textContent.replace(/\s+/g, ' ').trim() : null, stage: tag ? tag.dataset.stage : null,
               head: head ? head.textContent.trim() : null, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, [k, seen]);
    const again = await read('vecAdd', true);
    t.ok('a topic met before and slipped to the bottom rung is tagged "back to the rule"', again.stage === 'meet' && again.tag === '📖 back to the rule', JSON.stringify(again));
    t.ok('as its card is headed', /^📖 Back to the rule · /.test(again.head || ''), JSON.stringify(again));
    const fresh = await read('dot', false);
    t.ok('a topic never met is still a first meeting', fresh.stage === 'meet' && fresh.tag === '📖 first meeting' && /^📖 New to you · /.test(fresh.head || ''), JSON.stringify(fresh));
    t.ok('and the tag fits the phone', again.wide && fresh.wide, 'the yard scrolls sideways');
    await t.ev(() => { delete Game.s.topicStats.vecAdd; delete Game.s.topicStats.dot; Train.renderPick(); UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
