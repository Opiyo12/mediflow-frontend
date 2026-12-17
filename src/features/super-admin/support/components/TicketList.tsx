import { useState } from "react";
import { Search, SearchX } from "lucide-react";
import {
  Card,
  EmptyState,
  FilterTabs,
  Select,
  TextField,
} from "@/components/ui";
import { useAuth } from "@/features/auth";
import { compareTickets, TICKET_PRIORITIES } from "@/features/support";
import type { TicketPriority, TicketSummary } from "@/features/support";
import { useTranslation } from "@/i18n";
import { matchesTicketFilters } from "../utils/ticketList";
import type { TicketFilter, TicketFilters } from "../utils/ticketList";
import { TicketsTable } from "./TicketsTable";

/** Every ticket, with tabs, a priority filter and search above it. */
export function TicketList({ tickets }: { tickets: TicketSummary[] }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const myId = user?.id ?? "";
  const [filters, setFilters] = useState<TicketFilters>({
    tab: "active",
    priority: "",
    search: "",
  });

  // Most important first: unresolved, then by priority, then the oldest update.
  const visible = tickets
    .filter((ticket) => matchesTicketFilters(ticket, filters, myId))
    .sort(compareTickets);

  /** How many tickets a tab would show (ignoring priority and search). */
  function count(tab: TicketFilter) {
    return tickets.filter((ticket) =>
      matchesTicketFilters(ticket, { tab, priority: "", search: "" }, myId),
    ).length;
  }

  const tabs: TicketFilter[] = [
    "active",
    "mine",
    "needsReply",
    "resolved",
    "all",
  ];

  return (
    <Card padded={false}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
        <FilterTabs
          label={t("support.filterLabel")}
          value={filters.tab}
          onChange={(tab) => setFilters({ ...filters, tab })}
          tabs={tabs.map((tab) => ({
            value: tab,
            label: t(`support.filter.${tab}`),
            count: count(tab),
          }))}
        />

        <div className="flex w-full flex-wrap gap-3 sm:w-auto">
          <Select
            id="ticket-priority"
            label={t("support.priorityFilter")}
            hideLabel
            value={filters.priority}
            onChange={(event) =>
              setFilters({
                ...filters,
                priority: event.target.value as TicketPriority | "",
              })
            }
            options={[
              { value: "", label: t("support.allPriorities") },
              ...TICKET_PRIORITIES.map((priority) => ({
                value: priority,
                label: t(`ticketPriority.${priority}`),
              })),
            ]}
            className="w-full sm:w-44"
          />
          <TextField
            id="ticket-search"
            label={t("support.search")}
            hideLabel
            type="search"
            placeholder={t("support.search")}
            icon={Search}
            value={filters.search}
            onChange={(event) =>
              setFilters({ ...filters, search: event.target.value })
            }
            className="w-full sm:w-64"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={t("support.empty.title")}
          description={t("support.empty.description")}
        />
      ) : (
        <TicketsTable tickets={visible} />
      )}
    </Card>
  );
}
