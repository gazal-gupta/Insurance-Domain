"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Hands out an AbortSignal for a request, and makes sure it does not outlive
 * its usefulness.
 *
 * Two problems, one mechanism:
 *
 *  - A pipeline run holds a streaming connection open for a minute or more.
 *    Leaving the page mid-run used to leave the reader loop running against a
 *    component that no longer existed, pinning the connection until the
 *    server finished. The signal is aborted on unmount.
 *
 *  - Pages that refetch when a filter changes could show stale data: switch
 *    product line twice quickly and a slow first response would land after —
 *    and overwrite — the second. Asking for a new signal aborts the previous
 *    request, so the last request made is the only one that can update state.
 *
 * Aborting is a client-side release only. A pipeline already running on the
 * server still completes and saves its result; nothing is lost by navigating
 * away, it is simply no longer streamed to a page nobody is looking at.
 */
export function useRequestSignal(): () => AbortSignal {
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  return useCallback(() => {
    controller.current?.abort();
    const next = new AbortController();
    controller.current = next;
    return next.signal;
  }, []);
}

/** True for the rejection a cancelled fetch produces — expected, never an error to show. */
export function isAbortError(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { name?: string }).name === "AbortError";
}
