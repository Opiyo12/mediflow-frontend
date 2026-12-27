import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface ModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  /** "md" for short messages and small forms, "lg" for bigger forms. */
  size?: "md" | "lg";
  children: ReactNode;
}

/** A dialog box over the page. Closes with the Escape key or a click outside it. */
export function Modal({
  isOpen,
  title,
  onClose,
  size = "md",
  children,
}: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  // Close when the Escape key is pressed. With a dialog opened from another
  // dialog, only the one on top closes.
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const dialogs = document.querySelectorAll("[role=dialog]");
      if (dialogs[dialogs.length - 1] === dialogRef.current) onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark background: clicking it closes the dialog */}
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px] motion-safe:animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        // A tall dialog scrolls inside, so its buttons can always be reached.
        className={cn(
          "relative max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-xl border border-line bg-surface p-6 shadow-xl motion-safe:animate-scale-in",
          size === "lg" ? "max-w-2xl" : "max-w-md",
        )}
      >
        <h2 id={titleId} className="text-lg font-semibold text-fg">
          {title}
        </h2>
        <div className="mt-2">{children}</div>
      </div>
    </div>
  );
}
