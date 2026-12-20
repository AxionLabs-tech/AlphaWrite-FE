"use client";

import { FileText, FolderOpen } from "lucide-react";
import { formatDate } from "@/lib/ambassador";
import { useAmbassadorQuery } from "@/services/hooks/ambassador";
import { getDocumentFile, getDocuments } from "@/services/modules/ambassador";
import { DownloadButton, EmptyState, PageHeader, Panel, QueryView } from "./ui";

export function DocumentsView() {
  return (
    <>
      <PageHeader title="Documents" description="Your contract, campaign agreements, guidelines and brand files." />
      <QueryView query={useAmbassadorQuery(getDocuments)}>
        {(documents) => (
          <Panel>
            {documents.length === 0 ? (
              <EmptyState icon={FolderOpen} title="No documents yet" body="Your contract and campaign agreements will show here." />
            ) : (
              <ul className="-my-4 divide-y divide-line">
                {documents.map((doc) => (
                  <li key={doc.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                    <FileText className="size-5 shrink-0 text-brand" aria-hidden />
                    <div className="min-w-0 flex-1 basis-48">
                      <p className="font-semibold">{doc.name}</p>
                      <p className="text-sm text-ink-muted">{doc.category}, uploaded {formatDate(doc.uploadedAt)}</p>
                    </div>
                    <DownloadButton label="Download" fileName={doc.fileName} getFile={() => getDocumentFile(doc)} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
      </QueryView>
    </>
  );
}
