import type { Metadata } from "next";
import { AuthCard } from "../_components/AuthCard";
import { ForgotPasswordForm } from "../_components/ForgotPasswordForm";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Reset your password" description="Enter the email you use for the ambassador program.">
      <ForgotPasswordForm />
    </AuthCard>
  );
}
