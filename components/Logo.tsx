/* Adwoa's Kitchen — brand logo mark (inline SVG, no binary assets).
 *
 * The monogram is a steaming bowl: "AK" set in Fraunces 800 over a gold bowl
 * arc, with two gold steam curls rising above it, inside a rounded tile.
 * Light variant (terracotta tile) is for light surfaces; dark variant
 * (deep-green tile) is for dark surfaces (e.g. the brand footer band).
 * Letters and steam stay cream + gold in both variants so the mark reads
 * the same at any size. See brand-spec.md for the full identity.
 */

export type LogoVariant = "light" | "dark";

const PALETTE: Record<LogoVariant, { tile: string; letters: string; steam: string }> = {
  light: { tile: "#E96832", letters: "#FFF8EF", steam: "#D9A441" },
  dark: { tile: "#234E3A", letters: "#FFF8EF", steam: "#D9A441" },
};

export function LogoMark({
  variant = "light",
  size = 40,
  label = "Adwoa's Kitchen logo",
}: {
  variant?: LogoVariant;
  size?: number;
  label?: string;
}) {
  const c = PALETTE[variant];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={label}
      className="logo-mark"
      focusable="false"
    >
      <rect x="1" y="1" width="46" height="46" rx="13" fill={c.tile} />
      {/* steam curls */}
      <path
        d="M17.5 11.5c1.2-2.2 4.3-2.2 5.5 0"
        fill="none"
        stroke={c.steam}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M26.5 11.5c1.2-2.2 4.3-2.2 5.5 0"
        fill="none"
        stroke={c.steam}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* monogram */}
      <text
        x="24"
        y="31"
        textAnchor="middle"
        fontFamily="Fraunces, Georgia, 'Times New Roman', serif"
        fontWeight="800"
        fontSize="19"
        letterSpacing="0.5"
        fill={c.letters}
      >
        AK
      </text>
      {/* bowl arc */}
      <path
        d="M14 37.5c6.5 3.5 13.5 3.5 20 0"
        fill="none"
        stroke={c.steam}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* Header lockup: logo mark + short wordmark only — never the full business
   name spelled out as header text. */
export function LogoLockup({
  variant = "light",
  size = 40,
}: {
  variant?: LogoVariant;
  size?: number;
}) {
  return (
    <span className="logo-lockup" data-variant={variant}>
      <LogoMark variant={variant} size={size} />
      <span className="logo-wordmark">
        Adwoa&apos;s<small>Osu · Accra</small>
      </span>
    </span>
  );
}
