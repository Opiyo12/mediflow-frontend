import { useState } from "react";
import { useNavigate } from "react-router";
import { Plus } from "lucide-react";
import { Alert, Button, LoadingState, PageHeader } from "@/components/ui";
import { supportApi } from "@/features/support";
import { facilitiesApi } from "@/features/super-admin/facilities";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { NewTicketDialog } from "../components/NewTicketDialog";
import { SupportStats } from "../components/SupportStats";
import { TicketList } from "../components/TicketList";
import { getTicketUrl } from "../utils/ticketLinks";
import { getTicketTotals } from "../utils/ticketList";

/**
 * Super admin: Support & Issues.
 * Questions and problems reported by facilities. Click a ticket to open
 * its conversation; "New ticket" logs one for a facility that phoned in.
 */
export function SupportPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    data: tickets,
    isLoading,
    error,
  } = useApiData(supportApi.listTickets);
  const { data: facilities } = useApiData(facilitiesApi.listFacilities);
  const [isCreating, setIsCreating] = useState(false);

  if (isLoading && !tickets) {
    return <LoadingState label={t("support.loading")} />;
  }
  if (error || !tickets) {
    return <Alert variant="error">{error}</Alert>;
  }

  // Tickets can only be logged for facilities that still use MediFlow.
  const openFacilities = (facilities ?? []).filter(
    (facility) => facility.status !== "closed",
  );

  return (
    <>
      <title>{`${t("support.title")} | MediFlow`}</title>
      <PageHeader
        title={t("support.title")}
        description={t("support.description")}
        actions={
          <Button onClick={() => setIsCreating(true)} disabled={!facilities}>
            <Plus className="size-4" aria-hidden="true" />
            {t("support.newTicket")}
          </Button>
        }
      />

      <div className="space-y-6">
        <SupportStats totals={getTicketTotals(tickets)} />
        <TicketList tickets={tickets} />
      </div>

      {isCreating && (
        <NewTicketDialog
          facilities={openFacilities}
          onClose={() => setIsCreating(false)}
          onCreated={(ticket, message) =>
            // The ticket page shows the "created" message once.
            navigate(getTicketUrl(ticket.id), { state: { message } })
          }
        />
      )}
    </>
  );
}
