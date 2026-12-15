import { AuthLayout } from "../components/AuthLayout";
import { ForgotPasswordForm } from "../components/ForgotPasswordForm";

export function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your staff email and we'll send you instructions to reset your password."
    >
      <title>Reset password · MediFlow</title>
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
