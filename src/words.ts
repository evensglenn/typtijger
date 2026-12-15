// Eenvoudige Nederlandse woorden voor kinderen in de lagere school.
// Enkel letters a-z (geen accenten), zodat ze op elk toetsenbord vlot te typen zijn.
export const WORDS = `
de het een en is in ik je hij zij wij we ze dat die dit met mee of op om af al als aan
dag dak dal dam das deeg deel dek dik dief dier dijk dik ding dis doe doek doel dok dol
dom dood door dorp dos dag deur duif duim duin duur dus
fee feest fiets fijn file film fles flik fluit foto fris fruit
gaan gas gat geel geld gek gel geur geit gids gif gil glas glad goed gom goud graf gras
groen groot gum
haai haak haal haar hal hals ham hand hard hart haas hek held heel hel helm hem hen heus
hier hij hik hok hol hond hoed hoek hof hok hol hoog hoop hoor huid huis hut
ijs ijzig ik
ja jas jaar jij jou jong juf jurk
kaas kaal kam kar kast kat kei kers kerk kies kik kip klas klei klok knie koe koek kok
kom kool kop kort kous kraan kreeft kus
laat lam lamp land lang las leeg leef leeuw les lid lied lief lijm lijn lijst lip lis
lol los luid lucht lui
maan maal maf mag mals man mand mas mat mee meel meer mees meid mes mier mij mijl mik
mis mol mond mooi mos muis muur mug
naam nat neef nek nest net neus niet nieuw noot nu
oor oog ook oom oud ouder over
pad pak pan papa pen peer pet piet pil pit plas pluk pop post pot pret prik pup
raam radio rat red regen reis rek riem rijk rijst ring rits roos rood rok rol rook rug rups
sap sim sik sla slak slee slim slof sloot slurf smid snel sok sol soep spel spin spits
stad stal ster stil stok stoel storm straat sus
taal tak tal tas teen tegel tent ter thee tijd tijger tik toe tol top toren tram trein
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
  'Wil jij met mij spelen?',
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
].filter(sentence => /^[A-Za-z ,.]+$/.test(sentence));
