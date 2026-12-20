"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field, Input } from "@/components/ui/input";
import { demoAccounts, login } from "@/services/modules/ambassador";
import { errorMessage, focusRing, PortalButton } from "./ui";

const schema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean(),
});

export function LoginForm() {
  const [visible, setVisible] = useState(false);
  const { register, handleSubmit, setError, setValue, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", remember: false },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login(values);
    } catch (e) {
      return setError("root", { message: errorMessage(e) });
    }
    const next = new URLSearchParams(window.location.search).get("next") ?? "";
    // Only ever go to a page of this portal. A full load starts with a clean state.
    window.location.assign(/^\/dashboard(\/|\?|$)/.test(next) ? next : "/dashboard");
  });

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="space-y-4">
      {errors.root && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm font-medium text-red-800">{errors.root.message}</p>
      )}
      <Field label="Email" error={errors.email?.message}>
        <Input type="email" autoComplete="email" {...register("email")} />
      </Field>
      <div className="relative">
        <Field label="Password" error={errors.password?.message}>
          <Input type={visible ? "text" : "password"} autoComplete="current-password" className="pr-11" {...register("password")} />
        </Field>
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label="Show password"
          aria-pressed={visible}
          className={`absolute right-0 top-[26px] flex size-10 items-center justify-center rounded-lg text-ink-muted hover:text-ink ${focusRing}`}
        >
          {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
        </button>
      </div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <label className="flex items-center gap-2 py-1">
          <input type="checkbox" className="size-4 accent-brand" {...register("remember")} />
          Remember me
        </label>
        <Link href="/forgot-password" className={`rounded py-1 font-semibold text-brand-deep hover:underline ${focusRing}`}>
          Forgot password?
        </Link>
      </div>
      <PortalButton type="submit" className="w-full" loading={isSubmitting || (isSubmitSuccessful && !errors.root)}>
        Sign in
      </PortalButton>
      <div className="rounded-lg bg-surface-raised p-3 text-[13px] text-ink-muted">
        This is a demo with sample data. Fill in a demo account:
        <div className="mt-2 flex flex-wrap gap-2">
          {demoAccounts.map((account, i) => (
            <PortalButton
              key={account.email}
              variant="outline"
              className="h-9 px-3 text-[13px]"
              onClick={() => {
                setValue("email", account.email, { shouldValidate: true });
                setValue("password", account.password, { shouldValidate: true });
              }}
            >
              {i === 0 ? "Active creator" : "New creator"}
            </PortalButton>
          ))}
        </div>
      </div>
    </form>
  );
}
