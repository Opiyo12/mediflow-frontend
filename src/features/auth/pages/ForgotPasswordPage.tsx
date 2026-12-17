import { AuthHeading } from "../components/AuthHeading";
import { ForgotPasswordForm } from "../components/ForgotPasswordForm";

export function ForgotPasswordPage() {
  return (
    <>
      <title>Reset password · MediFlow</title>
      <AuthHeading
        title="Reset your password"
        subtitle="Enter your staff email and we'll send you instructions to reset your password."
      />
      <ForgotPasswordForm />
    </>
  );
}
