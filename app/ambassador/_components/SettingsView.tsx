"use client";

import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import type { CreatorUpdate, NotificationPreferences, PayoutMethod, Platform } from "@/services/dtos/ambassador";
import { changePassword, updateCreator } from "@/services/modules/ambassador";
import { useCreator } from "./CreatorContext";
import { PAYOUT_METHODS } from "./PaymentsView";
import { Avatar, errorMessage, PageHeader, Panel, PLATFORMS, PortalButton } from "./ui";

/** Saves part of the profile, updates the header and reports the result. */
function useSave() {
  const { setCreator } = useCreator();
  return async (patch: CreatorUpdate, message: string) => {
    try {
      setCreator(await updateCreator(patch));
      toast.success(message);
      return true;
    } catch (e) {
      toast.error(errorMessage(e));
      return false;
    }
  };
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <Panel className="grid gap-5 sm:p-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
      <div>
        <h2 className="text-base font-bold">{title}</h2>
        <p className="mt-1 text-sm text-ink-muted">{description}</p>
      </div>
      <div className="min-w-0 max-w-xl">{children}</div>
    </Panel>
  );
}

function PictureSection() {
  const { creator } = useCreator();
  const save = useSave();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return setError("Use a PNG, JPG or WebP image.");
    if (file.size > 2 * 1024 * 1024) return setError("Use an image smaller than 2 MB.");
    setError("");
    setSaving(true);
    await save({ avatarUrl: URL.createObjectURL(file) }, "Profile picture updated");
    setSaving(false);
  };

  return (
    <Section title="Profile picture" description="PNG, JPG or WebP, up to 2 MB.">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={creator.name} src={creator.avatarUrl} className="size-16 text-lg" />
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" onChange={onFile} className="hidden" aria-label="Profile picture file" />
        <PortalButton variant="outline" loading={saving} onClick={() => input.current?.click()}>Upload picture</PortalButton>
        {creator.avatarUrl && <PortalButton variant="ghost" onClick={() => save({ avatarUrl: undefined }, "Profile picture removed")}>Remove</PortalButton>}
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </Section>
  );
}

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  email: z.email("Enter a valid email address."),
  phone: z.string().trim().regex(/^(\+?[\d\s()-]{7,20})?$/, "Enter a valid phone number."),
  location: z.string().trim().max(80, "Keep this under 80 characters."),
  bio: z.string().trim().max(200, "Keep your bio under 200 characters."),
});

function ProfileSection() {
  const { creator } = useCreator();
  const save = useSave();
  const { register, handleSubmit, reset, formState } = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: creator.name, email: creator.email, phone: creator.phone, location: creator.location, bio: creator.bio },
  });
  const { errors, isSubmitting, isDirty } = formState;
  return (
    <Section title="Personal information" description="Your email is where we send sign-in and payment messages.">
      <form noValidate className="space-y-4" onSubmit={handleSubmit(async (v) => { if (await save(v, "Personal information saved")) reset(v); })}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" error={errors.name?.message}><Input autoComplete="name" {...register("name")} /></Field>
          <Field label="Email address" error={errors.email?.message}><Input type="email" autoComplete="email" {...register("email")} /></Field>
          <Field label="Phone number" error={errors.phone?.message}><Input type="tel" autoComplete="tel" {...register("phone")} /></Field>
          <Field label="Location" error={errors.location?.message}><Input {...register("location")} /></Field>
        </div>
        <Field label="Bio" error={errors.bio?.message}><Textarea {...register("bio")} /></Field>
        <PortalButton type="submit" loading={isSubmitting} disabled={!isDirty}>Save changes</PortalButton>
      </form>
    </Section>
  );
}

const socialUrl = (host: RegExp, name: string) =>
  z.union([z.literal(""), z.url({ protocol: /^https$/, hostname: host, error: `Paste your full ${name} profile link, starting with https://` })]);
const socialSchema = z.object({
  tiktok: socialUrl(/(^|\.)tiktok\.com$/, "TikTok"),
  instagram: socialUrl(/(^|\.)instagram\.com$/, "Instagram"),
  youtube: socialUrl(/(^|\.)youtube\.com$/, "YouTube"),
});

function SocialSection() {
  const { creator } = useCreator();
  const save = useSave();
  const { register, handleSubmit, reset, formState } = useForm<z.infer<typeof socialSchema>>({
    resolver: zodResolver(socialSchema),
    defaultValues: creator.socials,
  });
  const { errors, isSubmitting, isDirty } = formState;
  return (
    <Section title="Social media accounts" description="The accounts you publish campaign posts from.">
      <form noValidate className="space-y-4" onSubmit={handleSubmit(async (v) => { if (await save({ socials: v }, "Social accounts saved")) reset(v); })}>
        {(Object.keys(PLATFORMS) as Platform[]).map((p) => (
          <Field key={p} label={PLATFORMS[p].label} error={errors[p]?.message}><Input type="url" placeholder="https://" {...register(p)} /></Field>
        ))}
        <PortalButton type="submit" loading={isSubmitting} disabled={!isDirty}>Save changes</PortalButton>
      </form>
    </Section>
  );
}

const payoutSchema = z
  .object({ method: z.enum(["paypal", "wise", "bank_transfer"]), account: z.string().trim() })
  .superRefine(({ method, account }, ctx) => {
    if (method !== "bank_transfer" && !z.email().safeParse(account).success) {
      ctx.addIssue({ code: "custom", path: ["account"], message: `Enter the email on your ${PAYOUT_METHODS[method]} account.` });
    }
  });

function PayoutSection() {
  const { creator } = useCreator();
  const save = useSave();
  const { register, handleSubmit, reset, control, formState } = useForm<z.infer<typeof payoutSchema>>({
    resolver: zodResolver(payoutSchema),
    defaultValues: creator.payout,
  });
  const method = useWatch({ control, name: "method" });
  const { errors, isSubmitting, isDirty } = formState;
  return (
    <Section title="Payment information" description="Where we send your earnings.">
      <form
        noValidate
        className="space-y-4"
        onSubmit={handleSubmit(async (v) => {
          const payout = v.method === "bank_transfer" ? { ...v, account: "Set up with your campaign manager" } : v;
          if (await save({ payout }, "Payment information saved")) reset(payout);
        })}
      >
        <Field label="Payment method">
          <Select {...register("method")}>
            {(Object.entries(PAYOUT_METHODS) as [PayoutMethod, string][]).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Select>
        </Field>
        {method === "bank_transfer" ? (
          <p className="rounded-lg bg-surface-raised p-3 text-sm">Your campaign manager sets up bank transfers with you. Never send bank details in a support request.</p>
        ) : (
          <Field label="Account email" error={errors.account?.message}><Input type="email" {...register("account")} /></Field>
        )}
        <PortalButton type="submit" loading={isSubmitting} disabled={!isDirty}>Save changes</PortalButton>
      </form>
    </Section>
  );
}

const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password."),
    next: z.string().min(10, "Use at least 10 characters."),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "The passwords do not match." });

function PasswordSection() {
  const { register, handleSubmit, reset, setError, formState } = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current: "", next: "", confirm: "" },
  });
  const { errors, isSubmitting } = formState;
  const onSubmit = handleSubmit(async ({ current, next }) => {
    try {
      await changePassword(current, next);
      reset();
      toast.success("Password check passed. The demo password stays the same.");
    } catch (e) {
      setError("current", { message: errorMessage(e) });
    }
  });
  return (
    <Section title="Password" description="Use at least 10 characters.">
      <form method="post" noValidate className="space-y-4" onSubmit={onSubmit}>
        <Field label="Current password" error={errors.current?.message}><Input type="password" autoComplete="current-password" {...register("current")} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="New password" error={errors.next?.message}><Input type="password" autoComplete="new-password" {...register("next")} /></Field>
          <Field label="Confirm new password" error={errors.confirm?.message}><Input type="password" autoComplete="new-password" {...register("confirm")} /></Field>
        </div>
        <PortalButton type="submit" loading={isSubmitting}>Change password</PortalButton>
      </form>
    </Section>
  );
}

const PREFERENCES: { key: keyof NotificationPreferences; label: string; hint: string }[] = [
  { key: "payments", label: "Payments", hint: "When a payment starts, completes or fails" },
  { key: "campaigns", label: "Campaigns", hint: "New campaigns, changes and deadlines" },
  { key: "postReviews", label: "Post reviews", hint: "When a post is approved or rejected" },
  { key: "productNews", label: "Product news", hint: "New AlphaWrite features to talk about" },
];

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
      <span className="text-sm">
        <span className="block font-semibold">{label}</span>
        <span className="text-ink-muted">{hint}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="relative h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-[#8b849f] transition-colors before:absolute before:left-0.5 before:top-0.5 before:size-5 before:rounded-full before:bg-white before:transition-transform checked:bg-brand checked:before:translate-x-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      />
    </label>
  );
}

function PreferencesSection() {
  const { creator } = useCreator();
  const save = useSave();
  return (
    <Section title="Notifications and privacy" description="Changes here save right away.">
      <div className="-my-3 divide-y divide-line">
        {PREFERENCES.map(({ key, label, hint }) => (
          <Toggle key={key} label={label} hint={hint} checked={creator.notifications[key]} onChange={(on) => save({ notifications: { ...creator.notifications, [key]: on } }, "Preferences saved")} />
        ))}
        <Toggle label="Show me on the leaderboard" hint="Other ambassadors see your name, handle, posts, views and earnings" checked={creator.leaderboardVisible} onChange={(on) => save({ leaderboardVisible: on }, "Preferences saved")} />
      </div>
    </Section>
  );
}

export function SettingsView() {
  return (
    <>
      <PageHeader title="Settings" description="Your profile, accounts and how we reach you." />
      <div className="space-y-5">
        <PictureSection />
        <ProfileSection />
        <SocialSection />
        <PayoutSection />
        <PasswordSection />
        <PreferencesSection />
      </div>
    </>
  );
}
