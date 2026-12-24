import { cn } from "@/lib/cn";

const SIZE_CLASSES = {
  sm: "size-8 text-[10px] rounded-md",
  md: "size-10 text-xs rounded-lg",
  lg: "size-20 text-xl rounded-xl",
};

/** "Riverside General Hospital" -> "RGH": shown when there is no logo. */
function getFacilityInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word))
    .slice(0, 3)
    .map((word) => word[0].toUpperCase())
    .join("");
}

interface FacilityLogoProps {
  name: string;
  /** "" = no logo uploaded: the facility's initials are shown instead. */
  logoUrl: string;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}

/** The facility's own logo, e.g. on patient cards, or its initials in a blue tile. */
export function FacilityLogo({
  name,
  logoUrl,
  size = "md",
  className,
}: FacilityLogoProps) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={name}
        className={cn(
          "shrink-0 bg-white object-contain",
          SIZE_CLASSES[size],
          className,
        )}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "flex shrink-0 items-center justify-center bg-linear-to-br from-brand-deep to-brand-bright font-bold tracking-wide text-white",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {getFacilityInitials(name)}
    </span>
  );
}
