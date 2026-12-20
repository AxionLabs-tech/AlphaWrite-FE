import * as React from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-lg border border-line bg-white px-3 text-sm text-ink transition placeholder:text-ink-muted/70 hover:border-brand-light/60 focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25 disabled:opacity-50 aria-invalid:border-red-600 aria-invalid:ring-red-600/20";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(control, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-24 py-2.5", className)} {...props} />;
}

export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return <select className={cn(control, "h-10 pr-8", className)} {...props} />;
}

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  /** One form control. It gets its id, aria-invalid and aria-describedby here. */
  children: React.ReactElement<React.AriaAttributes & { id?: string }>;
}

export function Field({ label, error, hint, className, children }: FieldProps) {
  const id = React.useId();
  const note = error ?? hint;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {React.cloneElement(children, {
        id,
        "aria-invalid": !!error,
        "aria-describedby": note ? `${id}-note` : undefined,
      })}
      {note && (
        <p id={`${id}-note`} role={error ? "alert" : undefined} className={cn("text-[13px]", error ? "text-red-700" : "text-ink-muted")}>
          {note}
        </p>
      )}
    </div>
  );
}
