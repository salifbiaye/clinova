import { notFound } from "next/navigation";
import { getCabinetForAdmin } from "@/features/super-admin/queries";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { CabinetEditForm } from "@/features/super-admin/components/cabinet-edit-form";
import { CabinetDangerZone } from "@/features/super-admin/components/cabinet-danger-zone";

export default async function EditCabinetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getCabinetForAdmin(id);
  if (!data) notFound();
  const { cabinet, medecin } = data;

  return (
    <div>
      <Breadcrumb items={[{ label: "Cabinets", href: "/super-admin/cabinets" }, { label: cabinet.nom }]} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader eyebrow="Multi-cabinet" title="Modifier le cabinet" subtitle={`${cabinet.nom} · ${cabinet.ville}`} />
        {cabinet.suspendu && <Badge tone="danger">Suspendu</Badge>}
      </div>
      <div className="mt-6">
        <CabinetEditForm
          cabinetId={cabinet.id}
          initial={{
            nom: cabinet.nom,
            medecin: cabinet.medecin,
            specialite: cabinet.specialite,
            adresse: cabinet.adresse,
            ville: cabinet.ville,
            telephone: cabinet.telephone,
            ordreNum: cabinet.ordreNum ?? "",
            autorisationNum: cabinet.autorisationNum ?? "",
            moduleObstetrique: cabinet.moduleObstetrique,
            medecinUserId: medecin?.id ?? null,
            medecinName: medecin?.name ?? "",
            medecinEmail: medecin?.email ?? "",
            medecinImage: medecin?.image ?? null,
          }}
        />
      </div>
      <CabinetDangerZone
        cabinet={{
          id: cabinet.id,
          nom: cabinet.nom,
          suspendu: cabinet.suspendu,
          users: cabinet._count.users,
          patients: cabinet._count.patients,
        }}
      />
    </div>
  );
}
