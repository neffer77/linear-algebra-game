/* The familiar comes back.
 *
 * A familiar once hatched is kept on the save; a new sitting finds the same
 * one in the egg, hatching at ten right answers, said on the victory card's
 * egg line and with a banner of its own, and the title counts the sittings
 * together. These checks give a new knight a familiar kept from before.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'famback',
  title: 'The familiar comes back · the same one in the egg, hatching at ten',
  viewport: { width: 390, height: 844 },
  familiar: true,
  famkept: true,
  async run(t) {
    await t.newKnight('Ada');
    const r = await t.ev(() => {
      Game.s.familiar = { kind: 'owl', name: 'Pip', sits: 1, gold: 3 }; Game.save();
      Object.assign(Familiar, { n: 0, kind: null, name: null, HATCH: 20, back: false, loaded: false, brought: 0 });
      const banners = [], keep = Celebrate.banner;
      Celebrate.banner = function (text, sub) { banners.push(text + ' · ' + sub); };
      const B = { mode: 'campaign' };
      const egg = Familiar.line(B);
      for (let i = 0; i < 10; i++) Familiar.add(B);
      Celebrate.banner = keep;
      return { egg, banners, hatched: Familiar.hatched(), kept: Game.s.familiar };
    });
    t.ok('a new sitting finds the same familiar in the egg', /Pip the owl stirs in its egg: 10 more right answers/.test(r.egg), r.egg);
    t.ok('it hatches at ten, with a banner of its own', r.hatched && r.banners.some(b => /YOUR FAMILIAR RETURNS · Pip the owl is back · 2 sittings at your side/.test(b)), JSON.stringify(r));
    t.ok('and the sittings together are kept', r.kept.sits === 2 && r.kept.gold === 3, JSON.stringify(r.kept));
    await t.ev(() => UI.go('s-title'));
    await sleep(300);
    const title = await t.ev(() => ((document.getElementById('titleFamiliar') || {}).textContent || ''));
    t.ok('the title says the sittings together and the gold all told', /Pip the owl is with you this sitting · 2 sittings together, 🪙 3 all told/.test(title), title);
  },
};
