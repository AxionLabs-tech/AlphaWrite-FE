import Link from "next/link";
import Image from "next/image";

const productLinks = [
  { href: "/#demo", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

const resourceLinks = [
  { href: "/blog", label: "Blog" },
  { href: "/blog", label: "Writing guides" },
];

const legalLinks = [
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms of service" },
  { href: "/privacy", label: "Academic integrity" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t" style={{ borderColor: "#e2dbf7" }}>
      <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-x-16 gap-y-8 px-6 pt-12 pb-6">
        {/* Brand column */}
        <div className="flex max-w-[320px] flex-col gap-3">
          <Link
            href="/"
            className="inline-flex items-center transition hover:opacity-80"
            aria-label="AlphaWrite"
          >
            <Image
              src="/brand/lockup.svg"
              alt="AlphaWrite"
              width={240}
              height={56}
              className="h-14 w-auto"
            />
          </Link>
          <p className="m-0 text-[14px] leading-[21px] text-ink-muted">
            AI humanizer, detector and writing assistant. Write smarter, sound
            human.
          </p>
        </div>

        {/* Columns */}
        <div className="flex flex-wrap gap-x-16 gap-y-8 text-[14px]">
          <FooterColumn title="Product" links={productLinks} />
          <FooterColumn title="Resources" links={resourceLinks} />
          <FooterColumn title="Legal" links={legalLinks} />
        </div>
      </div>

      {/* Bottom bar */}
      <div
        className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-2 border-t px-6 py-5 text-[13px] text-ink-muted"
        style={{ borderColor: "#efeaff" }}
      >
        <span>© {year} AlphaWrite. All rights reserved.</span>
        <span className="font-serif italic">Write it right.</span>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="font-extrabold text-ink">{title}</span>
      {links.map(({ href, label }) => (
        <Link
          key={label}
          href={href}
          className="text-ink-muted transition hover:text-brand"
        >
          {label}
        </Link>
      ))}
    </div>
  );
}
