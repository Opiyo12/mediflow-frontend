import { Sparkles } from "lucide-react";
import { Card, EmptyState } from "@/components/ui";

/** Facility staff dashboard. For now a friendly note until their modules are built. */
export function FacilityWelcome() {
  return (
    <Card>
      <EmptyState
        icon={Sparkles}
        title="Your workspace is ready"
        description="Staff management, patient registration, pharmacy and more will appear in the menu as each module is added."
      />
    </Card>
  );
}
