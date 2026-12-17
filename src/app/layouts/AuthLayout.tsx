import { Outlet } from "react-router";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "../providers/theme";
import { AuthBrandPanel } from "./AuthBrandPanel";

/**
 * The frame around the login and forgot-password pages:
 * brand panel on the left, the page itself (<Outlet />) on the right.
 */
export function AuthLayout() {
  return (
    <div className="flex min-h-screen">
      <AuthBrandPanel />

      <main className="relative flex flex-1 items-center justify-center px-6 py-12">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-sm motion-safe:animate-fade-in">
          {/* The brand panel is hidden on small screens, so show the logo here instead. */}
          <Logo className="mb-10 lg:hidden" />
          <Outlet />
        </div>
      </main>
    </div>
  );
}
