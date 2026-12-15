import { USE_MOCK_API } from "@/config/env";
import { AuthLayout } from "../components/AuthLayout";
import { DemoAccountsNote } from "../components/DemoAccountsNote";
import { LoginForm } from "../components/LoginForm";

export function LoginPage() {
  return (
    <AuthLayout
      title={
        <>
          Sign in to <span className="text-primary">MediFlow</span>
        </>
      }
      subtitle="Welcome back. Enter your staff account details to continue."
    >
      <title>Sign in | MediFlow</title>

      <LoginForm />

      <p className="mt-8 text-center text-xs text-slate-500">
        Don't have an account? Ask your facility administrator.
      </p>

      {/* Only shown while the mock API is on (see .env files). */}
      {USE_MOCK_API && <DemoAccountsNote />}
    </AuthLayout>
  );
}
