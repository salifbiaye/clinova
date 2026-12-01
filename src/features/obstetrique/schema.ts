import { z } from "zod";

export const MODES_ACCOUCHEMENT = [
  "Voie basse spontanée",
  "Voie basse instrumentale (forceps)",
  "Voie basse instrumentale (ventouse)",
  "Césarienne programmée",
  "Césarienne en urgence",
] as const;

export const ALLAITEMENTS = ["Maternel", "Artificiel", "Mixte", "Aucun"] as const;
export const ETATS_NAISSANCE = ["bon", "moyen", "critique"] as const;
export const SEXES_ENFANT = ["Masculin", "Féminin"] as const;
export const SUITES_COUCHES = ["simples", "compliquées"] as const;

const text = (max = 2000) => z.string().max(max).default("");
const flag = z.boolean().default(false);

export const enfantSchema = z.object({
  id: z.string(),
  prenom: text(60),
  sexe: text(20),
  poidsNaissance: text(10), // grammes
  tailleNaissance: text(10), // cm
  apgar1: text(3),
  apgar5: text(3),
  apgar10: text(3),
  groupeSanguinEnfant: text(4),
  etatNaissance: z.enum(ETATS_NAISSANCE).default("bon"),
  reanimation: flag,
  transfertNeonat: flag,
  complicationsNeonat: text(),
});

export const grossesseDataSchema = z.object({
  prenatal: z.object({
    dateDebutSuivi: text(10),
    ddr: text(10), // date des dernières règles
    gestite: text(3),
    parite: text(3),
    nombreFausseCouches: text(3),
    tensionArterielle: text(20),
    grossesseMultiple: flag,
    nombreFoetus: text(2),
    diabeteGestationnel: flag,
    preEclampsie: flag,
    suiviEchographies: text(),
    complications: text(),
    notes: text(),
  }),
  accouchement: z.object({
    heure: text(5),
    termePrecis: text(10), // semaines d'aménorrhée
    mode: text(60),
    indicationCesarienne: text(200),
    dureeExpulsion: text(5), // minutes
    anesthesie: text(100),
    peridurale: flag,
    episiotomie: flag,
    dechirure: flag,
    typeDechirure: text(60),
    hemorragie: flag,
    quantiteSaignement: text(6), // mL
    complications: text(),
    notes: text(),
  }),
  enfants: z.array(enfantSchema).default([]),
  postpartum: z.object({
    suitesCouches: z.enum(SUITES_COUCHES).default("simples"),
    allaitement: text(20),
    retourCouches: text(10),
    contraception: text(100),
    consultationPostNatale: text(10),
    fievrePuerperale: flag,
    infectionPlaie: flag,
    thrombose: flag,
    depression: flag,
    complications: text(),
    notes: text(),
  }),
});

export type GrossesseData = z.infer<typeof grossesseDataSchema>;
export type Enfant = z.infer<typeof enfantSchema>;

/** Valeur d'un formulaire de grossesse : les deux dates "clés" (stockées en clair) + le détail chiffré. */
export const grossesseInputSchema = z.object({
  dpa: z.string().max(10).default(""),
  dateAccouchement: z.string().max(10).default(""),
  data: grossesseDataSchema,
});

export type GrossesseInput = z.infer<typeof grossesseInputSchema>;

export function emptyGrossesseData(): GrossesseData {
  return grossesseDataSchema.parse({ prenatal: {}, accouchement: {}, enfants: [], postpartum: {} });
}

export function emptyEnfant(): Enfant {
  return enfantSchema.parse({ id: crypto.randomUUID() });
}

/** Grossesse telle que renvoyée par queries.ts (détail déchiffré). */
export type GrossesseRecord = {
  id: string;
  dpa: Date | null;
  dateAccouchement: Date | null;
  data: GrossesseData;
};
