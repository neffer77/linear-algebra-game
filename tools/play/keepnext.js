/* What a haul is for.
 *
 * A haul is told the moment it lands ("🌿 +4 herbs"), and that is the moment
 * it is worth knowing what it brings within reach. Each of the four gathering
 * rooms (the seam, the thicket, the lock and the copy) now ends with the line
 * the Keep's own door would show for the room that spends it: how many more
 * are needed for the cheapest thing left, or that something can be made now.
 * These checks gather herbs in a real thicket and read the line against the
 * Apothecary's door. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'keepnext',
  title: 'What a haul is for · each gathering room ends with what its material now brings within reach',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const forage = (start) => t.ev((start) => {
      Game.s.mats = { ore: 0, essence: 0, herb: start, page: 0 };
      Dungeon.descend('wilds');
      const spec = { kind: 'forage', depth: 4, qs: [], plants: [{ nm: 'b', ic: '🌿', bulk: 1, worth: 4 }] };
      Forage.begin(spec, { depth: 4, run: Dungeon.run }, () => {});
      Forage.space = 1; Forage.taken = [0]; Forage.at = 0;
      Forage.leave();
      const line = document.querySelector('#lockOut .keepnext, #lockBody .keepnext');
      const r = line ? line.getBoundingClientRect() : null;
      const door = Rooms.status('apoth');
      const out = { herb: Game.s.mats.herb, txt: line ? line.innerText.trim() : null, room: line && line.dataset.room,
        go: line ? line.classList.contains('go') : null, door, h: r ? Math.round(r.height) : 0,
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      Dungeon.active = false; Dungeon.clearRun();
      return out;
    }, start);

    let f = await forage(0);
    t.ok('the haul lands', f.herb === 4, JSON.stringify(f));
    t.ok('and the thicket ends by naming the room that spends herbs', f.room === 'apoth' && f.txt && /^🌿 Apothecary: /.test(f.txt), JSON.stringify(f));
    t.ok('saying what the Apothecary door now says', !f.door.go && f.txt === '🌿 Apothecary: ' + f.door.txt && /more herbs for /.test(f.txt), JSON.stringify(f));
    t.ok('as a quiet line when nothing can be made yet', f.go === false, JSON.stringify(f));
    t.ok('on one or two lines of a phone', f.h > 0 && f.h <= 40 && f.wide, JSON.stringify(f));

    f = await forage(200);
    t.ok('with plenty in hand it says what can be brewed now', f.door.go && f.go === true && f.txt === '🌿 Apothecary: ● ' + f.door.txt && /can be brewed/.test(f.txt), JSON.stringify(f));

    const lines = await t.ev(() => {
      Game.s.mats = { ore: 0, essence: 0, herb: 0, page: 0 };
      return ['ore', 'essence', 'herb', 'page'].map(m => { const d = document.createElement('div'); d.innerHTML = Rooms.nearLine(m);
        const e = d.firstElementChild; return e ? [m, e.dataset.room, e.innerText.trim()] : [m, null, null]; });
    });
    t.eq('each material is spent in its own room', lines.map(l => l[1]), ['forge', 'runes', 'apoth', 'script']);
    t.ok('and an article mid-line is lower case', /^🔨 Forge: 4 more ore for a batch of lockpicks$/.test(lines[0][2]), JSON.stringify(lines));

    await t.ev(() => { Game.s.mats = { ore: 0, essence: 0, herb: 0, page: 0 }; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
