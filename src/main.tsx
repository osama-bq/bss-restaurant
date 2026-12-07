import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ThemeModeProvider } from "./theme/ThemeModeProvider.tsx";
import Notifier from "./components/Notifier.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeModeProvider>
      <Notifier />
      <App />
    </ThemeModeProvider>
  </StrictMode>,
);
