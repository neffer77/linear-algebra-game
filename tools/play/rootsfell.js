/* Shore up the roots.
 *
 * A fall in which a topic slipped names the loose root it builds on, with a
 * drill a tap away; the topic list marks the loose roots, and the learning
 * plan drills them together. These checks give a new knight the chain rule
 * slipping on a loose power rule, fall, read the card, follow its drill,
 * and read the topic list's mark and the plan's drill, on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'rootsfell',
  title: 'Shore up the roots · a fall names the loose root of what slipped',
  viewport: { width: 360, height: 780 },
  roots: true,
  plan: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      const a = Mastery.rec('powerRule'); a.seen = 6; a.c = 2; a.w = 4; a.m = 0.3;
      const b = Mastery.rec('chainRule'); b.seen = 6; b.c = 3; b.w = 3; b.m = 0.4;
      Game.s.cleared['0:0'] = 'B'; Game.save();
      Battle.begin(0, 0); Battle.lesson = null; Battle.rite = null;
      Battle.learned = { chainRule: { from: 0.5, to: 0.35 } };
      Battle.lose();
    });
    await sleep(1600);
    const card = await t.ev(() => ({ line: ((document.getElementById('fellRoots') || {}).textContent || '').replace(/\s+/g, ' '), go: !!document.querySelector('#fellRoots .fellRootGo[data-key="powerRule"]'), wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('the fall card names the loose root of what slipped', /What slipped builds on .*\d+%/.test(card.line) && card.go, JSON.stringify(card));
    t.ok('it fits a phone', card.wide);
    await t.ev(() => document.querySelector('#fellRoots .fellRootGo').click());
    await sleep(300);
    const drill = await t.ev(() => ({ on: (document.querySelector('.screen.on') || {}).id, pool: (Train.pool || []).join() }));
    t.ok('its button drills the root', drill.on === 's-train' && drill.pool === 'powerRule', JSON.stringify(drill));
    const yard = await t.ev(async () => { Train.quit(); await new Promise(r => setTimeout(r, 100)); return { marks: document.querySelectorAll('#trainPick .rootsLoose').length, plan: !!document.getElementById('plan_roots') }; });
    t.ok('the topic list marks the loose root, and the plan drills the roots', yard.marks >= 1 && yard.plan, JSON.stringify(yard));
  },
};
