import type { ReactNode } from "react";

/** The title and short intro at the top of the login and forgot-password pages. */
export function AuthHeading({
  title,
  subtitle,
}: {
  title: ReactNode;
  subtitle: string;
}) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-semibold text-fg">{title}</h1>
      <p className="mt-1.5 text-sm text-fg-muted">{subtitle}</p>
    </div>
  );
}
