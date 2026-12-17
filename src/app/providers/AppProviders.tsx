import type { ReactNode } from "react";
import { AuthProvider } from "@/features/auth";
import { LanguageProvider } from "@/i18n";
import { ThemeProvider } from "./theme";

/** Everything the whole app needs, wrapped around it once: language, light/dark mode and the signed-in user. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>{children}</AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
