export type RdvItem = {
  id: string;
  date: Date;
  duree: number;
  motif: string;
  statut: string;
  notes: string | null;
  patient: { id: string; nom: string; prenom: string; telephone: string | null };
};
