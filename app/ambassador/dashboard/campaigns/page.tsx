import type { Metadata } from "next";
import { CampaignsView } from "../../_components/CampaignsView";

export const metadata: Metadata = { title: "Campaigns" };

export default function Page() {
  return <CampaignsView />;
}
