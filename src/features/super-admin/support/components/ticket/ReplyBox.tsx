import { useState } from "react";
import { Alert, Button, Card, FilterTabs, TextArea } from "@/components/ui";
import { supportApi } from "@/features/support";
import type { SupportTicket } from "@/features/support";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";

type Mode = "reply" | "note";

interface ReplyBoxProps {
  ticket: SupportTicket;
  /** Called with the updated ticket and a "Reply sent." message. */
  onSent: (ticket: SupportTicket, message: string) => void;
}

/** Write a reply to the facility, or an internal note for the team. */
export function ReplyBox({ ticket, onSent }: ReplyBoxProps) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>("reply");
  const [body, setBody] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const isNote = mode === "note";

  async function send() {
    setIsSending(true);
    setError("");
    try {
      const updated = await supportApi.addMessage(ticket.id, {
        body,
        isInternal: isNote,
      });
      setBody("");
      onSent(updated, isNote ? t("ticket.noteSaved") : t("ticket.sent"));
    } catch (sendError) {
      setError(getErrorMessage(sendError));
    }
    setIsSending(false);
  }

  return (
    <Card>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <FilterTabs
          label={t("ticket.messageLabel")}
          value={mode}
          onChange={setMode}
          tabs={[
            { value: "reply", label: t("ticket.reply") },
            { value: "note", label: t("ticket.note") },
          ]}
        />
        <TextArea
          id="ticket-message"
          label={t("ticket.messageLabel")}
          hideLabel
          rows={4}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={
            isNote
              ? t("ticket.notePlaceholder")
              : t("ticket.replyPlaceholder", { name: ticket.requesterName })
          }
          hint={isNote ? t("ticket.noteHint") : t("ticket.replyHint")}
        />

        {error && <Alert variant="error">{error}</Alert>}

        <div className="flex justify-end">
          <Button
            type="submit"
            variant={isNote ? "secondary" : "primary"}
            isLoading={isSending}
            disabled={!body.trim()}
          >
            {isNote ? t("ticket.saveNote") : t("ticket.send")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
