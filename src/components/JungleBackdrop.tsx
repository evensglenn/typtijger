/** Enkele grote bladeren in de hoeken. Bewust weinig contrast, zodat ze niet afleiden. */
export function JungleBackdrop() {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <Leaves className="absolute -top-16 -right-20 w-72 sm:w-96 rotate-180 text-[#dbe9cf] dark:text-[#13221a]" />
      <Leaves className="absolute -bottom-16 -left-20 w-72 sm:w-96 text-[#dbe9cf] dark:text-[#13221a]" />
    </div>
  );
}

function Leaves({ className }: { className: string }) {
  const leaf = 'M0 0 C 26 -40 30 -110 0 -170 C -30 -110 -26 -40 0 0 Z';
  return (
    <svg viewBox="0 0 300 300" className={className} fill="currentColor">
      {[-4, 24, 52, 80].map((angle, i) => (
        <g key={angle} transform={`translate(60 250) rotate(${angle}) scale(${i % 2 === 0 ? 1.25 : 1.05})`}>
          <path d={leaf} opacity={i % 2 === 0 ? 1 : 0.7} />
          <path d="M0 -6 V -150" strokeWidth={2} className="stroke-white/40 dark:stroke-white/5" />
        </g>
      ))}
    </svg>
  );
}
