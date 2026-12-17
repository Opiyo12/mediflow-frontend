import { Lock } from "lucide-react";
import { Badge } from "@/components/ui";
import type { ModuleInfo } from "../types";

/** "CORE" (always on) and "Generally available" / "Beta" labels for a module. */
export function ModuleBadges({ module }: { module: ModuleInfo }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {module.isCore && (
        // Dark pill with a lock: this module can't be switched off.
        <span className="inline-flex items-center gap-1 rounded-full bg-fg px-2 py-0.5 text-[0.7rem] font-semibold tracking-wide text-canvas uppercase">
          <Lock className="size-3" aria-hidden="true" />
          Core
        </span>
      )}
      {module.maturity === "beta" ? (
        <Badge tone="accent">Beta</Badge>
      ) : (
        <Badge tone="success">Generally available</Badge>
      )}
    </div>
  );
}
