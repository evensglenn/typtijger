// Korte verhaaltjes die je in één ronde helemaal typt.
// Enkel letters, spaties, komma's en punten: dat kent een kind na les 15.

export interface Story {
  /** Vast nummer (301 en verder), komt in de recente rondes terecht. Nooit hergebruiken. */
  id: number;
  title: string;
  text: string;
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
];

export const getStory = (id: number) => STORIES.find(story => story.id === id);
