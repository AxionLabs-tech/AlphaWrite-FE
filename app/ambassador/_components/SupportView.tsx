"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, Inbox, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { formatDate } from "@/lib/ambassador";
import { cn } from "@/lib/utils";
import type { SupportTopic } from "@/services/dtos/ambassador";
import { useAmbassadorQuery } from "@/services/hooks/ambassador";
import { createSupportRequest, getSupport } from "@/services/modules/ambassador";
import { Avatar, EmptyState, errorMessage, focusRing, PageHeader, Panel, PortalButton, QueryView, StatusBadge } from "./ui";

const TOPICS = ["Payments", "Campaigns", "Post review", "Account", "Something else"] as const satisfies readonly SupportTopic[];

const schema = z.object({
  topic: z.enum(TOPICS, "Choose a topic."),
  subject: z.string().trim().min(3, "Add a short subject.").max(100, "Keep the subject under 100 characters."),
  message: z.string().trim().min(20, "Add a little more detail (at least 20 characters).").max(2000, "Keep the message under 2,000 characters."),
});

function RequestForm({ onCreated }: { onCreated: () => void }) {
  const { register, handleSubmit, reset, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { subject: "", message: "" },
  });
  const { errors, isSubmitting } = formState;
  const onSubmit = handleSubmit(async (values) => {
    try {
      const request = await createSupportRequest(values);
      toast.success(`Request ${request.id} added to this demo. No message was sent.`);
      reset();
      onCreated();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  });
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Topic" error={errors.topic?.message}>
          <Select {...register("topic")}>
            <option value="">Choose a topic</option>
            {TOPICS.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </Field>
        <Field label="Subject" error={errors.subject?.message}><Input {...register("subject")} /></Field>
      </div>
      <Field label="Message" error={errors.message?.message}><Textarea rows={5} {...register("message")} /></Field>
      <PortalButton type="submit" loading={isSubmitting}>Send request</PortalButton>
    </form>
  );
}

export function SupportView() {
  const query = useAmbassadorQuery(getSupport);
  return (
    <>
      <PageHeader title="Support" description="Find a quick answer or ask the ambassador team." />
      <QueryView query={query}>
        {({ faqs, manager, requests }) => (
          <div className="grid items-start gap-5 lg:grid-cols-3">
            <div className="min-w-0 space-y-5 lg:col-span-2">
              <Panel title="Frequently asked questions">
                <div className="-mb-2 divide-y divide-line border-t border-line">
                  {faqs.map((faq) => (
                    <details key={faq.question} className="group py-1">
                      <summary className={cn("flex cursor-pointer list-none items-center justify-between gap-3 rounded py-2.5 text-[15px] font-semibold [&::-webkit-details-marker]:hidden", focusRing)}>
                        {faq.question}
                        <ChevronDown className="size-4 shrink-0 text-ink-muted transition-transform group-open:rotate-180" aria-hidden />
                      </summary>
                      <p className="max-w-[65ch] pb-3 text-[15px] text-ink-muted">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </Panel>
              <Panel title="Send a request"><RequestForm onCreated={query.reload} /></Panel>
            </div>
            <div className="min-w-0 space-y-5">
              {manager && (
                <Panel title="Your campaign manager">
                  <div className="flex items-center gap-3">
                    <Avatar name={manager.name} className="size-11 text-sm" />
                    <div><p className="font-semibold">{manager.name}</p><p className="text-sm text-ink-muted">{manager.role}</p></div>
                  </div>
                  <p className="mt-3 text-sm text-ink-muted">{manager.hours}</p>
                  <a href={`mailto:${manager.email}`} className={cn("mt-3 inline-flex items-center gap-2 rounded text-sm font-semibold text-brand-deep hover:underline", focusRing)}>
                    <Mail className="size-4" aria-hidden />{manager.email}
                  </a>
                </Panel>
              )}
              <Panel title="Your requests">
                {requests.length === 0 ? (
                  <EmptyState icon={Inbox} title="No requests yet" body="Requests you send will show here with their status." />
                ) : (
                  <ul className="-my-3 divide-y divide-line">
                    {requests.map((r) => (
                      <li key={r.id} className="py-3 text-sm">
                        <div className="flex items-start justify-between gap-3">
                          <p className="min-w-0 break-words font-semibold">{r.subject}</p>
                          <StatusBadge status={r.status} />
                        </div>
                        <p className="mt-1 text-ink-muted">{r.id}, {r.topic}, {formatDate(r.createdAt)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>
          </div>
        )}
      </QueryView>
    </>
  );
}
