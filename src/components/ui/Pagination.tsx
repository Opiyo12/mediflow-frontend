import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "@/i18n";
import { Button } from "./Button";

interface PaginationProps {
  /** The page shown now, counted from 1. */
  page: number;
  pageSize: number;
  /** How many items there are on all pages together. */
  total: number;
  onChange: (page: number) => void;
}

/** "Showing 11–20 of 34" with Previous / Next buttons, under a long list. */
export function Pagination({
  page,
  pageSize,
  total,
  onChange,
}: PaginationProps) {
  const { t } = useTranslation();
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav
      aria-label={t("common.pagination.label")}
      className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3"
    >
      <p className="text-sm text-fg-muted">
        {t("common.pagination.showing", { from, to, total })}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          {t("common.pagination.previous")}
        </Button>
        <span className="text-xs text-fg-muted tabular-nums">
          {t("common.pagination.page", { page, pageCount })}
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange(page + 1)}
          disabled={page >= pageCount}
        >
          {t("common.pagination.next")}
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
