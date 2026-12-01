/* Crunch Claw - content data. Plain globals, no build step. */
'use strict';
const TAGS = {
  CODE:{n:'Code',c:'#4da3ff'}, ART:{n:'Art',c:'#ff6bd6'}, SOUND:{n:'Sound',c:'#ffb340'},
  STORY:{n:'Story',c:'#b58cff'}, MULTI:{n:'Multi',c:'#3fd6a5'}, POLISH:{n:'Polish',c:'#ffe45c'},
  MONEY:{n:'Money',c:'#7ed957'}, UTIL:{n:'Misc',c:'#c9d1e0'}
};

/* ---------- Features (items in the pit) ---------- */
// w = weight (grip difficulty), r = radius, rar 1-3
const FEATURES = [
  {id:'combat',name:'Combat System',tag:'CODE',icon:'sword',rar:1,w:1.0,r:17,dmg:12},
  {id:'crit',name:'Crit Engine',tag:'CODE',icon:'bolt',rar:1,w:0.9,r:16,dmg:8,crit:0.3,desc:'30% chance to triple'},
  {id:'hotfix',name:'Hotfix',tag:'CODE',icon:'wrench',rar:2,w:0.9,r:16,dmg:5,clear:1,desc:'Also squashes a bug'},
  {id:'bossai',name:'Boss AI',tag:'CODE',icon:'skull',rar:3,w:1.7,r:21,dmg:24,desc:'Heavy. Worth it.'},
  {id:'pixel',name:'Pixel Art',tag:'ART',icon:'brush',rar:1,w:0.9,r:16,dmg:9,shield:2},
  {id:'shader',name:'Shader Soup',tag:'ART',icon:'gem',rar:2,w:1.1,r:17,dmg:15},
  {id:'concept',name:'Concept Art',tag:'ART',icon:'frame',rar:1,w:0.9,r:16,shield:8},
  {id:'raytrace',name:'Ray Tracing',tag:'ART',icon:'sun',rar:3,w:1.9,r:21,dmg:28,unlock:'gfx',desc:'Melts your GPU, and the boss'},
  {id:'chip',name:'Chiptune',tag:'SOUND',icon:'note',rar:1,w:0.8,r:15,dmg:7,heal:1},
  {id:'voice',name:'Voice Acting',tag:'SOUND',icon:'mic',rar:1,w:1.0,r:16,shield:9},
  {id:'orch',name:'Epic Orchestra',tag:'SOUND',icon:'horn',rar:3,w:1.6,r:20,dmg:17,shield:7},
  {id:'twist',name:'Plot Twist',tag:'STORY',icon:'qmark',rar:2,w:1.0,r:16,dmg:10,freeze:1,desc:'Enemy loses a turn'},
  {id:'lore',name:'Lore Dump',tag:'STORY',icon:'book',rar:1,w:1.4,r:18,shield:12,desc:'Heavy and dull. Protective.'},
  {id:'romance',name:'Romance Option',tag:'STORY',icon:'heart',rar:1,w:0.9,r:16,heal:6},
  {id:'coop',name:'Co-op Mode',tag:'MULTI',icon:'people',rar:1,w:1.0,r:17,dmg:11,perHero:5,unlock:'net',desc:'+5 per hero already deployed'},
  {id:'leader',name:'Leaderboards',tag:'MULTI',icon:'trophy',rar:2,w:1.0,r:16,dmg:6,perChain:5,unlock:'net',desc:'+5 per chain level'},
  {id:'xplay',name:'Cross-Play',tag:'MULTI',icon:'link',rar:2,w:1.1,r:17,dmg:14,shield:3,unlock:'net'},
  {id:'tutorial',name:'Tutorial',tag:'POLISH',icon:'arrow',rar:1,w:0.8,r:15,shield:7,review:0.1},
  {id:'autosave',name:'Autosave',tag:'POLISH',icon:'disk',rar:2,w:1.0,r:16,shield:14,review:0.1},
  {id:'access',name:'Accessibility',tag:'POLISH',icon:'wheel',rar:2,w:1.0,r:16,heal:4,shield:4,review:0.25},
  {id:'patch',name:'Day One Patch',tag:'POLISH',icon:'patch',rar:2,w:1.0,r:17,clear:3,desc:'Squashes up to 3 bugs'},
  {id:'loot',name:'Loot Boxes',tag:'MONEY',icon:'box',rar:1,w:1.0,r:17,dmg:6,cash:150,review:-0.3,monet:1,desc:'Pays. Reviewers notice.'},
  {id:'season',name:'Season Pass',tag:'MONEY',icon:'ticket',rar:2,w:1.0,r:16,cash:260,review:-0.4,monet:1},
  {id:'horse',name:'Horse Armor DLC',tag:'MONEY',icon:'shoe',rar:1,w:0.9,r:16,cash:120,shield:4,review:-0.2,monet:1},
  {id:'coffee',name:'Coffee',tag:'UTIL',icon:'cup',rar:1,w:0.7,r:14,heal:4},
  {id:'energy',name:'Energy Drink',tag:'UTIL',icon:'can',rar:2,w:0.8,r:14,drops:1,morale:-2,desc:'+1 drop, -2 morale'},
  {id:'delay',name:'Delay Announcement',tag:'UTIL',icon:'clock',rar:2,w:0.9,r:15,freeze:1,desc:'Enemy loses a turn'},
  {id:'crunchf',name:'Crunch Time',tag:'UTIL',icon:'moon',rar:3,w:1.0,r:16,drops:2,morale:-6,desc:'+2 drops, -6 morale'}
];
const FEAT = {}; FEATURES.forEach(f=>FEAT[f.id]=f);

/* ---------- Bugs ---------- */
const BUGS = {
  gnat:{id:'gnat',name:'Gnat',r:11,w:0.6,col:'#7bd44a',dmg:1},
  beetle:{id:'beetle',name:'Beetle',r:15,w:1.0,col:'#e2603a',dmg:1},
  leak:{id:'leak',name:'Memory Leak',r:13,w:1.0,col:'#a35ce0',dmg:1,grows:true},
  heisen:{id:'heisen',name:'Heisenbug',r:14,w:0.9,col:'#4dd6d0',dmg:1,flicker:true}
};

/* ---------- Genres / Topics / compatibility ---------- */
const GENRES = [
  {id:'action',n:'Action',tags:['CODE','SOUND'],cost:0,lvl:1,pop:1.0},
  {id:'puzzle',n:'Puzzle',tags:['POLISH','ART'],cost:0,lvl:1,pop:0.9},
  {id:'adventure',n:'Adventure',tags:['STORY','ART'],cost:0,lvl:1,pop:0.95},
  {id:'rpg',n:'RPG',tags:['STORY','CODE'],cost:800,lvl:2,pop:1.15},
  {id:'horror',n:'Horror',tags:['SOUND','STORY'],cost:1200,lvl:2,pop:1.05},
  {id:'strategy',n:'Strategy',tags:['CODE','MULTI'],cost:2000,lvl:3,pop:1.1},
  {id:'sim',n:'Sim',tags:['POLISH','CODE'],cost:3500,lvl:4,pop:1.2},
  {id:'racing',n:'Racing',tags:['ART','MULTI'],cost:5000,lvl:5,pop:1.25}
];
const TOPICS = [
  {id:'space',n:'Space',noun:'Space',cost:0,lvl:1},
  {id:'pirates',n:'Pirates',noun:'Pirate',cost:0,lvl:1},
  {id:'zombies',n:'Zombies',noun:'Zombie',cost:0,lvl:1},
  {id:'farming',n:'Farming',noun:'Farm',cost:0,lvl:1},
  {id:'cats',n:'Cats',noun:'Cat',cost:300,lvl:1},
  {id:'medieval',n:'Medieval',noun:'Castle',cost:500,lvl:2},
  {id:'dating',n:'Dating',noun:'Date',cost:700,lvl:2},
  {id:'taxes',n:'Taxes',noun:'Tax',cost:1000,lvl:3},
  {id:'robots',n:'Robots',noun:'Robot',cost:1000,lvl:3},
  {id:'cooking',n:'Cooking',noun:'Kitchen',cost:1500,lvl:4},
  {id:'dinos',n:'Dinosaurs',noun:'Dino',cost:2000,lvl:4},
  {id:'trains',n:'Trains',noun:'Train',cost:3000,lvl:5}
];
// 3 great, 3 bad per genre; the other 6 are "ok"
const COMPAT = {
  action:   {great:['zombies','robots','space'],   bad:['farming','taxes','dating']},
  puzzle:   {great:['cats','cooking','trains'],    bad:['zombies','dinos','medieval']},
  adventure:{great:['pirates','dinos','medieval'], bad:['taxes','trains','robots']},
  rpg:      {great:['medieval','space','dating'],  bad:['cooking','trains','taxes']},
  horror:   {great:['zombies','farming','dating'], bad:['cooking','cats','trains']},
  strategy: {great:['medieval','robots','pirates'],bad:['cats','dating','cooking']},
  sim:      {great:['farming','cooking','trains'], bad:['space','dinos','medieval']},
  racing:   {great:['space','robots','dinos'],     bad:['farming','taxes','dating']}
};
function compatOf(g,t){ const c=COMPAT[g]; return c.great.includes(t)?2:c.bad.includes(t)?0:1; } // 2 great,1 ok,0 bad
const COMPAT_LABEL = ['Terrible fit','Decent fit','Great fit'];
const COMPAT_NOTE = [
  ['"Nobody asked for this." - everyone','Focus testers asked to leave','A bold choice, in the way driving into a lake is bold'],
  ['Works, in the sense that it does not not work','Perfectly cromulent, thoroughly unremarkable','Fine. The word is fine.'],
  ['Somehow this works. Do not question it.','The market was waiting for exactly this','Peanut butter and, unexpectedly, jelly']
];
const TITLE_SUFFIX = {
  action:['Strike','Rampage','Overdrive','Fury','Showdown'], puzzle:['Blocks','Logic','Link','Shuffle','Match'],
  adventure:['Quest','Odyssey','Chronicles','Expedition','Trail'], rpg:['Legends','Saga','Ascendant','Reborn','Eternal'],
  horror:['Nightmare','Dread','Asylum','After Dark','Whispers'], strategy:['Command','Conquest','Dominion','Wars','Tactics'],
  sim:['Simulator','Tycoon','Manager','Life','Deluxe'], racing:['Rush','Grand Prix','Drift','Turbo','Circuit']
};
const TITLE_PATTERNS = ['{N} {S}','Super {N} {S}','{N} {S} II','Dark {N}','{N} {S}: Origins','Legend of the {N}','Project {N}','{N} {S} Zero','Mega {N} {S}','Tiny {N} {S}','Last {N} Standing','{N} & Co.'];
const REMAKE_SUFFIX = ['HD','Remastered','Definitive Edition','Reloaded','Anniversary Edition','Director\'s Cut',': The Return','Gold','Redux'];

/* ---------- Staff (heroes) ---------- */
const STAFF = [
  {id:'founder',name:'You',role:'Founder, CEO, Janitor',tag:null,cost:0,lvl:1,col:'#ffd24a',look:{hair:'#3b2a1a',skin:'#e8b88a',shirt:'#ffd24a',acc:'tie'},
   ab:{id:'pitch',name:'Pitch',desc:'Next 3 features hit 50% harder'},passive:'+2 max morale per level',
   quips:['"Synergy. Pivot. Leverage. Go."','"I once saw a game succeed. I want that."','"This is not a drill. Also it is, sort of."'],bio:'Quit a stable job for this. Hasn\'t stopped hearing about it.'},
  {id:'kevin',name:'Kevin',role:'Intern (unpaid, legally)',tag:'UTIL',cost:600,lvl:1,col:'#7fd1ff',look:{hair:'#c8782a',skin:'#f0c8a0',shirt:'#7fd1ff',acc:'lanyard'},
   ab:{id:'coffeerun',name:'Coffee Run',desc:'Heal 6, add 2 Coffee to the pit'},passive:'Misc features +% power',
   quips:['"Is this the thing I put on LinkedIn?"','"I was told there\'d be mentorship."','"I have made the coffee. I have made peace."'],bio:'Came with the lease. Nobody remembers hiring him.'},
  {id:'devnull',name:'Dev Null',role:'Programmer',tag:'CODE',cost:1500,lvl:1,col:'#4da3ff',look:{hair:'#222',skin:'#d9a67a',shirt:'#4da3ff',acc:'glasses'},
   ab:{id:'refactor',name:'Refactor',desc:'Squash 3 bugs, 8 damage each'},passive:'Code features +% power',
   quips:['"It worked on my machine. This is my machine."','"I\'ll just rewrite it. Back in a week."','"Don\'t touch the one function. You know the one."'],bio:'Speaks fluent regex. Cannot speak to customers.'},
  {id:'pixel',name:'Pixel',role:'Artist',tag:'ART',cost:1500,lvl:1,col:'#ff6bd6',look:{hair:'#ff6bd6',skin:'#f0c8a0',shirt:'#ff6bd6',acc:'beret'},
   ab:{id:'reskin',name:'Reskin',desc:'18 damage and 2 Art features join the pit'},passive:'Art features +% power',
   quips:['"I made it look expensive."','"That\'s not a bug, that\'s a style."','"The crowd is mostly a smear. Intentionally."'],bio:'Has opinions about kerning. Will share them.'},
  {id:'noodle',name:'Noodle',role:'Composer',tag:'SOUND',cost:2500,lvl:2,col:'#ffb340',look:{hair:'#7a3b1a',skin:'#b98660',shirt:'#ffb340',acc:'phones'},
   ab:{id:'bassdrop',name:'Bass Drop',desc:'+10 shield. The pit gets thrown upward'},passive:'Sound features +% power',
   quips:['"Drop it."','"The loop is eight bars. It stays eight bars."','"I wrote this in a bathroom. The reverb is real."'],bio:'Lives in headphones. Rent is a rumor.'},
  {id:'ophelia',name:'Ophelia',role:'Writer',tag:'STORY',cost:2500,lvl:2,col:'#b58cff',look:{hair:'#4b2a6b',skin:'#e6b996',shirt:'#b58cff',acc:'scarf'},
   ab:{id:'brainstorm',name:'Brainstorm',desc:'3 Story features join the pit'},passive:'Story features +% power',
   quips:['"He was dead the whole time. Wait, no, that was last game."','"Every character needs a tragic backstory and a hat."','"Cut the dialogue. Add more dialogue. Cut it again."'],bio:'Wrote a novel. It is "in revision." It has been in revision since 2019.'},
  {id:'tess',name:'Tess',role:'QA Tester',tag:'POLISH',cost:4000,lvl:3,col:'#ffe45c',look:{hair:'#111',skin:'#8d5a3b',shirt:'#ffe45c',acc:'mug'},
   ab:{id:'feature',name:'It\'s a Feature',desc:'Every bug in the pit becomes a random feature'},passive:'Polish features +% power',
   quips:['"Reproducible. I have video."','"It\'s a feature now. I\'ll update the docs."','"Found 40 bugs. Do you want the good news or the other 40?"'],bio:'Has broken every door in the building. Professionally.'},
  {id:'marge',name:'Marge',role:'Producer',tag:'MULTI',cost:5000,lvl:3,col:'#3fd6a5',look:{hair:'#999',skin:'#f0c8a0',shirt:'#3fd6a5',acc:'clip'},
   ab:{id:'reschedule',name:'Reschedule',desc:'Enemy loses a turn, heal 4'},passive:'Multi features +% power',
   quips:['"Let\'s circle back. Let\'s circle back to circling back."','"I moved the deadline. It\'s a new deadline now."','"Gantt chart updated. Do not look at it."'],bio:'Has survived four studios and six reorgs. Fears nothing, including the ceiling fan.'},
  {id:'gary',name:'Gary (Legal)',role:'Lawyer on retainer',tag:'MONEY',cost:7000,lvl:4,col:'#7ed957',look:{hair:'#222',skin:'#e6b996',shirt:'#7ed957',acc:'suit'},
   ab:{id:'cease',name:'Cease & Desist',desc:'Enemy damage halved for the floor'},passive:'Money features +% power, half the review penalty',
   quips:['"Technically that\'s a loophole."','"I\'ve sent a very long letter."','"Per section 4, subsection \'please stop\'."'],bio:'Bills in six-minute increments. Has never once blinked on camera.'}
];
const STAFFI = {}; STAFF.forEach(s=>STAFFI[s.id]=s);
function staffTagBonus(lvl){ return 0.25+0.12*(lvl-1); }          // +25% at L1 .. +73% at L5
function staffPower(lvl){ return 1+0.2*(lvl-1); }
function staffUpCost(id,lvl){ const base=STAFFI[id].cost||1500; return Math.round((base*0.5+400)*Math.pow(1.7,lvl-1)/50)*50; }
const STAFF_MAXLVL = 5;

/* ---------- Enemies ---------- */
// tier 1..3 for random floors, bosses fixed
const ENEMIES = {
  ticket:{id:'ticket',name:'Backlog Ticket',kind:'ticket',hp:28,dmg:3,tempo:3,intro:'"Priority: whenever."',desc:'A sticky note that learned to bite.'},
  merge:{id:'merge',name:'Merge Conflict',kind:'merge',hp:32,dmg:3,tempo:3,intro:'"<<<<<<< HEAD. Choose wisely."',desc:'Has two heads and they disagree.',spawnBugs:1},
  legacy:{id:'legacy',name:'Legacy Code',kind:'legacy',hp:42,dmg:3,tempo:3,armor:3,intro:'"Nobody knows how I work. Not even me."',desc:'Takes 3 less damage from every hit.'},
  spaghetti:{id:'spaghetti',name:'Spaghetti Function',kind:'spaghetti',hp:38,dmg:3,tempo:3,spawnBugs:1,intro:'"I have 4,000 lines and one comment: \'fix later\'."',desc:'Grows a bug every turn.'},
  freeze:{id:'freeze',name:'Feature Freeze',kind:'freeze',hp:36,dmg:4,tempo:3,pierce:true,intro:'"Nothing gets in. Nothing gets out."',desc:'Its attacks ignore shields.'},
  meeting:{id:'meeting',name:'Meeting Invite',kind:'meeting',hp:34,dmg:4,tempo:2,intro:'"This could have been an email."',desc:'Attacks every other turn.'},
  crunch:{id:'crunch',name:'Crunch',kind:'crunch',boss:true,hp:68,dmg:5,tempo:3,intro:'"Crunch has entered the chat."',desc:'Every attack also eats one of your remaining drops.'},
  scope:{id:'scope',name:'Scope Creep',kind:'scope',boss:true,hp:100,dmg:5,tempo:3,spawnBugs:2,intro:'"Quick thing. Small. Shouldn\'t take long."',desc:'Each turn: +2 bugs and +12 max HP. Kill it fast.'},
  publisher:{id:'publisher',name:'The Publisher',kind:'publisher',boss:true,hp:175,dmg:6,tempo:3,intro:'"We love it. Make it more like a different game."',desc:'Demands one feature type each turn: matching hits double, everything else halves.'}
};
const FLOORS = [
  {pool:['ticket','merge']}, {boss:'crunch'}, {pool:['legacy','spaghetti','meeting']},
  {boss:'scope'}, {pool:['freeze','legacy','spaghetti','meeting']}, {boss:'publisher'}
];
const FLOOR_NAMES = ['Pre-production','Alpha','Vertical Slice','Beta','Gold Candidate','Release Week'];

/* ---------- Roguelike perks ---------- */
const PERKS = [
  {id:'gloves',name:'Sticky Gloves',desc:'Claw grip +25%',rar:1},
  {id:'magnet',name:'Magnetic Claw',desc:'Bigger grab radius',rar:1},
  {id:'bigclaw',name:'Dual Claw Mod',desc:'Claw grabs +1 item at once',rar:2},
  {id:'overtime',name:'Overtime Culture',desc:'+1 drop per floor. -3 max morale.',rar:1},
  {id:'review',name:'Code Review',desc:'Squashing a bug also deals 8 damage',rar:1},
  {id:'pizza',name:'Free Pizza Fridays',desc:'Heal 4 at the start of each floor',rar:1},
  {id:'bounty',name:'Bug Bounty',desc:'Squashed bugs pay $20 and heal 1',rar:1},
  {id:'crunchmode',name:'Crunch Mode',desc:'+2 drops per floor. Enemies act one turn sooner.',rar:2},
  {id:'synergy',name:'Synergy Meeting',desc:'Chain bonus is 50% bigger',rar:2},
  {id:'creep',name:'Feature Creep',desc:'+5 items in every pit',rar:1},
  {id:'dayone',name:'Day-One Patch Pipeline',desc:'60% of bugs removed at floor start',rar:2},
  {id:'vcs',name:'Version Control',desc:'Once per run: revert from death to 12 morale',rar:3},
  {id:'duck',name:'Rubber Duck',desc:'Your first drop each floor never slips',rar:1},
  {id:'pair',name:'Pair Programming',desc:'Grabbing 2+ items at once: all hit 40% harder',rar:2},
  {id:'stretch',name:'Stretch Goals',desc:'Clearing a floor early: +1 morale per unused drop',rar:1},
  {id:'union',name:'Union Rep',desc:'Enemy attacks deal 1 less (min 1)',rar:2},
  {id:'lucky',name:'Lucky Rolls',desc:'15% of features hit double',rar:2},
  {id:'standup',name:'Daily Standup',desc:'+5 shield at the start of each floor',rar:1},
  {id:'ethical',name:'Ethical Monetization',desc:'Money features: +50% cash, no review penalty',rar:2},
  {id:'hype',name:'Hype Train',desc:'Reach chain 3: +1 drop (once per floor)',rar:3},
  {id:'deniable',name:'Plausible Deniability',desc:'20% chance to ignore an enemy attack',rar:2},
  {id:'focus_CODE',name:'Tech Lead',desc:'Code features +50%',rar:1,tag:'CODE'},
  {id:'focus_ART',name:'Art Direction',desc:'Art features +50%',rar:1,tag:'ART'},
  {id:'focus_SOUND',name:'Sound Design',desc:'Sound features +50%',rar:1,tag:'SOUND'},
  {id:'focus_STORY',name:'Narrative Design',desc:'Story features +50%',rar:1,tag:'STORY'},
  {id:'focus_MULTI',name:'Online Services',desc:'Multi features +50%',rar:1,tag:'MULTI'},
  {id:'focus_POLISH',name:'QA Culture',desc:'Polish features +50%',rar:1,tag:'POLISH'}
];
const PERKI = {}; PERKS.forEach(p=>PERKI[p.id]=p);

/* ---------- Tech (permanent studio upgrades) ---------- */
const TECH = [
  {id:'grip',name:'Grip Strength',desc:'Claw grip +12% per level',tiers:[[800,1],[2000,2],[5000,4]]},
  {id:'cap',name:'Dual Claw',desc:'Claw can grab +1 item at once',tiers:[[3000,3],[9000,5]]},
  {id:'drops',name:'Overtime Budget',desc:'+1 drop per floor',tiers:[[2500,2],[7000,4]]},
  {id:'morale',name:'Ergonomic Chairs',desc:'+4 max morale per level',tiers:[[600,1],[1800,2],[5000,4]]},
  {id:'gfx',name:'Graphics Pipeline',desc:'Unlocks Ray Tracing in the pit',tiers:[[2200,2]]},
  {id:'net',name:'Netcode Library',desc:'Unlocks Multi features in the pit',tiers:[[1500,2]]},
  {id:'proc',name:'Procedural Generation',desc:'+3 items per pit, better rare odds',tiers:[[2800,3],[8000,5]]},
  {id:'analytics',name:'Analytics Dashboard',desc:'Reveals genre fit before you commit to a game',tiers:[[1800,2]]},
  {id:'qa',name:'QA Department',desc:'Starts each floor with 25% fewer bugs',tiers:[[3500,3],[9000,5]]},
  {id:'marketing',name:'Marketing Budget',desc:'+15% sales per level',tiers:[[1200,1],[3500,3],[9000,5]]}
];
const TECHI = {}; TECH.forEach(t=>TECHI[t.id]=t);

/* ---------- Studio levels ---------- */
const LEVEL_FANS = [0,40,120,300,700,1500,3000,6000,12000];
function levelFor(fans){ let l=1; for(let i=0;i<LEVEL_FANS.length;i++) if(fans>=LEVEL_FANS[i]) l=i+1; return l; }
function slotsFor(level){ return level>=6?4:level>=3?3:2; }
const LEVEL_NAMES = ['Garage','Spare Bedroom','Shared Office','Real Office (Lease Pending)','Floor of a Building','Questionable Open Plan','Campus','Campus with a Slide','Pocket Empire'];
const LEVEL_PERKS = {2:'RPG & Horror genres available',3:'3rd squad slot. Strategy genre. Tess & Marge available',4:'Sim genre. Gary from Legal',5:'Racing genre. Trains topic',6:'4th squad slot'};

/* ---------- Daily Game Jam modifiers ---------- */
const JAM_MODS = [
  {id:'bugs',name:'Bug Season',desc:'Twice the bugs. Squashes pay triple.'},
  {id:'budget',name:'Budget Cuts',desc:'2 fewer drops per floor. Features hit 30% harder.'},
  {id:'slick',name:'Greasy Claw',desc:'Grip -30%. Reviewers love the drama (+0.6 score).'},
  {id:'open',name:'Open Source Weekend',desc:'No Money features. All features +30%.'},
  {id:'deadline',name:'Hard Deadline',desc:'Enemies act sooner, but have 25% less HP.'},
  {id:'heroes',name:'Hero Day',desc:'Every hero appears twice in the pit.'}
];

/* ---------- Contracts ---------- */
const BOSS_NAMES = {crunch:'Crunch',scope:'Scope Creep',publisher:'The Publisher'};

/* ---------- Writing ---------- */
const STUDIO_A = ['Ctrl+Alt','Rubber Duck','Null Pointer','Sudo','Feature Creep','Unpaid Intern','Technical Debt','Third Monitor','Cold Brew','Early Access','Hotfix','Spaghetti','Mild Concern','Deprecated'];
const STUDIO_B = ['Interactive','Games','Entertainment','Studios','Collective','Labs','Productions','LLC','& Sons','Digital'];

const OUTLETS = [
  {id:'polygone',n:'PolyGone',off:-0.3},{id:'respawn',n:'The Daily Respawn',off:0.4},{id:'pq',n:'Pixel Quarterly',off:-0.6},
  {id:'dave',n:"Dave's Gaming Blog (3 followers)",off:0.2},{id:'dennis',n:'Steam user xX_Dennis_Xx',off:0.0},{id:'gfen',n:'Gamer Fuel Energy Network',off:1.6}
];
const REVIEW_QUOTES = [
 [ // 0: <3
  'I played {t} for four hours and would like them back.',
  '{t} crashed during the loading screen, which was the high point.',
  'Somewhere a producer is saying "we\'ll patch it." We will not be patching it.',
  '{t} is what happens when a spreadsheet gets a budget and no supervision.',
  'The tutorial is one text box that says "good luck."',
  'Refunds were requested. Refunds were granted. Refunds were framed.',
  'A {g} game about {p}. Regrettably.'],
 [ // 1: 3-5
  '{t} has ideas. They all belong to a different game.',
  'The {p} theme is mostly decorative, like a houseplant that is also on fire.',
  'There is a good game in here, buried under the one they shipped.',
  'It runs. It runs the way a lawnmower runs: loudly, and into things.',
  'The second hour is the first hour again, with regret.',
  'Technically a {g} game. Technically a lot of things.'],
 [ // 2: 5-6.5
  '{t} is fine. I would like that printed on the box: "Fine."',
  'Competent, forgettable, and $29.99 until it is $4.99.',
  'I finished {t} and felt nothing, which I understand is the goal of modern leisure.',
  'A perfectly adequate {g} game for people who have finished everything else, and also the dishes.',
  'There are worse ways to spend a weekend. I have spent several of them.',
  'Not good, not bad. The Switzerland of {p}.'],
 [ // 3: 6.5-8
  '{t} gets the {p} thing right, then keeps being right, which is unsettling.',
  'I told myself one more run. The sun disagreed.',
  'Tight, funny, and only occasionally held together by tape you can see.',
  'The {g} loop is sticky in a way my therapist would like to discuss.',
  'Genuinely good. I am as surprised as you are, and I\'m the one writing this.',
  'Plays like someone cared. Suspicious, in this economy.'],
 [ // 4: 8-9.3
  '{t} is the best {g} game about {p} I have played, and I have played the other one.',
  'I called in sick to finish it, then called in sick again to start over.',
  'Every system talks to every other system and none of them are arguing. Witchcraft.',
  'The sort of game that makes you angry at all your other games.',
  'A career-defining release from a studio whose career was, until recently, a rumor.'],
 [ // 5: 9.3+
  'A masterpiece. I checked with legal first. Legal said yes, twice.',
  '{t} did not raise the bar, it moved the bar to a better neighborhood.',
  'Ten out of ten. I looked for a flaw and ended up apologizing to the game.',
  'We will be talking about {t} for years. Mostly at 3 a.m., mostly quietly.']
];
const OUTLET_QUOTES = {
  dave:[ 'I wanted to like it. I want to like everything. This is why the blog has three followers.',
         'Honestly my cat has better game design. Sorry, Mr. Whiskers.',
         'Pretty okay! My mom says hi. She is one of the three followers.',
         'Solid. I bought two copies, one for the blog and one for my wife\'s boyfriend. Wait.',
         'Wow. Wow. I rewrote this review four times and I am still crying a little.',
         'I have no notes. I have eleven pages of notes. They are all praise and one is a poem.'],
  dennis:[ 'Not recommended. 11 minutes played. Refund denied for playing 11 minutes.',
           'mixed. my girlfriend left during the tutorial but that is probably unrelated',
           'ok. 100 hrs played, most of it idle. recommended.',
           'Recommended. 300 hrs. I do not want to talk about it.',
           'Recommended. I have not seen my family since Thursday.',
           '10/10 would neglect hygiene again'],
  gfen:[ 'Zap Cola presents: a game that exists! 7/10. (Sponsored.)',
         'Fueled by Zap! This game is EXTREME in some manner! (Sponsored.)',
         'Another banger! The word "banger" is in our contract. (Sponsored.)',
         'Absolutely peak gaming content! Please buy Zap Cola. (Sponsored.)',
         'Crushed it! Crushed our expectations. And a can. (Sponsored.)',
         'Sponsored content, but honestly? Even if we weren\'t paid, we would be paid. (Sponsored.)']
};
const HEADLINES = [
 ['{S} ships {t}; refund requests arrive before the download finishes','{t} reviews are in. Please sit down.','Industry insiders on {t}: "We have notes." The notes: "All of them."'],
 ['{t} launches to "mixed" reviews, "mixed" being generous','{S} promises {t} "will be good in six months"','Players find {t} "technically playable"'],
 ['{t} arrives, inoffensive as a beige wall','{S}\'s {t}: a solid six and a ringing "sure"','{t} is fine, critics confirm, with visible effort'],
 ['{S} surprises everyone, including {S}','{t} is a hit; {S} unprepared for success, support email, or sleep','Word of mouth carries {t}; word of lawyer follows'],
 ['{t} tops the charts; rivals "checking if it is too late to do something else"','{S} stock up 400% (not a public company; the number is on a napkin)','Critics divided into "loved {t}" and "lying"'],
 ['{t} declared Game of the Year by people who have not finished it','{S} an "overnight success," eleven years in the making','{t}: scientists confirm it is, in fact, good']
];
const SPECIAL_LINES = {
  bugs:['Reviewers note the "undocumented features," including the one that deletes your save.','Players have started a wiki for the bugs. It is better organized than the game.'],
  monet:['One critic counted the storefront prompts. The number got larger as they stopped counting.','"The loot boxes are tasteful, in that every one of them hurt."'],
  cancelled:['The Publisher pulled the plug. {t} shipped as "Early Access," which is the law\'s phrase for "not finished, sorry."','Released unfinished. The roadmap on the store page is a single sentence.'],
  great:['The {g}/{p} pairing had no business working. It works.','{p} + {g}: two ideas that should have met years ago.'],
  bad:['A {g} game about {p} is an answer to a question nobody asked.','Reviewers agree that {g} and {p} should be kept apart, like cats and tax law.'],
  first:['A debut. The press release says "bold new voice." The voice is mostly hold music.'],
  clean:['Notably few bugs shipped. Reviewers are suspicious and are checking for sabotage.']
};
const BOSS_TAUNTS = {
  crunch:['"Weekends are a state of mind."','"We\'ll sleep when it ships."','"Just two more hours. Same as yesterday."'],
  scope:['"What if it also had a multiplayer mode?"','"Small ask: open world."','"Can we add a... blockchain?"'],
  publisher:['"We\'re moving the date up. Forward. Obviously."','"Can it be darker? And lighter? Simultaneously?"','"Where are the microtransactions? Deep breaths."']
};
const WHIFF_LINES = ['Nothing. An empty claw is a metaphor.','Missed. The pit regrets nothing.','Grabbed air. Premium air, though.','That was a rehearsal. Right?','The claw has filed for a refund.'];
const SLIP_LINES = ['It slipped. Of course it slipped.','So close. Say it again, slower.','Gravity: 1. You: 0.','Dropped it. It was heavy with expectations.'];
const TIPS = [
  'Same-type features in a row build a chain. Chains hit harder.',
  'Every bug left in the pit makes enemy attacks hurt more.',
  'Three different feature types in a row is a "Full Stack": free shield.',
  'Heroes in the pit have one ability each per floor. Grab them when it counts.',
  'Money features pay in cash and cost you in reviews. Choose a side.',
  'Heavy items slip more often. Grip upgrades fix that, eventually.',
  'The Publisher likes one feature type per turn. Check the sign above its head.',
  'Hold your finger down during animations to fast-forward.',
  'Review scores reward bosses beaten, features shipped, and not shipping bugs.',
  'Repeating a genre/topic combo gets you a Remastered edition. Reviewers are not fooled.'
];
const HUB_QUIPS = [
  'The bank account says hello.', 'Someone microwaved fish again.', 'The coffee machine is the only reliable system in the building.',
  'Your landlord sent a gift: a late notice, personalized.', 'Slack has 47 unread. None are about the game.', 'A fan emailed. It was a bug report. Still a fan.',
  'The whiteboard says "SYNERGY" and nobody will erase it.', 'It is Tuesday somewhere. It is Tuesday here.'
];
