// Authored status glyphs: one shape per status so meaning never depends on colour (SC 1.4.1).
// Decorative: the word beside the glyph carries the meaning for screen readers.
export default function StatusGlyph({ kind, size = 12 }) {
  const common = { width: size, height: size, viewBox: '0 0 12 12', 'aria-hidden': true, focusable: 'false', className: 'glyph' };
  switch (kind) {
    case 'open':
      return <svg {...common}><circle cx="6" cy="6" r="5" fill="currentColor" /></svg>;
    case 'few':
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M6 1.4a4.6 4.6 0 0 1 0 9.2z" fill="currentColor" />
        </svg>
      );
    case 'full':
      return <svg {...common}><path d="M2.2 2.2l7.6 7.6M9.8 2.2l-7.6 7.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
    case 'past':
      return <svg {...common}><path d="M3 10L9 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
    default:
      return <svg {...common}><path d="M2 6h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
  }
}
