import { useId } from "react";
import type { AddonLogoVariant } from "@/lib/content";

interface LogoProps {
  className?: string;
  size?: number;
  label?: string;
}

export function WootyLogo({
  className = "",
  size = 48,
  label = "Wooty logo",
}: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `wooty-bg-${uid}`;

  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox="0 0 128 128"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <radialGradient id={bgId} cx="32%" cy="22%" r="90%">
          <stop offset="0" stopColor="#5a40a8" />
          <stop offset="1" stopColor="#1c1338" />
        </radialGradient>
      </defs>
      <rect width="128" height="128" rx="26" fill={`url(#${bgId})`} />
      <polyline
        points="24,54 42,100 64,66 86,100 104,54"
        fill="none"
        stroke="#140e1c"
        strokeWidth="23"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <polyline
        points="24,54 42,100 64,66 86,100 104,54"
        fill="none"
        stroke="#fff3d6"
        strokeWidth="15"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M64,14 Q64,30 80,30 Q64,30 64,46 Q64,30 48,30 Q64,30 64,14Z"
        fill="#ffcf5a"
        stroke="#140e1c"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M99,22 Q99,28 105,28 Q99,28 99,34 Q99,28 93,28 Q99,28 99,22Z"
        fill="#ffcf5a"
        stroke="#140e1c"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WootyPortalsLogo({
  className = "",
  size = 48,
  label = "Wooty Portals logo",
}: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `portals-bg-${uid}`;
  const swirlId = `portals-swirl-${uid}`;

  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox="0 0 128 128"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <radialGradient id={bgId} cx="32%" cy="22%" r="90%">
          <stop offset="0" stopColor="#2f7bd1" />
          <stop offset="1" stopColor="#0b1a38" />
        </radialGradient>
        <radialGradient id={swirlId}>
          <stop offset="0" stopColor="#f6eeff" />
          <stop offset=".45" stopColor="#a77bff" />
          <stop offset="1" stopColor="#1f5fc4" />
        </radialGradient>
      </defs>
      <rect width="128" height="128" rx="26" fill={`url(#${bgId})`} />
      <ellipse
        cx="64"
        cy="72"
        rx="50"
        ry="50"
        fill={`url(#${swirlId})`}
        stroke="#140e1c"
        strokeWidth="6"
      />
      <circle
        cx="64"
        cy="72"
        r="43"
        fill="none"
        stroke="#69ccf0"
        strokeWidth="4"
      />
      <path
        d="M86,64 A22,22 0 0 0 42,64 A13.64,13.64 0 0 0 69.28,64 A8.4568,8.4568 0 0 0 52.3664,64"
        fill="none"
        stroke="rgba(255,255,255,.55)"
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".95"
      />
      <polyline
        points="24,54 42,100 64,66 86,100 104,54"
        fill="none"
        stroke="#140e1c"
        strokeWidth="23"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <polyline
        points="24,54 42,100 64,66 86,100 104,54"
        fill="none"
        stroke="#fff3d6"
        strokeWidth="15"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WootyLockpickingLogo({
  className = "",
  size = 48,
  label = "Wooty Lockpicking logo",
}: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `lockpicking-bg-${uid}`;

  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox="0 0 128 128"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <radialGradient id={bgId} cx="32%" cy="22%" r="90%">
          <stop offset="0" stopColor="#4a505a" />
          <stop offset="1" stopColor="#121418" />
        </radialGradient>
      </defs>
      <rect width="128" height="128" rx="26" fill={`url(#${bgId})`} />
      <path
        d="M38,56 V42 A26,26 0 0 1 90,42 V56"
        fill="none"
        stroke="#140e1c"
        strokeWidth="18"
      />
      <path
        d="M38,56 V42 A26,26 0 0 1 90,42 V56"
        fill="none"
        stroke="#dfe3ea"
        strokeWidth="10"
      />
      <rect
        x="20"
        y="52"
        width="88"
        height="62"
        rx="14"
        fill="#ffd84a"
        stroke="#140e1c"
        strokeWidth="5"
      />
      <polyline
        points="34,66 46,100 64,76 82,100 94,66"
        fill="none"
        stroke="#3a2a06"
        strokeWidth="11"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AddonLogo({
  variant,
  size = 48,
  className = "",
}: {
  variant: AddonLogoVariant;
  size?: number;
  className?: string;
}) {
  if (variant === "wooty-portals") {
    return <WootyPortalsLogo size={size} className={className} />;
  }
  if (variant === "wooty-lockpicking") {
    return <WootyLockpickingLogo size={size} className={className} />;
  }
  return <WootyLogo size={size} className={className} />;
}

/**
 * Original friendly troll mage mascot SVG (Andrew's character is a troll mage, never an owl).
 * Used sparingly on the 404 page and About section.
 */
export function TrollMascot({
  size = 140,
  className = "",
  label = "Friendly Wooty troll mage mascot",
}: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `troll-bg-${uid}`;

  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox="0 0 160 160"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <radialGradient id={bgId} cx="35%" cy="25%" r="80%">
          <stop offset="0" stopColor="#5a40a8" />
          <stop offset="1" stopColor="#1c1338" />
        </radialGradient>
      </defs>
      <circle
        cx="80"
        cy="80"
        r="74"
        fill={`url(#${bgId})`}
        stroke="#140e1c"
        strokeWidth="5"
      />
      {/* Arcane sparkles */}
      <path
        d="M126,24 Q126,34 136,34 Q126,34 126,44 Q126,34 116,34 Q126,34 126,24Z"
        fill="#ffcf5a"
        stroke="#140e1c"
        strokeWidth="1.5"
      />
      <path
        d="M34,36 Q34,42 40,42 Q34,42 34,48 Q34,42 28,42 Q34,42 34,36Z"
        fill="#69ccf0"
        stroke="#140e1c"
        strokeWidth="1.2"
      />
      {/* Long pointed troll ears */}
      <path
        d="M44,82 L14,68 L36,96 Z"
        fill="#48b8c4"
        stroke="#140e1c"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path
        d="M116,82 L146,68 L124,96 Z"
        fill="#48b8c4"
        stroke="#140e1c"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      {/* Mage robe collar */}
      <path
        d="M42,142 Q80,118 118,142 L112,152 Q80,158 48,152 Z"
        fill="#2f7bd1"
        stroke="#140e1c"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path
        d="M66,133 L80,146 L94,133"
        fill="none"
        stroke="#ffcf5a"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Mohawk tuft */}
      <path
        d="M64,46 Q72,14 82,34 Q90,12 96,46 Z"
        fill="#ff6b6b"
        stroke="#140e1c"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      {/* Troll head */}
      <rect
        x="44"
        y="46"
        width="72"
        height="78"
        rx="32"
        fill="#53c7d4"
        stroke="#140e1c"
        strokeWidth="5"
      />
      {/* Friendly glowing eyes */}
      <ellipse
        cx="65"
        cy="78"
        rx="7.5"
        ry="8.5"
        fill="#fff3d6"
        stroke="#140e1c"
        strokeWidth="3.2"
      />
      <circle cx="66.5" cy="78" r="3.5" fill="#140e1c" />
      <ellipse
        cx="95"
        cy="78"
        rx="7.5"
        ry="8.5"
        fill="#fff3d6"
        stroke="#140e1c"
        strokeWidth="3.2"
      />
      <circle cx="93.5" cy="78" r="3.5" fill="#140e1c" />
      {/* Troll nose */}
      <path
        d="M80,78 Q86,92 80,98 Q74,98 76,91"
        fill="#39a5b3"
        stroke="#140e1c"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Big grin */}
      <path
        d="M58,105 Q80,120 102,105"
        fill="none"
        stroke="#140e1c"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Signature troll tusks */}
      <path
        d="M61,109 Q56,95 66,97 Q66,105 68,111 Z"
        fill="#fff3d6"
        stroke="#140e1c"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M99,109 Q104,95 94,97 Q94,105 92,111 Z"
        fill="#fff3d6"
        stroke="#140e1c"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
