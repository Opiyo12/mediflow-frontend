import { useContext } from "react";
import { ThemeContext } from "./ThemeContext";

/** Gives any component the current theme and a function to switch it. */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme() must be used inside <ThemeProvider>.");
  }
  return context;
}
