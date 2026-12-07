import { redirect } from "react-router-dom";
import { profileApi } from "../../api/profile.api";
import { getApiErrorMessage, notify } from "../../components/Notifier";
import { store } from "../store";

export default async function protectedRouteLoader() {
  try {
    return await store
      .dispatch(profileApi.endpoints.getProfile.initiate())
      .unwrap();
  } catch (error) {
    /*
     * If the refresh token was rejected, authRefresh has already cleared the
     * session and shown the "session expired" toast - nothing more to do.
     *
     * In every other case (network error, 5xx, refresh endpoint down) the
     * tokens are still in localStorage and may be perfectly fine, so they are
     * kept and the user is only told what went wrong. Reloading tries again.
     */
    if (localStorage.getItem("refreshToken") !== null) {
      notify.error(
        getApiErrorMessage(
          error,
          "Could not load your profile. Please try again.",
        ),
      );
    }

    throw redirect("/login");
  }
}
