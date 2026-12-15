import { getInitials } from "@/lib/format";

/** A round badge with a person's initials, e.g. "GM" for Grace Miller. */
export function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary"
    >
      {getInitials(name)}
    </span>
  );
}
