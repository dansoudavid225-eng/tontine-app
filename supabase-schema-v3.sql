-- Migration v3 : Corrections RLS
-- Problèmes corrigés :
--   1. Un membre simple ne pouvait pas lire sa ligne "groupes" (jointure
--      membres -> groupes dans /mon-espace retournait null -> crash).
--   2. Les co-admins (ajoutés en v2) n'avaient accès ni à "groupes", ni à
--      "membres", ni à "cotisations", ni à "tours", ni à "retraits" :
--      la fonctionnalité co-admin était inopérante.
--
-- On remplace les anciennes policies SELECT (et INSERT/UPDATE là où
-- pertinent) par des versions qui incluent : le créateur, les co-admins,
-- et les membres actifs du groupe concerné.

-- ==================== GROUPES ====================

DROP POLICY IF EXISTS "Le créateur voit ses groupes" ON groupes;

CREATE POLICY "Créateur, co-admins et membres voient le groupe"
  ON groupes FOR SELECT
  USING (
    auth.uid() = createur_id
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = groupes.id)
    OR auth.uid() IN (
      SELECT user_id FROM membres
      WHERE groupe_id = groupes.id AND suspended_at IS NULL
    )
  );

DROP POLICY IF EXISTS "Le créateur peut modifier son groupe" ON groupes;

CREATE POLICY "Créateur et co-admins modifient le groupe"
  ON groupes FOR UPDATE
  USING (
    auth.uid() = createur_id
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = groupes.id)
  );

-- (INSERT reste réservé au créateur : policy "Le créateur peut créer un
-- groupe" inchangée, un co-admin n'a de sens que sur un groupe existant.)

-- ==================== MEMBRES ====================

DROP POLICY IF EXISTS "Le créateur du groupe voit les membres" ON membres;

CREATE POLICY "Créateur, co-admins et membres voient les membres"
  ON membres FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM groupes WHERE id = membres.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = membres.groupe_id)
    OR auth.uid() = membres.user_id
  );

DROP POLICY IF EXISTS "Le créateur peut ajouter des membres" ON membres;

CREATE POLICY "Créateur et co-admins ajoutent des membres"
  ON membres FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM groupes WHERE id = membres.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = membres.groupe_id)
  );

DROP POLICY IF EXISTS "Le créateur peut modifier les membres" ON membres;

CREATE POLICY "Créateur et co-admins modifient les membres"
  ON membres FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM groupes WHERE id = membres.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = membres.groupe_id)
  );

-- ==================== COTISATIONS ====================

DROP POLICY IF EXISTS "Le créateur voit les cotisations" ON cotisations;

CREATE POLICY "Créateur, co-admins et membre concerné voient les cotisations"
  ON cotisations FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM groupes WHERE id = cotisations.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = cotisations.groupe_id)
    OR auth.uid() IN (SELECT user_id FROM membres WHERE id = cotisations.membre_id)
  );

DROP POLICY IF EXISTS "Le créateur peut enregistrer des cotisations" ON cotisations;

CREATE POLICY "Créateur et co-admins enregistrent des cotisations"
  ON cotisations FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM groupes WHERE id = cotisations.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = cotisations.groupe_id)
  );

-- ==================== TOURS ====================

DROP POLICY IF EXISTS "Le créateur voit les tours" ON tours;

CREATE POLICY "Créateur, co-admins et membre concerné voient les tours"
  ON tours FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM groupes WHERE id = tours.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = tours.groupe_id)
    OR auth.uid() IN (SELECT user_id FROM membres WHERE id = tours.membre_id)
  );

DROP POLICY IF EXISTS "Le créateur peut enregistrer des tours" ON tours;

CREATE POLICY "Créateur et co-admins enregistrent des tours"
  ON tours FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM groupes WHERE id = tours.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = tours.groupe_id)
  );

-- ==================== RETRAITS ====================

DROP POLICY IF EXISTS "Le créateur voit les retraits" ON retraits;

CREATE POLICY "Créateur, co-admins et membre concerné voient les retraits"
  ON retraits FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM groupes WHERE id = retraits.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = retraits.groupe_id)
    OR auth.uid() IN (SELECT user_id FROM membres WHERE id = retraits.membre_id)
  );

DROP POLICY IF EXISTS "Le créateur peut enregistrer des retraits" ON retraits;

CREATE POLICY "Créateur et co-admins enregistrent des retraits"
  ON retraits FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM groupes WHERE id = retraits.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = retraits.groupe_id)
  );
