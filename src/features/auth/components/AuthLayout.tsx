import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { AuthBrandPanel } from "./AuthBrandPanel";

interface AuthLayoutProps {
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
}

/** Shared layout for the login and forgot-password pages: brand panel + form. */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen">
      <AuthBrandPanel />

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          {/* The brand panel is hidden on small screens, so show the logo here instead. */}
          <Logo className="mb-10 lg:hidden" />

          <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>

          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
