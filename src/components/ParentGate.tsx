import { useState, type FormEvent, type ReactNode } from 'react';
import { Lock } from 'lucide-react';

const newSum = () => ({ a: 13 + Math.floor(Math.random() * 6), b: 6 + Math.floor(Math.random() * 4) });

/** Klein ouderslot tegen vergissingen: geen echte beveiliging, wel genoeg om niet per ongeluk iets te wissen */
export function ParentGate({ children }: { children: ReactNode }) {
  const [step, setStep] = useState<'closed' | 'asking' | 'open'>('closed');
  const [sum, setSum] = useState(newSum);
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(false);

  if (step === 'open') return <>{children}</>;

  if (step === 'closed') {
    return (
      <button
        onClick={() => setStep('asking')}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-stone-600 hover:bg-emerald-900/5 dark:text-stone-300 dark:hover:bg-white/5 font-semibold text-sm"
      >
        <Lock className="w-4 h-4" /> Voor ouders
      </button>
    );
  }

  const check = (event: FormEvent) => {
    event.preventDefault();
    if (Number(answer) === sum.a * sum.b) {
      setStep('open');
      return;
    }
    setWrong(true);
    setSum(newSum());
    setAnswer('');
  };

  return (
    <form onSubmit={check} className="flex flex-wrap items-center justify-center gap-3">
      <label className="font-semibold text-sm flex items-center gap-2">
        Voor ouders: hoeveel is {sum.a} × {sum.b}?
        <input
          autoFocus
          inputMode="numeric"
          autoComplete="off"
          value={answer}
          onChange={event => setAnswer(event.target.value)}
          className="w-20 px-3 py-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-600 text-base"
        />
      </label>
      <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm">Verder</button>
      {wrong && <p role="alert" className="w-full text-center text-sm text-red-700 dark:text-red-300">Dat klopt niet. Hier is een nieuwe som.</p>}
    </form>
  );
}
