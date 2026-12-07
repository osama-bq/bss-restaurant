import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";

import { refreshAccessToken } from "../app/auth/authRefresh";

export const BASE_URL = "https://bssrms.runasp.net";

export type AuthFetchArgs = FetchArgs & {
  skipAuth?: boolean;
};

const rawBaseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,

  prepareHeaders: (headers, { arg }) => {
    /*
     * If this particular request says skipAuth,
     * don't attach the Authorization header.
     */
    const skipAuth =
      typeof arg === "object" &&
      arg !== null &&
      "skipAuth" in arg &&
      arg.skipAuth === true;

    if (!skipAuth) {
      const token = localStorage.getItem("token");

      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    }

    headers.set("Content-Type", "application/json");

    return headers;
  },
});

const baseQueryWithRefresh: BaseQueryFn<
  string | AuthFetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const skipAuth =
    typeof args === "object" && args !== null && args.skipAuth === true;

  const result = await rawBaseQuery(args, api, extraOptions);

  /*
   * Only a 401 on an authenticated request means "access token rejected".
   * (A 401 from /SignIn means "wrong password" - never refresh for that.)
   */
  if (skipAuth || result.error?.status !== 401) {
    return result;
  }

  /*
   * Which token did THIS request actually send? If the stored token is
   * different by now, another request/tab has already refreshed and
   * refreshAccessToken() skips straight to "ok" - no second refresh.
   */
  const sentToken =
    result.meta?.request.headers
      .get("Authorization")
      ?.replace(/^Bearer\s+/i, "") ?? null;

  const outcome = await refreshAccessToken(sentToken);

  /*
   * "expired": the session was cleared and the user was sent to /login
   *            by authRefresh.
   * "transient": we could not reach the refresh endpoint. The session is
   *            kept, this request simply fails and can be retried.
   */
  if (outcome !== "ok") {
    return result;
  }

  /*
   * prepareHeaders() now reads the NEW token from localStorage.
   */
  return rawBaseQuery(args, api, extraOptions);
};

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: baseQueryWithRefresh,
  tagTypes: ["Employees", "Foods", "Tables", "EmployeeTables", "Orders"],
  endpoints: () => ({}),
});
