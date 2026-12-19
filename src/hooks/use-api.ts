"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch, errorMessage } from "@/lib/api";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

/**
 * Small data-fetching hook for GET endpoints that follow the
 * `{ success, data }` response shape. State updates only happen inside
 * async callbacks, which keeps the React Compiler lint rules happy.
 */
export function useApi<T>(path: string | null, initialData: T, auth = false) {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState<boolean>(Boolean(path));
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => {
    setLoading(true);
    setVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    if (!path) return;
    let active = true;
    (async () => {
      try {
        const res = await apiFetch<ApiResponse<T>>(path, { auth });
        if (active) {
          setData(res.data);
          setError(null);
        }
      } catch (err) {
        if (active) setError(errorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [path, auth, version]);

  return { data, setData, loading, error, reload };
}
