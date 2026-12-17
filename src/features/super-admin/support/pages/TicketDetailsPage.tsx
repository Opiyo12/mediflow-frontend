import { useState } from "react";
import { useLocation, useParams } from "react-router";
import { CircleCheck, RotateCcw, UserRoundCheck } from "lucide-react";
import { Alert, Button, LoadingState, PageHeader } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useAuth } from "@/features/auth";
import {
  formatTicketNumber,
  needsReply,
  supportApi,
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/features/support";
import type { SupportTicket, TicketChanges } from "@/features/support";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { Conversation } from "../components/ticket/Conversation";
import { ReplyBox } from "../components/ticket/ReplyBox";
import { TicketSidebar } from "../components/ticket/TicketSidebar";

/** Super admin: one ticket, its conversation, and what can be changed on it. */
export function TicketDetailsPage() {
  const { ticketId = "" } = useParams();
  const { t } = useTranslation();
  const { user } = useAuth();
  const location = useLocation();
  const { data, isLoading, error } = useApiData(
    () => supportApi.getTicket(ticketId),
    [ticketId],
  );
  const { data: agents } = useApiData(supportApi.listAgents);

  // The ticket after a change made on this page (so we don't reload it).
  const [changedTicket, setChangedTicket] = useState<SupportTicket | null>(
    null,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  // A message from the page that sent us here (e.g. "Ticket #1006 created.").
  const [doneMessage, setDoneMessage] = useState<string>(
    location.state?.message ?? "",
  );

  const ticket = changedTicket?.id === ticketId ? changedTicket : data;

  if (isLoading && !ticket) {
    return <LoadingState label={t("ticket.loading")} />;
  }
  if (error || !ticket) {
    return <Alert variant="error">{error}</Alert>;
  }

  const isResolved = ticket.status === "resolved";
  const isMine = ticket.assigneeId === user?.id;

  async function update(changes: TicketChanges) {
    setIsSaving(true);
    setActionError("");
    setDoneMessage("");
    try {
      setChangedTicket(await supportApi.updateTicket(ticketId, changes));
      setDoneMessage(t("ticket.saved"));
    } catch (updateError) {
      setActionError(getErrorMessage(updateError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <title>{`${formatTicketNumber(ticket.number)} ${ticket.subject} | MediFlow`}</title>
      <PageHeader
        backLink={{ to: ROUTES.support, label: t("ticket.back") }}
        title={ticket.subject}
        description={
          <span className="mt-1 flex flex-wrap items-center gap-2">
            <span className="font-mono">
              {formatTicketNumber(ticket.number)}
            </span>
            <TicketStatusBadge status={ticket.status} />
            <TicketPriorityBadge priority={ticket.priority} />
          </span>
        }
        actions={
          <div className="flex flex-wrap gap-3">
            {!isMine && !isResolved && user && (
              <Button
                variant="secondary"
                disabled={isSaving}
                onClick={() => update({ assigneeId: user.id })}
              >
                <UserRoundCheck className="size-4" aria-hidden="true" />
                {t("ticket.assignToMe")}
              </Button>
            )}
            {isResolved ? (
              <Button
                variant="secondary"
                disabled={isSaving}
                onClick={() => update({ status: "in_progress" })}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                {t("ticket.reopen")}
              </Button>
            ) : (
              <Button
                disabled={isSaving}
                onClick={() => update({ status: "resolved" })}
              >
                <CircleCheck className="size-4" aria-hidden="true" />
                {t("ticket.resolve")}
              </Button>
            )}
          </div>
        }
      />

      <div className="space-y-4">
        {doneMessage && <Alert variant="success">{doneMessage}</Alert>}
        {actionError && <Alert variant="error">{actionError}</Alert>}
        {needsReply(ticket) && (
          <Alert variant="warning">
            {t("ticket.needsReplyAlert", { name: ticket.requesterName })}
          </Alert>
        )}
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <Conversation messages={ticket.messages} />
          {isResolved ? (
            <Alert variant="info">{t("ticket.resolvedNote")}</Alert>
          ) : (
            <ReplyBox
              ticket={ticket}
              onSent={(updated, message) => {
                setChangedTicket(updated);
                setActionError("");
                setDoneMessage(message);
              }}
            />
          )}
        </div>

        <div>
          <TicketSidebar
            ticket={ticket}
            agents={agents ?? []}
            isSaving={isSaving}
            onChange={update}
          />
        </div>
      </div>
    </>
  );
}
