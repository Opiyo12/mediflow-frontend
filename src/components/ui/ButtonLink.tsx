import type { ComponentProps } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/cn";
import { getButtonClasses } from "./buttonStyles";
import type { ButtonVariant } from "./buttonStyles";

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
}

/** A link that looks like a Button. Use it when clicking opens another page. */
export function ButtonLink({
  variant = "primary",
  className,
  ...linkProps
}: ButtonLinkProps) {
  return (
    <Link className={cn(getButtonClasses(variant), className)} {...linkProps} />
  );
}
