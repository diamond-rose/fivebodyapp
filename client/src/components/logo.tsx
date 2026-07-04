// Khí Tâm Health Hub mark — a hand-painted ensō (brushstroke circle) enclosing
// a double spiral / figure-8 form, representing two connected energy centers
// (upper and lower) united in one continuous breath of Khí.
// Ring uses the sage/olive brand tone; the spiral uses the terracotta accent.
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      role="img"
      aria-label="Khí Tâm Health Hub logo"
    >
      {/* Ensō ring — sage/olive, brush-like with a deliberate opening */}
      <path
        d="M50 8
           a42 42 0 1 1 -29.7 71.7
           a42 42 0 0 1 -1.8 -2.1"
        stroke="hsl(var(--sidebar-primary))"
        strokeWidth="9"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Double spiral / figure-8 — terracotta accent */}
      <g stroke="hsl(var(--primary))" strokeWidth="3.4" strokeLinecap="round" fill="none">
        {/* Upper spiral */}
        <path d="M50 50 C50 38 42 30 34 30 C27 30 22 35 22 41 C22 46 26 50 31 50 C35 50 38 47 38 43" />
        {/* Lower spiral (mirrored) */}
        <path d="M50 50 C50 62 58 70 66 70 C73 70 78 65 78 59 C78 54 74 50 69 50 C65 50 62 53 62 57" />
        {/* Connecting spine through center */}
        <path d="M50 50 C46 46 46 40 50 36 C54 32 60 32 63 36" opacity="0.001" />
      </g>
    </svg>
  );
}
