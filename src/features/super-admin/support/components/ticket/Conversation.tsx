import { Avatar, Badge, Card } from "@/components/ui";
import type { TicketMessage } from "@/features/support";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { formatDateTimeIn, formatTimeAgo } from "@/lib/format";

/** The messages of a ticket, oldest first, like an email thread. */
export function Conversation({ messages }: { messages: TicketMessage[] }) {
  const { t } = useTranslation();

  return (
    <Card title={t("ticket.conversation")}>
      <ol className="space-y-4">
        {messages.map((message, index) => (
          <li
            key={message.id}
            className="motion-safe:animate-slide-up"
            style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
          >
            <MessageItem message={message} />
          </li>
        ))}
      </ol>
    </Card>
  );
}

/**
 * One message. Facility messages are white, MediFlow replies are tinted,
 * and internal notes are yellow with a label, so nobody mistakes them for replies.
 */
function MessageItem({ message }: { message: TicketMessage }) {
  const { t, language } = useTranslation();

  return (
    <article
      className={cn(
        "rounded-lg border p-4",
        message.isInternal
          ? "border-warning/40 bg-warning-soft"
          : message.fromMediflow
            ? "border-primary/20 bg-primary-soft/40"
            : "border-line bg-surface",
      )}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Avatar name={message.authorName} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-fg">
            {message.authorName}
            {message.fromMediflow && !message.isInternal && (
              <Badge tone="info">{t("ticket.mediflowTeam")}</Badge>
            )}
            {message.isInternal && (
              <Badge tone="warning">{t("ticket.internalNote")}</Badge>
            )}
          </p>
          <p className="truncate text-xs text-fg-muted">
            {message.authorEmail}
          </p>
        </div>
        <time
          dateTime={message.createdAt}
          title={formatDateTimeIn(message.createdAt, language)}
          className="text-xs text-fg-subtle"
        >
          {formatTimeAgo(message.createdAt, language)}
        </time>
      </header>

      {/* whitespace-pre-line keeps the line breaks the author typed */}
      <p className="mt-3 text-sm whitespace-pre-line text-fg">{message.body}</p>
    </article>
  );
}
