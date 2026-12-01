"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Plus, Save, Trash2 } from "lucide-react";
import { Stepper } from "@/components/ui/stepper";
import { StepTransition } from "@/components/ui/step-transition";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { ToggleField } from "@/components/ui/toggle-field";
import { Button } from "@/components/ui/button";
import { GROUPES_SANGUINS } from "@/features/patients/schema";
import { toDateInputValue } from "@/lib/format";
import { toastSuccess, toastError } from "@/lib/toast";
import { userMessage } from "@/lib/error-message";
import { createGrossesse, updateGrossesse } from "../actions";
import {
  ALLAITEMENTS,
  ETATS_NAISSANCE,
  MODES_ACCOUCHEMENT,
  SEXES_ENFANT,
  SUITES_COUCHES,
  emptyEnfant,
  emptyGrossesseData,
  type Enfant,
  type GrossesseData,
  type GrossesseRecord,
} from "../schema";

const STEPS = [
  { id: "pre", label: "Pré-accouchement" },
  { id: "accouchement", label: "Accouchement" },
  { id: "enfants", label: "Enfant(s)" },
  { id: "post", label: "Post-partum" },
];

const GRID = "grid grid-cols-1 gap-x-5 sm:grid-cols-2 lg:grid-cols-3";

/** Formulaire de grossesse en pleine page (stepper en 4 étapes), pour création et modification. */
export function GrossesseForm({
  patientId,
  initial,
}: {
  patientId: string;
  initial?: GrossesseRecord;
}) {
  const [step, setStep] = useState(0);
  // Étapes sur lesquelles l'utilisateur a tenté d'avancer : leurs erreurs s'affichent, puis se mettent à jour en direct.
  const [attempted, setAttempted] = useState<number[]>([]);
  const backHref = `/patients/${patientId}?tab=obstetrique`;
  const [dpa, setDpa] = useState(toDateInputValue(initial?.dpa ?? null));
  const [dateAccouchement, setDateAccouchement] = useState(toDateInputValue(initial?.dateAccouchement ?? null));
  const [data, setData] = useState<GrossesseData>(initial?.data ?? emptyGrossesseData());
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const { prenatal, accouchement, postpartum } = data;

  const setPre = <K extends keyof GrossesseData["prenatal"]>(key: K, value: GrossesseData["prenatal"][K]) =>
    setData((d) => ({ ...d, prenatal: { ...d.prenatal, [key]: value } }));
  const setAcc = <K extends keyof GrossesseData["accouchement"]>(key: K, value: GrossesseData["accouchement"][K]) =>
    setData((d) => ({ ...d, accouchement: { ...d.accouchement, [key]: value } }));
  const setPost = <K extends keyof GrossesseData["postpartum"]>(key: K, value: GrossesseData["postpartum"][K]) =>
    setData((d) => ({ ...d, postpartum: { ...d.postpartum, [key]: value } }));

  const text =
    (apply: (value: string) => void) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      apply(e.target.value);

  function updateEnfant(id: string, patch: Partial<Enfant>) {
    setData((d) => ({ ...d, enfants: d.enfants.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  }

  /**
   * Champs obligatoires par étape. Règles : DPA, gestité et parité toujours requises (parité ≤ gestité) ;
   * une grossesse multiple exige le nombre de fœtus ; dès qu'une date d'accouchement est saisie, le mode
   * (et l'indication si césarienne) et au moins un enfant deviennent requis ; chaque enfant ajouté
   * doit avoir son sexe et son poids de naissance.
   */
  function validateStep(index: number): Record<string, string> {
    const e: Record<string, string> = {};
    if (index === 0) {
      if (!dpa) e.dpa = "Le terme prévu est requis.";
      if (prenatal.gestite === "") e.gestite = "La gestité est requise (0 si première grossesse).";
      if (prenatal.parite === "") e.parite = "La parité est requise.";
      else if (prenatal.gestite !== "" && Number(prenatal.parite) > Number(prenatal.gestite))
        e.parite = "La parité ne peut pas dépasser la gestité.";
      if (prenatal.grossesseMultiple && prenatal.nombreFoetus === "") e.nombreFoetus = "Indiquez le nombre de fœtus.";
    }
    if (index === 1) {
      if (dateAccouchement && !accouchement.mode) e.mode = "Le mode d'accouchement est requis une fois la date saisie.";
      if (accouchement.mode.includes("Césarienne") && !accouchement.indicationCesarienne.trim())
        e.indicationCesarienne = "Précisez l'indication de la césarienne.";
    }
    if (index === 2) {
      if (dateAccouchement && data.enfants.length === 0)
        e.enfants = "Ajoutez au moins un enfant : l'accouchement a eu lieu.";
      for (const en of data.enfants) {
        if (!en.sexe) e[`${en.id}:sexe`] = "Le sexe est requis.";
        if (!en.poidsNaissance) e[`${en.id}:poids`] = "Le poids de naissance est requis.";
      }
    }
    return e;
  }

  const errors: Record<string, string> = Object.assign({}, ...attempted.map(validateStep));

  /** Marque l'étape comme tentée, affiche l'erreur et place le focus sur le premier champ invalide. */
  function flagStep(index: number) {
    setAttempted((a) => (a.includes(index) ? a : [...a, index]));
    setStep(index);
    toastError("Complétez les champs obligatoires pour continuer.");
    setTimeout(() => {
      const el = document.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]');
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      if (el && "focus" in el && el.getAttribute("aria-invalid") === "true") el.focus({ preventScroll: true });
    }, 520);
  }

  /** Va à l'étape demandée ; avancer exige que toutes les étapes intermédiaires soient valides. */
  function goTo(target: number) {
    if (target > step) {
      for (let i = step; i < target; i++) {
        if (Object.keys(validateStep(i)).length > 0) {
          flagStep(i);
          return;
        }
      }
    }
    setStep(target);
  }

  function handleSave() {
    for (let i = 0; i < STEPS.length; i++) {
      if (Object.keys(validateStep(i)).length > 0) {
        flagStep(i);
        return;
      }
    }
    startTransition(async () => {
      try {
        const payload = { dpa, dateAccouchement, data };
        if (initial) await updateGrossesse(initial.id, payload);
        else await createGrossesse(patientId, payload);
        toastSuccess(initial ? "Grossesse modifiée." : "Grossesse ajoutée.");
        router.push(backHref);
        router.refresh();
      } catch (e) {
        toastError(userMessage(e, "Impossible d'enregistrer la grossesse. Vérifiez les champs et réessayez."));
      }
    });
  }

  const isLast = step === STEPS.length - 1;

  return (
    <div>
      <div className="mb-6">
        <Stepper steps={STEPS} current={step} onSelect={goTo} />
      </div>

      <div className="border border-line bg-card p-6 sm:p-8">
        <StepTransition step={step}>
          {(s) => (
            <>
      {s === 0 && (
        <div>
          <div className={GRID}>
            <Field label="Début du suivi">
              <Input type="date" value={prenatal.dateDebutSuivi} onChange={text((v) => setPre("dateDebutSuivi", v))} />
            </Field>
            <Field label="Dernières règles (DDR)">
              <Input type="date" value={prenatal.ddr} onChange={text((v) => setPre("ddr", v))} />
            </Field>
            <Field label="Terme prévu (DPA) *" error={errors.dpa}>
              <Input type="date" value={dpa} aria-invalid={!!errors.dpa} onChange={(e) => setDpa(e.target.value)} />
            </Field>
            <Field label="Tension artérielle" hint="Ex. 12/8">
              <Input value={prenatal.tensionArterielle} maxLength={20} onChange={text((v) => setPre("tensionArterielle", v))} />
            </Field>
            <Field label="Gestité (nb de grossesses) *" error={errors.gestite}>
              <Input type="number" min="0" max="25" inputMode="numeric" aria-invalid={!!errors.gestite} value={prenatal.gestite} onChange={text((v) => setPre("gestite", v))} />
            </Field>
            <Field label="Parité (nb d'accouchements) *" error={errors.parite}>
              <Input type="number" min="0" max="25" inputMode="numeric" aria-invalid={!!errors.parite} value={prenatal.parite} onChange={text((v) => setPre("parite", v))} />
            </Field>
            <Field label="Fausses couches">
              <Input type="number" min="0" max="25" inputMode="numeric" value={prenatal.nombreFausseCouches} onChange={text((v) => setPre("nombreFausseCouches", v))} />
            </Field>
            {prenatal.grossesseMultiple && (
              <Field label="Nombre de fœtus *" error={errors.nombreFoetus}>
                <Input type="number" min="2" max="8" inputMode="numeric" aria-invalid={!!errors.nombreFoetus} value={prenatal.nombreFoetus} onChange={text((v) => setPre("nombreFoetus", v))} />
              </Field>
            )}
          </div>
          <div className="mb-3 mt-1">
            <ToggleField label="Grossesse multiple" checked={prenatal.grossesseMultiple} onChange={(v) => setPre("grossesseMultiple", v)} />
            <ToggleField label="Diabète gestationnel" checked={prenatal.diabeteGestationnel} onChange={(v) => setPre("diabeteGestationnel", v)} />
            <ToggleField label="Pré-éclampsie" checked={prenatal.preEclampsie} onChange={(v) => setPre("preEclampsie", v)} />
          </div>
          <Field label="Suivi des échographies">
            <Textarea value={prenatal.suiviEchographies} maxLength={2000} onChange={text((v) => setPre("suiviEchographies", v))} />
          </Field>
          <Field label="Complications prénatales">
            <Textarea value={prenatal.complications} maxLength={2000} onChange={text((v) => setPre("complications", v))} />
          </Field>
          <Field label="Notes">
            <Textarea className="min-h-16" value={prenatal.notes} maxLength={2000} onChange={text((v) => setPre("notes", v))} />
          </Field>
        </div>
      )}

      {s === 1 && (
        <div>
          <div className={GRID}>
            <Field label="Date de l'accouchement" hint="Laissez vide tant que la grossesse est en cours.">
              <Input type="date" value={dateAccouchement} onChange={(e) => setDateAccouchement(e.target.value)} />
            </Field>
            <Field label="Heure">
              <Input type="time" value={accouchement.heure} onChange={text((v) => setAcc("heure", v))} />
            </Field>
            <Field label="Terme précis (SA)">
              <Input type="number" min="20" max="45" inputMode="numeric" value={accouchement.termePrecis} onChange={text((v) => setAcc("termePrecis", v))} />
            </Field>
            <Field label={dateAccouchement ? "Mode d'accouchement *" : "Mode d'accouchement"} error={errors.mode}>
              <Select aria-invalid={!!errors.mode} value={accouchement.mode} onChange={text((v) => setAcc("mode", v))}>
                <option value="">—</option>
                {MODES_ACCOUCHEMENT.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Select>
            </Field>
            {accouchement.mode.includes("Césarienne") && (
              <Field label="Indication de la césarienne *" error={errors.indicationCesarienne} className="sm:col-span-2">
                <Input aria-invalid={!!errors.indicationCesarienne} value={accouchement.indicationCesarienne} maxLength={200} onChange={text((v) => setAcc("indicationCesarienne", v))} />
              </Field>
            )}
            <Field label="Durée d'expulsion (min)">
              <Input type="number" min="0" max="600" inputMode="numeric" value={accouchement.dureeExpulsion} onChange={text((v) => setAcc("dureeExpulsion", v))} />
            </Field>
            <Field label="Type d'anesthésie">
              <Input value={accouchement.anesthesie} maxLength={100} onChange={text((v) => setAcc("anesthesie", v))} />
            </Field>
          </div>
          <div className="mb-3 mt-1">
            <ToggleField label="Péridurale" checked={accouchement.peridurale} onChange={(v) => setAcc("peridurale", v)} />
            <ToggleField label="Épisiotomie" checked={accouchement.episiotomie} onChange={(v) => setAcc("episiotomie", v)} />
            <ToggleField label="Déchirure périnéale" checked={accouchement.dechirure} onChange={(v) => setAcc("dechirure", v)} />
            <ToggleField label="Hémorragie du post-partum" checked={accouchement.hemorragie} onChange={(v) => setAcc("hemorragie", v)} />
          </div>
          <div className={GRID}>
            {accouchement.dechirure && (
              <Field label="Degré de la déchirure">
                <Input value={accouchement.typeDechirure} maxLength={60} onChange={text((v) => setAcc("typeDechirure", v))} />
              </Field>
            )}
            {accouchement.hemorragie && (
              <Field label="Quantité de saignement (mL)">
                <Input type="number" min="0" max="10000" inputMode="numeric" value={accouchement.quantiteSaignement} onChange={text((v) => setAcc("quantiteSaignement", v))} />
              </Field>
            )}
          </div>
          <Field label="Complications">
            <Textarea value={accouchement.complications} maxLength={2000} onChange={text((v) => setAcc("complications", v))} />
          </Field>
          <Field label="Notes">
            <Textarea className="min-h-16" value={accouchement.notes} maxLength={2000} onChange={text((v) => setAcc("notes", v))} />
          </Field>
        </div>
      )}

      {s === 2 && (
        <div className="flex flex-col gap-4">
          {data.enfants.length === 0 && (
            <p className={`text-sm ${errors.enfants ? "font-medium text-danger" : "text-ink-600"}`} role={errors.enfants ? "alert" : undefined}>
              {errors.enfants ?? "Aucun enfant enregistré pour cette grossesse."}
            </p>
          )}
          {data.enfants.map((e, i) => (
            <div key={e.id} className="border border-line bg-paper p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-[14px] font-semibold text-ink-900">{e.prenom || `Enfant ${i + 1}`}</div>
                <button
                  type="button"
                  onClick={() => setData((d) => ({ ...d, enfants: d.enfants.filter((x) => x.id !== e.id) }))}
                  aria-label="Retirer cet enfant"
                  className="cursor-pointer rounded-full p-2 text-ink-600 transition-colors duration-200 hover:bg-danger-soft hover:text-danger"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div className={GRID}>
                <Field label="Prénom">
                  <Input value={e.prenom} maxLength={60} onChange={(ev) => updateEnfant(e.id, { prenom: ev.target.value })} />
                </Field>
                <Field label="Sexe *" error={errors[`${e.id}:sexe`]}>
                  <Select aria-invalid={!!errors[`${e.id}:sexe`]} value={e.sexe} onChange={(ev) => updateEnfant(e.id, { sexe: ev.target.value })}>
                    <option value="">—</option>
                    {SEXES_ENFANT.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Poids de naissance (g) *" error={errors[`${e.id}:poids`]}>
                  <Input type="number" min="300" max="7000" inputMode="numeric" aria-invalid={!!errors[`${e.id}:poids`]} value={e.poidsNaissance} onChange={(ev) => updateEnfant(e.id, { poidsNaissance: ev.target.value })} />
                </Field>
                <Field label="Taille (cm)">
                  <Input type="number" min="20" max="70" inputMode="numeric" value={e.tailleNaissance} onChange={(ev) => updateEnfant(e.id, { tailleNaissance: ev.target.value })} />
                </Field>
                <Field label="APGAR 1 min">
                  <Input type="number" min="0" max="10" inputMode="numeric" value={e.apgar1} onChange={(ev) => updateEnfant(e.id, { apgar1: ev.target.value })} />
                </Field>
                <Field label="APGAR 5 min">
                  <Input type="number" min="0" max="10" inputMode="numeric" value={e.apgar5} onChange={(ev) => updateEnfant(e.id, { apgar5: ev.target.value })} />
                </Field>
                <Field label="APGAR 10 min">
                  <Input type="number" min="0" max="10" inputMode="numeric" value={e.apgar10} onChange={(ev) => updateEnfant(e.id, { apgar10: ev.target.value })} />
                </Field>
                <Field label="Groupe sanguin">
                  <Select value={e.groupeSanguinEnfant} onChange={(ev) => updateEnfant(e.id, { groupeSanguinEnfant: ev.target.value })}>
                    <option value="">Inconnu</option>
                    {GROUPES_SANGUINS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="État à la naissance">
                  <Select value={e.etatNaissance} onChange={(ev) => updateEnfant(e.id, { etatNaissance: ev.target.value as Enfant["etatNaissance"] })}>
                    {ETATS_NAISSANCE.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <ToggleField label="Réanimation néonatale" checked={e.reanimation} onChange={(v) => updateEnfant(e.id, { reanimation: v })} />
              <ToggleField label="Transfert en néonatologie" checked={e.transfertNeonat} onChange={(v) => updateEnfant(e.id, { transfertNeonat: v })} />
              <Field label="Complications néonatales" className="mt-2">
                <Textarea className="min-h-16" value={e.complicationsNeonat} maxLength={2000} onChange={(ev) => updateEnfant(e.id, { complicationsNeonat: ev.target.value })} />
              </Field>
            </div>
          ))}
          <div>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setData((d) => ({ ...d, enfants: [...d.enfants, emptyEnfant()] }))}
            >
              <Plus size={16} /> Ajouter un enfant
            </Button>
          </div>
        </div>
      )}

      {s === 3 && (
        <div>
          <div className={GRID}>
            <Field label="Suites de couches">
              <Select value={postpartum.suitesCouches} onChange={(e) => setPost("suitesCouches", e.target.value as GrossesseData["postpartum"]["suitesCouches"])}>
                {SUITES_COUCHES.map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Allaitement">
              <Select value={postpartum.allaitement} onChange={text((v) => setPost("allaitement", v))}>
                <option value="">—</option>
                {ALLAITEMENTS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Retour de couches">
              <Input type="date" value={postpartum.retourCouches} onChange={text((v) => setPost("retourCouches", v))} />
            </Field>
            <Field label="Consultation post-natale">
              <Input type="date" value={postpartum.consultationPostNatale} onChange={text((v) => setPost("consultationPostNatale", v))} />
            </Field>
            <Field label="Contraception post-partum" className="sm:col-span-2">
              <Input value={postpartum.contraception} maxLength={100} onChange={text((v) => setPost("contraception", v))} />
            </Field>
          </div>
          <div className="mb-3 mt-1">
            <ToggleField label="Fièvre puerpérale" checked={postpartum.fievrePuerperale} onChange={(v) => setPost("fievrePuerperale", v)} />
            <ToggleField label="Infection de la plaie" checked={postpartum.infectionPlaie} onChange={(v) => setPost("infectionPlaie", v)} />
            <ToggleField label="Thrombose / phlébite" checked={postpartum.thrombose} onChange={(v) => setPost("thrombose", v)} />
            <ToggleField label="Dépression du post-partum" checked={postpartum.depression} onChange={(v) => setPost("depression", v)} />
          </div>
          <Field label="Complications">
            <Textarea value={postpartum.complications} maxLength={2000} onChange={text((v) => setPost("complications", v))} />
          </Field>
          <Field label="Notes">
            <Textarea className="min-h-16" value={postpartum.notes} maxLength={2000} onChange={text((v) => setPost("notes", v))} />
          </Field>
        </div>
      )}
            </>
          )}
        </StepTransition>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" type="button" onClick={() => router.push(backHref)} disabled={isPending}>
          Annuler
        </Button>
        <div className="flex gap-2.5">
          {step > 0 && (
            <Button variant="ghost" type="button" onClick={() => setStep(step - 1)} disabled={isPending}>
              <ArrowLeft size={16} /> Précédent
            </Button>
          )}
          {isLast ? (
            <Button type="button" onClick={handleSave} disabled={isPending}>
              <Save size={16} /> {isPending ? "Enregistrement…" : initial ? "Enregistrer" : "Créer la grossesse"}
            </Button>
          ) : (
            <Button type="button" onClick={() => goTo(step + 1)}>
              Suivant <ArrowRight size={16} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
