import type { Metadata } from "next";

const title = { template: "%s | AlphaWrite Ambassadors", default: "AlphaWrite Ambassadors" };

export const metadata: Metadata = {
  title,
  description: "Track your AlphaWrite campaigns, posts and earnings.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function AmbassadorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
