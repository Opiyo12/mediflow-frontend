import { RouterProvider } from "react-router";
import { AuthProvider } from "@/features/auth";
import { router } from "./router";

/** The root of the app: global providers + the page router. */
export function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
