import { useState } from "react";
import { Search } from "lucide-react";
import {
  Alert,
  ConfirmDialog,
  EmptyState,
  FilterTabs,
  LoadingState,
  PageHeader,
  TextField,
} from "@/components/ui";
import {
  getModulesNeeding,
  getRequiredModules,
  groupByCategory,
  MODULE_CATALOG,
  ModuleCard,
  modulesApi,
} from "@/features/modules";
import type { ModuleKey } from "@/features/modules";
import { useApiData } from "@/hooks/useApiData";
import { getErrorMessage } from "@/lib/errors";
import { pluralize } from "@/lib/format";
import { ModulesSummary } from "../components/ModulesSummary";
import type { ModuleRow } from "../types";

type ModuleFilter = "all" | "on" | "off" | "beta";

/** Does the module match the chosen tab and the search text? */
function matches(row: ModuleRow, filter: ModuleFilter, search: string) {
  const text = `${row.info.label} ${row.info.description}`.toLowerCase();
  const matchesSearch = text.includes(search.trim().toLowerCase());
  const matchesFilter =
    filter === "all" ||
    (filter === "on" && row.isOn) ||
    (filter === "off" && !row.isOn) ||
    (filter === "beta" && row.info.maturity === "beta");
  return matchesSearch && matchesFilter;
}

/**
 * Super admin: switch modules on or off for the whole platform.
 * A facility can only use modules that are on here.
 */
export function ModuleManagementPage() {
  const { data, isLoading, error } = useApiData(modulesApi.listPlatformModules);

  // Switches flipped on this page. They show straight away, while the server saves them.
  const [changes, setChanges] = useState<Partial<Record<ModuleKey, boolean>>>(
    {},
  );
  const [saveError, setSaveError] = useState("");
  const [moduleToTurnOff, setModuleToTurnOff] = useState<ModuleRow | null>(
    null,
  );
  const [filter, setFilter] = useState<ModuleFilter>("all");
  const [search, setSearch] = useState("");

  if (isLoading && !data) {
    return <LoadingState label="Loading modules…" />;
  }
  if (error || !data) {
    return <Alert variant="error">{error}</Alert>;
  }

  // Combine the catalog with the live settings (and any switch just flipped).
  const rows: ModuleRow[] = MODULE_CATALOG.map((info) => {
    const live = data.find((module) => module.key === info.key);
    return {
      info,
      isOn: changes[info.key] ?? live?.isEnabled ?? false,
      facilityCount: live?.facilityCount ?? 0,
    };
  });
  const onKeys = rows.filter((row) => row.isOn).map((row) => row.info.key);
  const visibleRows = rows.filter((row) => matches(row, filter, search));

  async function save(key: ModuleKey, isOn: boolean) {
    // Switching on also switches on the modules it needs (the server does the same).
    const keysToFlip = isOn
      ? [
          key,
          ...getRequiredModules(key).filter((item) => !onKeys.includes(item)),
        ]
      : [key];

    function setSwitches(value: boolean) {
      setChanges((current) => {
        const next = { ...current };
        keysToFlip.forEach((item) => (next[item] = value));
        return next;
      });
    }

    setSaveError("");
    setSwitches(isOn);
    try {
      await modulesApi.setModuleEnabled(key, isOn);
    } catch (saveFailure) {
      // Put the switches back the way they were, and say why.
      setSwitches(!isOn);
      setSaveError(getErrorMessage(saveFailure));
    }
  }

  /** e.g. "Discharge needs it", or undefined when no module that is on needs it. */
  function describeNeededBy(row: ModuleRow) {
    if (!row.isOn) return undefined;
    const neededBy = getModulesNeeding(row.info.key, onKeys);
    if (neededBy.length === 0) return undefined;
    const names = neededBy.map((module) => module.label).join(", ");
    return `${names} ${neededBy.length === 1 ? "needs" : "need"} it`;
  }

  function handleToggle(row: ModuleRow, isOn: boolean) {
    // Switching off a module that facilities use needs a confirmation first.
    if (!isOn && row.facilityCount > 0) {
      setModuleToTurnOff(row);
    } else {
      save(row.info.key, isOn);
    }
  }

  function describeUsage(row: ModuleRow) {
    if (row.facilityCount === 0) return "Not used by any facility yet";
    const facilities = pluralize(row.facilityCount, "facility", "facilities");
    return row.isOn
      ? `Used by ${facilities}`
      : `Off for everyone · ${facilities} had it on`;
  }

  function countRows(rowFilter: ModuleFilter) {
    return rows.filter((row) => matches(row, rowFilter, "")).length;
  }

  return (
    <>
      <title>Module Management | MediFlow</title>
      <PageHeader
        title="Module Management"
        description="Choose which modules are available to facilities on MediFlow."
      />

      <div className="space-y-6">
        <ModulesSummary rows={rows} />

        {saveError && <Alert variant="error">{saveError}</Alert>}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterTabs
            label="Filter modules"
            value={filter}
            onChange={setFilter}
            tabs={[
              { value: "all", label: "All", count: countRows("all") },
              { value: "on", label: "On", count: countRows("on") },
              { value: "off", label: "Off", count: countRows("off") },
              { value: "beta", label: "Beta", count: countRows("beta") },
            ]}
          />
          <TextField
            id="module-search"
            label="Search modules"
            hideLabel
            type="search"
            placeholder="Search modules"
            icon={Search}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full sm:w-72"
          />
        </div>

        {visibleRows.length === 0 && (
          <EmptyState
            icon={Search}
            title="No matching modules"
            description="Try a different search, or choose another tab."
          />
        )}

        {/* One section per category, e.g. "CLINICAL CARE" */}
        {groupByCategory(visibleRows.map((row) => row.info)).map((group) => {
          const groupRows = visibleRows.filter(
            (row) => row.info.category === group.category,
          );
          const onCount = groupRows.filter((row) => row.isOn).length;

          return (
            <section key={group.category}>
              <div className="mb-3 flex items-baseline gap-3">
                <h2 className="text-xs font-semibold tracking-wider text-fg-subtle uppercase">
                  {group.label}
                </h2>
                <span className="text-xs text-fg-subtle">
                  {onCount} of {groupRows.length} on
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {groupRows.map((row) => {
                  const neededBy = describeNeededBy(row);
                  return (
                    <ModuleCard
                      key={row.info.key}
                      module={row.info}
                      isOn={row.isOn}
                      onToggle={(isOn) => handleToggle(row, isOn)}
                      lockedReason={neededBy}
                      footer={
                        neededBy
                          ? `${describeUsage(row)} · ${neededBy}`
                          : describeUsage(row)
                      }
                    />
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <ConfirmDialog
        isOpen={moduleToTurnOff !== null}
        title={`Turn off ${moduleToTurnOff?.info.label} for every facility?`}
        message={
          moduleToTurnOff &&
          `${pluralize(moduleToTurnOff.facilityCount, "facility", "facilities")} use it. Their staff lose access straight away. Each facility's own setting is kept, so switching it back on restores it.`
        }
        confirmLabel="Turn off"
        tone="danger"
        onConfirm={() => {
          if (moduleToTurnOff) save(moduleToTurnOff.info.key, false);
          setModuleToTurnOff(null);
        }}
        onClose={() => setModuleToTurnOff(null)}
      />
    </>
  );
}
