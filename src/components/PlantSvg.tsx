import type { ReactNode } from "react";
import { getSpecies, type PlantSpecies } from "@/lib/species";

/**
 * Parametric inline-SVG plant renderer. Every species is drawn procedurally
 * for each of the 6 growth stages, so streaks translate directly into a
 * visibly taller, fuller plant. Pure server-safe component (no hooks).
 */

const GROUND = 118;
const CX = 60;
const STEM = "#3d9e60";
const STEM_DARK = "#2f7d4a";
const LEAF = "#4ab06c";
const LEAF_DARK = "#2f8a50";

const STEM_HEIGHTS = [10, 22, 40, 56, 68, 76];

interface PlantSvgProps {
  species: string;
  stage: number; // 0..5
  size?: number; // rendered width in px
  sway?: boolean;
  /** Negative CSS delay staggers neighboring plants, e.g. "-1.3s". */
  swayDelay?: string;
  sparkle?: boolean;
  className?: string;
  /** When true, plants render slightly desaturated (locked in greenhouse). */
  dimmed?: boolean;
}

export default function PlantSvg({
  species,
  stage,
  size = 120,
  sway = false,
  swayDelay,
  sparkle,
  className = "",
  dimmed = false,
}: PlantSvgProps) {
  const s = getSpecies(species);
  const clamped = Math.max(0, Math.min(5, Math.round(stage)));
  const showSparkle = sparkle ?? clamped >= 5;

  return (
    <svg
      viewBox="0 0 120 130"
      width={size}
      height={Math.round(size * (130 / 120))}
      className={className}
      style={dimmed ? { filter: "saturate(0.25) opacity(0.65)" } : undefined}
      role="img"
      aria-label={`${s.name}, growth stage ${clamped + 1} of 6`}
    >
      <g
        className={sway ? "plant-sway" : undefined}
        style={sway && swayDelay ? { animationDelay: swayDelay } : undefined}
      >
        <g key={clamped} className="plant-grow-in">
          {/* soil mound */}
          <ellipse cx={CX} cy={GROUND + 3} rx={24} ry={5.5} fill="var(--soil, #8a6647)" opacity={0.85} />
          {renderSpecies(s, clamped)}
          {showSparkle && <Sparkles color={s.accent} />}
        </g>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

function Stem({ h, w = 3, color = STEM }: { h: number; w?: number; color?: string }) {
  return (
    <path
      d={`M${CX} ${GROUND} C ${CX - 3} ${GROUND - h * 0.35} ${CX + 3} ${GROUND - h * 0.7} ${CX} ${GROUND - h}`}
      stroke={color}
      strokeWidth={w}
      fill="none"
      strokeLinecap="round"
    />
  );
}

function Leaf({
  x,
  y,
  len,
  angle,
  color = LEAF,
  flip = false,
}: {
  x: number;
  y: number;
  len: number;
  angle: number;
  color?: string;
  flip?: boolean;
}) {
  const d = `M0 0 Q ${len * 0.5} ${-len * 0.34} ${len} 0 Q ${len * 0.5} ${len * 0.34} 0 0 Z`;
  const t = `translate(${x} ${y}) ${flip ? "scale(-1,1) " : ""}rotate(${angle})`;
  return <path d={d} fill={color} transform={t} />;
}

/** Pairs of leaves along the stem; count grows with stage. */
function StemLeaves({ h, count }: { h: number; count: number }) {
  const fractions = [0.32, 0.55, 0.74, 0.88];
  const nodes: ReactNode[] = [];
  for (let i = 0; i < Math.min(count, fractions.length); i++) {
    const y = GROUND - h * fractions[i];
    const len = 16 - i * 2.5;
    nodes.push(
      <Leaf key={`l${i}`} x={CX} y={y} len={len} angle={-28 - i * 4} color={i % 2 ? LEAF_DARK : LEAF} flip />,
      <Leaf key={`r${i}`} x={CX} y={y + 4} len={len - 2} angle={-24 - i * 4} color={i % 2 ? LEAF : LEAF_DARK} />,
    );
  }
  return <>{nodes}</>;
}

function Sprout() {
  return (
    <g>
      <Stem h={10} w={2.5} />
      <Leaf x={CX} y={GROUND - 9} len={13} angle={-38} />
      <Leaf x={CX} y={GROUND - 9} len={13} angle={-38} color={LEAF_DARK} flip />
    </g>
  );
}

function Bud({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 2 C -5.5 -2 -5.5 -12 0 -15 C 5.5 -12 5.5 -2 0 2 Z" fill={color} />
      <path d="M0 2 C -6 0 -7 -5 -6 -7 C -2 -5 0 -2 0 2 Z" fill={STEM_DARK} />
      <path d="M0 2 C 6 0 7 -5 6 -7 C 2 -5 0 -2 0 2 Z" fill={STEM} />
    </g>
  );
}

function Sparkles({ color }: { color: string }) {
  const star = (cx: number, cy: number, r: number, delay: string, key: string) => (
    <path
      key={key}
      className="plant-sparkle"
      style={{ animationDelay: delay }}
      d={`M${cx} ${cy - r} L${cx + r * 0.3} ${cy - r * 0.3} L${cx + r} ${cy} L${cx + r * 0.3} ${cy + r * 0.3} L${cx} ${cy + r} L${cx - r * 0.3} ${cy + r * 0.3} L${cx - r} ${cy} L${cx - r * 0.3} ${cy - r * 0.3} Z`}
      fill={color}
      opacity={0.9}
    />
  );
  return (
    <g>
      {star(28, 44, 4, "0s", "s1")}
      {star(92, 36, 3.2, "0.8s", "s2")}
      {star(84, 70, 2.6, "1.5s", "s3")}
      {star(34, 84, 2.6, "2.1s", "s4")}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Flower heads                                                        */
/* ------------------------------------------------------------------ */

function DaisyHead({ x, y, s, scale = 1 }: { x: number; y: number; s: PlantSpecies; scale?: number }) {
  const petals: ReactNode[] = [];
  for (let k = 0; k < 8; k++) {
    petals.push(
      <ellipse
        key={k}
        cx={9}
        cy={0}
        rx={9}
        ry={3.4}
        fill={s.bloom}
        stroke="#d6d3d1"
        strokeWidth={0.5}
        transform={`rotate(${k * 45})`}
      />,
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {petals}
      <circle r={5} fill={s.accent} />
      <circle r={2.2} fill="#d97706" opacity={0.7} />
    </g>
  );
}

function TulipHead({ x, y, s, scale = 1 }: { x: number; y: number; s: PlantSpecies; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={-5} cy={-8} rx={5.4} ry={11} fill={s.bloomDark} transform="rotate(-10 -5 -8)" />
      <ellipse cx={5} cy={-8} rx={5.4} ry={11} fill={s.bloomDark} transform="rotate(10 5 -8)" />
      <ellipse cx={0} cy={-9.5} rx={5.8} ry={12} fill={s.bloom} />
      <path d="M-8 -2 Q 0 4 8 -2 L 8 0 Q 0 6 -8 0 Z" fill={s.bloomDark} opacity={0.5} />
    </g>
  );
}

function SunflowerHead({ x, y, s, scale = 1 }: { x: number; y: number; s: PlantSpecies; scale?: number }) {
  const petals: ReactNode[] = [];
  for (let k = 0; k < 12; k++) {
    petals.push(
      <ellipse key={k} cx={11.5} cy={0} rx={7.5} ry={3.2} fill={k % 2 ? s.bloom : s.bloomDark} transform={`rotate(${k * 30})`} />,
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {petals}
      <circle r={7.5} fill="#7c4a1e" />
      <circle r={5} fill="#5d3616" />
      <circle r={2} fill="#7c4a1e" />
    </g>
  );
}

function RoseHead({ x, y, s, scale = 1 }: { x: number; y: number; s: PlantSpecies; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Leaf x={-2} y={6} len={12} angle={16} color={STEM_DARK} flip />
      <Leaf x={2} y={6} len={12} angle={16} color={STEM} />
      <circle r={9} fill={s.bloomDark} />
      <circle r={6.6} fill={s.bloom} />
      <circle r={4.4} fill={s.bloomDark} />
      <circle r={2.3} fill={s.bloom} />
      <path d="M0 -9 A 9 9 0 0 1 9 0" stroke={s.accent} strokeWidth={1} fill="none" opacity={0.8} />
      <path d="M0 -4.4 A 4.4 4.4 0 0 0 -4.4 0" stroke={s.accent} strokeWidth={0.8} fill="none" opacity={0.8} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Species renderers                                                   */
/* ------------------------------------------------------------------ */

type HeadRenderer = (props: { x: number; y: number; s: PlantSpecies; scale?: number }) => ReactNode;

function flowerPlant(s: PlantSpecies, stage: number, Head: HeadRenderer) {
  if (stage === 0) return <Sprout />;
  const h = STEM_HEIGHTS[stage];
  const top = GROUND - h;

  return (
    <g>
      <Stem h={h} />
      <StemLeaves h={h} count={stage} />
      {stage === 3 && <Bud x={CX} y={top + 2} color={s.bloomDark} />}
      {stage >= 4 && Head({ x: CX, y: top - 4, s, scale: stage === 5 ? 1.15 : 1 })}
      {stage === 5 && (
        <g>
          <path
            d={`M${CX} ${GROUND - h * 0.42} C ${CX + 10} ${GROUND - h * 0.52} ${CX + 16} ${GROUND - h * 0.62} ${CX + 19} ${GROUND - h * 0.74}`}
            stroke={STEM}
            strokeWidth={2.2}
            fill="none"
            strokeLinecap="round"
          />
          {Head({ x: CX + 19, y: GROUND - h * 0.74 - 3, s, scale: 0.55 })}
        </g>
      )}
    </g>
  );
}

function fernPlant(s: PlantSpecies, stage: number) {
  if (stage === 0) return <Sprout />;
  const fronds = [0, 2, 3, 5, 7, 9][stage];
  const len = [0, 26, 38, 52, 62, 70][stage];
  const nodes: ReactNode[] = [];
  const rad = (deg: number) => (deg * Math.PI) / 180;

  for (let i = 0; i < fronds; i++) {
    const spread = fronds === 1 ? 0 : -62 + (124 / (fronds - 1)) * i;
    const centerBoost = 1 - Math.abs(spread) / 140;
    const L = len * (0.72 + 0.28 * centerBoost);
    const tip = { x: CX + Math.sin(rad(spread)) * L, y: GROUND - Math.cos(rad(spread)) * L * 0.95 };
    const ctrl = {
      x: CX + Math.sin(rad(spread * 0.45)) * L * 0.42,
      y: GROUND - Math.cos(rad(spread * 0.45)) * L * 0.55,
    };
    const p0 = { x: CX, y: GROUND };
    const color = i % 2 ? s.bloomDark : s.bloom;

    nodes.push(
      <path
        key={`f${i}`}
        d={`M${p0.x} ${p0.y} Q ${ctrl.x} ${ctrl.y} ${tip.x} ${tip.y}`}
        stroke={color}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />,
    );

    // leaflets along the frond spine
    for (let t = 0.3; t <= 0.92; t += 0.13) {
      const mt = 1 - t;
      const qx = mt * mt * p0.x + 2 * mt * t * ctrl.x + t * t * tip.x;
      const qy = mt * mt * p0.y + 2 * mt * t * ctrl.y + t * t * tip.y;
      const dx = 2 * mt * (ctrl.x - p0.x) + 2 * t * (tip.x - ctrl.x);
      const dy = 2 * mt * (ctrl.y - p0.y) + 2 * t * (tip.y - ctrl.y);
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      const ll = 7.5 * (1 - t) + 2;
      nodes.push(
        <g key={`f${i}t${t.toFixed(2)}`} transform={`translate(${qx} ${qy}) rotate(${ang})`}>
          <line x1={0} y1={0} x2={-ll * 0.5} y2={-ll} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
          <line x1={0} y1={0} x2={-ll * 0.5} y2={ll} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
        </g>,
      );
    }
  }
  return <g>{nodes}</g>;
}

function lavenderPlant(s: PlantSpecies, stage: number) {
  if (stage === 0) return <Sprout />;
  const stems = [0, 1, 2, 3, 5, 7][stage];
  const h = STEM_HEIGHTS[stage] * 0.92;
  const nodes: ReactNode[] = [];

  for (let i = 0; i < stems; i++) {
    const angle = stems === 1 ? 0 : -16 + (32 / (stems - 1)) * i;
    const grains = 5 + (stage >= 4 ? 2 : 0);
    nodes.push(
      <g key={i} transform={`rotate(${angle} ${CX} ${GROUND})`}>
        <path
          d={`M${CX} ${GROUND} C ${CX - 2} ${GROUND - h * 0.4} ${CX + 2} ${GROUND - h * 0.7} ${CX} ${GROUND - h}`}
          stroke={STEM_DARK}
          strokeWidth={1.8}
          fill="none"
          strokeLinecap="round"
        />
        {Array.from({ length: grains }).map((_, g) => (
          <ellipse
            key={g}
            cx={CX + (g % 2 ? 1.6 : -1.6)}
            cy={GROUND - h + 2 - g * 3.4}
            rx={2.6}
            ry={2}
            fill={g % 2 ? s.bloom : s.bloomDark}
          />
        ))}
      </g>,
    );
  }
  nodes.push(
    <Leaf key="bl" x={CX} y={GROUND - 6} len={15} angle={-20} color={LEAF_DARK} flip />,
    <Leaf key="br" x={CX} y={GROUND - 6} len={15} angle={-20} color={LEAF} />,
  );
  return <g>{nodes}</g>;
}

function cactusPlant(s: PlantSpecies, stage: number) {
  if (stage === 0) return <Sprout />;
  const bh = [0, 20, 32, 44, 54, 60][stage];
  const bw = [0, 14, 18, 22, 25, 27][stage];
  const bodyTop = GROUND - bh;
  const nodes: ReactNode[] = [];

  const spines = (cx: number, top: number, height: number, key: string) => {
    const rows = Math.max(2, Math.floor(height / 11));
    const out: ReactNode[] = [];
    for (let r = 0; r < rows; r++) {
      const y = top + 7 + r * (height / rows);
      out.push(
        <g key={`${key}${r}`} stroke="#eafff3" strokeWidth={1} strokeLinecap="round" opacity={0.85}>
          <line x1={cx - 3} y1={y} x2={cx - 5.5} y2={y - 2.5} />
          <line x1={cx + 3} y1={y} x2={cx + 5.5} y2={y - 2.5} />
        </g>,
      );
    }
    return out;
  };

  // arms
  if (stage >= 3) {
    nodes.push(
      <g key="armL">
        <rect x={CX - bw / 2 - 12} y={bodyTop + bh * 0.32} width={9} height={bh * 0.42} rx={4.5} fill={s.bloomDark} />
        <rect x={CX - bw / 2 - 12} y={bodyTop + bh * 0.62} width={14} height={9} rx={4.5} fill={s.bloomDark} />
      </g>,
    );
  }
  if (stage >= 4) {
    nodes.push(
      <g key="armR">
        <rect x={CX + bw / 2 + 3} y={bodyTop + bh * 0.2} width={9} height={bh * 0.5} rx={4.5} fill={s.bloomDark} />
        <rect x={CX + bw / 2 - 2} y={bodyTop + bh * 0.6} width={14} height={9} rx={4.5} fill={s.bloomDark} />
      </g>,
    );
  }

  nodes.push(
    <rect key="body" x={CX - bw / 2} y={bodyTop} width={bw} height={bh + 4} rx={bw / 2} fill={s.bloom} />,
    <line key="rib1" x1={CX} y1={bodyTop + 6} x2={CX} y2={GROUND - 2} stroke={s.bloomDark} strokeWidth={1.4} opacity={0.6} />,
  );
  if (stage >= 2) {
    nodes.push(
      <line key="rib2" x1={CX - bw * 0.24} y1={bodyTop + 9} x2={CX - bw * 0.24} y2={GROUND - 3} stroke={s.bloomDark} strokeWidth={1.2} opacity={0.5} />,
      <line key="rib3" x1={CX + bw * 0.24} y1={bodyTop + 9} x2={CX + bw * 0.24} y2={GROUND - 3} stroke={s.bloomDark} strokeWidth={1.2} opacity={0.5} />,
    );
    nodes.push(...spines(CX, bodyTop, bh, "sp"));
  }
  if (stage >= 4) {
    // desert flower on top
    const fy = bodyTop - 3;
    nodes.push(
      <g key="flower" transform={`translate(${CX} ${fy})`}>
        {Array.from({ length: 6 }).map((_, k) => (
          <ellipse key={k} cx={5} cy={0} rx={5} ry={2.4} fill={s.accent} transform={`rotate(${k * 60})`} />
        ))}
        <circle r={2.4} fill="#fbbf24" />
      </g>,
    );
  }
  return <g>{nodes}</g>;
}

function bonsaiPlant(s: PlantSpecies, stage: number) {
  const potTop = GROUND - 10;
  const pot = (
    <g key="pot">
      <path d={`M${CX - 20} ${potTop} L${CX + 20} ${potTop} L${CX + 15} ${GROUND} L${CX - 15} ${GROUND} Z`} fill="#9a4a24" />
      <rect x={CX - 22} y={potTop - 3} width={44} height={5} rx={2} fill="#7c3a1c" />
    </g>
  );

  if (stage === 0) {
    return (
      <g>
        {pot}
        <g transform={`translate(0 -10)`}>
          <Sprout />
        </g>
      </g>
    );
  }

  const th = [0, 16, 28, 38, 44, 48][stage];
  const trunkTopY = potTop - th;
  const canopies = [0, 1, 2, 3, 4, 4][stage];
  const canopyDefs = [
    { x: CX + 2, y: trunkTopY - 2, rx: 17, ry: 10 },
    { x: CX - 16, y: trunkTopY + 10, rx: 12, ry: 7.5 },
    { x: CX + 18, y: trunkTopY + 7, rx: 11, ry: 7 },
    { x: CX + 1, y: trunkTopY - 11, rx: 12, ry: 7 },
  ];
  const grow = stage >= 4 ? 1.15 : 1;

  return (
    <g>
      {pot}
      <path
        d={`M${CX - 2} ${potTop} C ${CX - 8} ${potTop - th * 0.4} ${CX + 8} ${potTop - th * 0.55} ${CX + 2} ${trunkTopY}`}
        stroke="#8b5a2b"
        strokeWidth={stage >= 3 ? 6 : 4.5}
        fill="none"
        strokeLinecap="round"
      />
      {stage >= 2 && (
        <path
          d={`M${CX} ${potTop - th * 0.45} C ${CX - 10} ${potTop - th * 0.6} ${CX - 14} ${potTop - th * 0.7} ${CX - 16} ${trunkTopY + 12}`}
          stroke="#8b5a2b"
          strokeWidth={3.5}
          fill="none"
          strokeLinecap="round"
        />
      )}
      {stage >= 3 && (
        <path
          d={`M${CX + 1} ${potTop - th * 0.55} C ${CX + 10} ${potTop - th * 0.68} ${CX + 15} ${potTop - th * 0.75} ${CX + 18} ${trunkTopY + 9}`}
          stroke="#8b5a2b"
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      )}
      {canopyDefs.slice(0, canopies).map((c, i) => (
        <g key={i}>
          <ellipse cx={c.x} cy={c.y} rx={c.rx * grow} ry={c.ry * grow} fill={LEAF_DARK} />
          <ellipse cx={c.x - c.rx * 0.25} cy={c.y - c.ry * 0.3} rx={c.rx * 0.7 * grow} ry={c.ry * 0.65 * grow} fill={LEAF} />
        </g>
      ))}
      {stage === 5 &&
        [
          [CX - 12, trunkTopY + 4],
          [CX + 9, trunkTopY - 8],
          [CX + 20, trunkTopY + 3],
          [CX - 4, trunkTopY - 13],
          [CX + 3, trunkTopY + 6],
        ].map(([bx, by], i) => <circle key={i} cx={bx} cy={by} r={2.2} fill={s.bloom} />)}
    </g>
  );
}

function renderSpecies(s: PlantSpecies, stage: number): ReactNode {
  switch (s.id) {
    case "tulip":
      return flowerPlant(s, stage, TulipHead);
    case "sunflower":
      return flowerPlant(s, stage, SunflowerHead);
    case "rose":
      return flowerPlant(s, stage, RoseHead);
    case "fern":
      return fernPlant(s, stage);
    case "lavender":
      return lavenderPlant(s, stage);
    case "cactus":
      return cactusPlant(s, stage);
    case "bonsai":
      return bonsaiPlant(s, stage);
    case "daisy":
    default:
      return flowerPlant(s, stage, DaisyHead);
  }
}
