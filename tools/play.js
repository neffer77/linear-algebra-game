#!/usr/bin/env node
/* Playthrough suites — the game, driven in a real browser.
 *
 *   npm run test:play                 every suite
 *   npm run test:play -- --suite run  just one
 *   PLAY_HEADED=1 npm run test:play   watch it happen
 *
 * tools/verify.js checks the things that can be checked without a browser: the
 * mathematics the generators claim to teach, and the knight codec. These check
 * the things that cannot — the run loop, the save referee, the first ninety
 * seconds, and the scheduler that decides what you are asked next.
 *
 * Each suite gets a fresh browser context, so a knight saved by one can never
 * leak into another.
 */
'use strict';

const { loadPlaywright, launchOptions, runSuite } = require('./play/harness');

const SUITES = [
  require('./play/save'),        // P0
  require('./play/wave'),        // P1
  require('./play/lock'),        // P3
  require('./play/run'),         // P4
  require('./play/frontdoor'),   // P5
  require('./play/adapt'),       // P6
  require('./play/skills'),      // S1
  require('./play/chain'),       // S2
  require('./play/foresight'),   // S3
  require('./play/tavern'),      // S4
  require('./play/passage'),     // S5
  require('./play/rumours'),     // S6
  require('./play/summit'),      // S7
  require('./play/sigil'),       // S8
  require('./play/wilds'),       // S9
  require('./play/thicket'),     // S10
  require('./play/sea'),         // S11a
  require('./play/library'),     // S11b
  require('./play/crucible'),    // S12
  require('./play/working'),     // S13
  require('./play/nudge'),       // the first step of the working, stopped short of the answer
  require('./play/a11y'),        // every control can be reached, named and pressed from the keyboard
  require('./play/again'),       // a miss is followed by a fresh question on the same topic
  require('./play/findslip'),    // a mastered topic is now and then asked as find the slip
  require('./play/talk'),        // foes speak: an opening line, gloats, worries and last words
  require('./play/elite'),       // a beaten foe comes back as an elite, one fight in four
  require('./play/phase'),       // a realm boss rallies at half health into a second phase
  require('./play/bestiary'),    // every foe on one page, a shadow until it is beaten
  require('./play/saga'),        // a chapter of the story told as each realm's boss falls
  require('./play/grade'),       // a victory graded S to C on three marks the fight holds
  require('./play/warpath'),     // victories in a row this sitting pay more gold
  require('./play/recover'),     // land the question like the one you missed for half the blow back
  require('./play/riposte'),     // a right answer as the foe winds up lands half again as hard
  require('./play/coup'),        // a right answer finishes a foe on its last 15% of health
  require('./play/nextfight'),   // a campaign victory offers the next fight on the road as one tap
  require('./play/secondwind'),  // a blow that would fell you leaves you at 1 health once a fight, and a last stand after
  require('./play/bestgrade'),   // each foe keeps its best grade on the map, and an all-S realm is crowned
  require('./play/gradetitles'), // Exemplar, Crowned and Paragon, from the best grades on the map
  require('./play/firsts'),      // the first S on a foe pays its gold once more
  require('./play/overkill'),    // a killing blow past the foe's last health pays gold
  require('./play/quarry'),      // one beaten foe a day pays its full gold again
  require('./play/parry'),       // five right in a row turn away the next miss's blow
  require('./play/corvin'),      // the rival, beaten, takes the first miss's blow in that realm's boss fight
  require('./play/sweep'),       // a win with no miss drops a sure, richer chest
  require('./play/revenge'),     // the foe that felled you holds your lost gold until you beat it
  require('./play/satchel'),     // twenty-five right answers open a chest with a rare find
  require('./play/boon'),        // a level-up offers a fat purse or a lucky find for the next win
  require('./play/march'),       // every foe of a realm beaten with no fall between drops an epic chest
  require('./play/comeback'),    // a win from a quarter of your health or less pays a quarter more gold
  require('./play/sitting'),     // the map counts this sitting's victories, gold and best streak
  require('./play/milestone'),   // every fifth victory of a sitting drops a sure chest
  require('./play/fresh'),       // the first victory of a sitting pays double experience
  require('./play/gild'),        // now and then a question pays gold when answered right
  require('./play/oath'),        // swear to win a fight with no miss, for more gold and an epic chest
  require('./play/greedy'),      // a beaten foe comes back with triple gold and flees after six questions
  require('./play/riddle'),      // a chest's riddle on the fight's topic raises its find a rarity
  require('./play/heroic'),      // a beaten foe fought again with the hardest riddles, for double gold
  require('./play/newcomer'),    // a new knight's victory card holds the rematches back until three foes are beaten
  require('./play/scout'),       // study the next foe's weak point first, and strikes on it land twice as hard
  require('./play/wayfarer'),    // now and then someone on the road asks a question for a small prize
  require('./play/familiar'),    // twenty right answers in a sitting hatch an egg, and the familiar mends health
  require('./play/rival'),       // Sir Corvin waits on the road of each realm's strongest foe and offers a duel
  require('./play/campfire'),    // a wounded knight goes over a slip by the fire, and a right answer mends half
  require('./play/treasure'),    // three wins at A or better make a map, and a win where X marks digs up a hoard
  require('./play/gauntlet'),    // a realm all beaten runs again back to back for every first-clear purse
  require('./play/flourish'),    // eight right in a row can be spent for one blow three times as hard
  require('./play/stance'),      // before the first answer, go in bold or guarded
  require('./play/peddler'),     // the third victory of a sitting meets one thing to buy at half price
  require('./play/srun'),   // wins at S in a row, said on the victory card
  require('./play/winrule'),   // a won fight with a slip folds the rule for the topic that fell
  require('./play/lootdry'),   // three plain finds in a row, and fortune turns
  require('./play/sittingwrap'),   // the sitting's tally breaks only between its parts
  require('./play/gradehunt'),   // the board can ask for wins at grade S
  require('./play/rowhunt'),   // and for wins at S in a row
  require('./play/kindfell'),    // a fall with kind slips offers the kind drill
  require('./play/eliteowed'),   // felled by an elite, the fall card offers it again
  require('./play/kindcount'),   // the kind slips of a sitting, counted on the drill
  require('./play/elitehunt'),   // the board can ask for elites felled
  require('./play/kindyard'),    // the yard names a miss of another kind too
  require('./play/kindslip'),    // a miss of another kind than the answer says so
  require('./play/strike'),      // a power rule answer played as moving symbols, one tap a beat
  require('./play/bestelite'),   // the Bestiary lists the elite twists once a foe is beaten
  require('./play/sittingelite'), // the sitting's tally counts the elites felled
  require('./play/elitecall'),   // an elite win calls out the same foe with a twist not yet felled
  require('./play/kindup'),      // a sixth rule drill: call a riddle's answer a number, a vector, a matrix or a formula
  require('./play/elitehint'),   // the map says the odds of an elite rematch and what one pays
  require('./play/rulemix'),     // the rule drills, mixed: each round dealt at random
  require('./play/rankup'),      // an eighth rule drill: put three riddles in order of their answers
  require('./play/oddone'),      // a ninth rule drill: four riddles, spot the one that needs another rule
  require('./play/matchup'),     // a tenth rule drill: three riddles, three answers, say which is whose
  require('./play/samerule'),    // an eleventh rule drill: two riddles, say if one rule answers both
  require('./play/orderwork'),   // a twelfth rule drill: a riddle's steps, shuffled, tapped in order
  require('./play/gapstep'),     // a thirteenth rule drill: a working with a step missing, filled
  require('./play/magup'),       // a seventh rule drill: call about how big a riddle's answer is, sign aside
  require('./play/signup'),      // a fifth rule drill: call a riddle's answer positive, negative or zero
  require('./play/scholargo'),   // a win over a beaten foe offers a scholarly rematch on the weakest topic
  require('./play/scholar'),     // a scholarly elite asks every riddle on the knight's weakest topic
  require('./play/sizeup'),      // a fourth rule drill: two riddles of one topic, which answer is bigger
  require('./play/lastriddle'),  // the riddle that would pay a riddle bounty says so beside its topic
  require('./play/byhand'),      // leaving a drill offers the workshop for the topic it missed most
  require('./play/winb'),        // a fight one win short of a wins bounty says this win pays it
  require('./play/flawb'),       // a fight with no miss yet says what a clean win brings to a clean-win bounty
  require('./play/critb'),       // the line under the foe says how many more crits pay a crit bounty
  require('./play/streakb'),     // the streak counter says how many more right answers pay a streak bounty
  require('./play/bnew'),        // the bounty that takes a paid one's place is marked new on the map
  require('./play/rbline'),      // a right call that moves the rule drills' bounty says so under the call
  require('./play/rulebounty'),  // the bounty board can ask for right calls in the rule drills, and sends you there
  require('./play/ownslip'),     // a slip made this sitting comes back in Check the work, named as yours
  require('./play/runpurse'),    // five right in a row in a rule drill pays 🪙 20, once a sitting
  require('./play/rulesitting'), // the Rule drills panel says what this sitting came to
  require('./play/ruledrills'),  // the three rule drills sit in a panel of their own
  require('./play/rulerun'),     // the rule drills say a run of right calls from three
  require('./play/checkwork'),   // a squire's answer, said right or a slip
  require('./play/yardredosum'), // leaving a drill says how many second goes landed
  require('./play/yardrule'),    // a miss in a drill restates the rule; the second brings an example
  require('./play/guess'),       // a riddle marked a guess counts half when right, and the drill counts the guesses
  require('./play/buildall'),    // in the yard, a riddle that can be built comes as tiles, with nothing to pick from
  require('./play/yardredo'),    // a miss in a drill asks the same topic again, once
  require('./play/retryreckon'), // the fall card reckons the retry now and after a rest
  require('./play/chestroad'),   // a blade or plate in the chest says what it does to the next fight
  require('./play/findreckon'),  // closing the victory chest reckons the card's sums again
  require('./play/gradenow'),    // a campaign fight's tag row says its grade so far and each mark
  require('./play/oldhunt'),     // the bounty board can ask for old riddles remembered
  require('./play/lifthunt'),    // the bounty board can ask for topics carried up a band
  require('./play/reachhunt'),   // the bounty board can ask for riddles reached a step higher
  require('./play/comebackhunt'),   // and for fights won from a quarter of health or less
  require('./play/barehunt'),       // and for fights won with no item spent
  require('./play/parryhunt'),      // and for blows a parry turns away
  require('./play/oldriddle'),   // now and then a fight past the first realm asks on an earlier realm's topic
  require('./play/veiled'),      // a seventh elite twist: its riddles keep their topic's name to themselves
  require('./play/relentless'),  // an eighth elite twist: a topic missed is asked until a fresh one is right
  require('./play/shifting'),    // a ninth elite twist: never the same topic twice running
  require('./play/hooded'),      // a tenth elite twist: the answers stay hooded until asked
  require('./play/echoing'),     // an eleventh elite twist: a topic just got right is asked again two riddles on
  require('./play/exacting'),    // a twelfth elite twist: an answer that can be built must be built
  require('./play/climbelite'),  // a thirteenth elite twist: each right answer lifts the next riddle a step, up to two
  require('./play/twinelite'),  // a fourteenth elite twist: fell it and its twin steps in at half health
  require('./play/regrowelite'),  // a fifteenth elite twist: it regrows after every riddle until three right in a row cut its roots
  require('./play/barbelite'),  // a sixteenth elite twist: every miss leaves a barb that pricks until a right answer pulls it out
  require('./play/thiefelite'),  // a seventeenth elite twist: every miss takes a handful of the win's gold, and two right in a row win one back
  require('./play/sealelite'),  // an eighteenth elite twist: the satchel is sealed until two right in a row break it, and every miss seals it again
  require('./play/brittelite'),  // a nineteenth elite twist: it hits a quarter harder, but every three right in a row crack a fifth of its health off
  require('./play/gloatelite'),  // a twentieth elite twist: every miss sets it gloating, and the next right answer lands double
  require('./play/seethelite'),  // a twenty-first elite twist: every miss in a row stokes it a fifth harder, until a right answer cools it
  require('./play/stubbornelite'),  // a twenty-second elite twist: a second go after a miss lands no blow, so only a first answer hurts it
  require('./play/waningelite'), // a twenty-third twist: right answers sap its blows a tenth, a miss wins two tenths back
  require('./play/bleedingelite'), // a twenty-fourth twist: right answers open cuts that bleed it, a miss binds one
  require('./play/reelingelite'), // a twenty-fifth twist: three right in a row leave it reeling, so its next blow at a miss goes wide
  require('./play/knowingelite'), // a twenty-sixth twist: on a topic you have made solid, a right answer lands half again as hard and so does its blow at a miss
  require('./play/cornerelite'), // a twenty-seventh twist: down to a third of its health, a right answer lands double and so does its blow at a miss
  require('./play/drowsyelite'), // a twenty-eighth twist: until your first miss wakes it, every right answer lands half again as hard
  require('./play/patientelite'), // a twenty-ninth twist: your first miss on each topic lands no blow, but a second miss on one lands double
  require('./play/hauntedelite'), // a thirtieth twist: every miss leaves a ghost of its topic, and the next right answer on that topic lands double
  require('./play/doubtingelite'), // a thirty-first twist: a right answer on a topic still being learned lands half again as hard, and one on a solid topic only half
  require('./play/dustyelite'), // a thirty-second twist: a right answer on a topic due for review lands double
  require('./play/flittingelite'), // a thirty-third twist: a right answer on a topic other than the last riddle's lands half again as hard
  require('./play/hoardingelite'), // a thirty-fourth twist: the first right answer on each topic in the fight lands double
  require('./play/omenelite'), // a thirty-fifth twist: every third riddle of the fight lands double
  require('./play/mockelite'), // a thirty-sixth twist: below half your health, a right answer stings back half again as hard
  require('./play/proudelite'), // a thirty-seventh twist: while the foe has more than half its health, a right answer lands half again as hard
  require('./play/wearyelite'), // a thirty-eighth twist: from the fourth riddle of the fight on, a right answer lands half again as hard
  require('./play/greenelite'), // a thirty-ninth twist: a right answer on a seasoned knight skill lands half again as hard
  require('./play/wary'), // a fortieth twist: a right answer on a seasoned skill lands a quarter softer, on one not yet seasoned a quarter harder
  require('./play/reach'),  // a riddle swapped for one a step harder, struck for double if right
  require('./play/trainhood'),   // one button hoods a drill's answers for the sitting
  require('./play/trainname'),   // a drill can ask for the rule after each right answer
  require('./play/twistsfelled'), // the elite twists felled this sitting, on the card and in the Bestiary
  require('./play/freshtwists'), // an elite comes with a twist not yet felled this sitting
  require('./play/fullset'), // the last of the ten twists felled this sitting drops an epic find
  require('./play/grademark'),   // a grade mark won or lost in a fight, told with the grade it leaves
  require('./play/fightrow'),    // the strike's speed keeps one line beside or under the combo pill
  require('./play/dicer'),       // the fourth victory of a sitting offers double or nothing on the purse
  require('./play/forger'),      // the second victory of a sitting offers gold for the slip in a forger's scroll
  require('./play/sphinx'),      // the first victory of a sitting offers a ware for a sphinx's riddle turned round
  require('./play/juggler'),     // every milestone victory of a sitting offers higher or lower for a doubling pot
  require('./play/roadahead'),   // the map card names who waits at the roadside after the next victory
  require('./play/midwinter'),   // the midwinter feast on the map card, and its draught
  require('./play/weakdue'),     // a campaign foe's weak point comes up by the second riddle
  require('./play/rekindlefight'), // a fading topic brought back in a fight pays as the yard does
  require('./play/hearth'),      // a day streak pays the first victory of each sitting more gold
  require('./play/letters'),     // every tenth victory brings a letter from home, with a draught inside
  require('./play/herald'),      // a realm's boss arrives announced, its name across the screen
  require('./play/waymark'),     // a realm not yet won in is arrived in, its name across the screen
  require('./play/folio'),       // a foe's first fall opens its page in the Bestiary on the victory card
  require('./play/haul'),        // the victory card leads with its totals as chips, a big win's bonuses folded
  require('./play/topics'),      // a closed realm on the map names its first three topics and counts the rest
  require('./play/nameplate'),   // a long foe nameplate wraps in its own half of the bars
  require('./play/fadeline'),    // the Fading card stays two lines on a phone
  require('./play/toasts'),      // a toast never takes a tap, never sits on another, and stands clear of the answers in a fight
  require('./play/rekindle'),    // each fading topic brought back pays gold, the last one more
  require('./play/lessonagain'), // a slipped topic at the bottom rung is tagged back to the rule, not a first meeting
  require('./play/dailypurse'),  // the first daily run each day pays gold by its score
  require('./play/practisefirst'),  // the map's practise chip prefers the next realm's shaky topic
  require('./play/drillfell'),  // a fall offers a drill of the topics it knocked down
  require('./play/drillsum'),  // leaving the yard says what the drill did
  require('./play/closecall'),  // a fall says how close the foe came to falling
  require('./play/shopshort'),  // a price out of reach says how far short
  require('./play/fellways'),  // a fall's Tome and map share one row
  require('./play/arenachase'),  // each arena wave counts down to the best, the end judges against it
  require('./play/fallbest'),  // a fall and a bank measured against the best bank
  require('./play/arenaretire'),  // walking out of the Arena set against the best
  require('./play/yardmove'),  // each yard answer says what it did to the topic
  require('./play/arenafirst'),  // a wave reached for the first time pays once
  require('./play/newground'),  // a new best bank pays for the rooms past the old best
  require('./play/titlenext'),  // the title names the next foe on the road
  require('./play/yardrun'),  // the yard's score line counts a run of right answers
  require('./play/titlefading'),  // the title offers the fading drill
  require('./play/titlefresh'),   // the title is drawn again when it is come back to
  require('./play/strandsolid'),  // each yard strand counts what is solid
  require('./play/arenaahead'),  // the Arena's cleared card names the next wave
  require('./play/spay'),  // a won fight below S says what its first S pays
  require('./play/knightlearnt'),  // the knight card counts topics being learnt
  require('./play/bestpage'),      // a Bestiary page says its best grade and what an S pays
  require('./play/bestpurse'),     // the Bestiary adds up what S still pays
  require('./play/bestchase'),     // the Bestiary offers the S nearest to hand
  require('./play/yardagain'),     // leaving a drill offers the same drill again
  require('./play/bountynear'),    // a bounty one short of paying says so on the map
  require('./play/wstally'),       // the workshop index counts how many are solid
  require('./play/realms'),        // a realm's heading counts its foes at S
  require('./play/bestscout'),     // a beaten foe can be scouted from its Bestiary page
  require('./play/bestjump'),      // the Bestiary's row of stops jumps to a realm
  require('./play/sagaroad'),      // the Saga's next chapter leads to the fight that tells it
  require('./play/bestnext'),      // the Bestiary's next shadow is ringed and a tap fights it
  require('./play/hudxp'),         // the level bar, tapped, says how far the next level is
  require('./play/gearsatchel'),   // each item on the Gear screen names itself, and a tap says what it does
  require('./play/folionext'),     // the Bestiary says how many pages until the Order's next purse
  require('./play/unlockreach'),   // the bar towards the next unlock says how much is missing and what the next fight pays
  require('./play/heroprize'),     // the hero card says what the next fight pays
  require('./play/nextfade'),      // with nothing fading, the map says which topic slips first and when
  require('./play/gearnext'),      // the Gear screen names the next upgrade and goes to the Smithy
  require('./play/trainnew'),      // the yard offers the first topic never met, before the campaign asks it
  require('./play/sitstreak'),     // the victory card sets the fight's longest streak against the sitting's best
  require('./play/hearthsub'),     // the title's streak card says come back tomorrow once
  require('./play/deepline'),      // the Deep's map card names the best bank and what new ground pays
  require('./play/cellarplace'),   // the cellar is first for a new knight and below the open places once a foe is beaten
  require('./play/stepdown'),   // weaker gear than the piece worn has a plain price that says it is a step down
  require('./play/flamebar'),   // the day streak is a flame in the bar that says what it is, and the map card leaves it out
  require('./play/drillsigns'),   // the Training Grounds' drills each wear a sign of their own
  require('./play/keepwords'),   // the Smithy's door to the Keep reads in plain words
  require('./play/kname'),   // a knight is named in a field in the page, never the browser's prompt box
  require('./play/streakbox'),   // the title's streak card belongs to the knight shown, and is said once
  require('./play/duefive'),   // the review drill takes the five most slipped, and says so
  require('./play/eggline'),   // the victory card says how many more right answers hatch the egg
  require('./play/lettersoon'),   // a victory a win or two short of a letter from home says so
  require('./play/campagain'),   // a miss at camp offers a fresh question on the same slip
  require('./play/rivalroad'),   // the duel is offered first among the meetings on the road
  require('./play/sittingsoon'),   // a victory one short of the sitting's next sure chest says so
  require('./play/fellrule'),      // a fall folds the rule of the topic that fell furthest under what the fight taught
  require('./play/fallscout'),     // a fall offers to scout the foe that felled you, and the retry is fought prepared
  require('./play/gradespay'),     // a campaign win short of S says what the foe's first S still pays
  require('./play/dailyrule'),     // the Daily Skirmish folds the rule of the first topic missed under its list
  require('./play/herowarpath'),   // the map's hero card says the war path at stake on the next fight
  require('./play/oneshy'),        // the training yard offers the topic one right answer from solid
  require('./play/herowelcome'),   // the map's hero card says what a sitting's first victory pays
  require('./play/nextdue'),       // with nothing due, the training yard says when the next review comes
  require('./play/fightwarpath'),  // a campaign fight counts the war path under the scene
  require('./play/blowsleft'),     // under the foe's health, how many more right answers fell it
  require('./play/fightcomeback'), // a campaign fight at a quarter's health says a win is a comeback
  require('./play/fightshy'),      // a question one right answer from solid says so
  require('./play/fleewarpath'),   // the retreat button says a flight ends the war path
  require('./play/fightboon'),     // the line under the fight names the boon a win brings
  require('./play/solidline'),     // the answer that makes a topic solid says when it comes back
  require('./play/falls'),         // under the knight's health, how few misses fell them
  require('./play/peekcost'),      // the rule card says the streak a peek takes
  require('./play/climb'),         // the verdict says when a topic climbs a rung
  require('./play/fightrevenge'),  // the rematch says the gold a win claims back
  require('./play/drop'),          // the verdict says when a miss drops a topic a rung
  require('./play/yardladder'),    // the yard's verdict says the ladder too
  require('./play/heavy'),         // the victory card names the heaviest blow
  require('./play/critodds'),      // the line under the scene shows the odds of a crit
  require('./play/slipwatch'),     // a slip made twice is named before the next pick
  require('./play/critrun'),       // the verdict says a crit, and crit after crit
  require('./play/misscost'),      // the knight's bar says what a miss costs
  require('./play/bite'),          // and stripes where on the bar that cost falls
  require('./play/swing'),         // the foe's bar stripes what a right answer takes
  require('./play/nextcombo'),     // the combo says what the next right answer strikes at
  require('./play/combochips'),    // the combo line drawn as a pill and a chip for each bounty or boon
  require('./play/windwait'),      // the knight's name shows the second wind still to come
  require('./play/armourcount'),   // an armoured elite's badge counts the answers that crack it
  require('./play/choiceids'),   // every answer in a fight is choice1 to choice4, kept as the box is drawn again
  require('./play/drink'),         // a vampiric elite's bar shows what a miss lets it drink back
  require('./play/slamstakes'),    // a wind-up says what the slam costs braced and on a miss
  require('./play/biteslam'),      // on a wind-up the knight's bar counts the slam a miss lets land
  require('./play/ruleagain'),     // a second miss on a topic brings a worked example under the rule
  require('./play/mend'),          // the knight's bar shows what a right answer mends
  require('./play/camprule'),      // a miss by the fire shows the topic's rule and its worked example
  require('./play/lvlwins'),       // the level bar says how many more wins like this one the next level is
  require('./play/fellblows'),     // a fall says how many more right answers would have felled the foe
  require('./play/foundgear'),     // a chest's gear says what it adds, and a lesser piece waits in the armoury
  require('./play/lockrule'),      // a missed chest riddle shows the topic's rule and its worked example
  require('./play/sittingroad'),   // a victory before a peddler or a dicer says who waits on the road
  require('./play/roadrule'),      // a missed wayfarer's question or dicer's throw shows the topic's rule
  require('./play/bountymoved'),   // a victory names the bounties the fight moved, with their counts
  require('./play/rematch'),       // a fall with gold to spare names the next piece the purse buys
  require('./play/namerule'),      // a drill that asks only which rule solves a question
  require('./play/namemix'),       // a miss in Name the rule says which topic the picked rule is for
  require('./play/arenaslip'),     // an Arena run's end keeps the rule for what slipped and a drill of it
  require('./play/deepslip'),      // a fall in a descent keeps the rule for what slipped and a drill of it
  require('./play/bankground'),    // a cleared room's way out says what new ground climbing out now adds
  require('./play/bankmark'),      // a cleared room short of the best bank says how far short
  require('./play/findq'),         // a drill that shows a rule and asks which question it solves
  require('./play/dailyever'),     // a Daily Skirmish past the best ever says by how much
  require('./play/arenafirstnext'), // a cleared wave says what the next pays the first time it falls
  require('./play/arenaelite'),  // the third wave of every five comes as an elite with a twist, for half again and a chest
  require('./play/deepelite'),   // from the third room of the Deep, one fight in five is an elite with a twist, read by Farsight, for half again
  require('./play/dailypass'),     // a daily past today's best says the best ever is next, then that it fell
  require('./play/mixstrand'),     // an open strand offers its met topics mixed
  require('./play/crownleft'),     // a first S says which foes still stand between the realm and its crown
  require('./play/drillslip'),     // leaving a drill of several topics offers the one it missed most
  require('./play/dailysince'),    // after today's first run the map card says how far today's best is from the best ever
  require('./play/dailytwist'),    // two days in three the daily is veiled or hooded, said on the map and the result
  require('./play/arenagate'),     // the Arena entry on the map says what the first unbeaten wave pays
  require('./play/crownway'),      // the crown titles say how near they are
  require('./play/roadway'),       // the road titles say how far along the realm they end in you are
  require('./play/arenablows'),    // the next wave says how many right answers its foe takes
  require('./play/arenaboons'),    // Momentum, Leech, and the boons taken named on the card
  require('./play/bandcross'),     // what a fight taught says when a topic crosses a band
  require('./play/arenaout'),      // the Arena's retire button names the run's purse
  require('./play/compmix'),       // the strand you are on offers its met topics as one mixed drill
  require('./play/toboss'),        // a victory's next fight says how far past it the realm's champion waits
  require('./play/drillclimb'),    // leaving a drill names each topic that climbed a band
  require('./play/lvlgain'),       // a victory that brings a level says how much more health it adds
  require('./play/topictag'),      // each topic in a strand says its band now, ↓ when it has slipped, new when never met
  require('./play/vsblade'),       // a Smithy blade says how many blows it fells the next foe in
  require('./play/vsplate'),       // a Smithy plate says how many blows the next foe needs to fell you in it
  require('./play/besttopic'),     // a Bestiary realm's topics are chips that open a drill
  require('./play/bestreckon'),    // a beaten foe in the Bestiary is reckoned against the knight
  require('./play/learngo'),       // a topic under what a fight taught opens a drill of it
  require('./play/brag'),          // a boss felled offers a line to share
  require('./play/tosolid'),       // a drill says how many right in a row make its topic solid
  require('./play/vsrune'),        // a rune says how many blows the next foe needs to fell you with it on
  require('./play/totrophy'),      // the trophy shelf says how many fights to the next trophy
  require('./play/dailybrag'),     // a Daily Skirmish run offers its score to share
  require('./play/holds'),         // a drill on a solid topic says how long it stays solid
  require('./play/reachbest'),     // the map's ready card names the best the purse reaches
  require('./play/heroreckon'),    // the map card reckons the next fight
  require('./play/foryou'),        // the Smithy's draught and feather say what they give you
  require('./play/greckon'),       // the map reckons a gauntlet in blows and health
  require('./play/wsroad'),        // the Tome names the workshops for the next foe
  require('./play/rreckon'),       // Sir Corvin's challenge says the duel's odds and his purse
  require('./play/campodds'),      // the campfire says what its rest does to the next fight
  require('./play/scoutodds'),     // the scouting offer says what the weak point is worth in blows
  require('./play/bossweak'),      // a victory names the boss's weak point, your mastery, and a drill
  require('./play/dbturn'),        // the doubling workshop's More or less? mode, played through its buttons
  require('./play/dbslip'),        // find the line where y worked out under y′ = ky goes wrong
  require('./play/rivalfell'),     // felled by Sir Corvin: he gloats, and the retries duel him again
  require('./play/waytopic'),      // a wayfarer names the question's topic and your mastery before you answer
  require('./play/gtturn'),        // the growth integral workshop's More or less? mode, played through its buttons
  require('./play/growslip'),      // see an exponential's antiderivative worked in four lines, and find the line where it goes wrong
  require('./play/lnturn'),        // the log slope workshop's Up, flat or down? mode, played through its buttons
  require('./play/lnslip'),        // find the line where y′ worked out by taking ln first goes wrong
  require('./play/pathturn'),      // the path chain workshop's Climbing or descending? mode, played through its buttons
  require('./play/pathslip'), // find the slip: the line where dz/dt worked out goes wrong
  require('./play/arcturn'),       // the arc length workshop's Longer or shorter? mode, played through its buttons
  require('./play/arcslip'),       // a curve's length set up in four lines, find the line that goes wrong
  require('./play/reckon'),      // under every open fight, the blows that fell it and the blows that would fell you
  require('./play/arms'),        // the knight in the fight is drawn in the blade and armour they wear
  require('./play/scars'),       // a crack opens across the foe for each quarter of its health lost
  require('./play/sky'),         // a realm's omen this sitting: a gold moon, a fair wind or a mist
  require('./play/ballad'),      // every victory card sings the fight in a line of its own
  require('./play/tale'),        // every campaign victory's verse kept on the map, newest first
  require('./play/honours'),     // a star on the shield for every boss beaten, a shining blade from the third
  require('./play/weakpoint'),   // every campaign foe has a topic it cannot stand
  require('./play/slips'),       // the same mistake twice is named
  require('./play/review'),      // what has faded is named on the map and brought back
  require('./play/competency'),  // the curriculum on one screen, every topic on its rung
  require('./play/workshop'),    // a matrix turned by hand, the plane redrawn on each tap
  require('./play/dot'),         // two arrows set by hand, their dot product, angle and shadow
  require('./play/eig'),         // one arrow, four matrices: hunt the directions each only stretches
  require('./play/slope'),       // a secant becomes a tangent as h closes in
  require('./play/compose'),     // two moves of the plane, and why their order matters
  require('./play/limit'),       // closing in on a point from the left and the right
  require('./play/limpick'),   // see a ratio and where x heads, pick its limit or that it has none
  require('./play/gapread'),   // see a graph with four points, say at each whether it is joined up, has a hole, jumps or runs off
  require('./play/limslip'),   // find the slip: the line where a 0/0 limit goes wrong
  require('./play/descent'),     // a walk down a valley against its gradient
  require('./play/span'),        // a of one arrow and b of another
  require('./play/elim'),        // two equations solved with row operations
  require('./play/undo'),        // the matrix that puts a move back
  require('./play/fit'),         // the line that misses least
  require('./play/newton'),      // a tangent's road to a root
  require('./play/chainrule'),   // why the slopes of two links multiply
  require('./play/castles'),     // the split a matrix leaves alone
  require('./play/optim'),       // the biggest build a fixed fence allows
  require('./play/cistern'),     // what an integral adds up
  require('./play/hopital'),     // ratios that give 0/0
  require('./play/handson'),     // the workshop that fits a fall
  require('./play/product'),     // two strips and a corner
  require('./play/ladder'),      // a sliding ladder's two speeds
  require('./play/null'),        // the arrows a matrix crushes
  require('./play/gram'),        // taking a shadow away
  require('./play/geo'),         // an endless sum, term by term
  require('./play/bend'),        // the slope of the slope, and where the bend flips
  require('./play/avg'),         // the average value as the height an area settles at
  require('./play/tail'),        // improper integrals: which endless areas stay finite
  require('./play/lathe'),       // volumes of revolution as a stack of disks
  require('./play/swap'),        // u-substitution as a swap
  require('./play/implicit'),    // implicit differentiation round a curve
  require('./play/parts'),       // integration by parts as a split
  require('./play/detect'),      // eigenvalues where det(A − λI) = 0
  require('./play/hill'),        // the slope each way you face: ∇f · û
  require('./play/cof'),         // a 3×3 determinant along any row or column
  require('./play/cover'),       // partial fractions by covering up roots
  require('./play/slice'),       // double integrals one slice at a time
  require('./play/tracer'),      // the derivative traced out as dots
  require('./play/arrow'),       // adding, stretching and measuring vectors
  require('./play/horizon'),     // where a fraction heads as x grows
  require('./play/cross'),       // an arrow square to two others
  require('./play/quot'),        // the slope of f/g
  require('./play/anti'),        // the power rule run backwards
  require('./play/transpose'),   // rows into columns, by hand
  require('./play/diag'),        // eigenvectors make P⁻¹AP diagonal
  require('./play/trigint'),     // divide by the k inside
  require('./play/tanplane'),    // a height and two slopes
  require('./play/invslope'),   // mirror the curve, flip the slope
  require('./play/logdiff'),    // x in the base and the power: take ln first
  require('./play/pathchain'),  // dz/dt along a path: an x part and a y part
  require('./play/expint'),  // ∫ e^(kx) dx: fit F to a slope field, divide by k
  require('./play/eulerwalk'), // walk y′ = f(x, y) in Euler's steps by hand
  require('./play/doubling'),  // walk y′ = ky a whole or half stretch at a time
  require('./play/meanvalue'), // match a tangent to the chord by hand
  require('./play/chordpick'), // see a curve and its chord, pick which of four numbers is c
  require('./play/chordturn'), // see four curves with their chords, call whether each c lies left of the middle, at it, or right
  require('./play/cdslip'), // find the line where c, the chord's parallel tangent point, goes wrong
  require('./play/tanline'),   // estimate f(x) from the tangent at a and measure the miss
  require('./play/estpick'),   // see a curve and an x near a, pick which of four numbers is the tangent's estimate
  require('./play/tanturn'),   // see four curves, call each tangent estimate too high, too low or exact
  require('./play/estslip'),   // find the line where a tangent line estimate goes wrong
  require('./play/arclen'),    // lay chords along a curve and watch them close in on its length
  require('./play/arcpick'),  // see a curve, pick which of four integrals is its length
  require('./play/logistic'),  // step a population toward its ceiling and watch the rate rise and fall
  require('./play/logipick'),  // see r, K and P, pick which of four numbers is dP/dt
  require('./play/logiturn'),  // see four populations, call each growing, holding or shrinking
  require('./play/logislip'),  // see dP/dt worked out for a population, and find the line where it goes wrong
  require('./play/trapezoid'), // cut an area into strips and watch the trapezoids' gap quarter
  require('./play/simpson'),   // a parabola through each pair of strips: the gap falls to a sixteenth
  require('./play/simppick'),  // see a quartic and its heights, pick which number is Simpson's estimate
  require('./play/simpturn'),  // see four curves cut into strips, call whether Simpson's estimate is over the area, exact or under
  require('./play/simpslip'),  // see Simpson's estimate worked in four lines, and find the line where it goes wrong
  require('./play/trappick'),  // see a curve and its heights, pick which number is the trapezoid estimate
  require('./play/trapturn'),  // see four curves cut into strips, call each estimate over, exact or under
  require('./play/trapslip'),  // see a trapezoid estimate worked in four lines, and find the line where it goes wrong
  require('./play/stretchpick'), // see y(0) and y one stretch on, pick which of four numbers is y later
  require('./play/wsindex'), // every workshop one tap from the top of the Tome
  require('./play/slopematch'), // see f, pick which of three graphs is f′
  require('./play/slopesketch'), // see f, set its slope at five stops and draw f′ by hand
  require('./play/matpick'), // see a shape, pick which of four matrices makes it
  require('./play/detrank'), // see four matrices, and rank them from the biggest stretch of area to the smallest
  require('./play/flipcall'),  // call four matrices kept, flipped or flat in the matrix workshop
  require('./play/eigspot'), // see four arrows, spot the one a matrix keeps on its line
  require('./play/eigturn'), // see four matrices with an arrow each, call each arrow kept, turned or knocked off
  require('./play/eigslip'), // find the line where an eigenvector worked out from λ goes wrong
  require('./play/intpick'), // see a shaded curve, pick which of four numbers is its integral
  require('./play/areaturn'), // see four curves cut into rectangles, call each sum over, exact or under
  require('./play/areaslip'), // see a Riemann sum worked in four lines, and find the line where it goes wrong
  require('./play/installhint'), // the install hint is put away when a fight starts, and the update bar is not
  require('./play/fair'), // a Saturday and a Sunday pay every campaign victory a fifth more gold, said on the map from Thursday
  require('./play/chainpick'), // see y = f(g(x)), pick which of four formulas is its slope
  require('./play/chaincurve'), // step t along a curve and read dy/dx as dy/dt over dx/dt
  require('./play/chainslip'), // see dy/dx worked by the chain rule, find the line that goes wrong
  require('./play/productpick'), // see y = f(x) · g(x), pick which of four formulas is its slope
  require('./play/productturn'), // see four products at a point each, call each rising, flat or falling
  require('./play/productslip'), // see a product rule slope worked through, find the line where it goes wrong
  require('./play/quotpick'), // see y = f(x) / g(x), pick which of four formulas is its slope
  require('./play/quotturn'), // see four fractions y = f/g, call whether each is rising, flat or falling at its point
  require('./play/quotslip'), // see a quotient rule slope worked through, find the line where it goes wrong
  require('./play/lampick'),  // see a matrix, pick which of four pairs are its eigenvalues
  require('./play/charmatch'),  // match four matrices to their det(A − λI)
  require('./play/lamslip'),  // see a matrix's eigenvalues worked out, and find the line where they go wrong
  require('./play/spanpick'), // see two arrows and a ring, pick which of four mixes lands on it
  require('./play/spanturn'), // see four pairs of arrows, call each the plane, a line or a point
  require('./play/spanslip'), // see a mix worked out by Cramer's rule, and find the line where it goes wrong
  require('./play/dotpick'),  // see two arrows, pick which of four numbers is u·v
  require('./play/dotturn'),  // see four pairs of arrows, call each angle less than, exactly or more than 90°
  require('./play/dotshadow'), // see four pairs of arrows, and rank them by how far u's shadow reaches along v
  require('./play/dotslip'),   // find the line where u's shadow on v goes wrong
  require('./play/antipick'), // see f, pick which of four F has f as its slope
  require('./play/antiturn'), // see four guesses F, call whether each is too steep, just right or too shallow for its f
  require('./play/antislip'), // see a signed area worked out by undoing f, and find the line where it goes wrong
  require('./play/transpick'), // see A, pick which of four matrices is Aᵀ
  require('./play/transsort'), // call four square matrices: Aᵀ = A, Aᵀ = −A or neither
  require('./play/transslip'), // see an entry of (AB)ᵀ worked in four lines, and find the line where it goes wrong
  require('./play/crosspick'), // see u and v, pick which of four arrows is u × v
  require('./play/crossturn'), // call four pairs flat on the page: u × v out, in or zero
  require('./play/crossslip'), // find the line where u × v goes wrong
  require('./play/undopick'), // see A, pick which of four matrices is A⁻¹
  require('./play/undosort'), // see four matrices, name what undoes each
  require('./play/uvslip'),  // find the line where an inverse goes wrong
  require('./play/nullpick'), // see a flat A, pick which of four arrows it crushes
  require('./play/kermatch'), // see four flat matrices and four arrows, and match each matrix to the arrow it crushes
  require('./play/nullslip'), // see the arrows a flat matrix crushes worked in four lines, and find the line where it goes wrong
  require('./play/grampick'), // see u₁ and u₂, pick which of four numbers is c
  require('./play/gramturn'), // see four pairs of arrows with a c each, call each c too low, just right or too high
  require('./play/gramslip'), // find the line where one Gram–Schmidt step goes wrong
  require('./play/cofpick'), // see a 3×3 matrix, pick which of four numbers is det A
  require('./play/elimpick'), // see two rows, pick which of four numbers k clears x
  require('./play/hoppick'), // see a 0/0 ratio, pick which of four numbers is its limit
  require('./play/hopsort'), // see four ratios, and sort which are 0/0 and need the rule and which plug straight in
  require('./play/hopslip'), // see a 0/0 limit worked by the rule in four lines, and find the line where it goes wrong
  require('./play/newtonpick'), // see a curve and a first guess, pick which of four numbers is the next guess
  require('./play/newtonturn'), // see four curves with a first guess each, call where each Newton step goes
  require('./play/newtonslip'), // see Newton's next guess worked in four lines, and find the line where it goes wrong
  require('./play/avgpick'), // see a curve and its area, pick which of four numbers is its average value
  require('./play/avgturn'), // see four curves, call each average above f at the middle, equal to it or below it
  require('./play/agslip'),  // find the line where an average value goes wrong
  require('./play/geopick'), // see a series, pick which of four numbers is its endless sum
  require('./play/georeach'), // step x along a power series and find how far it still adds up
  require('./play/geoslip'), // see an endless geometric sum worked out, and find the line where it goes wrong
  require('./play/rowmoves'), // work a 3×3 matrix down with row moves and keep track of its determinant
  require('./play/cofslip'), // see a determinant worked along row 1, and find the line where it goes wrong
  require('./play/elimcramer'), // find each unknown of a 2×2 system as a ratio of two parallelogram areas
  require('./play/elimslip'), // see a system worked through, and find the line where it goes wrong
  require('./play/ladpick'), // see a ladder, pick which of four numbers is the top's speed
  require('./play/ladderturn'), // see four ladders, call each top faster, just as fast or slower than its foot
  require('./play/ladslip'), // see a falling ladder's speed worked out, and find the line where it goes wrong
  require('./play/imppick'), // see a curve and a point, pick which of four numbers is the slope there
  require('./play/impturn'), // see four curves with a point each, call each tangent rising, falling, flat or upright
  require('./play/impslip'), // see y′ worked in four lines at a point on a curve, and find the line where it goes wrong
  require('./play/covpick'), // see a fraction split in two, pick which of four numbers is A
  require('./play/coverturn'), // see four fractions split in two, call whether A is bigger than B, the same or smaller
  require('./play/coverslip'), // find the slip: the line where covering up goes wrong
  require('./play/trigpick'), // see a wave to undo, pick which of four numbers is c
  require('./play/trigturn'), // see four waves with a guess F each, call whether F is right, flipped, or the wrong size
  require('./play/trigslip'), // find the slip: the line where undoing a wave goes wrong
  require('./play/flippick'), // see a cubic, pick which of four numbers is where its bend flips
  require('./play/shaperead'), // read a curve's four points: rises or falls, cup or cap
  require('./play/flipslip'), // see where a cubic's bend flips worked in four lines, and find the line where it goes wrong
  require('./play/tailpick'), // see an endless area, pick which of four numbers it closes in on
  require('./play/tailsort'), // see four endless areas, and call which close in and which run off
  require('./play/tailslip'), // see an endless area worked in four lines, and find the line where it goes wrong
  require('./play/growpick'), // see an exponential, pick which of four numbers goes in front of its antiderivative
  require('./play/seriespick'), // see an exponential, pick which of four numbers sits in front of a power of x
  require('./play/taylorturn'), // see four functions cut off after a few terms, call each P over, exact or under
  require('./play/taylormatch'), // match four functions to the polynomial that hugs each near 0
  require('./play/seriesslip'), // find the slip: the line where a series term goes wrong
  require('./play/lathepick'), // see a curve spun into a solid, pick which of four numbers is its volume
  require('./play/latheturn'), // see four pairs of curves spun into solids, call whether f's holds more than g's, the same or less
  require('./play/latheslip'), // a solid's volume worked out in four lines, find the line that goes wrong
  require('./play/diagslip'), // Aⁿv worked out with eigenvectors in four lines, find the line that goes wrong
  require('./play/hillpick'), // see a hill, a point and a heading, pick which of four numbers is the slope that way
  require('./play/hillfence'), // walk a fence across a hill to its lowest point, where ∇f lines up with ∇g
  require('./play/hillslip'), // see the slope facing a heading worked in four lines, and find the line where it goes wrong
  require('./play/pathpick'), // see a hill, a path and a moment, pick which of four numbers is dz/dt
  require('./play/powpick'), // see A, its eigenvectors and v, pick which of four vectors is Aⁿv
  require('./play/flowmatch'), // see the arrows of x′ = Ax, pick which of four matrices drew them
  require('./play/tanpick'), // see a surface and a point, pick which of four planes touches it there
  require('./play/planeturn'), // see four surfaces, call each above its tangent plane, below it or crossing it
  require('./play/tanslip'), // find the line where a tangent plane goes wrong
  require('./play/cisternpick'), // see a spring's flow, pick which of four numbers is the total after so many hours
  require('./play/cisternsketch'), // see a spring's flow, set the total at the end of each hour and draw F
  require('./play/cisternslip'),   // see a cistern's total worked in four lines, and find the line where it goes wrong
  require('./play/invpick'), // see a rising curve and a point, pick which of four numbers is the slope of its inverse there
  require('./play/invturn'), // see four curves and a point on each inverse, call it steeper than 1, exactly 1 or gentler
  require('./play/invslip'), // see the slope of an inverse worked out, and find the line where it goes wrong
  require('./play/hzpick'), // see a fraction with the same power on top and underneath, pick which of four numbers it heads for
  require('./play/hzrace'), // see four functions, rank them from slowest to fastest as x grows without end
  require('./play/hzslip'), // see where a fraction heads worked in four lines, find the line that goes wrong
  require('./play/fitpick'), // see a few points, pick which of four numbers is the slope of the best line through them
  require('./play/fitrank'), // see four lines through the same points, and rank them from the best fit to the worst
  require('./play/fitslip'), // see the best line through three points worked out, and find the line where it goes wrong
  require('./play/buildpick'), // see a fence and a paddock count, pick which of four widths holds the most
  require('./play/optturn'), // see four slopes that are 0 at a point, call each a peak, a valley or neither
  require('./play/optslip'), // see the best paddock worked out, and find the line where it goes wrong
  require('./play/slicepick'), // see a plane over a rectangle, pick which of four numbers is the volume under it
  require('./play/sliceturn'), // see four planes over rectangles, call whether each holds more than its box, the same or less
  require('./play/sliceslip'), // see a volume under a plane worked in four lines, and find the line where it goes wrong
  require('./play/swappick'), // see an integral to swap, pick which of four numbers goes in front of the answer
  require('./play/swapturn'), // see four integrals with their u, call whether the rest is du exactly, up to a number, or leaves an x over
  require('./play/swapslip'), // see an integral swapped by u and worked in four lines, and find the line where it goes wrong
  require('./play/splitpick'), // see how the knights ride, pick which of four numbers is the steady split
  require('./play/castleturn'), // see four pairs of castles, call whether A gains, holds or loses in a night
  require('./play/castleslip'), // see a steady split of two castles worked in four lines, and find the line where it goes wrong
  require('./play/partspick'), // see an integral to split, pick which of four numbers stands alone in the answer
  require('./play/partsturn'), // see four integrals split into u and dv, call whether what parts leaves is easier, the same kind or harder
  require('./play/partsslip'), // see an integral worked by parts in four lines, find the line where it goes wrong
  require('./play/secantpick'), // see a curve and a step, pick which of four numbers is the secant's slope
  require('./play/secturn'), // see four curves with a secant each, call its slope more than f′(a), equal to it or less
  require('./play/sloperank'), // see four curves with a point each, rank them from the steepest climb to the steepest fall
  require('./play/secslip'),   // find the slip: the line where a secant's slope goes wrong
  require('./play/descentpick'), // see a valley, a start and a step size, pick which of four numbers one step lands on
  require('./play/contourmatch'), // see a contour map and pick which of four functions f(x, y) drew it
  require('./play/descentslip'), // see one step downhill worked out, and find the line where it goes wrong
  require('./play/arrowpick'), // see u, v and k, pick which of four lengths is the length of k·u + v
  require('./play/arrowturn'), // see four pairs of arrows, call whether u + v or u − v is longer, or they are the same
  require('./play/arrowslip'), // see the length of k·u + v worked out, and find the line where it goes wrong
  require('./play/mixpick'), // the Tome's mix: one question from a different workshop's pick mode each time
  require('./play/mixslip'), // the Tome's hunt: find the slip from a different workshop each time
  require('./play/composepick'), // see A and B, pick which of four matrices does A first, then B
  require('./play/composeturn'), // see four pairs of matrices, call whether the order makes a difference to each
  require('./play/compslip'), // see two moves worked out together, and find the line where it goes wrong
  require('./play/lnpick'), // see a product of powers, pick which of four numbers is the slope of ln y
  require('./play/eulerpick'), // see y′ = px + qy, a start and a step, pick which of four numbers is Euler's estimate
  require('./play/fieldmatch'), // see a slope field and pick which of four equations y′ = f(x, y) drew it
  require('./play/eulerslip'), // see two of Euler's steps worked out, and find the line where it goes wrong
  require('./play/area'),        // rectangles under a curve close in on the integral
  require('./play/taylor'),      // a function rebuilt from powers of x
  require('./play/lesson'),      // S14
  require('./play/keep'),        // S15
  require('./play/keepnext'),    // each gathering room ends with what its material now brings within reach
  require('./play/bountywhere'), // each bounty on the map says where it is earned, and a tap goes there
  require('./play/bountychip'),  // a riddle on a bounty's topic says how far that bounty has come
  require('./play/bountybanner'), // a bounty paid mid-fight names itself, and is not crowded out
  require('./play/banneraside'),  // scrolled down to the riddle, a streak banner keeps off it
  require('./play/bountyswap'),  // an untouched bounty can be swapped for a share of its purse
  require('./play/ios'),         // the iOS app's bridge
  require('./play/pwa'),         // the installed game finds the newest build
  require('./play/haul'),        // the victory card's totals as chips, its bonuses folded
  require('./play/topics'),      // a closed realm on the map names three topics
  require('./play/nameplate'),   // a long foe nameplate keeps the health on a phone's screen
  require('./play/ware'),        // the Smithy compares each piece with what is worn
  require('./play/skillset'),    // Gear folds the skills with no use yet
  require('./play/road'),        // a win's road shows two and folds the rest
  require('./play/calcroom'),    // the scratch pad button never covers the bar
  require('./play/fightbar'),    // empty items shrink, the nudge and the working share a row
  require('./play/matwhere'),    // each Keep material chip names where it is gathered
  require('./play/tomefold'),    // the Tome folds its workshop cards
  require('./play/skillbook'),   // the Tome counts and replays the knight skills
  require('./play/trainseason'),   // the Tome's practise button leads to the answer that seasons a skill, said under it
  require('./play/skilledge'),   // a fight that leaves a skill one true strike short says so on the card, with a way to practise it
  require('./play/skillcall'),   // a Tome replay played as a quiz: call each move
  require('./play/skilltitles'),   // three titles for the knight skills
  require('./play/titleway'),    // each locked title says how far off it is
  require('./play/sealfold'),    // the map folds the sealed realms past the next
  require('./play/roadstep'),    // the campaign road's stones sit closer
  require('./play/slimrows'),    // beaten fights take one short row on the map
  require('./play/arenadraw'),   // the arena never goes blank, with every real-sitting feature on
  require('./play/trapwise'),    // every third old trap walked past pays
  require('./play/deeper'),      // a topic's depth-3 turn is said once a sitting, and pays when read right
  require('./play/hunch'),       // a hunch on a fight riddle's sign, called before the answer
  require('./play/exam'),        // strand exams: eight riddles, no verdict until the report
  require('./play/kit'),         // a matched kit: the gear screen, the Smithy's marks
  require('./play/bane'),        // a foe's bane: victories counted in the Bestiary
  require('./play/swift'),       // fight times: each foe's best time kept
  require('./play/roots'),       // what each topic builds on: what to learn next
  require('./play/ambush'),      // an ambush on the road
  require('./play/sure'),        // sure of it: sure calls and blind spots
  require('./play/wanted'),      // wanted: a foe a week, a bounty at A or better
  require('./play/spaced'),      // spaced practice: three days in a week
  require('./play/nemesis'),     // a nemesis: the foe that felled you most
  require('./play/plan'),        // your learning plan: three mixed drills
  require('./play/plankept'),    // the plan kept: a plan drill done well pays, ticked for the day
  require('./play/nemesisgrow'), // the nemesis grows: its bounty rises, avenged once slain
  require('./play/planahead'),   // the plan on the map: the drills waiting, a tap away
  require('./play/mostwanted'),  // most wanted: a beaten boss on a second poster, paid at S
  require('./play/surerun'),     // sure and right in a row, and sure calls all told
  require('./play/ambushpack'),  // a pack: a clean ambush may bring another, gold rising
  require('./play/spacedagain'), // spaced again: later weeks pay more, marked in the topic list
  require('./play/trophy'),      // the trophy wall: the road's great deeds in the Bestiary
  require('./play/rootsfell'),   // shore up the roots: a fall names the loose root of what slipped
  require('./play/trophyperk'),  // three of a kind: a third trophy earns a lasting perk
  require('./play/rested'),      // rested topics: learned, left a while, and brought back
  require('./play/yearturn'),    // the turn of the year: its last win and its first
  require('./play/missmore'),    // the mistake book, deeper: stubborn misses, the most missed, its drill
  require('./play/corvinlong'),  // the long rivalry: Sir Corvin's score, study and respect
  require('./play/examagain'),   // an exam, again: retake the misses, the scores kept
  require('./play/gauntkept'),   // the gauntlet, kept: flawless runs, runs counted
  require('./play/examsure'),    // sure, in an exam: the calls weighed in the report
  require('./play/hoardkept'),   // the hunt, kept: the map and the hoards on the save
  require('./play/famback'),     // the familiar comes back, hatching at ten
  require('./play/questrun'),    // days in a row: the board of three kept day to day
  require('./play/dailyrun'),    // the daily, day to day: a run of days paid
  require('./play/wsstamp'),     // the workshop passport: each workshop opened is stamped
  require('./play/oathrec'),     // oaths all told: a run of oaths kept
  require('./play/hunchby'),     // hunches by kind: the weak kind asked more
  require('./play/scholarkept'),  // the scholar, kept: by topic, before and after
  require('./play/comebackkept'),  // comebacks, kept all told with the closest call
  require('./play/heroickept'),  // heroic victories, kept by foe
  require('./play/revengekept'),  // revenges, kept all told
  require('./play/eglanded'),  // the worked example, landed
  require('./play/ripostekept'),  // ripostes, kept all told
  require('./play/rekindlekept'),  // fading topics brought back, kept by topic
  require('./play/coupkept'),  // coups de grace, kept all told
  require('./play/parrykept'),  // parries, kept with the health they saved
  require('./play/dodgekept'),  // old traps walked past, kept by topic
  require('./play/sweepkept'),  // clean sweeps, kept all told and in a row
  require('./play/checkkept'),  // squires' answers checked, kept all told
  require('./play/overkillkept'),  // overkills, kept all told
  require('./play/map'),         // M1
  require('./play/cheat')        // T1
];

function arg(flag) {
  const i = process.argv.indexOf(flag);
  return i > 0 ? process.argv[i + 1] : null;
}

(async () => {
  const only = arg('--suite');
  const picked = only ? SUITES.filter(s => s.name === only) : SUITES;
  if (only && !picked.length) {
    console.error(`No suite named "${only}". Try: ${SUITES.map(s => s.name).join(', ')}`);
    process.exit(2);
  }

  const { chromium } = loadPlaywright();
  let browser;
  try {
    browser = await chromium.launch(launchOptions());
  } catch (e) {
    console.error('Could not start Chromium: ' + e.message +
      '\nInstall it with: npx playwright install chromium');
    process.exit(2);
  }

  console.log('\nKnights of the Eigenrealm — playthrough');
  console.log('──────────────────────────────────────────────────────────');

  let failed = 0, total = 0;
  const started = Date.now();
  for (const suite of picked) {
    const checks = await runSuite(browser, suite);
    const bad = checks.filter(c => !c.pass);
    total += checks.length;
    failed += bad.length;
    const mark = bad.length ? '✗' : '✓';
    console.log(`\n  ${mark} ${suite.title}   ${checks.length - bad.length}/${checks.length}`);
    // Passing suites stay quiet; a failing one shows everything it knows.
    for (const c of bad) {
      console.log(`      FAIL  ${c.name}`);
      if (c.detail) console.log(`            ${c.detail}`);
    }
  }
  await browser.close();

  const secs = ((Date.now() - started) / 1000).toFixed(1);
  console.log('\n──────────────────────────────────────────────────────────');
  if (failed) {
    console.log(`\n${failed} of ${total} checks failed  (${secs}s)\n`);
    process.exit(1);
  }
  console.log(`\nAll ${total} checks passed  (${secs}s)\n`);
})();
