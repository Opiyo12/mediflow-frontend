import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Buttons shown on the right, e.g. "Add facility". */
  actions?: ReactNode;
  /** Optional "back" link above the title. */
  backLink?: { to: string; label: string };
}

/** The title area at the top of every page. */
export function PageHeader({
  title,
  description,
  actions,
  backLink,
}: PageHeaderProps) {
  return (
    <div className="mb-8">
      {backLink && (
        <Link
          to={backLink.to}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {backLink.label}
        </Link>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
          {description && (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>
    </div>
  );
}
