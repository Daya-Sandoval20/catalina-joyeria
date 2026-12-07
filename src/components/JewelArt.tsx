/**
 * Ilustración elegante que se muestra cuando una joya aún no tiene foto.
 * El color del metal depende del material y la forma de la categoría.
 */
const METAL: Record<string, [string, string, string]> = {
  amarillo: ["#f3d98b", "#c99a3c", "#8a6420"],
  blanco: ["#f4f4f2", "#c9cbcf", "#8d9096"],
  rosado: ["#f6cdb8", "#d49276", "#9b5a44"],
  plata: ["#f5f5f5", "#bfc2c7", "#7c8086"],
};

function metalFor(material: string) {
  const m = material.toLowerCase();
  if (m.includes("blanco")) return METAL.blanco;
  if (m.includes("rosado")) return METAL.rosado;
  if (m.includes("oro")) return METAL.amarillo;
  return METAL.plata;
}

const BEADS = ["#1f6f8b", "#3fb0c9", "#e0794f", "#f2c14e", "#c94f7c", "#5a9e6f", "#7b5ea7"];
const THREADS = ["#c0563b", "#2f5d62", "#e7a33e", "#8c4a6b", "#4b7f52"];

export default function JewelArt({
  category,
  material,
  seed = 0,
  className = "",
}: {
  category: string;
  material: string;
  seed?: number;
  className?: string;
}) {
  const [hi, mid, lo] = metalFor(material);
  const gid = `g${seed}${category}`.replace(/\W/g, "");
  const isMurano = material.toLowerCase().includes("murano");
  const isThread = material.toLowerCase().includes("hilo");
  const bg = isMurano ? "#eaf1f2" : isThread ? "#f3ebe2" : material.includes("Oro") ? "#f4ede2" : "#eef0f1";

  const beads = (n: number, r: number, cx = 100, cy = 100, size = 9) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return (
        <circle
          key={i}
          cx={cx + Math.cos(a) * r}
          cy={cy + Math.sin(a) * r * 0.62}
          r={size}
          fill={BEADS[(i + seed) % BEADS.length]}
          stroke="white"
          strokeOpacity=".5"
          strokeWidth="1.5"
        />
      );
    });

  let shape: React.ReactNode;
  if (isMurano) {
    shape =
      category === "aretes" ? (
        <g>
          {[70, 130].map((x, k) => (
            <g key={x}>
              <path d={`M${x} 52 q0 -10 8 -10`} stroke={mid} strokeWidth="2.5" fill="none" />
              <circle cx={x} cy="70" r="8" fill={BEADS[(seed + k) % 7]} />
              <ellipse cx={x} cy="104" rx="15" ry="22" fill={BEADS[(seed + k + 3) % 7]} opacity=".9" />
              <ellipse cx={x - 5} cy="97" rx="4" ry="7" fill="white" opacity=".45" />
            </g>
          ))}
        </g>
      ) : (
        <g>{beads(category === "collares" ? 22 : 16, category === "collares" ? 62 : 50, 100, 104, category === "collares" ? 7 : 9)}</g>
      );
  } else if (isThread) {
    shape = (
      <g>
        {[0, 1, 2].map((k) => (
          <ellipse
            key={k}
            cx="100"
            cy="104"
            rx={54 - k * 3}
            ry={32 - k * 2}
            fill="none"
            stroke={THREADS[(seed + k) % THREADS.length]}
            strokeWidth="6"
            strokeDasharray="5 3"
            transform={`rotate(${k * 4 - 4} 100 104)`}
          />
        ))}
        <circle cx="100" cy="137" r="8" fill={`url(#${gid})`} />
      </g>
    );
  } else {
    switch (category) {
      case "aretes":
        shape = (
          <g fill="none" stroke={`url(#${gid})`} strokeWidth="7">
            <circle cx="70" cy="100" r="26" />
            <circle cx="130" cy="100" r="26" />
          </g>
        );
        break;
      case "collares":
        shape = (
          <g>
            <path d="M40 50 Q100 170 160 50" fill="none" stroke={`url(#${gid})`} strokeWidth="3.5" strokeDasharray="1 4" strokeLinecap="round" />
            <path d="M100 112 l-10 12 l10 18 l10 -18z" fill={`url(#${gid})`} />
          </g>
        );
        break;
      case "anillos":
        shape = (
          <g>
            <ellipse cx="100" cy="112" rx="36" ry="34" fill="none" stroke={`url(#${gid})`} strokeWidth="8" />
            <path d="M88 76 l12 -16 l12 16 l-12 10z" fill="#ffffff" stroke={lo} strokeWidth="1.2" />
          </g>
        );
        break;
      case "brazaletes":
        shape = <ellipse cx="100" cy="104" rx="60" ry="34" fill="none" stroke={`url(#${gid})`} strokeWidth="13" />;
        break;
      case "dijes":
        shape = (
          <g>
            <path d="M100 52 v18" stroke={mid} strokeWidth="2" />
            <path
              d="M100 140 C60 112 62 80 82 78 C92 77 98 84 100 90 C102 84 108 77 118 78 C138 80 140 112 100 140Z"
              fill={`url(#${gid})`}
            />
          </g>
        );
        break;
      default: // pulseras, tobilleras
        shape = (
          <g fill="none" stroke={`url(#${gid})`} strokeWidth="5">
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return (
                <ellipse
                  key={i}
                  cx={100 + Math.cos(a) * 55}
                  cy={104 + Math.sin(a) * 32}
                  rx="9"
                  ry="6"
                  transform={`rotate(${(a * 180) / Math.PI + 90} ${100 + Math.cos(a) * 55} ${104 + Math.sin(a) * 32})`}
                />
              );
            })}
          </g>
        );
    }
  }

  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={`${category} en ${material}`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={hi} />
          <stop offset=".5" stopColor={mid} />
          <stop offset="1" stopColor={lo} />
        </linearGradient>
        <radialGradient id={`${gid}bg`} cx=".5" cy=".42" r=".7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor={bg} />
        </radialGradient>
      </defs>
      <rect width="200" height="200" fill={`url(#${gid}bg)`} />
      <ellipse cx="100" cy="168" rx="58" ry="6" fill="#000" opacity=".05" />
      {shape}
    </svg>
  );
}
