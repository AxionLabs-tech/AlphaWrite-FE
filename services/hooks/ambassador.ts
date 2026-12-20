"use client";

import { useCallback, useEffect, useState } from "react";

export interface AmbassadorQuery<T> {
  data: T | null;
  error: string | null;
  reload: () => void;
  setData: (data: T) => void;
}

/** Loads data on mount and whenever `load` changes. Pass a stable function. */
export function useAmbassadorQuery<T>(load: () => Promise<T>): AmbassadorQuery<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    load().then(
      (result) => {
        if (!current) return;
        setData(result);
        setError(null);
      },
      (e: unknown) => {
        if (current) setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    );
    return () => {
      current = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => {
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  return { data, error, reload, setData };
}
