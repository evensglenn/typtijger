// De accessoires van de tijger, in het assenstelsel van Tiger.tsx (kop: midden 100,112, straal 78 x 70).

const LINE = { stroke: '#1c1917', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** Deze nemen de plaats in van de kroon of de bril van de tijger zelf */
export const HATS = ['pet', 'feesthoed', 'piratenhoed', 'koptelefoon'];
export const GLASSES = ['zonnebril'];

export function Outfit({ id }: { id: string }) {
  switch (id) {
    case 'strik':
      return (
        <g fill="#ef4444" {...LINE}>
          <path d="M100 180 L66 164 L66 196 Z M100 180 L134 164 L134 196 Z" />
          <circle cx={100} cy={180} r={8} fill="#dc2626" />
        </g>
      );
    case 'bloem':
      return (
        <g transform="translate(150 54)">
          {[0, 72, 144, 216, 288].map(angle => (
            <circle key={angle} cx={0} cy={-14} r={11} fill="#f472b6" stroke="#be185d" strokeWidth={2} transform={`rotate(${angle})`} />
          ))}
          <circle r={8} fill="#facc15" stroke="#a16207" strokeWidth={2} />
        </g>
      );
    case 'pet':
      return (
        <g fill="#2563eb" {...LINE}>
          <path d="M46 66 C46 14 154 14 154 66 Z" />
          <path d="M100 66 C130 56 176 58 192 74 C170 78 130 78 100 66 Z" fill="#1d4ed8" />
          <circle cx={100} cy={26} r={5} fill="#facc15" />
        </g>
      );
    case 'zonnebril':
      return (
        <g fill="#1c1917" {...LINE}>
          <path d="M46 88 L94 88 C95 116 84 122 70 122 C54 122 46 112 46 88 Z M106 88 L154 88 C154 112 146 122 130 122 C116 122 105 116 106 88 Z" />
          <path d="M94 92 L106 92 M46 92 L26 88 M154 92 L174 88" fill="none" strokeWidth={5} />
          <path d="M56 96 L66 96 M116 96 L126 96" stroke="#fff" opacity={0.7} strokeWidth={4} />
        </g>
      );
    case 'sjaal':
      return (
        <g fill="#0ea5e9" {...LINE}>
          <path d="M126 174 L148 172 L154 198 L132 198 Z" fill="#0284c7" />
          <path d="M46 162 C76 184 124 184 154 162 L160 176 C128 200 72 200 40 176 Z" />
          <path d="M72 176 L70 190 M100 180 L100 194 M128 176 L130 190" stroke="#fff" strokeWidth={5} />
        </g>
      );
    case 'feesthoed':
      return (
        <g {...LINE}>
          <path d="M68 56 L100 6 L132 56 C112 64 88 64 68 56 Z" fill="#a855f7" />
          <path d="M82 40 L112 26 M76 52 L124 42" stroke="#facc15" strokeWidth={5} />
          <circle cx={100} cy={9} r={7} fill="#facc15" />
        </g>
      );
    case 'koptelefoon':
      return (
        <g {...LINE}>
          <path d="M22 104 C18 14 182 14 178 104" fill="none" stroke="#1c1917" strokeWidth={13} />
          <path d="M22 104 C18 14 182 14 178 104" fill="none" stroke="#14b8a6" strokeWidth={8} />
          <rect x={8} y={90} width={24} height={44} rx={11} fill="#0d9488" />
          <rect x={168} y={90} width={24} height={44} rx={11} fill="#0d9488" />
        </g>
      );
    case 'piratenhoed':
      return (
        <g {...LINE}>
          <path d="M24 66 C44 60 52 12 100 12 C148 12 156 60 176 66 C140 76 60 76 24 66 Z" fill="#292524" stroke="#facc15" />
          <circle cx={100} cy={38} r={11} fill="#fff" stroke="none" />
          <rect x={94} y={44} width={12} height={9} rx={2} fill="#fff" stroke="none" />
          <circle cx={96} cy={38} r={3} fill="#1c1917" stroke="none" />
          <circle cx={104} cy={38} r={3} fill="#1c1917" stroke="none" />
        </g>
      );
    default:
      return null;
  }
}
