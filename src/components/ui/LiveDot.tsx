/** The orange "live" dot. Pulses slowly; static under reduced motion. */
export function LiveDot({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`live-dot ${className}`} />;
}
