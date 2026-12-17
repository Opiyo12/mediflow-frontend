import { cn } from "@/lib/cn";
import { getInitials } from "@/lib/format";

const SIZE_CLASSES = {
  md: "size-9 text-sm",
  lg: "size-14 text-lg",
};

/** A round badge with a person's initials, e.g. "GM" for Grace Miller. */
export function Avatar({
  name,
  size = "md",
}: {
  name: string;
  /** "lg" for page headers, e.g. a person's details page. */
  size?: keyof typeof SIZE_CLASSES;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-semibold text-primary",
        SIZE_CLASSES[size],
      )}
    >
      {getInitials(name)}
    </span>
  );
}
