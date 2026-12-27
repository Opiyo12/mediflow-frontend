import { Modal } from "@/components/ui";
import { getFormalName } from "@/features/facility/patients";
import type { Patient } from "@/features/facility/patients";
import { useTranslation } from "@/i18n";
import { VisitLabOrders } from "./VisitLabOrders";

/**
 * A visit's laboratory tests in a dialog: request tests, follow them, read
 * the released results. Opened from the Emergency board and from
 * "Request tests" on the Laboratory page.
 */
export function VisitLabDialog({
  visit,
  onClose,
}: {
  /** The open visit; null = closed. */
  visit: { id: string; visitNumber: string; patient: Patient } | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Modal
      isOpen={visit !== null}
      size="lg"
      title={
        visit
          ? t("lab.dialog.title", {
              name: getFormalName(visit.patient),
              visitNumber: visit.visitNumber,
            })
          : ""
      }
      onClose={onClose}
    >
      {visit && (
        <div className="pt-2" data-visit-lab={visit.visitNumber}>
          <VisitLabOrders visitId={visit.id} patient={visit.patient} canOrder />
        </div>
      )}
    </Modal>
  );
}
