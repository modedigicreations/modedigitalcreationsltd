import type { Service } from "@/lib/content";

/** Decorative illustrations for each service line (brand colours, no external assets). */
export function ServiceIllustration({ kind, className = "" }: { kind: Service["illustration"]; className?: string }) {
  const common = { viewBox: "0 0 400 260", className, role: "img" as const };
  switch (kind) {
    case "code":
      return (
        <svg {...common} aria-label="Illustration of a browser window with code and a phone">
          <defs>
            <linearGradient id="gc" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#0b5cc2" />
              <stop offset="1" stopColor="#061a3a" />
            </linearGradient>
          </defs>
          <rect x="30" y="30" width="280" height="190" rx="16" fill="url(#gc)" />
          <rect x="30" y="30" width="280" height="30" rx="16" fill="#0a2856" />
          <circle cx="52" cy="45" r="5" fill="#e8303a" />
          <circle cx="68" cy="45" r="5" fill="#f5b400" />
          <circle cx="84" cy="45" r="5" fill="#22c55e" />
          <rect x="110" y="39" width="150" height="12" rx="6" fill="#0f3a78" />
          {[
            [56, 82, 60, "#22b8ef"],
            [126, 82, 90, "#ffffff"],
            [72, 104, 110, "#3a98ea"],
            [72, 126, 70, "#ffffff"],
            [152, 126, 60, "#e8303a"],
            [72, 148, 130, "#22b8ef"],
            [56, 170, 40, "#3a98ea"],
            [56, 192, 80, "#ffffff"],
          ].map(([x, y, w, c], i) => (
            <rect key={i} x={x as number} y={y as number} width={w as number} height="9" rx="4.5" fill={c as string} opacity={c === "#ffffff" ? 0.55 : 0.95} />
          ))}
          <g className="animate-float">
            <rect x="270" y="80" width="96" height="160" rx="18" fill="#ffffff" stroke="#e3e9f3" strokeWidth="3" />
            <rect x="282" y="100" width="72" height="44" rx="8" fill="#22b8ef" opacity="0.25" />
            <rect x="282" y="152" width="72" height="9" rx="4.5" fill="#0b5cc2" />
            <rect x="282" y="168" width="52" height="9" rx="4.5" fill="#55627a" opacity="0.4" />
            <rect x="282" y="196" width="72" height="24" rx="12" fill="#d9141f" />
          </g>
        </svg>
      );
    case "server":
      return (
        <svg {...common} aria-label="Illustration of server racks and a globe">
          <defs>
            <linearGradient id="gs" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#0f3a78" />
              <stop offset="1" stopColor="#030c1e" />
            </linearGradient>
          </defs>
          {[40, 150].map((x) => (
            <g key={x}>
              <rect x={x} y="40" width="96" height="190" rx="12" fill="url(#gs)" />
              {[0, 1, 2, 3, 4].map((r) => (
                <g key={r}>
                  <rect x={x + 10} y={54 + r * 34} width="76" height="24" rx="5" fill="#0a2856" />
                  <circle cx={x + 22} cy={66 + r * 34} r="4" fill={r % 3 === 0 ? "#e8303a" : "#22c55e"}>
                    <animate attributeName="opacity" values="1;0.3;1" dur={`${1.2 + r * 0.3}s`} repeatCount="indefinite" />
                  </circle>
                  <rect x={x + 34} y={63 + r * 34} width="44" height="6" rx="3" fill="#3a98ea" opacity="0.6" />
                </g>
              ))}
            </g>
          ))}
          <g className="animate-float">
            <circle cx="318" cy="110" r="52" fill="#ffffff" stroke="#e3e9f3" strokeWidth="3" />
            <circle cx="318" cy="110" r="40" fill="none" stroke="#0b5cc2" strokeWidth="3" />
            <ellipse cx="318" cy="110" rx="18" ry="40" fill="none" stroke="#0b5cc2" strokeWidth="3" />
            <line x1="278" y1="110" x2="358" y2="110" stroke="#0b5cc2" strokeWidth="3" />
            <text x="318" y="190" textAnchor="middle" fontSize="18" fontWeight="700" fill="#d9141f" fontFamily="sans-serif">
              .com.ng
            </text>
          </g>
        </svg>
      );
    case "class":
      return (
        <svg {...common} aria-label="Illustration of a training session with a screen and learners">
          <rect x="70" y="24" width="260" height="140" rx="14" fill="#061a3a" />
          <rect x="84" y="38" width="232" height="112" rx="8" fill="#0a2856" />
          <text x="100" y="74" fontSize="16" fontFamily="monospace" fill="#22b8ef">
            {"<h1>Hello, Naija</h1>"}
          </text>
          <rect x="100" y="90" width="150" height="9" rx="4.5" fill="#ffffff" opacity="0.5" />
          <rect x="100" y="108" width="110" height="9" rx="4.5" fill="#3a98ea" />
          <rect x="100" y="126" width="80" height="9" rx="4.5" fill="#e8303a" />
          <rect x="190" y="164" width="20" height="18" fill="#061a3a" />
          {[
            [90, "#0b5cc2"],
            [170, "#d9141f"],
            [250, "#22b8ef"],
            [330, "#0f3a78"],
          ].map(([x, c], i) => (
            <g key={i}>
              <circle cx={x as number} cy="200" r="16" fill="#8d5a3b" />
              <path d={`M${(x as number) - 30} 256 q30 -46 60 0 z`} fill={c as string} />
              <rect x={(x as number) - 22} y="226" width="44" height="26" rx="4" fill="#e3e9f3" />
            </g>
          ))}
        </svg>
      );
    case "ai":
      return (
        <svg {...common} aria-label="Illustration of a neural network connected to a chip">
          <defs>
            <linearGradient id="ga" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#22b8ef" />
              <stop offset="1" stopColor="#0b5cc2" />
            </linearGradient>
          </defs>
          {(() => {
            const layers = [
              [60, [60, 110, 160, 210]],
              [150, [40, 90, 140, 190, 230]],
              [240, [70, 130, 190]],
            ] as const;
            const lines: React.ReactNode[] = [];
            for (let l = 0; l < layers.length - 1; l++) {
              const [x1, ys1] = layers[l];
              const [x2, ys2] = layers[l + 1];
              ys1.forEach((y1) =>
                ys2.forEach((y2) =>
                  lines.push(<line key={`${l}-${y1}-${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3a98ea" strokeOpacity="0.35" strokeWidth="1.5" />),
                ),
              );
            }
            return (
              <>
                {lines}
                {layers.map(([x, ys]) =>
                  ys.map((y, i) => <circle key={`${x}-${y}`} cx={x} cy={y} r="10" fill={i === 1 && x === 150 ? "#d9141f" : "url(#ga)"} />),
                )}
              </>
            );
          })()}
          <line x1="250" y1="130" x2="282" y2="130" stroke="#0b5cc2" strokeWidth="3" />
          <g className="animate-float">
            <rect x="282" y="78" width="96" height="104" rx="14" fill="#061a3a" />
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <rect x={292 + i * 22} y="66" width="6" height="12" fill="#3a98ea" />
                <rect x={292 + i * 22} y="182" width="6" height="12" fill="#3a98ea" />
              </g>
            ))}
            <text x="330" y="140" textAnchor="middle" fontSize="30" fontWeight="800" fill="#ffffff" fontFamily="sans-serif">
              AI
            </text>
          </g>
        </svg>
      );
  }
}
