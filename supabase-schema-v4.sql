-- Migration v4 : Corrige la policy RLS trop restrictive sur "profils"
--
-- Problème : SELECT limité à `auth.uid() = id` empêchait de lire le profil
-- de quelqu'un d'autre. Conséquences concrètes :
--   - chat : le nom de l'auteur d'un message d'un autre utilisateur
--     n'était jamais chargé -> affiché "Inconnu" pour tout le monde sauf soi.
--   - liste des co-admins : noms/emails vides.
--   - ajouterCoAdmin() : la recherche d'un tontinier par email échouait
--     systématiquement (résultat toujours null), donc impossible d'inviter
--     un co-admin même existant.
--
-- On garde `nom`, `email`, `role` visibles par tout utilisateur connecté
-- (déjà utilisés comme clé de recherche applicative), mais on garde
-- l'INSERT et l'UPDATE restreints à son propre profil.

DROP POLICY IF EXISTS "Les utilisateurs voient leur propre profil" ON profils;

CREATE POLICY "Les utilisateurs authentifiés voient les profils"
  ON profils FOR SELECT
  TO authenticated
  USING (true);

-- (Les policies INSERT et UPDATE existantes restent inchangées :
-- un utilisateur ne peut créer/modifier que sa propre ligne.)
