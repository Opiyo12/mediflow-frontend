import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/cn";

interface LogoProps {
  /** 'dark' text for light backgrounds, 'light' text for dark backgrounds. */
  variant?: "dark" | "light";
  className?: string;
}

export function Logo({ variant = "dark", className }: LogoProps) {
  const isLight = variant === "light";

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-lg",
          isLight ? "bg-white/15 text-white" : "bg-primary text-white",
        )}
      >
        <HeartPulse className="size-5" aria-hidden="true" />
      </span>
      <span
        className={cn(
          "text-lg font-semibold",
          isLight ? "text-white" : "text-slate-900",
        )}
      >
        MediFlow
      </span>
    </div>
  );
}
