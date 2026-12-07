/* Elite rooms in the Deep.
 *
 * The twists a beaten foe can come back with were met in the campaign and the
 * Arena, never down the stairs. Now, from the third room of the Deep, one
 * fight in five is an elite with one twist, rolled from the room's own seed,
 * so Farsight reads it before the door opens. It pays half again its gold,
 * and the fork says so. These checks walk a descent on a 320px phone.
 * Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'deepelite',
  title: 'Elite rooms in the Deep · one fight in five past the second room, read by Farsight, for half again',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { Game.s.metRoom = Game.s.metRoom || {}; Object.keys(ROOM_INTRO).forEach(k => Game.s.metRoom[k] = 1); UI.go('s-map'); });
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());

    // a descent, and every room's roll read the way Farsight reads it
    const roll = await t.ev(() => {
      Dungeon.descend('deep'); Anim.stop();
      let shallow = 0, deep = 0, elite = 0, champ = 0, found = null;
      const kinds = {};
      for (let seed = 1; seed <= 400; seed++) {
        Dungeon.run.seed = seed;
        for (let d = 1; d <= 14; d++) {
          const p = Dungeon.peek(d);
          if (!p || p.name !== 'monster') continue;
          if (d < 3) { if (p.foe.elite) shallow++; continue; }
          if (p.foe.boss) { if (p.foe.elite) champ++; continue; }
          deep++;
          if (p.foe.elite) { elite++; kinds[p.foe.elite] = 1; if (!found && d >= 4) found = { seed, d, elite: p.foe.elite, hp: p.foe.hp, gold: p.foe.gold }; }
          const again = Dungeon.peek(d);
          if (JSON.stringify(again.foe) !== JSON.stringify(p.foe)) return { bad: 'peek differs at ' + seed + ':' + d };
        }
      }
      return { shallow, deep, elite, champ, found, kinds: Object.keys(kinds).sort().join(), want: Arena.eliteKinds().sort().join() };
    });
    t.ok('the first two rooms are never elites, nor a champion', roll.shallow === 0 && roll.champ === 0, JSON.stringify(roll));
    t.ok('about one fight in five past them is an elite', roll.deep > 500 && roll.elite > roll.deep * 0.15 && roll.elite < roll.deep * 0.25, `${roll.elite} of ${roll.deep}`);
    t.eq('with every twist the Arena sends', roll.kinds, roll.want);
    t.ok('an elite room is found to walk into', !!roll.found, JSON.stringify(roll));
    const f = roll.found;

    // Farsight, spent at the fork before it, says the twist and the pay
    const sight = await t.ev(f => {
      Dungeon.run.seed = f.seed; Dungeon.run.depth = f.d - 1; Dungeon.scried = null;
      Dungeon.forkLeft = Object.assign({}, Dungeon.forkLeft, { farsight: 1 });
      Dungeon.cur = { kind: RoomKinds.monster, spec: { kind: 'monster', foe: { nm: 'Rat', gold: 1, xp: 1 } } };
      Dungeon.fork({ status: 'cleared' });
      Dungeon.scry();
      const body = document.getElementById('resultBody'), K = Elite.KINDS[f.elite];
      const line = [...body.querySelectorAll('.panel .small')].map(e => e.innerText).find(x => x.indexOf('An elite') >= 0) || '';
      return { line, ic: K.ic, nm: K.nm, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, f);
    t.ok('Farsight names the twist and what it pays', sight.line.indexOf(`⭐ An elite: ${sight.ic} ${sight.nm}, `) >= 0 && /It pays half again the gold\.$/.test(sight.line), JSON.stringify(sight));
    t.ok('the reading fits a 320px phone', sight.wide, JSON.stringify(sight));

    // through the door: the foe Farsight read, its twist on its bar
    const fight = await t.ev(f => {
      Dungeon.nextRoom();
      const bar = document.getElementById('foeName').innerText;
      return { screen: document.querySelector('.screen.on').id, elite: Battle.foe.elite, hp: Battle.foe.hp, gold: Battle.foe.gold, bar, nm: Elite.KINDS[f.elite].nm };
    }, f);
    t.ok('the room opens on the elite Farsight read', fight.screen === 's-battle' && fight.elite === f.elite && fight.hp === f.hp && fight.gold === f.gold, JSON.stringify([fight, f]));
    t.ok('its bar names its twist', fight.bar.indexOf('⭐ ' + fight.nm + ' ') === 0, fight.bar);

    // won: the fork says an elite fell, and half again its gold is carried
    const won = await t.ev(() => {
      Anim.stop();
      const before = Dungeon.run.unbanked.gold, foe = Battle.foe;
      Battle._roomDone(true);
      const w = document.getElementById('deepEliteWon'), body = document.getElementById('resultBody');
      return { screen: document.querySelector('.screen.on').id, said: w ? w.innerText : null, crest: body.querySelector('.crest').innerText,
               got: Dungeon.run.unbanked.gold - before, gold: foe.gold, nm: Elite.KINDS[foe.elite].nm.toLowerCase() + ' ' + foe.nm,
               fits: w ? w.getBoundingClientRect().right <= innerWidth : false, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('the fork says an elite fell, for half again its gold', won.screen === 's-result' && won.said === `The ${won.nm} falls: an elite, so half again its gold.` && won.crest === '⭐', JSON.stringify(won));
    t.ok('and that gold is carried', won.got === won.gold && won.gold === f.gold, JSON.stringify(won));
    t.ok('it fits a 320px phone', won.fits && won.wide, JSON.stringify(won));

    await t.ev(() => { Dungeon.leave(); UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
