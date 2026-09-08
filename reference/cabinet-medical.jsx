import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  LayoutGrid, Users, FileText, Stamp, Settings, Search, Plus, X,
  ChevronLeft, Printer, Phone, MapPin, Calendar, AlertCircle,
  Trash2, Save, User, Clock, ArrowRight, Loader2
} from "lucide-react";

// ---------- Helpers ----------
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const todayISO = () => new Date().toISOString().slice(0, 10);
const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
};
const age = (dob) => {
  if (!dob) return null;
  const b = new Date(dob), t = new Date();
  let a = t.getFullYear() - b.getFullYear();
  const m = t.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) a--;
  return a;
};
const initials = (nom, prenom) => `${(prenom||"?")[0]||""}${(nom||"?")[0]||""}`.toUpperCase();

const DEFAULT_CABINET = {
  nom: "Cabinet Médical",
  medecin: "Dr. ",
  specialite: "Médecine générale",
  adresse: "",
  ville: "Dakar",
  telephone: "",
  ordreNum: "",       // N° d'inscription au tableau de l'Ordre National des Médecins du Sénégal (ONMS)
  autorisationNum: "", // N° de l'arrêté d'autorisation d'ouverture du cabinet (ministère de la Santé)
};

const CERT_TYPES = [
  { id: "aptitude_sport", label: "Certificat d'aptitude sportive" },
  { id: "bonne_sante", label: "Certificat de bonne santé" },
  { id: "arret_travail", label: "Arrêt de travail" },
  { id: "absence_scolaire", label: "Certificat d'absence scolaire" },
  { id: "constat", label: "Certificat de constatation" },
  { id: "libre", label: "Certificat libre" },
];

// ---------- Storage layer ----------
async function loadKey(key, fallback) {
  try {
    const res = await window.storage.get(key, false);
    return res ? JSON.parse(res.value) : fallback;
  } catch {
    return fallback;
  }
}
async function saveKey(key, value) {
  try {
    await window.storage.set(key, JSON.stringify(value), false);
  } catch (e) {
    console.error("Erreur de sauvegarde", key, e);
  }
}

// ---------- Root ----------
export default function App() {
  const [ready, setReady] = useState(false);
  const [view, setView] = useState("dashboard");
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [cabinet, setCabinet] = useState(DEFAULT_CABINET);
  const [patients, setPatients] = useState([]);
  const [ordonnances, setOrdonnances] = useState([]);
  const [certificats, setCertificats] = useState([]);

  useEffect(() => {
    (async () => {
      const [c, p, o, ce] = await Promise.all([
        loadKey("cabinet-info", DEFAULT_CABINET),
        loadKey("patients-data", []),
        loadKey("ordonnances-data", []),
        loadKey("certificats-data", []),
      ]);
      setCabinet(c); setPatients(p); setOrdonnances(o); setCertificats(ce);
      setReady(true);
    })();
  }, []);

  useEffect(() => { if (ready) saveKey("cabinet-info", cabinet); }, [cabinet, ready]);
  useEffect(() => { if (ready) saveKey("patients-data", patients); }, [patients, ready]);
  useEffect(() => { if (ready) saveKey("ordonnances-data", ordonnances); }, [ordonnances, ready]);
  useEffect(() => { if (ready) saveKey("certificats-data", certificats); }, [certificats, ready]);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  const goPatient = (id) => { setSelectedPatientId(id); setView("patientDetail"); };

  if (!ready) {
    return (
      <div style={{ ...S.app, alignItems: "center", justifyContent: "center", display: "flex" }}>
        <div style={{ textAlign: "center", color: C.ink600 }}>
          <Loader2 className="spin" size={28} />
          <p style={{ marginTop: 12, fontFamily: F.body }}>Ouverture du cabinet…</p>
        </div>
        <style>{CSS}</style>
      </div>
    );
  }

  return (
    <div style={S.app}>
      <style>{CSS}</style>
      <Sidebar view={view} setView={setView} cabinet={cabinet} />
      <main style={S.main} className="no-print">
        {view === "dashboard" && (
          <Dashboard cabinet={cabinet} patients={patients} ordonnances={ordonnances}
            certificats={certificats} goPatient={goPatient} setView={setView} />
        )}
        {view === "patients" && (
          <Patients patients={patients} setPatients={setPatients} goPatient={goPatient} />
        )}
        {view === "patientDetail" && selectedPatient && (
          <PatientDetail
            patient={selectedPatient}
            setPatients={setPatients}
            back={() => setView("patients")}
            makeOrdonnance={() => { setView("ordonnances"); }}
            makeCertificat={() => { setView("certificats"); }}
          />
        )}
        {view === "patientDetail" && !selectedPatient && (
          <Empty title="Patient introuvable" note="Retournez à la liste des patients." />
        )}
        {view === "ordonnances" && (
          <DocMaker
            kind="ordonnance"
            cabinet={cabinet}
            patients={patients}
            history={ordonnances}
            setHistory={setOrdonnances}
            initialPatientId={selectedPatientId}
          />
        )}
        {view === "certificats" && (
          <DocMaker
            kind="certificat"
            cabinet={cabinet}
            patients={patients}
            history={certificats}
            setHistory={setCertificats}
            initialPatientId={selectedPatientId}
          />
        )}
        {view === "settings" && <CabinetSettings cabinet={cabinet} setCabinet={setCabinet} />}
      </main>
    </div>
  );
}

// ---------- Design tokens ----------
const C = {
  paper: "#FBF9F4",
  paperDim: "#F3EFE6",
  ink900: "#16241C",
  ink700: "#33473A",
  ink600: "#5C6E62",
  ink400: "#8A9A8F",
  line: "#DCD6C6",
  pine: "#1E3B2E",
  pineLight: "#2E5943",
  sage: "#7C9A83",
  amber: "#B9843C",
  amberSoft: "#EFE0C4",
  card: "#FFFFFF",
  danger: "#A33B2E",
};
const F = {
  display: "'Fraunces', 'Iowan Old Style', Georgia, serif",
  body: "'Inter', -apple-system, 'Segoe UI', sans-serif",
  mono: "'IBM Plex Mono', 'SF Mono', monospace",
};

const S = {
  app: {
    display: "flex", minHeight: "100vh", background: C.paper,
    fontFamily: F.body, color: C.ink900,
  },
  main: { flex: 1, padding: "32px 40px", maxWidth: 1100 },
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
* { box-sizing: border-box; }
body { margin: 0; }
.spin { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
button { font-family: inherit; cursor: pointer; }
input, textarea, select { font-family: inherit; }
input:focus, textarea:focus, select:focus { outline: 2px solid ${C.pineLight}; outline-offset: 1px; }
::placeholder { color: ${C.ink400}; }
.navitem { transition: background .15s ease, color .15s ease; }
.navitem:hover { background: rgba(255,255,255,0.08) !important; }
.rowhover:hover { background: ${C.paperDim} !important; }
.btn-primary { transition: transform .1s ease, box-shadow .15s ease; }
.btn-primary:hover { box-shadow: 0 4px 14px rgba(30,59,46,0.28); transform: translateY(-1px); }
.card-hover { transition: box-shadow .15s ease, transform .15s ease; }
.card-hover:hover { box-shadow: 0 6px 20px rgba(22,36,28,0.08); transform: translateY(-2px); }
@media print {
  .no-print, .no-print * { display: none !important; }
  .print-sheet { display: block !important; }
  body { background: white !important; }
}
.print-sheet { display: none; }
`;

// ---------- Sidebar ----------
function Sidebar({ view, setView, cabinet }) {
  const items = [
    { id: "dashboard", label: "Tableau de bord", icon: LayoutGrid },
    { id: "patients", label: "Patients", icon: Users },
    { id: "ordonnances", label: "Ordonnances", icon: FileText },
    { id: "certificats", label: "Certificats", icon: Stamp },
    { id: "settings", label: "Cabinet", icon: Settings },
  ];
  return (
    <aside className="no-print" style={{
      width: 240, background: C.pine, color: "#EFEAD9", padding: "26px 16px",
      display: "flex", flexDirection: "column", gap: 4, position: "sticky", top: 0, height: "100vh",
    }}>
      <div style={{ padding: "4px 10px 22px" }}>
        <div style={{ fontFamily: F.display, fontSize: 21, fontWeight: 600, letterSpacing: 0.2, color: "#F5F1E4" }}>
          {cabinet.nom || "Cabinet Médical"}
        </div>
        <div style={{ fontSize: 12.5, color: "#B9C7BA", marginTop: 3 }}>{cabinet.medecin}</div>
      </div>
      {items.map((it) => {
        const active = view === it.id || (it.id === "patients" && view === "patientDetail");
        const Icon = it.icon;
        return (
          <button key={it.id} className="navitem" onClick={() => setView(it.id)} style={{
            display: "flex", alignItems: "center", gap: 11, padding: "10px 12px",
            borderRadius: 9, border: "none", background: active ? "rgba(255,255,255,0.14)" : "transparent",
            color: active ? "#FFFDF7" : "#CFD9CD", fontSize: 14.5, fontWeight: active ? 600 : 500,
            textAlign: "left",
          }}>
            <Icon size={17} strokeWidth={2} />
            {it.label}
          </button>
        );
      })}
      <div style={{ marginTop: "auto", fontSize: 11, color: "#8FA290", padding: "10px 12px", lineHeight: 1.5 }}>
        Données enregistrées localement à votre compte.
      </div>
    </aside>
  );
}

// ---------- Dashboard ----------
function Dashboard({ cabinet, patients, ordonnances, certificats, goPatient, setView }) {
  const today = todayISO();
  const recentPatients = [...patients].sort((a, b) => (b.updatedAt||"").localeCompare(a.updatedAt||"")).slice(0, 5);
  const stats = [
    { label: "Patients suivis", value: patients.length, icon: Users },
    { label: "Ordonnances émises", value: ordonnances.length, icon: FileText },
    { label: "Certificats émis", value: certificats.length, icon: Stamp },
  ];
  return (
    <div>
      <Header eyebrow={fmtDate(today)} title={`Bonjour${cabinet.medecin ? ", " + cabinet.medecin.replace(/^Dr\.?\s*/,"Dr ") : ""}`}
        subtitle="Voici l'activité du cabinet." />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginTop: 26 }}>
        {stats.map((s) => (
          <div key={s.label} className="card-hover" style={{
            background: C.card, border: `1px solid ${C.line}`, borderRadius: 14, padding: "18px 20px",
          }}>
            <s.icon size={18} color={C.pineLight} />
            <div style={{ fontFamily: F.display, fontSize: 30, fontWeight: 600, marginTop: 10 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: C.ink600, marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 26 }}>
        <button className="btn-primary" onClick={() => setView("patients")} style={btnPrimary}>
          <Plus size={16} /> Nouveau patient
        </button>
        <button onClick={() => setView("ordonnances")} style={btnGhost}><FileText size={16} /> Nouvelle ordonnance</button>
        <button onClick={() => setView("certificats")} style={btnGhost}><Stamp size={16} /> Nouveau certificat</button>
      </div>

      <div style={{ marginTop: 34 }}>
        <SectionTitle>Patients récents</SectionTitle>
        {recentPatients.length === 0 ? (
          <Empty title="Aucun patient pour l'instant" note="Ajoutez votre premier patient depuis l'onglet Patients." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
            {recentPatients.map((p) => (
              <PatientRow key={p.id} p={p} onClick={() => goPatient(p.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PatientRow({ p, onClick }) {
  return (
    <button className="rowhover" onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", background: C.card,
      border: `1px solid ${C.line}`, borderRadius: 12, textAlign: "left", width: "100%",
    }}>
      <div style={{
        width: 38, height: 38, borderRadius: "50%", background: C.pine, color: "#F5F1E4",
        display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display,
        fontSize: 14, flexShrink: 0,
      }}>
        {initials(p.nom, p.prenom)}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 14.5 }}>{p.prenom} {p.nom}</div>
        <div style={{ fontSize: 12.5, color: C.ink600 }}>
          {p.dateNaissance ? `${age(p.dateNaissance)} ans` : "Âge inconnu"}
          {p.consultations?.length ? ` · ${p.consultations.length} consultation(s)` : ""}
        </div>
      </div>
      <ArrowRight size={16} color={C.ink400} />
    </button>
  );
}

// ---------- Patients list ----------
function Patients({ patients, setPatients, goPatient }) {
  const [q, setQ] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const filtered = patients.filter((p) =>
    `${p.prenom} ${p.nom}`.toLowerCase().includes(q.toLowerCase())
  ).sort((a, b) => a.nom.localeCompare(b.nom));

  const addPatient = (data) => {
    const p = {
      id: uid(), ...data, consultations: [],
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    setPatients((prev) => [p, ...prev]);
    setShowAdd(false);
    goPatient(p.id);
  };

  return (
    <div>
      <Header eyebrow={`${patients.length} patient${patients.length>1?"s":""}`} title="Patients"
        subtitle="Recherchez ou ajoutez un dossier patient." />
      <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
        <div style={{ position: "relative", flex: 1 }}>
          <Search size={16} color={C.ink400} style={{ position: "absolute", left: 13, top: 12 }} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un patient…"
            style={{ ...inputStyle, paddingLeft: 38, width: "100%" }} />
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(true)} style={btnPrimary}>
          <Plus size={16} /> Ajouter
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 20 }}>
        {filtered.length === 0 ? (
          <Empty title="Aucun résultat" note="Essayez un autre nom, ou ajoutez ce patient." />
        ) : filtered.map((p) => <PatientRow key={p.id} p={p} onClick={() => goPatient(p.id)} />)}
      </div>

      {showAdd && <PatientFormModal onClose={() => setShowAdd(false)} onSave={addPatient} />}
    </div>
  );
}

function PatientFormModal({ onClose, onSave, initial }) {
  const [f, setF] = useState(initial || {
    prenom: "", nom: "", dateNaissance: "", sexe: "F", telephone: "", adresse: "",
    allergies: "", antecedents: "", traitementsEnCours: "",
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const canSave = f.prenom.trim() && f.nom.trim();
  return (
    <Modal onClose={onClose} title={initial ? "Modifier le patient" : "Nouveau patient"}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Prénom"><input style={inputStyle} value={f.prenom} onChange={set("prenom")} /></Field>
        <Field label="Nom"><input style={inputStyle} value={f.nom} onChange={set("nom")} /></Field>
        <Field label="Date de naissance"><input type="date" style={inputStyle} value={f.dateNaissance} onChange={set("dateNaissance")} /></Field>
        <Field label="Sexe">
          <select style={inputStyle} value={f.sexe} onChange={set("sexe")}>
            <option value="F">Féminin</option>
            <option value="M">Masculin</option>
            <option value="A">Autre</option>
          </select>
        </Field>
        <Field label="Téléphone"><input style={inputStyle} value={f.telephone} onChange={set("telephone")} /></Field>
        <Field label="Adresse"><input style={inputStyle} value={f.adresse} onChange={set("adresse")} /></Field>
      </div>
      <Field label="Allergies connues"><textarea style={{ ...inputStyle, minHeight: 50 }} value={f.allergies} onChange={set("allergies")} placeholder="Aucune connue" /></Field>
      <Field label="Antécédents médicaux"><textarea style={{ ...inputStyle, minHeight: 60 }} value={f.antecedents} onChange={set("antecedents")} /></Field>
      <Field label="Traitements en cours"><textarea style={{ ...inputStyle, minHeight: 50 }} value={f.traitementsEnCours} onChange={set("traitementsEnCours")} /></Field>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}>
        <button onClick={onClose} style={btnGhost}>Annuler</button>
        <button disabled={!canSave} className="btn-primary" onClick={() => onSave(f)}
          style={{ ...btnPrimary, opacity: canSave ? 1 : 0.5 }}>
          <Save size={16} /> Enregistrer
        </button>
      </div>
    </Modal>
  );
}

// ---------- Patient detail ----------
function PatientDetail({ patient, setPatients, back, makeOrdonnance, makeCertificat }) {
  const [showEdit, setShowEdit] = useState(false);
  const [showConsult, setShowConsult] = useState(false);

  const update = (data) => {
    setPatients((prev) => prev.map((p) => p.id === patient.id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p));
    setShowEdit(false);
  };
  const addConsultation = (c) => {
    const consult = { id: uid(), date: todayISO(), ...c };
    setPatients((prev) => prev.map((p) => p.id === patient.id
      ? { ...p, consultations: [consult, ...(p.consultations||[])], updatedAt: new Date().toISOString() }
      : p));
    setShowConsult(false);
  };
  const removePatient = () => {
    if (confirm(`Supprimer définitivement le dossier de ${patient.prenom} ${patient.nom} ?`)) {
      setPatients((prev) => prev.filter((p) => p.id !== patient.id));
      back();
    }
  };

  return (
    <div>
      <button onClick={back} style={{ ...linkBtn, marginBottom: 14 }}><ChevronLeft size={15} /> Patients</button>

      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{
          width: 56, height: 56, borderRadius: "50%", background: C.pine, color: "#F5F1E4",
          display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontSize: 20,
        }}>{initials(patient.nom, patient.prenom)}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: F.display, fontSize: 26, fontWeight: 600 }}>{patient.prenom} {patient.nom}</div>
          <div style={{ fontSize: 13, color: C.ink600, marginTop: 2 }}>
            {patient.dateNaissance ? `${fmtDate(patient.dateNaissance)} · ${age(patient.dateNaissance)} ans` : "Date de naissance non renseignée"}
          </div>
        </div>
        <button onClick={() => setShowEdit(true)} style={btnGhost}>Modifier</button>
        <button onClick={removePatient} style={{ ...btnGhost, color: C.danger, borderColor: "#E3C7C0" }}><Trash2 size={15} /></button>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
        <button className="btn-primary" onClick={makeOrdonnance} style={btnPrimary}><FileText size={16}/> Faire une ordonnance</button>
        <button onClick={makeCertificat} style={btnGhost}><Stamp size={16}/> Faire un certificat</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 26 }}>
        <InfoCard label="Contact">
          <InfoLine icon={Phone} value={patient.telephone || "Non renseigné"} />
          <InfoLine icon={MapPin} value={patient.adresse || "Non renseignée"} />
        </InfoCard>
        <InfoCard label="Allergies">
          <div style={{ fontSize: 13.5, color: patient.allergies ? C.danger : C.ink600 }}>
            {patient.allergies || "Aucune allergie connue"}
          </div>
        </InfoCard>
        <InfoCard label="Antécédents médicaux">
          <div style={{ fontSize: 13.5, whiteSpace: "pre-wrap" }}>{patient.antecedents || "—"}</div>
        </InfoCard>
        <InfoCard label="Traitements en cours">
          <div style={{ fontSize: 13.5, whiteSpace: "pre-wrap" }}>{patient.traitementsEnCours || "—"}</div>
        </InfoCard>
      </div>

      <div style={{ marginTop: 30, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <SectionTitle>Historique des consultations</SectionTitle>
        <button onClick={() => setShowConsult(true)} style={btnGhost}><Plus size={15}/> Ajouter une consultation</button>
      </div>

      <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        {(!patient.consultations || patient.consultations.length === 0) ? (
          <Empty title="Aucune consultation enregistrée" note="" />
        ) : patient.consultations.map((c) => (
          <div key={c.id} style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 12, padding: "14px 18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{c.motif || "Consultation"}</div>
              <div style={{ fontSize: 12, color: C.ink600, fontFamily: F.mono }}>{fmtDate(c.date)}</div>
            </div>
            {c.notes && <div style={{ fontSize: 13.5, color: C.ink700, marginTop: 6, whiteSpace: "pre-wrap" }}>{c.notes}</div>}
          </div>
        ))}
      </div>

      {showEdit && <PatientFormModal initial={patient} onClose={() => setShowEdit(false)} onSave={update} />}
      {showConsult && <ConsultationModal onClose={() => setShowConsult(false)} onSave={addConsultation} />}
    </div>
  );
}

function ConsultationModal({ onClose, onSave }) {
  const [motif, setMotif] = useState("");
  const [notes, setNotes] = useState("");
  return (
    <Modal onClose={onClose} title="Nouvelle consultation">
      <Field label="Motif"><input style={inputStyle} value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="Ex. : consultation de suivi" /></Field>
      <Field label="Notes cliniques"><textarea style={{ ...inputStyle, minHeight: 120 }} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
        <button onClick={onClose} style={btnGhost}>Annuler</button>
        <button className="btn-primary" onClick={() => onSave({ motif, notes })} style={btnPrimary}><Save size={16}/> Enregistrer</button>
      </div>
    </Modal>
  );
}

function InfoCard({ label, children }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 12, padding: "14px 18px" }}>
      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 0.6, color: C.ink400, fontWeight: 600, marginBottom: 8 }}>{label}</div>
      {children}
    </div>
  );
}
function InfoLine({ icon: Icon, value }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, marginBottom: 4, color: C.ink700 }}>
      <Icon size={14} color={C.ink400} /> {value}
    </div>
  );
}

// ---------- Ordonnance / Certificat maker ----------
function DocMaker({ kind, cabinet, patients, history, setHistory, initialPatientId }) {
  const isOrdo = kind === "ordonnance";
  const [patientId, setPatientId] = useState(initialPatientId || "");
  const [date, setDate] = useState(todayISO());
  const printRef = useRef(null);

  // Ordonnance state
  const [medicaments, setMedicaments] = useState([{ id: uid(), nom: "", dosage: "", posologie: "", duree: "" }]);

  // Certificat state
  const [certType, setCertType] = useState(CERT_TYPES[0].id);
  const [certTexte, setCertTexte] = useState("");
  const [certDateDebut, setCertDateDebut] = useState(todayISO());
  const [certDateFin, setCertDateFin] = useState("");

  const patient = patients.find((p) => p.id === patientId);

  useEffect(() => {
    if (!isOrdo) {
      const def = CERT_TYPES.find((c) => c.id === certType);
      if (patient && !certTexte) {
        setCertTexte(defaultCertText(certType, patient));
      }
    }
    // eslint-disable-next-line
  }, [certType, patientId]);

  const defaultCertText = (type, p) => {
    const nomComplet = p ? `${p.prenom} ${p.nom}` : "";
    const naiss = p?.dateNaissance ? ` né(e) le ${fmtDate(p.dateNaissance)}` : "";
    switch (type) {
      case "aptitude_sport":
        return `Je soussigné(e) certifie avoir examiné ce jour ${nomComplet}${naiss}, et ne pas avoir constaté à ce jour de contre-indication apparente à la pratique du sport en compétition.`;
      case "bonne_sante":
        return `Je soussigné(e) certifie avoir examiné ce jour ${nomComplet}${naiss}, et n'avoir pas constaté d'anomalie clinique apparente à la date de cet examen.`;
      case "arret_travail":
        return `Je soussigné(e) certifie que l'état de santé de ${nomComplet}${naiss} nécessite un arrêt de travail.`;
      case "absence_scolaire":
        return `Je soussigné(e) certifie avoir examiné ce jour ${nomComplet}${naiss}, dont l'état de santé justifie une absence scolaire.`;
      case "constat":
        return `Je soussigné(e) certifie avoir examiné ce jour ${nomComplet}${naiss} et avoir constaté les éléments suivants : `;
      default:
        return "";
    }
  };

  const addMed = () => setMedicaments((m) => [...m, { id: uid(), nom: "", dosage: "", posologie: "", duree: "" }]);
  const updateMed = (id, k, v) => setMedicaments((m) => m.map((x) => x.id === id ? { ...x, [k]: v } : x));
  const removeMed = (id) => setMedicaments((m) => m.filter((x) => x.id !== id));

  const canPrint = isOrdo
    ? patient && medicaments.some((m) => m.nom.trim())
    : patient && certTexte.trim();

  const handlePrint = () => {
    const record = isOrdo
      ? { id: uid(), patientId, date, medicaments: medicaments.filter(m=>m.nom.trim()), createdAt: new Date().toISOString() }
      : { id: uid(), patientId, date, type: certType, texte: certTexte, dateDebut: certDateDebut, dateFin: certDateFin, createdAt: new Date().toISOString() };
    setHistory((h) => [record, ...h]);
    setTimeout(() => window.print(), 50);
  };

  return (
    <div>
      <Header eyebrow={isOrdo ? "Prescription" : "Document officiel"} title={isOrdo ? "Nouvelle ordonnance" : "Nouveau certificat"}
        subtitle="Complétez le document puis imprimez-le ou enregistrez-le en PDF." />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 22 }}>
        <Field label="Patient">
          <select style={inputStyle} value={patientId} onChange={(e) => setPatientId(e.target.value)}>
            <option value="">Sélectionner un patient…</option>
            {patients.map((p) => <option key={p.id} value={p.id}>{p.prenom} {p.nom}</option>)}
          </select>
        </Field>
        <Field label="Date du document">
          <input type="date" style={inputStyle} value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
      </div>

      {patient?.allergies && (
        <div style={{ display: "flex", gap: 8, alignItems: "center", background: "#FBECE7", border: "1px solid #E3C7C0", color: C.danger, borderRadius: 10, padding: "9px 14px", fontSize: 13, marginTop: 12 }}>
          <AlertCircle size={15} /> Allergies connues : {patient.allergies}
        </div>
      )}

      {isOrdo ? (
        <div style={{ marginTop: 20 }}>
          <SectionTitle>Médicaments</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
            {medicaments.map((m, i) => (
              <div key={m.id} style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 12, padding: 14, display: "grid", gridTemplateColumns: "2fr 1fr 2fr 1fr auto", gap: 8, alignItems: "start" }}>
                <Field label={i===0 ? "Médicament" : ""}><input style={inputStyle} value={m.nom} onChange={(e) => updateMed(m.id, "nom", e.target.value)} placeholder="Nom du médicament" /></Field>
                <Field label={i===0 ? "Dosage" : ""}><input style={inputStyle} value={m.dosage} onChange={(e) => updateMed(m.id, "dosage", e.target.value)} placeholder="500 mg" /></Field>
                <Field label={i===0 ? "Posologie" : ""}><input style={inputStyle} value={m.posologie} onChange={(e) => updateMed(m.id, "posologie", e.target.value)} placeholder="1 comprimé 3x/jour" /></Field>
                <Field label={i===0 ? "Durée" : ""}><input style={inputStyle} value={m.duree} onChange={(e) => updateMed(m.id, "duree", e.target.value)} placeholder="7 jours" /></Field>
                <button onClick={() => removeMed(m.id)} style={{ ...btnGhost, padding: 9, marginTop: i===0?18:0, alignSelf:"start" }}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
          <button onClick={addMed} style={{ ...btnGhost, marginTop: 10 }}><Plus size={15}/> Ajouter un médicament</button>
        </div>
      ) : (
        <div style={{ marginTop: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <Field label="Type de certificat">
              <select style={inputStyle} value={certType} onChange={(e) => { setCertType(e.target.value); setCertTexte(""); }}>
                {CERT_TYPES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </Field>
            {certType === "arret_travail" && <>
              <Field label="Du"><input type="date" style={inputStyle} value={certDateDebut} onChange={(e) => setCertDateDebut(e.target.value)} /></Field>
              <Field label="Au"><input type="date" style={inputStyle} value={certDateFin} onChange={(e) => setCertDateFin(e.target.value)} /></Field>
            </>}
          </div>
          <Field label="Texte du certificat">
            <textarea style={{ ...inputStyle, minHeight: 140 }} value={certTexte} onChange={(e) => setCertTexte(e.target.value)} />
          </Field>
        </div>
      )}

      <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
        <button disabled={!canPrint} className="btn-primary" onClick={handlePrint} style={{ ...btnPrimary, opacity: canPrint ? 1 : 0.5 }}>
          <Printer size={16}/> Imprimer / Enregistrer en PDF
        </button>
      </div>

      {history.length > 0 && (
        <div style={{ marginTop: 34 }}>
          <SectionTitle>Historique</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
            {history.slice(0, 8).map((h) => {
              const p = patients.find((x) => x.id === h.patientId);
              return (
                <div key={h.id} style={{ display: "flex", justifyContent: "space-between", background: C.card, border: `1px solid ${C.line}`, borderRadius: 10, padding: "10px 16px", fontSize: 13 }}>
                  <span>{p ? `${p.prenom} ${p.nom}` : "Patient supprimé"} {h.type ? `· ${CERT_TYPES.find(c=>c.id===h.type)?.label}` : ""}</span>
                  <span style={{ color: C.ink600, fontFamily: F.mono }}>{fmtDate(h.date)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Printable sheet */}
      <div className="print-sheet">
        <PrintSheet kind={kind} cabinet={cabinet} patient={patient} date={date}
          medicaments={medicaments.filter(m => m.nom.trim())}
          certType={certType} certTexte={certTexte} certDateDebut={certDateDebut} certDateFin={certDateFin} />
      </div>
    </div>
  );
}

function PrintSheet({ kind, cabinet, patient, date, medicaments, certType, certTexte, certDateDebut, certDateFin }) {
  const isOrdo = kind === "ordonnance";
  return (
    <div style={{ fontFamily: F.body, color: "#111", padding: "50px 60px", maxWidth: 800, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid #16241C", paddingBottom: 16 }}>
        <div>
          <div style={{ fontFamily: F.display, fontSize: 22, fontWeight: 600 }}>{cabinet.medecin}</div>
          <div style={{ fontSize: 12.5, color: "#444" }}>{cabinet.specialite}</div>
          {cabinet.ordreNum && <div style={{ fontSize: 11, color: "#666" }}>N° Ordre National des Médecins du Sénégal : {cabinet.ordreNum}</div>}
          {cabinet.autorisationNum && <div style={{ fontSize: 11, color: "#666" }}>Autorisation d'exercice n° {cabinet.autorisationNum}</div>}
        </div>
        <div style={{ textAlign: "right", fontSize: 12, color: "#444" }}>
          <div style={{ fontWeight: 600 }}>{cabinet.nom}</div>
          <div>{cabinet.adresse}</div>
          <div>{cabinet.ville}</div>
          <div>{cabinet.telephone}</div>
        </div>
      </div>

      <div style={{ marginTop: 26, fontSize: 13 }}>
        <strong>{patient ? `${patient.prenom} ${patient.nom}` : ""}</strong>
        {patient?.dateNaissance && <span> — né(e) le {fmtDate(patient.dateNaissance)}</span>}
      </div>
      <div style={{ textAlign: "right", fontSize: 13, marginTop: -20 }}>
        {cabinet.ville ? `${cabinet.ville}, ` : ""}le {fmtDate(date)}
      </div>

      <div style={{ marginTop: 30, fontFamily: F.display, fontSize: 17, fontWeight: 600, textAlign: "center", letterSpacing: 0.4 }}>
        {isOrdo ? "ORDONNANCE" : (CERT_TYPES.find(c => c.id === certType)?.label || "CERTIFICAT").toUpperCase()}
      </div>

      {isOrdo ? (
        <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 20 }}>
          {medicaments.map((m, i) => (
            <div key={i}>
              <div style={{ fontWeight: 700, fontSize: 14.5 }}>{i+1}. {m.nom} {m.dosage && `— ${m.dosage}`}</div>
              <div style={{ fontSize: 13, color: "#333", marginLeft: 18, marginTop: 3 }}>{m.posologie}{m.duree ? ` — pendant ${m.duree}` : ""}</div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ marginTop: 26, fontSize: 13.5, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
          {certTexte}
          {certType === "arret_travail" && certDateDebut && (
            <div style={{ marginTop: 12 }}>
              Durée de l'arrêt : du {fmtDate(certDateDebut)} {certDateFin ? `au ${fmtDate(certDateFin)}` : ""}, sauf complications.
            </div>
          )}
          <div style={{ marginTop: 18 }}>Certificat établi à la demande de l'intéressé(e) et remis en main propre pour faire valoir ce que de droit.</div>
        </div>
      )}

      <div style={{ marginTop: 70, textAlign: "right" }}>
        <div style={{ display: "inline-block", textAlign: "center" }}>
          <div style={{ fontSize: 12, color: "#555", marginBottom: 40 }}>Signature et cachet</div>
          <div style={{ borderTop: "1px solid #999", paddingTop: 4, fontSize: 12, minWidth: 160 }}>{cabinet.medecin}</div>
        </div>
      </div>
    </div>
  );
}

// ---------- Cabinet settings ----------
function CabinetSettings({ cabinet, setCabinet }) {
  const [f, setF] = useState(cabinet);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const [saved, setSaved] = useState(false);
  const save = () => { setCabinet(f); setSaved(true); setTimeout(() => setSaved(false), 1800); };
  return (
    <div>
      <Header eyebrow="Paramètres" title="Informations du cabinet" subtitle="Ces informations apparaissent sur les ordonnances et certificats." />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 22, maxWidth: 640 }}>
        <Field label="Nom du cabinet"><input style={inputStyle} value={f.nom} onChange={set("nom")} /></Field>
        <Field label="Médecin (ex. Dr Nom)"><input style={inputStyle} value={f.medecin} onChange={set("medecin")} /></Field>
        <Field label="Spécialité"><input style={inputStyle} value={f.specialite} onChange={set("specialite")} /></Field>
        <Field label="Téléphone"><input style={inputStyle} value={f.telephone} onChange={set("telephone")} /></Field>
        <Field label="Adresse"><input style={inputStyle} value={f.adresse} onChange={set("adresse")} /></Field>
        <Field label="Ville"><input style={inputStyle} value={f.ville} onChange={set("ville")} /></Field>
        <Field label="N° d'inscription au tableau de l'ONMS"><input style={inputStyle} value={f.ordreNum} onChange={set("ordreNum")} /></Field>
        <Field label="N° d'autorisation d'exercice (arrêté ministériel)"><input style={inputStyle} value={f.autorisationNum} onChange={set("autorisationNum")} /></Field>
      </div>
      <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 12 }}>
        <button className="btn-primary" onClick={save} style={btnPrimary}><Save size={16}/> Enregistrer</button>
        {saved && <span style={{ fontSize: 13, color: C.pineLight }}>Enregistré ✓</span>}
      </div>
    </div>
  );
}

// ---------- Shared UI ----------
function Header({ eyebrow, title, subtitle }) {
  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.6, color: C.amber, textTransform: "uppercase" }}>{eyebrow}</div>
      <div style={{ fontFamily: F.display, fontSize: 30, fontWeight: 600, marginTop: 4 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 14, color: C.ink600, marginTop: 5 }}>{subtitle}</div>}
    </div>
  );
}
function SectionTitle({ children }) {
  return <div style={{ fontFamily: F.display, fontSize: 16.5, fontWeight: 600, color: C.ink900 }}>{children}</div>;
}
function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 12 }}>
      {label && <div style={{ fontSize: 12, color: C.ink600, marginBottom: 5, fontWeight: 500 }}>{label}</div>}
      {children}
    </label>
  );
}
function Empty({ title, note }) {
  return (
    <div style={{ border: `1px dashed ${C.line}`, borderRadius: 12, padding: "30px 20px", textAlign: "center", color: C.ink600 }}>
      <div style={{ fontFamily: F.display, fontSize: 15, color: C.ink900 }}>{title}</div>
      {note && <div style={{ fontSize: 13, marginTop: 4 }}>{note}</div>}
    </div>
  );
}
function Modal({ title, children, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(22,36,28,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 20 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: C.paper, borderRadius: 16, padding: 26, width: "100%", maxWidth: 560, maxHeight: "88vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontFamily: F.display, fontSize: 19, fontWeight: 600 }}>{title}</div>
          <button onClick={onClose} style={{ background: "none", border: "none", padding: 4 }}><X size={20} color={C.ink600} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${C.line}`,
  background: "#fff", fontSize: 13.5, color: C.ink900,
};
const btnPrimary = {
  display: "inline-flex", alignItems: "center", gap: 8, background: C.pine, color: "#F5F1E4",
  border: "none", borderRadius: 9, padding: "10px 16px", fontSize: 13.5, fontWeight: 600,
};
const btnGhost = {
  display: "inline-flex", alignItems: "center", gap: 8, background: "transparent", color: C.ink700,
  border: `1px solid ${C.line}`, borderRadius: 9, padding: "10px 16px", fontSize: 13.5, fontWeight: 500,
};
const linkBtn = {
  display: "inline-flex", alignItems: "center", gap: 4, background: "none", border: "none",
  color: C.ink600, fontSize: 13, padding: 0,
};
