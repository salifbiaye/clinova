"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { fmtDate } from "@/lib/format";
import { toastSuccess, toastError } from "@/lib/toast";
import { deleteGrossesse } from "../actions";
import { alertes } from "../summary";
import type { GrossesseRecord } from "../schema";

function Row({ label, value }: { label: string; value: ReactNode }) {
  const empty = value === null || value === undefined || value === "" || value === false;
  return (
    <div className="mb-3">
      <div className="text-[10px] font-medium uppercase tracking-wider text-ink-400">{label}</div>
      <div className="mt-0.5 whitespace-pre-wrap text-[14px] text-ink-900">
        {empty ? <span className="text-ink-400">—</span> : value}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-6">
      <h3 className="mb-3 border-b border-line pb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-ink">
        {title}
      </h3>
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

const yesNo = (v: boolean) => (v ? "Oui" : "");

export function GrossesseDetailSheet({
  grossesse,
  numero,
  onEdit,
  onClose,
}: {
  grossesse: GrossesseRecord;
  numero: number;
  onEdit: () => void;
  onClose: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { prenatal: pre, accouchement: acc, postpartum: post, enfants } = grossesse.data;
  const flags = alertes(grossesse.data);

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteGrossesse(grossesse.id);
        toastSuccess("Grossesse supprimée.");
        router.refresh();
        onClose();
      } catch (e) {
        toastError(e instanceof Error ? e.message : "Suppression impossible.");
      }
    });
  }

  return (
    <Sheet title={`Grossesse n° ${numero}`} onClose={onClose} size="lg">
      {flags.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-1.5">
          {flags.map((f) => (
            <Badge key={f.label} tone={f.tone}>
              {f.label}
            </Badge>
          ))}
        </div>
      )}

      <Section title="Pré-accouchement">
        <Row label="Début du suivi" value={pre.dateDebutSuivi && fmtDate(pre.dateDebutSuivi)} />
        <Row label="Dernières règles (DDR)" value={pre.ddr && fmtDate(pre.ddr)} />
        <Row label="Terme prévu (DPA)" value={grossesse.dpa && fmtDate(grossesse.dpa)} />
        <Row label="Gestité / parité" value={pre.gestite || pre.parite ? `G${pre.gestite || "?"} P${pre.parite || "?"}` : ""} />
        <Row label="Fausses couches" value={pre.nombreFausseCouches} />
        <Row label="Tension artérielle" value={pre.tensionArterielle} />
        <Row label="Grossesse multiple" value={pre.grossesseMultiple ? `Oui — ${pre.nombreFoetus || "?"} fœtus` : ""} />
        <Row label="Diabète gestationnel" value={yesNo(pre.diabeteGestationnel)} />
        <Row label="Pré-éclampsie" value={yesNo(pre.preEclampsie)} />
        <div className="sm:col-span-2">
          <Row label="Suivi des échographies" value={pre.suiviEchographies} />
          <Row label="Complications prénatales" value={pre.complications} />
          <Row label="Notes" value={pre.notes} />
        </div>
      </Section>

      <Section title="Accouchement">
        <Row
          label="Date et heure"
          value={grossesse.dateAccouchement && `${fmtDate(grossesse.dateAccouchement)}${acc.heure ? ` à ${acc.heure}` : ""}`}
        />
        <Row label="Terme précis" value={acc.termePrecis && `${acc.termePrecis} SA`} />
        <Row label="Mode" value={acc.mode} />
        <Row label="Indication césarienne" value={acc.indicationCesarienne} />
        <Row label="Durée d'expulsion" value={acc.dureeExpulsion && `${acc.dureeExpulsion} min`} />
        <Row label="Anesthésie" value={acc.anesthesie} />
        <Row label="Péridurale" value={yesNo(acc.peridurale)} />
        <Row label="Épisiotomie" value={yesNo(acc.episiotomie)} />
        <Row label="Déchirure périnéale" value={acc.dechirure ? acc.typeDechirure || "Oui" : ""} />
        <Row label="Hémorragie" value={acc.hemorragie ? (acc.quantiteSaignement ? `${acc.quantiteSaignement} mL` : "Oui") : ""} />
        <div className="sm:col-span-2">
          <Row label="Complications" value={acc.complications} />
          <Row label="Notes" value={acc.notes} />
        </div>
      </Section>

      <section className="mb-6">
        <h3 className="mb-3 border-b border-line pb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-ink">
          Enfant{enfants.length > 1 ? "s" : ""} ({enfants.length})
        </h3>
        {enfants.length === 0 ? (
          <p className="text-sm text-ink-600">Aucun enfant enregistré.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {enfants.map((e, i) => (
              <div key={e.id} className="border border-line bg-paper p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="text-[14px] font-semibold text-ink-900">
                    {e.prenom || `Enfant ${i + 1}`}
                    {e.sexe ? ` · ${e.sexe}` : ""}
                  </div>
                  <Badge tone={e.etatNaissance === "bon" ? "ok" : e.etatNaissance === "moyen" ? "warn" : "danger"}>
                    {e.etatNaissance}
                  </Badge>
                </div>
                <Row label="Poids / taille" value={[e.poidsNaissance && `${e.poidsNaissance} g`, e.tailleNaissance && `${e.tailleNaissance} cm`].filter(Boolean).join(" · ")} />
                <Row label="APGAR 1 / 5 / 10" value={e.apgar1 ? `${e.apgar1} / ${e.apgar5 || "?"} / ${e.apgar10 || "?"}` : ""} />
                <Row label="Groupe sanguin" value={e.groupeSanguinEnfant} />
                {(e.reanimation || e.transfertNeonat) && (
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {e.reanimation && <Badge tone="danger">Réanimation</Badge>}
                    {e.transfertNeonat && <Badge tone="warn">Transfert néonat</Badge>}
                  </div>
                )}
                <Row label="Complications néonatales" value={e.complicationsNeonat} />
              </div>
            ))}
          </div>
        )}
      </section>

      <Section title="Post-partum">
        <Row label="Suites de couches" value={post.suitesCouches} />
        <Row label="Allaitement" value={post.allaitement} />
        <Row label="Retour de couches" value={post.retourCouches && fmtDate(post.retourCouches)} />
        <Row label="Consultation post-natale" value={post.consultationPostNatale && fmtDate(post.consultationPostNatale)} />
        <Row label="Contraception" value={post.contraception} />
        <Row label="Fièvre puerpérale" value={yesNo(post.fievrePuerperale)} />
        <Row label="Infection de la plaie" value={yesNo(post.infectionPlaie)} />
        <Row label="Thrombose / phlébite" value={yesNo(post.thrombose)} />
        <Row label="Dépression du post-partum" value={yesNo(post.depression)} />
        <div className="sm:col-span-2">
          <Row label="Complications" value={post.complications} />
          <Row label="Notes" value={post.notes} />
        </div>
      </Section>

      <div className="sticky -bottom-6 -mx-6 -mb-6 flex justify-between gap-2.5 border-t border-line bg-card px-6 py-4">
        <Button variant="danger" type="button" onClick={() => setConfirming(true)}>
          <Trash2 size={15} /> Supprimer
        </Button>
        <Button type="button" onClick={onEdit}>
          <Pencil size={15} /> Modifier
        </Button>
      </div>

      {confirming && (
        <Modal title="Supprimer cette grossesse" onClose={() => setConfirming(false)}>
          <p className="text-sm text-ink-700">
            Supprimer définitivement la grossesse n° {numero} et tous ses détails (accouchement, enfants,
            post-partum) ? Cette action est irréversible.
          </p>
          <div className="mt-4 flex justify-end gap-2.5">
            <Button variant="ghost" type="button" onClick={() => setConfirming(false)} disabled={isPending}>
              Annuler
            </Button>
            <Button variant="danger" type="button" onClick={handleDelete} disabled={isPending}>
              <Trash2 size={15} /> {isPending ? "Suppression…" : "Supprimer"}
            </Button>
          </div>
        </Modal>
      )}
    </Sheet>
  );
}
