// Letterfall word list: common English words, 3 to 8 letters.
// A word only counts when it is in this list, so it stays generous on the
// words a player is most likely to try, and strict on nonsense strings.

const WORD_TEXT =
  // 3 letters
  'act add age ago air all and ant ape apt arc arm art ash ask ate ' +
  'bad bag bar bat bay bed bee beg bet big bit bow box boy bus but buy ' +
  'cab can cap car cat cod cog cop cow cry cup cut dab dad dam day den dew ' +
  'did die dig dim dip dog dot dry due dug ear eat egg ego elk elm end era ' +
  'eve eye fan far fat fed fee few fig fin fir fit fix fog for fox fun fur ' +
  'gap gas gem get gig gin got gum gun gut guy gym ham has hat hay hen her ' +
  'hey hid him hip his hit hog hop hot how hub hue hug hum hut ice ill ink ' +
  'inn ion jam jar jaw jet job jog joy jug jut keg ken key kid kin kit lab ' +
  'lad lag lap law lay leg let lid lie lip lit log lot low mad man map mar ' +
  'mat may men met mix mom mud mug nap net new nil nod nor not now nut oak ' +
  'oar odd off oil old one opt orb ore our out owl own pad pal pan par pat ' +
  'paw pay pea pen per pet pie pig pin pit pod pop pot pry pub pun pup put ' +
  'rag ram ran rap rat raw ray red rib rid rig rim rip rob rod rot row rub ' +
  'rug rum run rut sad sag sap sat saw say sea see set sew she shy sin sip ' +
  'sir sit six ski sky sly sob sod son sow soy spa spy sty sub sum sun tab ' +
  'tad tag tan tap tar tea ten the tie tin tip toe ton too top tow toy try ' +
  'tub tug two use van vat vet via vow war was wax way web wed wet who why ' +
  'wig win wit wok won yak yam yap yaw yen yes yet you zip zoo ' +
  // 4 letters
  'able acid also area army away baby back bake ball band bank bare bark barn ' +
  'base bath beam bean bear beat beef beer bell belt bend best bill bird bite ' +
  'blow blue boat body boil bold bolt bomb bond bone book boom boot bore born ' +
  'boss both bowl bulk bump burn bush busy cafe cage cake calf call calm came ' +
  'camp cane cape care cart case cash cast cave cell cent chap chat chef chew ' +
  'chin chip chop cite city clam clan clap claw clay clip club clue coal coat ' +
  'code coil coin cold colt comb come cone cook cool cope copy cord core cork ' +
  'corn cost cozy crab crew crib crop crow cube cult cure curl cute dare dark ' +
  'dart dash data date dawn dead deal dear debt deck deed deep deer demo dent ' +
  'deny desk dial dice diet dime dine dirt dish dive dock doll dome done door ' +
  'dose dove down drag draw drew drip drop drum duck dude dull dump dune dust ' +
  'duty each earn ease east easy echo edge edit else emit empty even ever exam ' +
  'exit fact fade fail fair fall fame farm fast fate fear feed feel feet fell ' +
  'felt fence few field file fill film find fine fire firm fish flag flame ' +
  'flat flee flex flip flow foam foil fold folk fond food fool foot ford fork ' +
  'form fort foul four free frog from fuel full fund funk fury gain game gap ' +
  'gaps garden gas gate gave gear gem gene gift girl give glad glass glide ' +
  'globe glory glove glow goal goat gold golf gone good gore gown grab grade ' +
  'grain grand grant grape graph grasp grass grave gray great green greet ' +
  'grief grin grip grit groan group grow grub guard guess guest guide guilt ' +
  'gulf gull gulp guru gust habit hair half hall hand hang hard harm hash ' +
  'hate have hawk haze head heal heap hear heart heat heel heir held help ' +
  'herb herd here hero hide high hike hill hint hire hiss hold hole holy ' +
  'home honest honey hook hope horn hose host hotel hour house huge hull ' +
  'hunt hurry hurt icon idea idle inch info ink inn into iron isle item ' +
  'jail jam jazz jeans jet job join joke jolt joy judge juice jump junk jury ' +
  'just keen keep kept key kick kid kill kind king kiss kite knee knew knit ' +
  'knot know lab label lace lack lady lake lamp land lane lap large lark ' +
  'lash last late laugh lava law lawn lay lazy lead leaf leak lean leap ' +
  'learn lease least left leg lend lens lent less let lid lie life lift ' +
  'like limb line link lion lip list live load loan lock log lone long look ' +
  'loop lord lose loss lost loud love low luck lump lunch lung lure lush ' +
  'made magic mail main make male mall man mane many map march mark mask ' +
  'mass mast mate math maze meal mean meat meet melt memo mend menu mere ' +
  'mess metal mew mice mick mid mild mile milk mill mind mine mint miss ' +
  'mist moan mock mode mold mole mom monk mood moon moor more morn most ' +
  'moth move much mud mug mule mull muse mush must mute myth nail name ' +
  'nap nape near neat neck need nest net next nice nick nine node none ' +
  'noon norm nose note noun now numb nut oak oar oath obey odds off oil ' +
  'old omit once one only onto open oral orbit organ oven over owe owl own ' +
  'pace pack page paid pain pair pale palm pan pane pang pant papa park ' +
  'part pass past path peak pear peas peat peel peer peg pen pence pep ' +
  'perch perk pest pet pick pie pig pile pine pink pint pipe pit pity ' +
  'plan plane plant plate play plea plot plug plum plus poem poet poke ' +
  'pole poll pond pool poor pope pop pore port pose post pot pour pout ' +
  'pram pray prep prey pride prim print prior prism privy prize pro ' +
  'prod prop prose proud prow pub puff pull pulp pulse pump punch pure ' +
  'purr push put quad quid quit quiz race rack rage raid rain raise ' +
  'ramp rang rank rant rap rare rash rate rave raw ray read real reap ' +
  'rear redo reed reel rein rely rent rest rice rich ride rig right ' +
  'rim ring riot ripe rise risk road roam roar robe rock rod role roll ' +
  'roof room root rope rose rosy rot rote rough round rout row royal rub ' +
  'rude rug ruin rule rump run rung runt rush rust rut sack safe saga ' +
  'sage sail sale salt same sand sane sang sap sash sat save saw say ' +
  'scar seal seam seat sect seed seek seem seep sell semi send sent ' +
  'serf set sew sham shed ship shoe shop shot shut shy sick side sigh ' +
  'sign silk sill silt sim sin sing sink sir sit site six size skate ' +
  'skein skew ski skid skill skin skirt sky slam slap sled sleek sleep ' +
  'sleet slept slice slick slid slim slip slit slot slow slug slum sly ' +
  'smack small smart smash smell smile smirk smoke smooth snack snail ' +
  'snake snap snip snow snug soak soap sob soft soil sold sole solo ' +
  'some son song soon sore sort soul soup sour soy span spar spat ' +
  'spec sped spell spend spent spin spit spot spry spud spun spur ' +
  'stab stag stair stake stale stall stamp stand star stare stark ' +
  'start stay steak steal steam steel stem step stew stick stiff ' +
  'still sting stint stir stock stole stone stood stool stoop stop ' +
  'store storm stout stove stray straw stray strip strut stub stud ' +
  'stun style sub such suds sue suit sulk sum sung sunk sun super ' +
  'surge surf surge swab swam swap swat sway swear sweat sweep ' +
  'sweet swell swept swift swim swine swing swirl swish swoop ' +
  'sync tact tag tail take tale talk tall tame tamp tang tank tap ' +
  'tape tard task taste taut tax tea teach teak tear teem tell ' +
  'temp tend tent term test text than that thaw the them then ' +
  'they thin thing think third this thorn those though thought ' +
  'thud thus tick tide tidy tie tier tight tile till tilt time ' +
  'tin ting tint tiny tip tire toad toast today toe toil told ' +
  'toll tone tong tool toot top tore torn toss total touch ' +
  'tough tour tout towel tower town toy trace track tract ' +
  'trade trail train trait tram trap tray tread treat tree ' +
  'trek trend trial tribe trick tried trim trip trod troll ' +
  'troop trot true trump trunk trust truth try tube tuck ' +
  'tug tuna tune turf turn tutor twin type ugly ulcer ' +
  'unit unity until upon upper urban urge use used ' +
  'vain vale vamp van vain vary vast vault veal veil ' +
  'vein vend verb very vest veto via vice view vile ' +
  'vine vint void volt vote vow wade wage waist wait ' +
  'wake walk wall wand want ward warm warn wash wasp ' +
  'waste watch water wave wavy waxy weak weal wear ' +
  'web weed week weep weigh weird weld well welt ' +
  'went were west wet what wheel when whim whip ' +
  'whir whit who whom whose why wick wide wife ' +
  'wild will wilt win wind wine wing wink wipe ' +
  'wire wise wish wisp with woe wok woke wolf ' +
  'womb wood wool word wore work worm worn ' +
  'wrap wren wrist writ wrong yard yarn year ' +
  'yeah yell yelp yen yes yet yoke yolk you ' +
  'zero zest zinc zone zoom ' +
  // 5-8 letters
  'about above abuse actor acute admit adopt adult after again agent agree ' +
  'ahead alarm album alert alike alive allow alone along alpha always amber ' +
  'amend among amount amuse anchor ancient anger angle angry animal ankle ' +
  'annual answer apart appeal appear apple apply april argue arise armed ' +
  'armor around arrange arrest arrive arrow artist ashamed asleep aspect ' +
  'assess asset assign assist assume assure athlete attach attack attempt ' +
  'attend attract august aunt author autumn avenue average avoid awake award ' +
  'aware awful axis baby back badge bake balance ball ban band bank bar ' +
  'bare bargain bark barn base basic basis basket bath battle beach beam ' +
  'bear beat beauty become bed beef beer before begin behave behind being ' +
  'belief bell belong below belt bench bend benefit best bet better beyond ' +
  'bible bid big bill billion bind bird birth bite bitter black blade blame ' +
  'blank blast bleed blend bless blind block blood blow blue board boat body ' +
  'boil bold bolt bomb bond bone bonus book boost boot border bore born boss ' +
  'both bottle bottom bought bounce bound bowl box boy brain branch brand ' +
  'brave bread break breath breeze brick bridge brief bright bring broad ' +
  'broken bronze brook brother brown brush bubble budget bug build bullet ' +
  'bunch burden burn burst bury bus bush business busy but butter button ' +
  'buy buyer buzz cable cage cake call calm camera camp can canal cancel ' +
  'cancer candle candy capital captain car carbon card care career careful ' +
  'carpet carry cart case cash cast castle cat catch cause cease ceiling ' +
  'center century certain chain chair chalk chance change channel chaos ' +
  'chapter charge charity chart chase cheap check cheese chef chest chicken ' +
  'chief child chip chocolate choice choose chop church circle citizen city ' +
  'civil claim class classic clean clear clerk clever click client climate ' +
  'climb clock close cloth cloud club coach coal coast coat code coffee coin ' +
  'cold collect college colony color column combat combine come comfort comic ' +
  'command comment common company compare compete complete complex computer ' +
  'concept concern concert conclude condition conduct conference confirm ' +
  'conflict congress connect consider consist constant contact contain ' +
  'content contest context control cook cool cope copy core corn correct ' +
  'cost cotton couch could count country county couple course court cousin ' +
  'cover crack craft crash crazy cream create credit crew crime crisis ' +
  'crisp critic crop cross crowd crucial cruel crush cry culture cup cure ' +
  'curious current curtain curve custom cut cycle daily damage dance danger ' +
  'dare dark data date daughter dawn day dead deal dear death debate debt ' +
  'decade decide declare decline deep deer defeat defend define degree ' +
  'delay deliver demand demo deny depend deposit depth deputy derive ' +
  'describe desert design desire desk despite detail detect determine ' +
  'develop device devil devote diagram dial diamond diary did die diet ' +
  'differ digital dinner direct dirt dirty disagree discover discuss ' +
  'disease dish dismiss display distance distinct district divide doctor ' +
  'dog dollar domain door dose dot double doubt dove down dozen draft drag ' +
  'drama draw dream dress drift drill drink drive drop drum dry duck due ' +
  'dull dump during dust duty eager eagle ear early earn earth ease east ' +
  'easy eat echo edge edit editor effect effort egg eight either elbow ' +
  'elder elect element elephant elite else email embrace emerge emotion ' +
  'employ empty enable end enemy energy engage engine enjoy enough ensure ' +
  'enter entire entry envelope equal equip era error escape essay ' +
  'essential estate estimate ethics even evening event ever every ' +
  'evidence evil exact exam example exceed except exchange excite excuse ' +
  'exercise exist exit expand expect expense expert explain explode ' +
  'explore export expose express extend extra extreme eye face fact ' +
  'factor fail fair faith fall false fame family famous fan fancy far ' +
  'farm fashion fast fat fate father fault favor fear feather feature ' +
  'fee feed feel fellow female fence few field fierce fight figure file ' +
  'fill film final finance find fine finger finish fire firm first fish ' +
  'fit fix flag flame flash flat flavor flee fleet flesh flight float ' +
  'flood floor flour flow flower fluid fly focus fog fold folk follow ' +
  'fond food fool foot for force forest forget fork form fort fortune ' +
  'forward found fox frame free freeze fresh friend from front frost ' +
  'fruit fuel full fun fund funny fur gain game gap garden gas gate ' +
  'gather gave gear gem gender gene general gentle get gift girl give ' +
  'glad glass glide global glory glove glow goal goat god gold golf ' +
  'gone good got govern grab grade grain grand grant grape graph grasp ' +
  'grass grave gray great green greet grief grin grip ground group grow ' +
  'guard guess guest guide guilty guitar gun guy habit hair half hall ' +
  'hand handle hang happen happy hard harm hat hate have head heal ' +
  'health hear heart heat heavy heel height held hell hello help her ' +
  'here hero hers hey hide high hill him hint hire his history hit ' +
  'hobby hold hole holiday holy home honest honey honor hook hope ' +
  'horizon horn horse host hot hotel hour house how huge human humor ' +
  'hunt hurry hurt husband idea ideal idle ignore ill image imagine ' +
  'impact import improve inch income indeed index indoor infant info ' +
  'ink inner input insect inside insist inspect inspire install ' +
  'instant instead instrument insult intact intake integer intend ' +
  'intense intent interact interest internal internet interpret ' +
  'interrupt interview into introduce invent invest invite involve ' +
  'iron island issue item itself jacket jail jam jazz jeans jet jewel ' +
  'job join joint joke journal journey joy judge juice jump jungle ' +
  'junior junk jury just keen keep kept key kick kid kill kind king ' +
  'kiss kitchen knee knife knock know label labor lack ladder lady ' +
  'lake lamp land lane language lap large last late laugh launch law ' +
  'lawn layer lazy lead leaf league lean learn least leather leave ' +
  'lecture left leg legal lemon lend length lens less lesson let ' +
  'letter level lie life lift light like likely limb limit line link ' +
  'lion lip liquid list listen little live load loan local lock log ' +
  'lonely long look loose lord lose loss lot loud love low luck lunch ' +
  'lung machine made magic mail main major make male mall manage ' +
  'manner many map march mark market marry mass master match mate ' +
  'math matter maybe mayor meal mean meat media meet melt member ' +
  'memory mental mention menu mere merit mess metal meter method ' +
  'middle might mild mile milk mill mind mine minor minute mirror ' +
  'miss mix mode model modern modest moment money month mood moon ' +
  'moral morning most mother motion motor mount mouse mouth move ' +
  'movie much mud mug muscle music must mutual myself nail name ' +
  'narrow nation native nature near neat neck need needle neighbor ' +
  'neither nerve nest net network neutral never new news next nice ' +
  'night nine noble noise none noon norm north nose note nothing ' +
  'notice notion novel now number nurse nut obey object oblige ' +
  'obtain obvious occur ocean offer officer often oil old once one ' +
  'only onto open opera opinion oppose option oral orbit order ' +
  'organ origin other our out outer output outside oven over owe ' +
  'own owner pace pack page pain paint pair palace pale panel ' +
  'panic paper parade parent park part party pass past path ' +
  'patient pattern pause pay peace peak pen pencil people pepper ' +
  'perfect perform perhaps period permit person phase phone photo ' +
  'phrase pick picnic picture piece pile pilot pink pipe pitch ' +
  'pity place plain plan plane planet plant plastic plate play ' +
  'plaza please plenty plot plug plus pocket poem poet point pole ' +
  'police policy poll pond pool poor port pose post pound pour ' +
  'powder power praise pray preach precise predict prefer prepare ' +
  'present press pretty prevent price pride priest prime print ' +
  'prior prison private prize problem proceed process produce ' +
  'product profile profit program project promise prompt proof ' +
  'proper propose prospect protect proud prove provide public ' +
  'pull pulse pump punch pupil pure purple purpose push puzzle ' +
  'quality queen query quest quick quiet quit quite quiz quote ' +
  'race rack radio rail rain raise rally range rank rapid rare ' +
  'rate rather reach react read ready real realm reap rear ' +
  'reason rebel recall recent recipe record reduce refer reflect ' +
  'reform refuse regard region regret regular reject relate relax ' +
  'release relief rely remain remark remedy remember remind ' +
  'remote remove rent repair repeat replace reply report ' +
  'represent request require rescue research reserve resign ' +
  'resist resolve resort respect respond rest result retire ' +
  'return reveal revenue review reward rice rich ride right ' +
  'ring rise risk river road rock role roll roof room root rope ' +
  'rose rough round route royal rude ruin rule rural rush safe ' +
  'sail salad sale salt same sample sand save scale scare ' +
  'scene scent school science scope score scout scrap scream ' +
  'screen screw sea seal search season seat second secret ' +
  'section sector secure seed seek seem select self sell send ' +
  'senior sense sent series serve settle seven several severe ' +
  'shade shake shall shame shape share sharp sheep sheet shelf ' +
  'shell shift shine ship shirt shock shoe shoot shop shore ' +
  'short shot should shout show shut shy sick side sigh sight ' +
  'sign signal silence silk silly silver similar simple since ' +
  'sing single sink sister site size skate sketch ski skill ' +
  'skin skirt sky slave sleep slice slide slight slim slip ' +
  'slope slow small smart smell smile smoke smooth snake snap ' +
  'snow soap social sock soda sofa soft soil solar sold sole ' +
  'solid solve some song soon sore sort soul sound soup sour ' +
  'source south space spare speak special speed spell spend ' +
  'sphere spin spirit spite split spoke spoon sport spot spray ' +
  'spread spring square stable staff stage stair stake stand ' +
  'star start state station stay steady steak steal steam ' +
  'steel steep stem step stick still stir stock stomach stone ' +
  'stood stop store storm story stove straight strange straw ' +
  'stream street stress stretch strict strike string strip ' +
  'stroke strong struggle student study stuff stupid style ' +
  'subject submit sudden suffer sugar suit summer super ' +
  'supply support suppose sure surface surge surprise ' +
  'surround survey survive suspect sustain swim swing ' +
  'switch symbol symptom system table tail take tale talk ' +
  'tall tank tape target task taste teach team tear tell ' +
  'tend term test text than thank that their them theme ' +
  'then theory there these they thick thin thing think ' +
  'third this those though thought three throat through ' +
  'throw thumb thus ticket tide tight time tiny title ' +
  'today together toilet told tomato tomorrow tone ' +
  'tongue tonight tool tooth topic total touch tough tour ' +
  'toward towel tower town trace track trade train trait ' +
  'trap travel tray tread treat tree trend trial tribe ' +
  'trick trip troop trouble truck true trust truth tube ' +
  'tune turn tutor twice twin type ugly ultimate unable ' +
  'uncle under unfair unfold union unit unite unity ' +
  'until upon upper upset urban urge used useful user ' +
  'usual valley value various vary vast vehicle vendor ' +
  'venture verb verify version very victim view ' +
  'village vine violate virgin visit visual vital vivid ' +
  'voice volume vote voyage wage wait wake walk wall ' +
  'want warm warn wash waste watch water wave weak ' +
  'wealth weapon wear weather weave wedding week ' +
  'weigh weird welcome well west what wheel when ' +
  'where which while whip whisper white whole whose ' +
  'wide wife wild will wind window wine wing ' +
  'winner winter wipe wire wise wish with within ' +
  'without witness wolf woman wonder wood wool word ' +
  'work world worry worth would wound wrap wrist ' +
  'write wrong yard year yell yellow yield young ' +
  'youth zero zone';

const WORDS = new Set(WORD_TEXT.split(' ').filter(Boolean));

/** A tray counts as a word when it holds at least 3 letters and the list has it. */
function isWord(text) {
  return text.length >= 3 && WORDS.has(text.toLowerCase());
}
