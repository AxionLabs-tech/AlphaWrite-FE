import Image from "next/image";
import type { ReactNode } from "react";

export function AuthCard({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10 text-ink">
      <Image src="/brand/lockup.svg" alt="AlphaWrite" width={240} height={60} priority className="h-14 w-auto" />
      <div className="mt-6 w-full max-w-[420px] rounded-2xl border border-line bg-white p-6 sm:p-8">
        <h1 className="font-serif text-[28px] font-semibold leading-tight">{title}</h1>
        <p className="mb-6 mt-1 text-[15px] text-ink-muted">{description}</p>
        {children}
      </div>
    </main>
  );
}
