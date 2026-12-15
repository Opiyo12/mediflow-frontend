import { useState } from "react";
import { PageHeader } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { FacilityCreatedNotice } from "../components/FacilityCreatedNotice";
import { FacilityForm } from "../components/FacilityForm";
import type { CreatedFacility } from "../types";

export function NewFacilityPage() {
  // Holds the new facility after the form is submitted, so we can show the success screen.
  const [created, setCreated] = useState<CreatedFacility | null>(null);

  return (
    <div className="mx-auto max-w-3xl">
      <title>Add facility | MediFlow</title>
      <PageHeader
        title="Add a facility"
        description="Set up a new hospital or clinic and its administrator."
        backLink={{ to: ROUTES.facilities, label: "All facilities" }}
      />

      {created ? (
        <FacilityCreatedNotice
          result={created}
          onAddAnother={() => setCreated(null)}
        />
      ) : (
        <FacilityForm onCreated={setCreated} />
      )}
    </div>
  );
}
