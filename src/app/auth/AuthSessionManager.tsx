import { useEffect } from "react";
import { AUTH_CHANGED_EVENT, refreshAccessToken } from "./authRefresh";

const REFRESH_BEFORE_EXPIRY_MS = 5 * 60_000; // 5 minutes
const MIN_GAP_BETWEEN_ATTEMPTS_MS = 15_000; // storm protection
const MAX_TIMEOUT_MS = 2_147_483_647; // setTimeout overflows above this
const MAX_TRANSIENT_RETRIES = 6;

type JwtPayload = {
  exp?: number;
};

/*
 * Decode the payload of a JWT.
 *
 * This is NOT verifying the token.
 * The backend is responsible for verifying the JWT signature.
 *
 * Only the exp is used to decide when to attempt a refresh.
 */
function getTokenExpiry(token: string): number | null {
  try {
    const parts = token.split(".");

    if (parts.length !== 3) {
      return null;
    }

    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as JwtPayload;

    if (typeof payload.exp !== "number") {
      return null;
    }

    return payload.exp * 1000;
  } catch {
    return null;
  }
}

export default function AuthSessionManager() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;
    let lastAttemptAt = 0;
    let transientFailures = 0;

    const clearRefreshTimer = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
    };

    const arm = (delay: number) => {
      clearRefreshTimer();
      timer = setTimeout(runRefresh, Math.min(delay, MAX_TIMEOUT_MS));
    };

    /*
     * (Re)compute when the next refresh is due, from whatever token is
     * in localStorage right now. Safe to call as often as you like.
     */
    const schedule = () => {
      if (cancelled) {
        return;
      }

      clearRefreshTimer();

      const token = localStorage.getItem("token");

      // Logged out (or not logged in yet): nothing to refresh.
      if (!token) {
        return;
      }

      const expiresAt = getTokenExpiry(token);

      // Unknown expiry: the 401 handler in baseApi remains the fallback.
      if (!expiresAt) {
        return;
      }

      const remaining = expiresAt - Date.now();

      /*
       * Refresh 5 minutes before expiry - but never use more than 20% of
       * the remaining life as the margin, so short-lived tokens
       * (e.g. while testing) don't end up in an endless refresh loop.
       */
      const margin = Math.min(
        REFRESH_BEFORE_EXPIRY_MS,
        Math.max(remaining, 0) * 0.2,
      );

      let delay = Math.max(remaining - margin, 0);

      /*
       * Hard floor between two attempts. Protects the server if the device
       * clock is far ahead of the server clock (every new token would
       * look "already expired").
       */
      const sinceLastAttempt = Date.now() - lastAttemptAt;

      if (sinceLastAttempt < MIN_GAP_BETWEEN_ATTEMPTS_MS) {
        delay = Math.max(delay, MIN_GAP_BETWEEN_ATTEMPTS_MS - sinceLastAttempt);
      }

      arm(delay);
    };

    async function runRefresh() {
      timer = null;

      if (cancelled) {
        return;
      }

      lastAttemptAt = Date.now();

      const outcome = await refreshAccessToken();

      if (cancelled) {
        return;
      }

      if (outcome === "ok") {
        transientFailures = 0;
        schedule();
        return;
      }

      if (outcome === "transient") {
        /*
         * Network blip / server hiccup. Keep the session and try again
         * with a back-off. Waking up / coming back online retries at once.
         */
        transientFailures += 1;

        if (transientFailures <= MAX_TRANSIENT_RETRIES) {
          arm(Math.min(5_000 * 2 ** (transientFailures - 1), 30_000));
        }

        return;
      }

      // "expired": authRefresh already cleared the session,
      // showed the toast and asked the app to go to /login.
    }

    schedule();

    /* Login / logout / refresh in this tab. */
    const handleAuthChanged = () => {
      transientFailures = 0;
      schedule();
    };

    /* Login / logout / refresh in ANOTHER tab (the native `storage` event). */
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "token") {
        handleAuthChanged();
      }
    };

    /* Timers are throttled in background tabs and frozen during sleep. */
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        schedule();
      }
    };

    /* Back online: don't wait for the back-off timer. */
    const handleOnline = () => {
      transientFailures = 0;
      lastAttemptAt = 0;
      schedule();
    };

    window.addEventListener(AUTH_CHANGED_EVENT, handleAuthChanged);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("online", handleOnline);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelled = true;
      clearRefreshTimer();

      window.removeEventListener(AUTH_CHANGED_EVENT, handleAuthChanged);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("online", handleOnline);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return null;
}
