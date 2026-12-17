import { Badge } from "@/components/ui";
import type { BadgeTone } from "@/components/ui";
import { useTranslation } from "@/i18n";
import type { UserStatus } from "../types";

const STATUS_TONES: Record<UserStatus, BadgeTone> = {
  active: "success",
  locked: "danger",
  no_access: "warning",
};

/** "Active", "Locked" or "No access", in the chosen language. */
export function UserStatusBadge({ status }: { status: UserStatus }) {
  const { t } = useTranslation();
  return <Badge tone={STATUS_TONES[status]}>{t(`userStatus.${status}`)}</Badge>;
}
