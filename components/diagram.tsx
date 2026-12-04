function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function Diagram({ seed, className = "" }: { seed: string; className?: string }) {
  const variant = hash(seed) % 4;
  return (
    <svg
      viewBox="0 0 800 560"
      className={className}
      role="img"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="800" height="560" fill="var(--paper-2)" />
      <text
        x="40"
        y="52"
        fill="var(--muted)"
        fontSize="13"
        fontFamily="ui-monospace, monospace"
        letterSpacing="3"
      >
        {`FIG. 0${variant + 1}`}
      </text>
      {variant === 0 ? <Arcs /> : null}
      {variant === 1 ? <Orbit /> : null}
      {variant === 2 ? <Staff /> : null}
      {variant === 3 ? <Field /> : null}
    </svg>
  );
}

function Arcs() {
  return (
    <g fill="none" stroke="var(--ink)" strokeOpacity="0.55" strokeWidth="1.5">
      <circle cx="300" cy="310" r="168" />
      <circle cx="300" cy="310" r="92" />
      <path d="M120 310h360M300 130v360" strokeOpacity="0.28" />
      <circle cx="392" cy="218" r="14" fill="var(--accent)" stroke="none" />
      <path d="M520 160h200M520 210h160M520 260h220M520 310h140" strokeOpacity="0.35" />
    </g>
  );
}

function Orbit() {
  return (
    <g fill="none" stroke="var(--ink)" strokeWidth="1.5">
      <path d="M80 460c180-260 420-260 640 0" strokeOpacity="0.45" />
      <path d="M140 430c140-180 360-180 520 0" strokeOpacity="0.28" />
      <circle cx="560" cy="230" r="86" strokeOpacity="0.7" />
      <circle cx="612" cy="188" r="10" fill="var(--accent)" stroke="none" />
      <rect x="96" y="150" width="86" height="86" strokeOpacity="0.55" />
      <path d="M96 193h86M139 150v86" strokeOpacity="0.35" />
    </g>
  );
}

function Staff() {
  return (
    <g fill="none" stroke="var(--ink)" strokeWidth="1.5">
      {Array.from({ length: 8 }, (_, index) => (
        <path key={index} d={`M90 ${150 + index * 42}h620`} strokeOpacity={index % 2 ? 0.18 : 0.38} />
      ))}
      <circle cx="250" cy="276" r="70" />
      <path d="M250 206v140M180 276h140" strokeOpacity="0.4" />
      <rect x="520" y="360" width="150" height="14" fill="var(--accent)" stroke="none" />
    </g>
  );
}

function Field() {
  const dots = [];
  for (let y = 0; y < 6; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      dots.push([120 + x * 78, 140 + y * 64]);
    }
  }
  return (
    <g>
      {dots.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="var(--ink)" opacity="0.35" />
      ))}
      <circle cx="432" cy="268" r="108" fill="none" stroke="var(--ink)" strokeWidth="1.5" />
      <rect x="590" y="168" width="22" height="22" fill="var(--accent)" transform="rotate(18 601 179)" />
    </g>
  );
}
