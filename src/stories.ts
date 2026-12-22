// Korte verhaaltjes die je in één ronde helemaal typt.
// Enkel letters, spaties, komma's en punten: dat kent een kind na les 15.

export interface Story {
  /** Vast nummer (301 en verder), komt in de recente rondes terecht. Nooit hergebruiken. */
  id: number;
  title: string;
  text: string;
  /** Mopje: met ? en !, dus pas na les 17 */
  joke?: boolean;
}

export const STORIES: Story[] = [
  {
    id: 301,
    title: 'De verlegen tijger',
    text: 'Tijger Tom durft niet te brullen. Hij fluistert alleen maar. Op een dag valt een aapje in de rivier. Tom brult zo luid dat iedereen komt helpen.',
  },
  {
    id: 302,
    title: 'Een draak in de klas',
    text: 'Er zit een draak in de klas. Hij is klein en heel beleefd. Als de juf iets vraagt, steekt hij zijn staart op. Alleen niezen mag hij niet, want dan brandt zijn schrift.',
  },
  {
    id: 303,
    title: 'De robot die wou slapen',
    text: 'Robot Rik slaapt nooit. Dat vindt hij jammer. Zijn vriend Noor leest hem een boek voor. Na tien bladzijden zegt Rik zachtjes piep, en dan is het stil.',
  },
  {
    id: 304,
    title: 'Pizza op de maan',
    text: 'Lina vliegt met haar raket naar de maan. Ze heeft honger en bestelt een pizza. De koerier komt drie dagen later. De pizza is koud, maar het uitzicht is prachtig.',
  },
  {
    id: 305,
    title: 'De sok van de reus',
    text: 'In het bos ligt een blauwe sok, zo groot als een tent. Vier muizen gaan erin wonen. Dan komt de reus terug. Hij lacht en geeft hun ook de andere sok.',
  },
  {
    id: 306,
    title: 'Kat in de doos',
    text: 'Papa koopt een duur bed voor de kat. De kat kijkt naar het bed en snuffelt eraan. Dan stapt ze in de lege doos. Daar slaapt ze nu elke nacht.',
  },
  {
    id: 307,
    title: 'De schat van opa',
    text: 'Opa heeft een oude kaart met een rood kruis. Wij graven een diep gat in de tuin. We vinden een blikken doos vol knikkers. Opa verstopte ze toen hij zeven was.',
  },
  {
    id: 308,
    title: 'De langzaamste race',
    text: 'Een slak en een schildpad doen een wedstrijd. Na een uur zijn ze bij de eerste bloem. Daar eten ze samen een blaadje. Wie er wint, zijn ze al lang vergeten.',
  },
  {
    id: 309,
    title: 'Het monster onder het bed',
    text: 'Onder mijn bed woont een monster. Het is bang in het donker. Daarom laat ik elke avond een lampje aan. Als dank zoekt het monster al mijn verloren sokken.',
  },
  {
    id: 310,
    title: 'De beste keeper',
    text: 'Onze ploeg zoekt een keeper. Olifant Olga wil het wel proberen. Ze gaat voor het doel staan en vult het helemaal. Die dag scoort er niemand, en Olga krijgt een taart.',
  },
  {
    id: 311,
    title: 'De papegaai van de piraat',
    text: 'Piraat Pim is de weg kwijt. Zijn papegaai kent de kaart van buiten. Links bij de palmboom, zegt de vogel. Daar ligt geen goud, maar wel een berg noten.',
  },
  {
    id: 312,
    title: 'Een egel met een ballon',
    text: 'Egel Ella krijgt een rode ballon. Ze durft hem niet vast te houden. Haar vriend de mol zet een kurk op elke stekel. Nu dansen ze samen door de tuin.',
  },
  {
    id: 313,
    title: 'De trein naar gisteren',
    text: 'Op spoor drie staat een vreemde trein. Hij rijdt naar gisteren. Sam stapt in en eet zijn verjaardagstaart nog een keer. Morgen wil hij weer mee.',
  },
  {
    id: 314,
    title: 'De heks en de soep',
    text: 'Heks Hilde kookt soep voor het hele dorp. Ze doet er per ongeluk een toverdrank in. Nu kan iedereen een uur lang vliegen, zelfs de koe van de boer.',
  },
  {
    id: 315,
    title: 'Het kleinste orkest',
    text: 'In een oude viool wonen vijf krekels. Elke avond spelen ze een lied. De buren denken dat het de radio is. Alleen de kat weet beter, en die zwijgt.',
  },
];

/** Mopjes staan apart: er komen vraagtekens en uitroeptekens in voor */
export const JOKES: Story[] = [
  { id: 351, joke: true, title: 'De toverhond', text: 'Welke hond kan toveren? Een labracadabrador!' },
  { id: 352, joke: true, title: 'Nul en acht', text: 'Wat zegt de nul tegen de acht? Wat heb jij een mooie riem aan!' },
  { id: 353, joke: true, title: 'Hoog springen', text: 'Welk dier kan hoger springen dan een huis? Elk dier, want een huis kan niet springen!' },
  { id: 354, joke: true, title: 'Geen huiswerk', text: 'Juf, krijg ik straf voor iets wat ik niet gedaan heb? Natuurlijk niet! Oef, ik heb mijn huiswerk niet gedaan.' },
  { id: 355, joke: true, title: 'Een vlieg in de soep', text: 'Ober, er zit een vlieg in mijn soep! Stil, meneer. Straks wil iedereen er een!' },
  { id: 356, joke: true, title: 'Twee tomaten', text: 'Twee tomaten steken de straat over. Pas op, een auto! Waar dan? Pats! Kom mee, ketchup.' },
];

export const getStory = (id: number) => [...STORIES, ...JOKES].find(story => story.id === id);
