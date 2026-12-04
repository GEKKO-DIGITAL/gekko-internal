import {
  ArrowsClockwise,
  BellSimple,
  Brain,
  Check,
  ChartBarHorizontal,
  Cloud,
  CreditCard,
  Cpu,
  Database,
  DeviceMobile,
  EnvelopeSimple,
  FileText,
  FlowArrow,
  Key,
  Lightning,
  LockSimple,
  MagnifyingGlass,
  MapPin,
  Minus,
  Package,
  Pause,
  PencilSimpleLine,
  PlugsConnected,
  Play,
  Scan,
  ShieldCheck,
  Square,
  SquaresFour,
  TerminalWindow,
  Truck,
  User,
  X,
} from "@phosphor-icons/react/dist/ssr";

/**
 * Icon registry. Keys are the names used across the site's content and scenes;
 * values are Phosphor glyphs. `weight` picks the style: duotone gives a soft
 * two-tone fill that picks up the brand colour, bold keeps tiny marks crisp.
 */
const ICONS = {
  layout: { Glyph: SquaresFour },
  file: { Glyph: FileText },
  box: { Glyph: Package },
  bolt: { Glyph: Lightning },
  chart: { Glyph: ChartBarHorizontal },
  pin: { Glyph: MapPin },
  scan: { Glyph: Scan, weight: "bold" },
  bell: { Glyph: BellSimple },
  user: { Glyph: User },
  cpu: { Glyph: Cpu },
  pen: { Glyph: PencilSimpleLine },
  check: { Glyph: Check, weight: "bold" },
  search: { Glyph: MagnifyingGlass, weight: "bold" },
  truck: { Glyph: Truck },
  terminal: { Glyph: TerminalWindow },
  sync: { Glyph: ArrowsClockwise, weight: "bold" },
  lock: { Glyph: LockSimple },
  cloud: { Glyph: Cloud },
  database: { Glyph: Database },
  mail: { Glyph: EnvelopeSimple },
  card: { Glyph: CreditCard },
  shield: { Glyph: ShieldCheck },
  key: { Glyph: Key },
  minus: { Glyph: Minus, weight: "bold" },
  square: { Glyph: Square, weight: "bold" },
  x: { Glyph: X, weight: "bold" },
  pause: { Glyph: Pause, weight: "fill" },
  play: { Glyph: Play, weight: "fill" },
  workflow: { Glyph: FlowArrow },
  ai: { Glyph: Brain },
  apps: { Glyph: DeviceMobile },
  api: { Glyph: PlugsConnected },
  hardware: { Glyph: Cpu },
};

/**
 * Decorative inline icon.
 * @param {{ name: keyof typeof ICONS, size?: number, strokeWidth?: number, className?: string }} props
 * `strokeWidth` is kept for call-site compatibility: values of 2.2 and above
 * switch a duotone glyph to the heavier bold style.
 */
export default function Icon({
  name,
  size = 16,
  strokeWidth = 1.7,
  className,
}) {
  const entry = ICONS[name] ?? ICONS.box;
  const { Glyph } = entry;
  const weight =
    entry.weight ?? (strokeWidth >= 2.2 || size <= 12 ? "bold" : "duotone");
  return (
    <Glyph
      className={className}
      size={size}
      weight={weight}
      aria-hidden="true"
      focusable="false"
    />
  );
}
