import type { Metadata } from "next";
import { SupportView } from "../../_components/SupportView";

export const metadata: Metadata = { title: "Support" };

export default function Page() {
  return <SupportView />;
}
