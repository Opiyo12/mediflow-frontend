import { useState } from "react";
import type { KeyboardEvent } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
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
  const [isVisible, setIsVisible] = useState(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);

  function checkCapsLock(event: KeyboardEvent<HTMLInputElement>) {
    setIsCapsLockOn(event.getModifierState("CapsLock"));
  }

  const toggleButton = (
    <button
      type="button"
      onClick={() => setIsVisible(!isVisible)}
      aria-label={isVisible ? "Hide password" : "Show password"}
      className="rounded-md p-2 text-slate-400 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-primary"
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
      hint={isCapsLockOn ? "Caps Lock is on." : props.hint}
    />
  );
}
