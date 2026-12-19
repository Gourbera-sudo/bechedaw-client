"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiFetch, errorMessage } from "@/lib/api";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface ApiState<T> {
  path: string | null;
  data: T;
  error: string | null;
}

/**
 * Small data-fetching hook for GET endpoints that follow the
 * `{ success, data }` response shape.
 *
 * State only updates inside async callbacks, which keeps the React Compiler
 * lint rules happy. When `path` changes the previous data is hidden
 * immediately (no stale flash) and the new request runs automatically.
 */
export function useApi<T>(path: string | null, initialData: T, auth = false) {
  const initialRef = useRef(initialData);
  const [state, setState] = useState<ApiState<T>>({
    path: null,
    data: initialData,
    error: null,
  });
  const [version, setVersion] = useState(0);
  const [loadingFlag, setLoadingFlag] = useState<boolean>(Boolean(path));

  const reload = useCallback(() => {
    setLoadingFlag(true);
    setVersion((v) => v + 1);
  }, []);

  const mutate = useCallback(
    (updater: (current: T) => T) => {
      setState((prev) =>
        prev.path === path ? { ...prev, data: updater(prev.data) } : prev,
      );
    },
    [path],
  );

  useEffect(() => {
    if (!path) return;
    let active = true;
    (async () => {
      try {
        const res = await apiFetch<ApiResponse<T>>(path, { auth });
        if (active) {
          setState({ path, data: res.data, error: null });
        }
      } catch (err) {
        if (active) {
          setState({
            path,
            data: initialRef.current,
            error: errorMessage(err),
          });
        }
      } finally {
        if (active) setLoadingFlag(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [path, auth, version]);

  const isCurrent = state.path === path;
  const loading = loadingFlag || (Boolean(path) && !isCurrent);

  return {
    data: isCurrent ? state.data : initialData,
    loading,
    error: isCurrent ? state.error : null,
    reload,
    mutate,
  };
}
