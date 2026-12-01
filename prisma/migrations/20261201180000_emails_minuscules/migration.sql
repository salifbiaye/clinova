-- Les emails de connexion doivent être en minuscules : Better Auth met l'email saisi en minuscules
-- avant de chercher le compte. Un email enregistré avec une majuscule (ex. « Daviddiop61@… ») ne
-- pouvait donc jamais se connecter. Les formulaires normalisent désormais l'email ; on corrige l'existant.
UPDATE "user" SET "email" = LOWER("email") WHERE "email" <> LOWER("email");
