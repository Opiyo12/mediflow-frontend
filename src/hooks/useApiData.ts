import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "@/lib/errors";

/** The outcome of one finished request. `requestKey` says which request it belongs to. */
interface RequestResult<TData> {
  requestKey: string;
  data: TData | null;
  error: string;
}

/**
 * Loads data from an API function and tracks loading and error states.
 * Reusable by every page that shows server data.
 *
 * Example:
 *   const { data, isLoading, error, reload } = useApiData(facilitiesApi.listFacilities);
 *
 * With a parameter, list it in `dependencies` so the data reloads when it changes:
 *   useApiData(() => facilitiesApi.getFacility(facilityId), [facilityId]);
 */
export function useApiData<TData>(
  load: () => Promise<TData>,
  dependencies: unknown[] = [],
) {
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState<RequestResult<TData> | null>(null);

  // A text "fingerprint" of the current request. It changes when a dependency changes
  // or reload() is called, and that starts a new request.

  const requestKey = JSON.stringify([reloadCount, ...dependencies]);
  // The same function on every render, so it can be used in effects and timers.
  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  useEffect(() => {
    // If the page closes (or a newer request starts) first, ignore this result.
    let isCancelled = false;

    load()
      .then((data) => {
        if (!isCancelled) setResult({ requestKey, data, error: "" });
      })
      .catch((loadError) => {
        if (!isCancelled) {
          setResult({
            requestKey,
            data: null,
            error: getErrorMessage(loadError),
          });
        }
      });

    return () => {
      isCancelled = true;
    };
    // `load` is a new function on every render, so we only re-run when the request key changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  return {
    /** The loaded data. While reloading, the previous data stays available. */
    data: result?.data ?? null,
    /** true until the current request has finished. */
    isLoading: result?.requestKey !== requestKey,
    error: result?.error ?? "",
    /** Loads the data again, e.g. after saving a change. */
    reload,
  };
}
