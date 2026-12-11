// Tara, the Tanara mascot — the Canva-generated character.
export function Mascot({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/icons/tara.png"
      alt="Tara the mascot"
      draggable={false}
      className={`select-none object-contain ${className}`}
    />
  );
}
