import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageHeader } from "@/components/ui/page-header";
import { CabinetCreateForm } from "@/features/super-admin/components/cabinet-create-form";

export default function NewCabinetPage() {
  return (
    <div>
      <Breadcrumb items={[{ label: "Cabinets", href: "/super-admin/cabinets" }, { label: "Nouveau cabinet" }]} />
      <PageHeader
        eyebrow="Multi-cabinet"
        title="Nouveau cabinet"
        subtitle="Créez le cabinet, puis le compte de son médecin."
      />
      <div className="mt-6">
        <CabinetCreateForm />
      </div>
    </div>
  );
}
