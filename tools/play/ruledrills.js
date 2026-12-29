/* The rule drills, in a panel of their own.
 *
 * On a phone the Training Grounds' first panel ran to eight tall buttons, the
 * three rule drills among the drills that pick topics. These checks open the
 * grounds on a phone for a knight who has met a few topics and read that the
 * rule drills sit after that panel, under their own heading, all three there
 * and still opening, with nothing new saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'ruledrills',
  title: 'The rule drills, in a panel of their own · under their own heading, after the drills that pick topics',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag', 'det2', 'matVec', 'det3']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-map'); UI.go('s-train');
    });
    await sleep(300);
    const seen = await t.ev(() => {
      const p = document.getElementById('ruleDrills');
      if (!p) return null;
      const panels = [...document.querySelectorAll('#trainPick > .panel')];
      const sharpen = panels.find(x => (x.querySelector('h2') || {}).textContent === 'Sharpen where it counts');
      return {
        head: p.querySelector('h2').textContent.trim(),
        ids: [...p.querySelectorAll('button')].map(b => b.id).join(),
        after: !!sharpen && panels.indexOf(p) === panels.indexOf(sharpen) + 1,
        apart: !!sharpen && !sharpen.querySelector('#trainRule,#trainFind,#trainCheck,#trainSize,#trainSign,#trainKind,#trainMag,#trainRank,#trainOdd,#trainMatch,#trainSame,#trainOrder,#trainGap,#trainNameSlip,#trainHiLo,#trainSquires,#trainLineUp,#trainWhole'),
        wide: document.documentElement.scrollWidth <= innerWidth + 1,
      };
    });
    t.ok('the rule drills have a panel of their own', !!seen && seen.head === 'Rule drills', JSON.stringify(seen));
    t.eq('it holds all eighteen, in order, the mix and its clock', seen && seen.ids, 'trainRule,trainFind,trainCheck,trainSize,trainSign,trainKind,trainMag,trainRank,trainOdd,trainMatch,trainSame,trainOrder,trainGap,trainNameSlip,trainHiLo,trainSquires,trainLineUp,trainWhole,trainMix,trainMixClock');
    t.ok('it follows the drills that pick topics, which hold none of them', !!seen && seen.after && seen.apart, JSON.stringify(seen));
    t.ok('it fits a phone', !!seen && seen.wide, JSON.stringify(seen));
    for (const [btn, panel, back] of [['trainWhole', 'wholeDrill', 'wholeBack'], ['trainLineUp', 'lineUpDrill', 'lineUpBack'], ['trainSquires', 'squiresDrill', 'squiresBack'], ['trainHiLo', 'hiloDrill', 'hiloBack'], ['trainNameSlip', 'nameSlipDrill', 'nameSlipBack'], ['trainRule', 'ruleDrill', 'ruleBack'], ['trainFind', 'findDrill', 'findBack'], ['trainCheck', 'checkDrill', 'checkBack'], ['trainSize', 'sizeDrill', 'sizeBack'], ['trainSign', 'signDrill', 'signBack'], ['trainKind', 'kindDrill', 'kindBack'], ['trainMag', 'magDrill', 'magBack'], ['trainRank', 'rankDrill', 'rankBack'], ['trainOdd', 'oddDrill', 'oddBack'], ['trainMatch', 'matchDrill', 'matchBack'], ['trainSame', 'sameDrill', 'sameBack'], ['trainOrder', 'orderDrill', 'orderBack'], ['trainGap', 'gapDrill', 'gapBack']]) {
      await t.ev(id => document.getElementById(id).click(), btn);
      await sleep(250);
      t.ok(`${btn} still opens its drill`, await t.ev(id => !!document.getElementById(id), panel), btn);
      await t.ev(id => document.getElementById(id).click(), back);
      await sleep(200);
    }
    t.ok('the panel is back after a drill', await t.ev(() => !!document.getElementById('ruleDrills')), 'gone');
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
