import { useState } from "react";
import {
  Alert,
  Button,
  Modal,
  Select,
  TextArea,
  TextField,
} from "@/components/ui";
import {
  formatTicketNumber,
  supportApi,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
} from "@/features/support";
import type { NewTicketValues, SupportTicket } from "@/features/support";
import type { Facility } from "@/features/super-admin/facilities";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";

interface NewTicketDialogProps {
  /** The facilities a ticket can be for. */
  facilities: Facility[];
  onClose: () => void;
  onCreated: (ticket: SupportTicket, message: string) => void;
}

type FormErrors = Partial<
  Record<"facilityId" | "subject" | "description", string>
>;

/** Logs a ticket for a facility that phoned or emailed. */
export function NewTicketDialog({
  facilities,
  onClose,
  onCreated,
}: NewTicketDialogProps) {
  const { t } = useTranslation();
  const [values, setValues] = useState<NewTicketValues>({
    facilityId: "",
    subject: "",
    category: "technical",
    priority: "normal",
    description: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  function change(changes: Partial<NewTicketValues>) {
    setValues({ ...values, ...changes });
  }

  /** Checks the form. Returns the problems found (empty = all good). */
  function validate(): FormErrors {
    const found: FormErrors = {};
    if (!values.facilityId) found.facilityId = t("newTicket.errorFacility");
    if (!values.subject.trim()) found.subject = t("newTicket.errorSubject");
    if (!values.description.trim()) {
      found.description = t("newTicket.errorDescription");
    }
    return found;
  }

  async function save() {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    setSaveError("");
    try {
      const ticket = await supportApi.createTicket(values);
      onCreated(
        ticket,
        t("support.created", { number: formatTicketNumber(ticket.number) }),
      );
    } catch (error) {
      setSaveError(getErrorMessage(error));
      setIsSaving(false);
    }
  }

  return (
    <Modal isOpen title={t("newTicket.title")} size="lg" onClose={onClose}>
      <p className="text-sm text-fg-muted">{t("newTicket.hint")}</p>

      <form
        className="mt-5 space-y-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <Select
          id="new-ticket-facility"
          label={t("newTicket.facility")}
          placeholder={t("newTicket.chooseFacility")}
          value={values.facilityId}
          error={errors.facilityId}
          onChange={(event) => change({ facilityId: event.target.value })}
          options={facilities.map((facility) => ({
            value: facility.id,
            label: facility.name,
          }))}
        />
        <TextField
          id="new-ticket-subject"
          label={t("newTicket.subject")}
          placeholder={t("newTicket.subjectPlaceholder")}
          value={values.subject}
          error={errors.subject}
          maxLength={120}
          onChange={(event) => change({ subject: event.target.value })}
        />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
          <Select
            id="new-ticket-category"
            label={t("ticket.category")}
            value={values.category}
            onChange={(event) =>
              change({
                category: event.target.value as NewTicketValues["category"],
              })
            }
            options={TICKET_CATEGORIES.map((category) => ({
              value: category,
              label: t(`ticketCategory.${category}`),
            }))}
          />
          <Select
            id="new-ticket-priority"
            label={t("ticket.priority")}
            value={values.priority}
            onChange={(event) =>
              change({
                priority: event.target.value as NewTicketValues["priority"],
              })
            }
            options={TICKET_PRIORITIES.map((priority) => ({
              value: priority,
              label: t(`ticketPriority.${priority}`),
            }))}
          />
        </div>
        <TextArea
          id="new-ticket-description"
          label={t("newTicket.description")}
          value={values.description}
          error={errors.description}
          rows={5}
          onChange={(event) => change({ description: event.target.value })}
        />

        {saveError && <Alert variant="error">{saveError}</Alert>}

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" isLoading={isSaving}>
            {t("newTicket.create")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
