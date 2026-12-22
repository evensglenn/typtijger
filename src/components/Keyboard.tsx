import { FINGER_COLORS, KEYBOARD_ROWS, type KeyDef } from '../keyboard';

/** Totale breedte van elke rij in toetseenheden */
const ROW_UNITS = 15;

/** Shift-tekens die in de lessen voorkomen */
const SHOWN_SHIFT = '1234567890?.';

function keyLabel(key: KeyDef): string {
  if (key.label !== undefined) return key.label;
  return /^[a-z]$/.test(key.base) ? key.base.toUpperCase() : key.base;
}

export function Keyboard({
  highlightIds,
  flashId,
  showHighlight,
  restIds = [],
  topRow = false,
}: {
  /** Toetsen die nu nodig zijn (de toets zelf en eventueel Shift) */
  highlightIds: string[];
  /** Toets die net fout gedrukt werd */
  flashId: string | null;
  showHighlight: boolean;
  /** Toetsen waar je vingers rusten, rustig gekleurd voor je begint */
  restIds?: string[];
  /** Is de bovenste rij nodig in deze oefening? Anders blijft ze op de achtergrond */
  topRow?: boolean;
}) {
  return (
    <div className="w-full max-w-3xl mx-auto select-none" aria-hidden="true">
      <div className="flex flex-col gap-1 sm:gap-1.5 p-2 sm:p-3 rounded-2xl bg-[#dfe8d6] dark:bg-[#18241c]">
        {KEYBOARD_ROWS.map((row, rowIndex) => {
          const used = row.reduce((sum, key) => sum + (key.width ?? 1), 0);
          const side = (ROW_UNITS - used) / 2;
          return (
            <div key={rowIndex} className={`flex gap-1 sm:gap-1.5 ${rowIndex === 0 && !topRow ? 'opacity-40' : ''}`}>
              {side > 0 && <div style={{ flexGrow: side, flexBasis: 0 }} />}
              {row.map(key => {
                const isHighlighted = showHighlight && highlightIds.includes(key.id);
                const isFlash = flashId === key.id;
                const colors = FINGER_COLORS[key.finger];
                const base = key.label !== undefined && key.id !== 'space' ? 'bg-stone-100 dark:bg-stone-900/60 text-stone-400' : colors.key;
                return (
                  <div
                    key={key.id}
                    style={{ flexGrow: key.width ?? 1, flexBasis: 0 }}
                    className={`
                      relative min-w-0 h-7 sm:h-10 rounded-md sm:rounded-lg flex items-center justify-center
                      font-mono text-[10px] sm:text-sm font-bold transition-colors duration-100
                      ${isFlash ? 'bg-red-500 text-white' : isHighlighted ? `${colors.active} ring-2 ring-offset-1 ring-orange-400 dark:ring-offset-stone-900 animate-pulse` : restIds.includes(key.id) ? colors.active : `${base} text-stone-600 dark:text-stone-300`}
                    `}
                  >
                    {key.shift && SHOWN_SHIFT.includes(key.shift) ? (
                      // Zoals op de echte toets: het Shift-teken boven het gewone teken
                      <span className="flex flex-col items-center leading-none text-[9px] sm:text-xs">
                        <span>{key.shift}</span>
                        <span>{key.base}</span>
                      </span>
                    ) : (
                      <span className="truncate">{keyLabel(key)}</span>
                    )}
                    {key.bump && <span className="absolute bottom-0.5 sm:bottom-1 w-2 sm:w-3 h-0.5 rounded-full bg-current opacity-60" />}
                  </div>
                );
              })}
              {side > 0 && <div style={{ flexGrow: side, flexBasis: 0 }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
