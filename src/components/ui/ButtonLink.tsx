import type { ComponentProps } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/cn";
import { getButtonClasses } from "./buttonStyles";
import type { ButtonSize, ButtonVariant } from "./buttonStyles";

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** A link that looks like a Button. Use it when clicking opens another page. */
export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...linkProps
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(getButtonClasses(variant, false, size), className)}
      {...linkProps}
    />
  );
}
