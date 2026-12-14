// Hand-drawn doodles and filters from the original page.
export function DoodleDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <filter id="wobble" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" />
        </filter>
        <filter id="crayon" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="6" />
        </filter>
        <g id="g-star"><path d="M20 3 C21.5 12 23 14 30 16 C23 18 21.5 20 20 29 C18.5 20 17 18 10 16 C17 14 18.5 12 20 3 Z" fill="none" stroke="#2E2A26" strokeWidth="2.4" strokeLinejoin="round" filter="url(#wobble)" /></g>
        <g id="g-heart"><path d="M18 30 C6 21 4 13 9 8.5 C13 5 17 7.5 18 11 C19 7.5 23 5 27 8.5 C32 13 30 21 18 30 Z" fill="none" stroke="#C4699C" strokeWidth="2.6" strokeLinecap="round" filter="url(#wobble)" /></g>
        <g id="g-spiral"><path d="M24 24 C24 20 20 18 17 20 C13 23 14 29 19 31 C26 34 33 28 32 21 C31 12 21 7 12 11 C3 15 1 27 8 35" fill="none" stroke="#4FA3BC" strokeWidth="2.6" strokeLinecap="round" filter="url(#wobble)" /></g>
        <g id="g-arrow"><path d="M6 44 C18 40 30 28 34 12" fill="none" stroke="#2E2A26" strokeWidth="2.6" strokeLinecap="round" filter="url(#wobble)" /><path d="M27 16 L34 11 L36 20" fill="none" stroke="#2E2A26" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" filter="url(#wobble)" /></g>
        <g id="g-aster"><path d="M20 6 L20 34 M6 20 L34 20 M10 10 L30 30 M30 10 L10 30" stroke="#C8A845" strokeWidth="2.4" strokeLinecap="round" filter="url(#wobble)" /></g>
        <g id="g-squig"><path d="M4 10 C14 2 22 18 32 10 C42 2 50 18 60 10 C70 2 78 18 88 10 C98 2 106 18 116 10" fill="none" strokeWidth="3" strokeLinecap="round" filter="url(#wobble)" /></g>
      </defs>
    </svg>
  );
}

const BOXES = { star: '0 0 40 32', heart: '0 0 36 34', spiral: '0 0 36 40', arrow: '0 0 40 48', aster: '0 0 40 40' };

export function Doodle({ kind, className }) {
  return (
    <span className={`doodle ${className}`} aria-hidden="true">
      <svg viewBox={BOXES[kind]}><use href={`#g-${kind}`} /></svg>
    </span>
  );
}
