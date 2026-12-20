"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field, Input } from "@/components/ui/input";
import { requestPasswordReset } from "@/services/modules/ambassador";
import { errorMessage, focusRing, PortalButton } from "./ui";

const schema = z.object({ email: z.email("Enter a valid email address.") });

export function ForgotPasswordForm() {
  const { register, handleSubmit, setError, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await requestPasswordReset(email);
    } catch (e) {
      setError("root", { message: errorMessage(e) });
    }
  });

  return (
    <>
      {isSubmitSuccessful ? (
        <p role="status" className="rounded-lg bg-surface-raised p-3 text-sm">
          If an account uses that email, a reset link will be sent to it. This demo does not send email.
        </p>
      ) : (
        <form method="post" onSubmit={onSubmit} noValidate className="space-y-4">
          <Field label="Email" error={errors.email?.message ?? errors.root?.message}>
            <Input type="email" autoComplete="email" {...register("email")} />
          </Field>
          <PortalButton type="submit" className="w-full" loading={isSubmitting}>Send reset link</PortalButton>
        </form>
      )}
      <Link href="/login" className={`mt-5 inline-block rounded text-sm font-semibold text-brand-deep hover:underline ${focusRing}`}>
        Back to sign in
      </Link>
    </>
  );
}
