import { RouterProvider } from "react-router-dom";

import { router } from "./app/router/index.tsx";
import { Provider } from "react-redux";
import { store } from "./app/store.ts";
import AuthSessionManager from "./app/auth/AuthSessionManager.tsx";
import { CssBaseline } from "@mui/material";
import CartProvider from "./features/new-order/context/CartProvider.ts";

function App() {
  return (
    <Provider store={store}>
      <CssBaseline />
      <AuthSessionManager />
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </Provider>
  );
}

export default App;
