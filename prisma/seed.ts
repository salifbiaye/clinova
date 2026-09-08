import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "../src/lib/prisma";
import { generateDek, wrapDek } from "../src/lib/crypto/envelope";

async function seedSuperAdmin() {
  const email = process.env.SEED_SUPERADMIN_EMAIL ?? "superadmin@clinova.local";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Le super administrateur (${email}) existe déjà. Étape ignorée.`);
    return;
  }

  const password = process.env.SEED_SUPERADMIN_PASSWORD ?? "ChangeMoi123!";
  const name = process.env.SEED_SUPERADMIN_NAME ?? "Super Administrateur";

  const user = await prisma.user.create({
    data: { name, email, emailVerified: true, role: "SUPER_ADMIN", cabinetId: null },
  });
  const passwordHash = await hashPassword(password);
  await prisma.account.create({
    data: {
      userId: user.id,
      providerId: "credential",
      issuer: "local:credential",
      accountId: user.id,
      password: passwordHash,
    },
  });

  console.log("Super administrateur créé :");
  console.log(`  email : ${email}`);
  console.log(`  mot de passe : ${password}`);
  console.log("Pensez à changer ce mot de passe après la première connexion.");
}

async function main() {
  await seedSuperAdmin();

  const existing = await prisma.cabinet.findFirst();
  if (existing) {
    console.log(`Un cabinet existe déjà (${existing.nom}, id=${existing.id}). Seed ignoré.`);
    return;
  }

  // SEED_MEDECIN_* est le nom actuel ; repli sur les anciennes SEED_ADMIN_* pour ne pas casser
  // silencieusement un .env existant qui ne les aurait pas encore renommées.
  const medecinEmail = process.env.SEED_MEDECIN_EMAIL ?? process.env.SEED_ADMIN_EMAIL ?? "medecin@cabinet.local";
  const medecinPassword = process.env.SEED_MEDECIN_PASSWORD ?? process.env.SEED_ADMIN_PASSWORD ?? "ChangeMoi123!";
  const medecinName = process.env.SEED_MEDECIN_NAME ?? process.env.SEED_ADMIN_NAME ?? "Médecin";

  const cabinet = await prisma.cabinet.create({
    data: {
      nom: process.env.SEED_CABINET_NOM ?? "Cabinet Médical",
      medecin: process.env.SEED_CABINET_MEDECIN ?? "Dr. ",
      specialite: process.env.SEED_CABINET_SPECIALITE ?? "Médecine générale",
      adresse: process.env.SEED_CABINET_ADRESSE ?? "",
      ville: process.env.SEED_CABINET_VILLE ?? "Dakar",
      telephone: process.env.SEED_CABINET_TELEPHONE ?? "",
      ordreNum: process.env.SEED_CABINET_ORDRE_NUM ?? null,
      autorisationNum: process.env.SEED_CABINET_AUTORISATION_NUM ?? null,
    },
  });

  const dek = generateDek();
  await prisma.cabinetSecret.create({
    data: {
      cabinetId: cabinet.id,
      wrappedDek: wrapDek(dek),
    },
  });

  const passwordHash = await hashPassword(medecinPassword);
  const user = await prisma.user.create({
    data: {
      name: medecinName,
      email: medecinEmail,
      emailVerified: true,
      role: "MEDECIN",
      cabinetId: cabinet.id,
    },
  });
  await prisma.account.create({
    data: {
      userId: user.id,
      providerId: "credential",
      // Format imposé par better-auth (createLocalAccountIssuer côté core) pour les comptes email+mot de passe.
      issuer: "local:credential",
      accountId: user.id,
      password: passwordHash,
    },
  });

  console.log("Cabinet et compte médecin créés :");
  console.log(`  cabinet : ${cabinet.nom} (${cabinet.id})`);
  console.log(`  email   : ${medecinEmail}`);
  console.log(`  mot de passe : ${medecinPassword}`);
  console.log("Pensez à changer ce mot de passe après la première connexion.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
