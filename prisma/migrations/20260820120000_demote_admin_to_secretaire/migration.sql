-- Réassigne toutes les données avant de retirer ADMIN de l'enum Role (migration suivante).
-- Un cabinet a un unique MEDECIN propriétaire ; ADMIN n'existe plus comme rôle.

-- Garde-fou générique : si un cabinet a un ADMIN mais aucun MEDECIN, promeut l'ADMIN le plus
-- ancien du cabinet en MEDECIN avant la règle générale ci-dessous. Idempotent (no-op si rejoué).
WITH cabinets_without_medecin AS (
  SELECT "cabinetId"
  FROM "user"
  WHERE "cabinetId" IS NOT NULL
  GROUP BY "cabinetId"
  HAVING COUNT(*) FILTER (WHERE role = 'ADMIN') > 0
     AND COUNT(*) FILTER (WHERE role = 'MEDECIN') = 0
),
promote AS (
  SELECT DISTINCT ON (u."cabinetId") u.id
  FROM "user" u
  JOIN cabinets_without_medecin c ON c."cabinetId" = u."cabinetId"
  WHERE u.role = 'ADMIN'
  ORDER BY u."cabinetId", u."createdAt" ASC
)
UPDATE "user" SET role = 'MEDECIN' WHERE id IN (SELECT id FROM promote);

-- Tout ADMIN restant (un MEDECIN existe déjà dans son cabinet) est rétrogradé en SECRETAIRE.
UPDATE "user" SET role = 'SECRETAIRE' WHERE role = 'ADMIN';
