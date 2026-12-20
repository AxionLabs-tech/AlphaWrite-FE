import type { Metadata } from "next";
import { DocumentsView } from "../../_components/DocumentsView";

export const metadata: Metadata = { title: "Documents" };

export default function Page() {
  return <DocumentsView />;
}
