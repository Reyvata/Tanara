// Tara, the Tanara mascot. Placeholder SVG until a designed character exists.
export function Mascot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Tara the mascot">
      <circle cx="60" cy="60" r="52" fill="#FFC300" />
      <circle cx="60" cy="60" r="52" fill="none" stroke="#1D71B8" strokeWidth="6" />
      <circle cx="44" cy="52" r="8" fill="#1D2A3A" />
      <circle cx="76" cy="52" r="8" fill="#1D2A3A" />
      <circle cx="46" cy="50" r="2.5" fill="#fff" />
      <circle cx="78" cy="50" r="2.5" fill="#fff" />
      <path d="M44 78 Q60 94 76 78" fill="none" stroke="#1D2A3A" strokeWidth="6" strokeLinecap="round" />
      <circle cx="36" cy="70" r="6" fill="#E63946" opacity="0.5" />
      <circle cx="84" cy="70" r="6" fill="#E63946" opacity="0.5" />
    </svg>
  );
}
