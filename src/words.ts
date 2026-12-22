// Eenvoudige Nederlandse woorden voor kinderen in de lagere school.
// Enkel letters a-z (geen accenten), zodat ze op elk toetsenbord vlot te typen zijn.
export const WORDS = `
de het een en is in ik je hij zij wij we ze dat die dit met mee of op om af al als aan
dag dak dal dam das deeg deel dek dik dief dier dijk dik ding doe doek doel dok dol
dom door dorp dos dag deur duif duim duin duur dus
fee feest fiets fijn file film fles flik fluit foto fris fruit
gaan gas gat geel geld gek gel geur geit gids gif gil glas glad goed gom goud gras
groen groot gum
haai haak haal haar hal hals ham hand hard hart haas hek held heel helm hem hen heus
hier hij hik hok hol hond hoed hoek hof hok hol hoog hoop hoor huid huis hut
ijs ijzig ik
ja jas jaar jij jou jong juf jurk
kaas kaal kam kar kast kat kei kers kerk kies kik kip klas klei klok knie koe koek kok
kom kool kop kort kous kraan kreeft kus
laat lam lamp land lang las leeg leef leeuw les lid lied lief lijm lijn lijst lip
lol los luid lucht lui
maan maal maf mag mals man mand mat mee meel meer mees meid mes mier mij mijl mik
mis mol mond mooi mos muis muur mug
naam nat neef nek nest net neus niet nieuw noot nu
oor oog ook oom oud ouder over
pad pak pan papa pen peer pet piet pil pit plas pluk pop post pot pret prik pup
raam radio rat red regen reis rek riem rijk rijst ring rits roos rood rok rol rook rug rups
sap sla slak slee slim slof sloot slurf smid snel sok soep spel spin spits
stad stal ster stil stok stoel storm straat sus
taal tak tas teen tegel tent thee tijd tijger tik toe tol top toren tram trein
trui tuin tulp
uil uit ui
vaak vaas vader veer veel vel ver verf vet vier vis vlag vlek vlieg vlot voet vogel vol
vos vrij vriend vuur
waar wal wand want warm was wat water weer weg wei wel wens wiel wij wil wind wit wolk
wol worm wortel
zaal zak zand zee zeef zeep zes zeil zien zin zink zit zoet zon zoon zout zus zwaan zwart
bal bad bak bank beer been beek bek bel berg bes bed bij bijl bil blad blij blik bloem
boek boer bok bol bom boom boot bord bos bot bout brood brug bus buik
cent circus clown cola
examen extra exact taxi
yoga
quiz
appel ballon banaan bezem boter cadeau dokter emmer fiets ezel gitaar haring hamer heks
jager kabouter kameel kasteel kikker koning konijn lepel liedje meeuw molen paard pinda
pizza potlood raket ridder robot schaap school slang snoep spinnen taart tafel tekening
aarde adem anker avond baard bakker beker berenpoot bever blauw blok bocht boter bril broek broer buur
dans deken dekbed diep dolfijn draak droom druif drop duif eend eiland eten feestje fluister fopneus gebak
geheim geluk giraf goochelaar grap groente grot haan handdoek helikopter hemel herder huisje iglo insect
jungle kaars kaart kamer kano kapitein ketel kever klimop knoop knuffel koffer komkommer korst krokodil kroon kruimel
ladder lepel letter lijst limonade luipaard maand magneet masker melk monster morgen motor muts muziek
nacht nagel noten olifant onweer oorbel oven paleis papegaai paraplu park pauw piano piraat plank planeet plein poes poort
rivier rugzak schat schatkist schip schommel sjaal slee sneeuw spiegel spook spoor sprong step strand strik stuur
tand tante tas telefoon toren tovenaar trap trommel tuinman vakantie varken veer veter viool vleugel voetbal vriendin
wagen wandelen wekker wesp wieg wortel zadel zaklamp zebra zeester zeil zingen zolder zwaard zwembad
tijger toverstaf vlinder vork winter zomer lente herfst zebra
`
  .split(/\s+/)
  .filter(Boolean)
  .filter((word, index, all) => all.indexOf(word) === index);

// Korte zinnen voor de laatste les. Enkel letters, spaties, komma's en punten.
export const SENTENCES = [
  'De tijger slaapt in de zon.',
  'Mijn kat heet Moos.',
  'Wij gaan naar zee, want het is warm.',
  'De juf leest een mooi boek voor.',
  'Papa bakt een taart met appels.',
  'Ik fiets elke dag naar school.',
  'De hond rent door het park.',
  'In de winter valt er sneeuw.',
  'Oma drinkt thee met een koekje.',
  'De vogel zingt in de boom.',
  'Een kikker springt in de sloot.',
  'Ik eet graag pizza met kaas.',
  'De zebra heeft zwarte en witte strepen.',
  'Wij bouwen een kasteel van zand.',
  'De maan schijnt in de nacht.',
  'Mijn broer speelt voetbal op het plein.',
  'Een koe staat in de wei.',
  'De trein rijdt heel snel.',
  'Ik typ met al mijn tien vingers.',
  'De kabouter woont onder een paddenstoel.',
  'Na school maak ik mijn huiswerk.',
  'De raket vliegt naar de maan.',
  'Mama koopt brood bij de bakker.',
  'De ridder rijdt op een wit paard.',
  'Het regent, dus ik neem mijn jas mee.',
  'In de herfst vallen de blaadjes.',
  'Een uil ziet goed in het donker.',
  'De clown in het circus is grappig.',
  'Ik lees elke avond een boek in bed.',
  'Jij mag met mij spelen.',
  'Het konijn graaft een hol onder de grond.',
  'Mijn zus kan goed op haar handen staan.',
  'De brandweer blust het vuur met water.',
  'Een spin heeft acht poten.',
  'Vandaag eten we soep met balletjes.',
  'De piraat zoekt een schat op het eiland.',
  'Wij spelen verstoppertje in de tuin.',
  'De egel rolt zich op tot een bal.',
  'Ik poets mijn tanden, en dan ga ik slapen.',
  'De tijger heeft strepen op zijn vacht.',
  'In de zomer eet ik graag een ijsje.',
  'Opa vertelt een grap en iedereen lacht.',
  'De astronaut zweeft door de raket.',
  'Mijn schoenen zijn nat van de regen.',
  'De bij vliegt van bloem naar bloem.',
  'Wij maken een kamp met dekens en kussens.',
  'De olifant spuit water met zijn slurf.',
  'Op mijn verjaardag krijg ik een taart.',
  'De zeehond glijdt op zijn buik over het ijs.',
  'Er staat een regenboog boven het huis.',
  'De tovenaar verliest zijn hoed in de wind.',
  'Ik kan al tien baantjes zwemmen.',
  'De schildpad is traag, maar hij wint toch.',
  'Mijn vriend woont in dezelfde straat.',
  'De dolfijn springt hoog uit het water.',
  'Mama zoekt haar sleutels, papa zoekt zijn bril.',
  'In het bos ruikt het naar paddenstoelen.',
  'De kok gooit de pannenkoek in de lucht.',
  'Een vos sluipt stil langs het kippenhok.',
  'De robot danst op vrolijke muziek.',
  'Ik teken een draak met groene vleugels.',
  'De sneeuwman draagt een rode sjaal.',
  'Wij fietsen langs het water naar het dorp.',
  'De giraf eet blaadjes van de hoogste boom.',
  'Mijn broer bouwt een toren van blokken.',
  'De sterren fonkelen aan de hemel.',
  'De krab loopt zijwaarts over het strand.',
  'Ik neem een appel, een banaan en een koek mee.',
  'Het paard galoppeert door het veld.',
  'De bus is te laat, dus we wachten samen.',
  'Een wolk lijkt soms op een schaap.',
  'De aap slingert van tak naar tak.',
  'Oma breit een warme trui voor mij.',
  'In de kelder staat een oude kist.',
  'De treinen rijden dag en nacht.',
  'Mijn hamster rent elke nacht in zijn wiel.',
  'De juf fluit, en de speeltijd is voorbij.',
  'Wij planten zaadjes in een pot met aarde.',
  'De dino is al heel lang uitgestorven.',
];

/** Vragen en uitroepen (les 17) */
export const QUESTIONS = [
  'Waar is mijn schoen?', 'Kijk, een regenboog!', 'Wie wil er een koekje?', 'Pas op voor de plas!', 'Hoe laat is het?',
  'Wat een grote hond!', 'Mag ik mee spelen?', 'Hoera, het is vakantie!', 'Waarom is de lucht blauw?', 'Kom snel naar buiten!',
  'Heb jij een huisdier?', 'Ik heb gewonnen!', 'Wie klopt daar op de deur?', 'Stop, de taart valt om!', 'Zie jij die vogel?',
  'Joepie, het sneeuwt!', 'Wat eten we vandaag?', 'Au, dat was mijn teen!', 'Slaapt de poes nog?', 'Goed gedaan!',
  'Kan een olifant zwemmen?', 'Help, een spin!', 'Waar woont de draak?', 'Wat ben jij snel!', 'Hoeveel poten heeft een kever?',
];

/** Woorden met é of è (les 18). De ë vraagt een dode toets, die kan een ronde niet volgen. */
export const ACCENT_WORDS = [
  'één', 'café', 'hé', 'privé', 'saté', 'logé', 'logés', 'cafés', 'comité', 'coupé',
  'hè', 'scène', 'crème', 'carrière', 'barrière', 'première', 'volière', 'crèche', 'bèta',
];

/** Om te tellen in de cijferlessen (19 en 20) */
export const PLURALS = [
  'tijgers', 'apen', 'bomen', 'boeken', 'ballen', 'vissen', 'sokken', 'knikkers', 'sterren', 'bananen', 'slangen', 'kikkers',
  'vogels', 'fietsen', 'koeken', 'muizen', 'robots', 'draken', 'eieren', 'potloden',
];

/** Alles door elkaar, voor de meesterproef (herhaling 106) */
export const MIXED_SENTENCES = [
  'Heb jij 24 knikkers?', 'Er zijn 7 dagen in een week.', 'In het café staan 15 stoelen.', 'Hé, wacht op mij!',
  'Een spin heeft 8 poten.', 'Ik zag één tijger en 36 apen!', 'Wil jij crème op je taart?', 'Mijn opa is 70 jaar.',
  'Hè, is het al 9 uur?', 'De volière heeft 48 vogels.', 'Een jaar telt 365 dagen.', 'Wie eet er 10 pannenkoeken?',
  'Onze logé slaapt op zolder.', 'Bus 52 komt om 16 uur.', 'Wauw, jij kent alle toetsen!', 'De film begint met één grote scène.',
];
