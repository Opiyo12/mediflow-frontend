import { useState } from "react";
import { Search, UserCheck, UserPlus } from "lucide-react";
import { Alert, Avatar, Button, ChoiceCard, TextField } from "@/components/ui";
import { accountsApi } from "@/features/accounts";
import { getErrorMessage } from "@/lib/errors";
import type { FormErrors } from "@/lib/validation";
import type { AdminValues } from "../../types";

interface AdminStepProps {
  values: AdminValues;
  errors: FormErrors<AdminValues>;
  onChange: (values: AdminValues) => void;
}

/**
 * Step 2: who will run the facility.
 * Either create a new account, or reuse the account of someone already on MediFlow
 * (for example an admin who already runs another facility).
 */
export function AdminStep({ values, errors, onChange }: AdminStepProps) {
  const [lookupEmail, setLookupEmail] = useState(
    values.existingAccount?.email ?? "",
  );
  const [isSearching, setIsSearching] = useState(false);
  const [lookupMessage, setLookupMessage] = useState("");

  async function findAccount() {
    setIsSearching(true);
    setLookupMessage("");
    try {
      const account = await accountsApi.findAccountByEmail(lookupEmail);
      onChange({ ...values, existingAccount: account });
      if (!account) {
        setLookupMessage(
          "No account uses this email. Check the spelling, or create a new account instead.",
        );
      }
    } catch (error) {
      setLookupMessage(getErrorMessage(error));
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <div className="space-y-6">
      <div
        role="radiogroup"
        aria-label="Administrator account"
        className="grid gap-3 sm:grid-cols-2"
      >
        <ChoiceCard
          type="radio"
          name="admin-mode"
          title="Create a new account"
          description="For someone new to MediFlow."
          icon={UserPlus}
          checked={values.mode === "new"}
          onChange={() => onChange({ ...values, mode: "new" })}
        />
        <ChoiceCard
          type="radio"
          name="admin-mode"
          title="Use an existing account"
          description="For someone who already uses MediFlow."
          icon={UserCheck}
          checked={values.mode === "existing"}
          onChange={() => onChange({ ...values, mode: "existing" })}
        />
      </div>

      {values.mode === "new" ? (
        <div className="grid gap-5 motion-safe:animate-fade-in sm:grid-cols-2">
          <TextField
            id="adminName"
            label="Full name"
            placeholder="e.g. Grace Miller"
            value={values.fullName}
            onChange={(event) =>
              onChange({ ...values, fullName: event.target.value })
            }
            error={errors.fullName}
          />
          <TextField
            id="adminEmail"
            label="Email"
            type="email"
            placeholder="admin@facility.com"
            hint="They sign in with this email."
            value={values.email}
            onChange={(event) =>
              onChange({ ...values, email: event.target.value })
            }
            error={errors.email}
          />
        </div>
      ) : (
        <div className="space-y-4 motion-safe:animate-fade-in">
          <div className="flex flex-wrap items-end gap-3">
            <TextField
              id="lookupEmail"
              label="Account email"
              type="email"
              placeholder="person@example.com"
              icon={Search}
              value={lookupEmail}
              onChange={(event) => setLookupEmail(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  findAccount();
                }
              }}
              className="min-w-64 flex-1"
            />
            <Button
              variant="secondary"
              onClick={findAccount}
              isLoading={isSearching}
              disabled={lookupEmail.trim() === ""}
            >
              Find account
            </Button>
          </div>

          {values.existingAccount && (
            <div className="flex items-center gap-3 rounded-xl border border-success/30 bg-success-soft p-4 motion-safe:animate-scale-in">
              <Avatar name={values.existingAccount.fullName} />
              <div className="min-w-0">
                <p className="font-medium text-fg">
                  {values.existingAccount.fullName}
                </p>
                <p className="truncate text-sm text-fg-muted">
                  {values.existingAccount.email}
                </p>
              </div>
              <span className="ml-auto text-xs font-medium text-success">
                Account found
              </span>
            </div>
          )}

          {lookupMessage && <Alert variant="warning">{lookupMessage}</Alert>}
          {errors.existingAccount && !lookupMessage && (
            <p className="text-xs text-danger">{errors.existingAccount}</p>
          )}
        </div>
      )}

      <p className="text-sm text-fg-muted">
        The administrator gets the{" "}
        <strong className="text-fg">Facility Admin</strong> role at this
        facility only. They will add the rest of the staff themselves.
      </p>
    </div>
  );
}
