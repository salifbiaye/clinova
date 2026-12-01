import { Suspense } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { listClosureRequests } from "@/features/super-admin/queries";
import { ClosureRequestsList } from "@/features/super-admin/components/closure-requests-list";

export default function DemandesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Multi-cabinet"
        title="Demandes de fermeture"
        subtitle="Les médecins qui souhaitent fermer leur cabinet. Fermez le cabinet depuis sa page, ou refusez la demande."
      />
      <div className="mt-6">
        <Suspense fallback={<div className="h-40 animate-pulse border border-line bg-paper-dim" />}>
          <Loader />
        </Suspense>
      </div>
    </div>
  );
}

async function Loader() {
  const demandes = await listClosureRequests();
  return <ClosureRequestsList demandes={demandes} />;
}
