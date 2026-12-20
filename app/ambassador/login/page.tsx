import type { Metadata } from "next";
import { AuthCard } from "../_components/AuthCard";
import { LoginForm } from "../_components/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthCard title="Welcome back" description="Sign in to your ambassador account.">
      <LoginForm />
    </AuthCard>
  );
}
