import { useEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { Link } from "react-router";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/*
  A classic dropdown menu.

  <Dropdown trigger={<>Actions <ChevronDown /></>} label="Facility actions">
    <DropdownItem icon={Pencil} onClick={...}>Edit</DropdownItem>
    <DropdownDivider />
    <DropdownItem icon={Trash2} tone="danger" onClick={...}>Delete</DropdownItem>
  </Dropdown>

  The menu closes when an item is clicked, on a click outside it, or with Escape.
*/

interface DropdownProps {
  /** What the button shows. */
  trigger: ReactNode;
  /** Name of the menu for screen readers, e.g. "Account menu". */
  label: string;
  /** Classes for the trigger button. */
  triggerClassName?: string;
  /** Which edge of the button the menu lines up with. */
  align?: "left" | "right";
  children: ReactNode;
}

export function Dropdown({
  trigger,
  label,
  triggerClassName,
  align = "right",
  children,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // While open: close on a click outside the menu, or on Escape.
  useEffect(() => {
    if (!isOpen) return;

    function handleClick(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={triggerClassName}
      >
        {trigger}
      </button>

      {isOpen && (
        // Clicking any item inside closes the menu.
        <div
          role="menu"
          onClick={() => setIsOpen(false)}
          className={cn(
            "absolute z-40 mt-2 min-w-56 rounded-xl border border-line bg-surface p-1.5 shadow-lg motion-safe:animate-scale-in",
            align === "right"
              ? "right-0 origin-top-right"
              : "left-0 origin-top-left",
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}

const itemClasses =
  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition";

const toneClasses = {
  default: "text-fg hover:bg-muted",
  danger: "text-danger hover:bg-danger-soft",
};

interface DropdownItemProps extends ComponentProps<"button"> {
  icon?: LucideIcon;
  tone?: "default" | "danger";
}

/** A menu item that runs an action. */
export function DropdownItem({
  icon: Icon,
  tone = "default",
  className,
  children,
  ...buttonProps
}: DropdownItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      className={cn(itemClasses, toneClasses[tone], className)}
      {...buttonProps}
    >
      {Icon && (
        <Icon className="size-4 shrink-0 opacity-70" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}

interface DropdownLinkProps extends ComponentProps<typeof Link> {
  icon?: LucideIcon;
}

/** A menu item that opens another page. */
export function DropdownLink({
  icon: Icon,
  className,
  children,
  ...linkProps
}: DropdownLinkProps) {
  return (
    <Link
      role="menuitem"
      className={cn(itemClasses, toneClasses.default, className)}
      {...linkProps}
    >
      {Icon && (
        <Icon className="size-4 shrink-0 opacity-70" aria-hidden="true" />
      )}
      {children}
    </Link>
  );
}

/** A thin line between groups of menu items. */
export function DropdownDivider() {
  return <div role="separator" className="my-1.5 h-px bg-line" />;
}
