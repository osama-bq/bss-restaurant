import { RouterProvider } from "react-router-dom";

import { router } from "./app/router/index.tsx";
import { Provider } from "react-redux";
import { store } from "./app/store.ts";
import AuthSessionManager from "./app/auth/AuthSessionManager.tsx";
import { CssBaseline } from "@mui/material";
import CartProvider from "./features/new-order/context/CartProvider.ts";
import { useEffect } from "react";
import { baseApi } from "./api/baseApi.ts";
import { onSessionExpired } from "./app/auth/authRefresh.ts";

function App() {
  /*
   * When the refresh token is rejected, drop cached data and go to /login
   * (AuthSessionManager lives outside the router, so it can't navigate itself).
   */
  useEffect(
    () =>
      onSessionExpired(() => {
        store.dispatch(baseApi.util.resetApiState());

        if (router.state.location.pathname !== "/login") {
          void router.navigate("/login", { replace: true });
        }
      }),
    [],
  );

  return (
    <Provider store={store}>
      <CssBaseline enableColorScheme />
      <AuthSessionManager />
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </Provider>
  );
}

export default App;
