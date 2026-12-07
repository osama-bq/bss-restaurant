import { BASE_URL } from "../../api/baseApi";
import { notify } from "../../components/Notifier";

/*
 * ok        -> a valid access token is now in localStorage
 * expired   -> the server definitively rejected the refresh token
 *              (the session is over, the user must log in again)
 * transient -> network error / 5xx / timeout. The refresh token is
 *              probably still fine, so the session must NOT be cleared.
 */
export type RefreshOutcome = "ok" | "expired" | "transient";

type RefreshResponse = {
  accessToken?: string;
  token?: string; // sign-in calls it `token`, so accept both
  refreshToken?: string;
  refreshTokenExpiryTime?: string;
};

export type Session = {
  token: string;
  refreshToken: string;
  refreshTokenExpiryTime?: string;
};

/** Fired (on window) whenever the stored tokens are written or cleared in THIS tab. */
export const AUTH_CHANGED_EVENT = "auth:changed";
/** Fired (on window) when the session ended and the UI must go to /login. */
export const SESSION_EXPIRED_EVENT = "auth:expired";

const REFRESH_LOCK_NAME = "bss-auth-refresh";

/* ------------------------------------------------------------------ */
/* session storage helpers - the ONLY place that touches the 3 keys    */
/* ------------------------------------------------------------------ */

export function setSession(session: Session) {
  localStorage.setItem("token", session.token);
  localStorage.setItem("refreshToken", session.refreshToken);

  if (session.refreshTokenExpiryTime) {
    localStorage.setItem(
      "refreshTokenExpiryTime",
      session.refreshTokenExpiryTime,
    );
  }

  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("refreshTokenExpiryTime");

  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

/**
 * The session is over (refresh token rejected).
 * Clears the tokens, tells the user ONCE, and asks the app to go to /login.
 */
export function expireSession() {
  const hadSession =
    localStorage.getItem("token") !== null ||
    localStorage.getItem("refreshToken") !== null;

  clearSession();

  if (hadSession) {
    notify.error("Your session has expired. Please log in again.");
  }

  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

export function onSessionExpired(listener: () => void) {
  window.addEventListener(SESSION_EXPIRED_EVENT, listener);
  return () => window.removeEventListener(SESSION_EXPIRED_EVENT, listener);
}

/* ------------------------------------------------------------------ */
/* refresh                                                             */
/* ------------------------------------------------------------------ */

async function performRefresh(): Promise<RefreshOutcome> {
  const refreshToken = localStorage.getItem("refreshToken");

  if (!refreshToken) {
    return "expired";
  }

  let response: Response;

  try {
    response = await fetch(`${BASE_URL}/api/Auth/refreshToken`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
  } catch (error) {
    console.warn("Token refresh: network error", error);
    return "transient";
  }

  if (!response.ok) {
    // The server looked at the refresh token and said no.
    if (
      response.status === 400 ||
      response.status === 401 ||
      response.status === 403
    ) {
      console.warn("Token refresh rejected with", response.status);
      return "expired";
    }

    // 408 / 429 / 5xx ... the server is unhappy, not the token.
    console.warn("Token refresh failed with", response.status);
    return "transient";
  }

  let data: RefreshResponse;

  try {
    data = (await response.json()) as RefreshResponse;
  } catch {
    return "transient";
  }

  const accessToken = data.accessToken ?? data.token;

  if (!accessToken || !data.refreshToken) {
    console.error(
      "Token refresh: unexpected response shape. Keys received:",
      Object.keys(data ?? {}),
    );
    return "expired";
  }

  setSession({
    token: accessToken,
    refreshToken: data.refreshToken,
    refreshTokenExpiryTime: data.refreshTokenExpiryTime,
  });

  return "ok";
}

/*
 * Cross-tab mutual exclusion (Web Locks API).
 * localStorage is shared by all tabs but the in-memory promise below is not,
 * so without this two tabs can send the same refresh token at the same time.
 * With refresh-token rotation the loser gets a 401 and wipes everybody's session.
 */
function withCrossTabLock<T>(fn: () => Promise<T>): Promise<T> {
  const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;

  return locks ? locks.request(REFRESH_LOCK_NAME, fn) : fn();
}

let refreshPromise: Promise<RefreshOutcome> | null = null;

/**
 * Refresh the access token.
 *
 * @param staleToken the access token that was rejected / is about to expire.
 *   If the stored token is already different, somebody else (another request,
 *   another tab) has refreshed in the meantime and no new refresh is needed.
 *
 * Shared by AuthSessionManager and the baseApi 401 handler, so only one
 * refresh request runs at a time in this tab.
 */
export function refreshAccessToken(
  staleToken: string | null = localStorage.getItem("token"),
): Promise<RefreshOutcome> {
  if (refreshPromise) {
    return refreshPromise;
  }

  const alreadyRefreshed = (): boolean => {
    const current = localStorage.getItem("token");
    return Boolean(current && staleToken && current !== staleToken);
  };

  if (alreadyRefreshed()) {
    return Promise.resolve("ok");
  }

  const promise: Promise<RefreshOutcome> = withCrossTabLock(async () => {
    // Another tab may have refreshed while we waited for the lock.
    if (alreadyRefreshed()) {
      return "ok" as const;
    }

    return performRefresh();
  })
    .catch((error): RefreshOutcome => {
      console.error("Token refresh crashed", error);
      return "transient";
    })
    .then((outcome) => {
      if (outcome === "expired") {
        expireSession();
      }

      return outcome;
    })
    .finally(() => {
      if (refreshPromise === promise) {
        refreshPromise = null;
      }
    });

  refreshPromise = promise;

  return promise;
}
