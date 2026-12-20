"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { campaignStatus, formatDate, today } from "@/lib/ambassador";
import type { Campaign, Platform, Post } from "@/services/dtos/ambassador";
import { submitPost } from "@/services/modules/ambassador";
import { errorMessage, PLATFORMS, PortalButton } from "./ui";

const HOSTS: Record<Platform, RegExp> = {
  tiktok: /(^|\.)tiktok\.com$/,
  instagram: /(^|\.)instagram\.com$/,
  youtube: /(^|\.)(youtube\.com|youtu\.be)$/,
};

const makeSchema = (campaigns: Campaign[]) =>
  z
    .object({
      campaignId: z.string().min(1, "Choose a campaign."),
      platform: z.enum(["tiktok", "instagram", "youtube"], "Choose a platform."),
      url: z.url({ protocol: /^https$/, error: "Paste the full link, starting with https://" }),
      title: z.string().max(150, "Keep the caption under 150 characters."),
      publishedAt: z.string().min(1, "Choose the publication date."),
    })
    .superRefine((value, ctx) => {
      const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
      const campaign = campaigns.find((c) => c.id === value.campaignId);
      // This also runs when the url check above failed, so the url may not parse.
      if (URL.canParse(value.url) && !HOSTS[value.platform].test(new URL(value.url).hostname)) {
        issue("url", `This is not a ${PLATFORMS[value.platform].label} link.`);
      }
      if (campaign && !campaign.platforms.includes(value.platform)) {
        issue("platform", `${campaign.name} does not accept ${PLATFORMS[value.platform].label} posts.`);
      }
      if (value.publishedAt > today()) issue("publishedAt", "The date cannot be in the future.");
      else if (campaign && value.publishedAt < campaign.startDate) {
        issue("publishedAt", `${campaign.name} started on ${formatDate(campaign.startDate)}.`);
      }
    });

function SubmitPostForm({ campaigns, onSubmitted }: { campaigns: Campaign[]; onSubmitted: (post: Post) => void }) {
  const schema = makeSchema(campaigns);
  const { register, handleSubmit, setError, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { campaignId: campaigns.length === 1 ? campaigns[0].id : "", url: "", title: "", publishedAt: today() },
  });
  const { errors, isSubmitting } = formState;

  const onSubmit = handleSubmit(async (values) => {
    try {
      onSubmitted(await submitPost(values));
    } catch (e) {
      setError("root", { message: errorMessage(e) });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
      {errors.root && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm font-medium text-red-800">{errors.root.message}</p>}
      <Field label="Campaign" error={errors.campaignId?.message}>
        <Select {...register("campaignId")}>
          <option value="">Choose a campaign</option>
          {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Platform" error={errors.platform?.message}>
          <Select {...register("platform")}>
            <option value="">Choose a platform</option>
            {Object.entries(PLATFORMS).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
          </Select>
        </Field>
        <Field label="Publication date" error={errors.publishedAt?.message}>
          <Input type="date" max={today()} {...register("publishedAt")} />
        </Field>
      </div>
      <Field label="Post URL" error={errors.url?.message}>
        <Input type="url" inputMode="url" placeholder="https://" {...register("url")} />
      </Field>
      <Field label="Caption (optional)" error={errors.title?.message}>
        <Textarea {...register("title")} />
      </Field>
      <div className="flex justify-end gap-2 pt-1">
        <DialogClose asChild><PortalButton variant="outline">Cancel</PortalButton></DialogClose>
        <PortalButton type="submit" loading={isSubmitting}>Submit post</PortalButton>
      </div>
    </form>
  );
}

export function SubmitPostDialog({ campaigns, onSubmitted }: { campaigns: Campaign[]; onSubmitted: () => void }) {
  const [open, setOpen] = useState(false);
  const active = campaigns.filter((c) => campaignStatus(c) === "active");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <PortalButton><Plus className="size-4" aria-hidden /> Submit post</PortalButton>
      </DialogTrigger>
      <DialogContent title="Submit a post" description="We check each post before it counts toward your campaign.">
        {active.length ? (
          <SubmitPostForm
            campaigns={active}
            onSubmitted={(post) => {
              setOpen(false);
              toast.success(`“${post.title}” is in review`);
              onSubmitted();
            }}
          />
        ) : (
          <p className="mt-4 rounded-lg bg-surface-raised p-3 text-sm">You need an active campaign before you can submit a post.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
