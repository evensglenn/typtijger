import { useState, type PointerEvent } from 'react';
import { getLesson, lessonLabel } from '../lessons';
import type { RecentRound } from '../types';

const WIDTH = 320;
const HEIGHT = 96;
const PAD = 10;

/** Nauwkeurigheid en snelheid van de laatste rondes, in twee aparte grafiekjes (elk met een eigen schaal) */
export function Growth({ rounds }: { rounds: RecentRound[] }) {
  // Eén punt is nog geen lijn
  if (rounds.length < 2) return null;
  const oldestFirst = [...rounds].reverse();
  const lowest = Math.min(...rounds.map(round => round.accuracy));

  return (
    <section>
      <h3 className="text-sm font-bold uppercase tracking-wider text-stone-400 mb-3">Zo groei je</h3>
      <div className="grid sm:grid-cols-2 gap-3">
        <LineChart
          title="Juist"
          unit="%"
          rounds={oldestFirst}
          valueOf={round => Math.floor(round.accuracy)}
          min={Math.min(70, Math.floor(lowest / 10) * 10)}
          max={100}
        />
        <LineChart
          title="Woorden per minuut"
          unit=""
          rounds={oldestFirst}
          valueOf={round => Math.round(round.wpm)}
          min={0}
          max={Math.max(10, Math.ceil(Math.max(...rounds.map(round => round.wpm)) / 10) * 10)}
        />
      </div>
      <details className="mt-2 text-sm text-stone-500 dark:text-stone-400">
        <summary className="cursor-pointer w-fit">Alle cijfers</summary>
        <table className="mt-2 w-full text-left tabular-nums [&_th]:pr-3 [&_td]:pr-3">
          <thead>
            <tr><th>Datum</th><th>Les</th><th>Juist</th><th>Snelheid</th></tr>
          </thead>
          <tbody>
            {rounds.map(round => (
              <tr key={round.at}>
                <td>{new Date(round.at).toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' })}</td>
                <td>{lessonLabel(round.lessonId)}</td>
                <td>{Math.floor(round.accuracy)}%</td>
                <td>{Math.round(round.wpm)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

function LineChart({ title, unit, rounds, valueOf, min, max }: {
  title: string;
  unit: string;
  /** Oudste eerst */
  rounds: RecentRound[];
  valueOf: (round: RecentRound) => number;
  min: number;
  max: number;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const last = rounds.length - 1;
  const shown = Math.min(selected ?? last, last);
  const x = (index: number) => PAD + (index / last) * (WIDTH - 2 * PAD);
  const y = (value: number) => HEIGHT - PAD - ((value - min) / (max - min)) * (HEIGHT - 2 * PAD);
  const points = rounds.map((round, index) => `${x(index)},${y(valueOf(round))}`).join(' ');
  const round = rounds[shown];

  // De dichtstbijzijnde ronde kiezen, zodat kinderen niet precies op een punt hoeven te mikken
  const select = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const position = ((event.clientX - box.left) / box.width) * WIDTH;
    setSelected(Math.min(last, Math.max(0, Math.round(((position - PAD) / (WIDTH - 2 * PAD)) * last))));
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-stone-900 shadow-sm p-4">
      <p className="text-sm font-semibold text-stone-600 dark:text-stone-300">{title}</p>
      <p className="font-display text-2xl font-extrabold">{valueOf(round)}{unit}</p>
      <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
        {selected === null ? 'Laatste ronde' : `${lessonLabel(round.lessonId)}: ${getLesson(round.lessonId).title}`}
      </p>
      <div className="mt-2 flex gap-2">
        <div className="flex flex-col justify-between text-[11px] text-stone-500 dark:text-stone-400 text-right" aria-hidden="true">
          <span>{max}{unit}</span>
          <span>{min}{unit}</span>
        </div>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="flex-1 min-w-0 touch-pan-y text-orange-600 dark:text-orange-500"
          role="img"
          aria-label={`${title}: van ${valueOf(rounds[0])}${unit} naar ${valueOf(rounds[last])}${unit} in de laatste ${rounds.length} rondes`}
          onPointerMove={select}
          onPointerDown={select}
          onPointerLeave={() => setSelected(null)}
        >
          {[min, max].map(value => (
            <line key={value} x1={0} x2={WIDTH} y1={y(value)} y2={y(value)} className="stroke-stone-200 dark:stroke-stone-700" />
          ))}
          {selected !== null && <line x1={x(shown)} x2={x(shown)} y1={PAD} y2={HEIGHT - PAD} className="stroke-stone-400" />}
          <polyline points={points} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={x(shown)} cy={y(valueOf(round))} r={5} fill="currentColor" strokeWidth={2} className="stroke-white dark:stroke-stone-900" />
        </svg>
      </div>
    </div>
  );
}
