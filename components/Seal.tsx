type SealProps = {
  label: string;
  sublabel?: string;
  tone?: 'seal' | 'brass' | 'rust';
  size?: number;
  className?: string;
};

const TONES: Record<string, { ring: string; text: string; bg: string }> = {
  seal: { ring: '#1F6F50', text: '#1F6F50', bg: 'rgba(31,111,80,0.06)' },
  brass: { ring: '#B8862B', text: '#B8862B', bg: 'rgba(184,134,43,0.07)' },
  rust: { ring: '#A43A2E', text: '#A43A2E', bg: 'rgba(164,58,46,0.07)' },
};

/**
 * A stamped, slightly-imperfect seal — the recurring visual signature of the
 * product. Marks the moments a buyer or seller needs to trust: funds
 * secured, delivered, resolved. Rendered as SVG so it stays crisp and can be
 * recolored per state without shipping raster assets.
 */
export function Seal({ label, sublabel, tone = 'seal', size = 132, className = '' }: SealProps) {
  const c = TONES[tone];
  const id = label.replace(/\s+/g, '-').toLowerCase();

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      style={{ transform: 'rotate(-4deg)' }}
      role="img"
      aria-label={`${label}${sublabel ? ', ' + sublabel : ''}`}
    >
      <defs>
        <filter id={`grain-${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.05 0" />
        </filter>
        <path id={`circle-${id}`} d="M 100,100 m -78,0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0" />
      </defs>

      <circle cx="100" cy="100" r="92" fill={c.bg} />
      <circle cx="100" cy="100" r="86" fill="none" stroke={c.ring} strokeWidth="2.5" />
      <circle cx="100" cy="100" r="78" fill="none" stroke={c.ring} strokeWidth="1" strokeDasharray="1.5 4" />

      <text fontSize="11.5" letterSpacing="3" fill={c.text} fontFamily="var(--font-plex-mono)" fontWeight={500}>
        <textPath href={`#circle-${id}`} startOffset="50%" textAnchor="middle">
          PACTPAY · ESCROW PROTECTED
        </textPath>
      </text>

      <text
        x="100"
        y={sublabel ? 96 : 105}
        textAnchor="middle"
        fontFamily="var(--font-fraunces)"
        fontWeight={600}
        fontSize="20"
        fill={c.text}
      >
        {label}
      </text>
      {sublabel && (
        <text
          x="100"
          y="116"
          textAnchor="middle"
          fontFamily="var(--font-plex-sans)"
          fontSize="10.5"
          fill={c.text}
          opacity={0.85}
        >
          {sublabel}
        </text>
      )}

      <rect x="0" y="0" width="200" height="200" filter={`url(#grain-${id})`} opacity="0.6" />
    </svg>
  );
}
