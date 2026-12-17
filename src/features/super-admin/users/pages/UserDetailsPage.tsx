import { useState } from "react";
import { useParams } from "react-router";
import { KeyRound, Lock, LockOpen } from "lucide-react";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DetailList,
  LoadingState,
  PageHeader,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useAuth } from "@/features/auth";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { formatDateIn, formatTimeAgo } from "@/lib/format";
import { usersApi } from "../api/usersApi";
import { TemporaryPasswordDialog } from "../components/TemporaryPasswordDialog";
import { UserStatusBadge } from "../components/UserStatusBadge";
import { WorkplacesTable } from "../components/WorkplacesTable";
import type { GlobalUser } from "../types";
import { getUserStatus } from "../utils/userStatus";

/** Which confirmation is open: lock/unlock the account, or reset its password. */
type OpenDialog = "lock" | "reset" | null;

/** Super admin: one person's account, the facilities they work at, and account actions. */
export function UserDetailsPage() {
  const { accountId = "" } = useParams();
  const { t, language } = useTranslation();
  const { user: signedInUser } = useAuth();
  const { data, isLoading, error } = useApiData(
    () => usersApi.getUser(accountId),
    [accountId],
  );

  // The account after a change made on this page (so we don't reload it).
  const [changedUser, setChangedUser] = useState<GlobalUser | null>(null);
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [actionError, setActionError] = useState("");
  const [doneMessage, setDoneMessage] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const user = changedUser?.id === accountId ? changedUser : data;

  if (isLoading && !user) {
    return <LoadingState label={t("user.loading")} />;
  }
  if (error || !user) {
    return <Alert variant="error">{error}</Alert>;
  }

  const status = getUserStatus(user);
  const isMe = user.id === signedInUser?.id;
  const name = user.fullName;

  function closeDialog() {
    setOpenDialog(null);
    setActionError("");
  }

  async function handleLockToggle() {
    if (!user) return;
    setIsWorking(true);
    setActionError("");
    try {
      const updated = await usersApi.setUserLocked(user.id, !user.isLocked);
      setChangedUser(updated);
      setDoneMessage(
        t(updated.isLocked ? "user.lockedDone" : "user.unlockedDone", { name }),
      );
      setOpenDialog(null);
    } catch (lockError) {
      setActionError(getErrorMessage(lockError));
    } finally {
      setIsWorking(false);
    }
  }

  async function handleResetPassword() {
    if (!user) return;
    setIsWorking(true);
    setActionError("");
    try {
      const result = await usersApi.resetUserPassword(user.id);
      setOpenDialog(null);
      setNewPassword(result.temporaryPassword);
    } catch (resetError) {
      setActionError(getErrorMessage(resetError));
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <>
      <title>{`${name} | MediFlow`}</title>
      <PageHeader
        backLink={{ to: ROUTES.globalUsers, label: t("user.back") }}
        title={
          <span className="flex items-center gap-4">
            <Avatar name={name} size="lg" />
            <span>
              <span className="block">{name}</span>
              <span className="mt-1 flex flex-wrap items-center gap-2 text-sm font-normal">
                <span className="text-fg-muted">{user.email}</span>
                <UserStatusBadge status={status} />
                {user.isSuperAdmin && (
                  <Badge tone="info">{t("role.super_admin")}</Badge>
                )}
              </span>
            </span>
          </span>
        }
        actions={
          <>
            <Button variant="secondary" onClick={() => setOpenDialog("reset")}>
              <KeyRound className="size-4" aria-hidden="true" />
              {t("user.resetPassword")}
            </Button>
            <span title={isMe ? t("user.cantLockSelf") : undefined}>
              <Button
                variant={user.isLocked ? "primary" : "danger"}
                onClick={() => setOpenDialog("lock")}
                disabled={isMe && !user.isLocked}
              >
                {user.isLocked ? (
                  <LockOpen className="size-4" aria-hidden="true" />
                ) : (
                  <Lock className="size-4" aria-hidden="true" />
                )}
                {user.isLocked ? t("user.unlock") : t("user.lock")}
              </Button>
            </span>
          </>
        }
      />

      <div className="space-y-6">
        {doneMessage && <Alert variant="success">{doneMessage}</Alert>}
        {status === "locked" && (
          <Alert variant="error">{t("user.lockedAlert", { name })}</Alert>
        )}
        {status === "no_access" && (
          <Alert variant="warning">{t("user.noAccessAlert", { name })}</Alert>
        )}

        <Card title={t("user.account")}>
          <DetailList
            items={[
              { label: t("user.email"), value: user.email },
              {
                label: t("user.status"),
                value: <UserStatusBadge status={status} />,
              },
              {
                label: t("user.lastSignIn"),
                value: user.lastSignInAt
                  ? `${formatTimeAgo(user.lastSignInAt, language)} · ${formatDateIn(user.lastSignInAt, language)}`
                  : t("common.never"),
              },
              {
                label: t("user.created"),
                value: formatDateIn(user.createdAt, language),
              },
            ]}
          />
        </Card>

        <Card
          title={t("user.workplaces")}
          description={t("user.workplacesHint")}
          padded={false}
        >
          {user.isSuperAdmin ? (
            <p className="p-5 text-sm text-fg-muted">
              {t("user.superAdminNote", { name })}
            </p>
          ) : user.workplaces.length === 0 ? (
            <p className="p-5 text-sm text-fg-muted">
              {t("user.noWorkplaces")}
            </p>
          ) : (
            <WorkplacesTable workplaces={user.workplaces} />
          )}
        </Card>
      </div>

      <ConfirmDialog
        isOpen={openDialog === "lock"}
        title={t(user.isLocked ? "user.unlockTitle" : "user.lockTitle", {
          name,
        })}
        message={t(user.isLocked ? "user.unlockMessage" : "user.lockMessage")}
        confirmLabel={user.isLocked ? t("user.unlock") : t("user.lock")}
        tone={user.isLocked ? "primary" : "danger"}
        isLoading={isWorking}
        error={actionError}
        onConfirm={handleLockToggle}
        onClose={closeDialog}
      />

      <ConfirmDialog
        isOpen={openDialog === "reset"}
        title={t("user.resetTitle", { name })}
        message={t("user.resetMessage")}
        confirmLabel={t("user.resetPassword")}
        isLoading={isWorking}
        error={actionError}
        onConfirm={handleResetPassword}
        onClose={closeDialog}
      />

      {newPassword && (
        <TemporaryPasswordDialog
          name={name}
          password={newPassword}
          onClose={() => setNewPassword("")}
        />
      )}
    </>
  );
}
