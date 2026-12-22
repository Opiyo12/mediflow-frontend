import { useState } from "react";
import type { KeyboardEvent } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useTranslation } from "@/i18n";
import { TextField } from "./TextField";
import type { TextFieldProps } from "./TextField";

type PasswordFieldProps = Omit<
  TextFieldProps,
  "type" | "icon" | "endAdornment"
>;

/**
 * A TextField for passwords, with:
 *  - a button to show / hide the password
 *  - a warning when Caps Lock is on
 */
export function PasswordField(props: PasswordFieldProps) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);

  function checkCapsLock(event: KeyboardEvent<HTMLInputElement>) {
    setIsCapsLockOn(event.getModifierState("CapsLock"));
  }

  const toggleButton = (
    <button
      type="button"
      onClick={() => setIsVisible(!isVisible)}
      aria-label={
        isVisible ? t("common.hidePassword") : t("common.showPassword")
      }
      className="rounded-md p-2 text-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-primary"
    >
      {isVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
    </button>
  );

  return (
    <TextField
      {...props}
      type={isVisible ? "text" : "password"}
      icon={Lock}
      endAdornment={toggleButton}
      onKeyUp={checkCapsLock}
      hint={isCapsLockOn ? t("common.capsLockOn") : props.hint}
    />
  );
}
