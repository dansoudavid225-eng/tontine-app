-- Schéma de la base de données pour l'Application de Gestion de Tontines

-- 1. Table des profils utilisateurs (tontiniers et membres)
CREATE TABLE profils (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nom TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('tontinier', 'membre')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Table des groupes de tontine
CREATE TABLE groupes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('tournante', 'epargne')),
  montant_cotisation NUMERIC NOT NULL CHECK (montant_cotisation > 0),
  frequence TEXT NOT NULL CHECK (frequence IN ('hebdomadaire', 'mensuelle', 'autre')),
  createur_id UUID NOT NULL REFERENCES profils(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  closed_at TIMESTAMPTZ
);

-- 3. Table des membres d'un groupe
CREATE TABLE membres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  groupe_id UUID NOT NULL REFERENCES groupes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profils(id) ON DELETE CASCADE,
  nom TEXT NOT NULL,
  telephone TEXT NOT NULL,
  ordre_rotation INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  suspended_at TIMESTAMPTZ
);

-- 4. Table des cotisations
CREATE TABLE cotisations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membre_id UUID NOT NULL REFERENCES membres(id) ON DELETE CASCADE,
  groupe_id UUID NOT NULL REFERENCES groupes(id) ON DELETE CASCADE,
  montant NUMERIC NOT NULL CHECK (montant > 0),
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Table des tours (pour tontine tournante)
CREATE TABLE tours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membre_id UUID NOT NULL REFERENCES membres(id) ON DELETE CASCADE,
  groupe_id UUID NOT NULL REFERENCES groupes(id) ON DELETE CASCADE,
  montant NUMERIC NOT NULL CHECK (montant > 0),
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Table des retraits (pour tontine épargne)
CREATE TABLE retraits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membre_id UUID NOT NULL REFERENCES membres(id) ON DELETE CASCADE,
  groupe_id UUID NOT NULL REFERENCES groupes(id) ON DELETE CASCADE,
  montant NUMERIC NOT NULL CHECK (montant > 0),
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX idx_groupes_createur ON groupes(createur_id);
CREATE INDEX idx_membres_groupe ON membres(groupe_id);
CREATE INDEX idx_membres_user ON membres(user_id);
CREATE INDEX idx_cotisations_membre ON cotisations(membre_id);
CREATE INDEX idx_cotisations_groupe ON cotisations(groupe_id);
CREATE INDEX idx_tours_membre ON tours(membre_id);
CREATE INDEX idx_retraits_membre ON retraits(membre_id);

-- Activer Row Level Security
ALTER TABLE profils ENABLE ROW LEVEL SECURITY;
ALTER TABLE groupes ENABLE ROW LEVEL SECURITY;
ALTER TABLE membres ENABLE ROW LEVEL SECURITY;
ALTER TABLE cotisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE retraits ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour profils
CREATE POLICY "Les utilisateurs voient leur propre profil"
  ON profils FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Les utilisateurs peuvent créer leur profil"
  ON profils FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Politiques RLS pour groupes
CREATE POLICY "Le créateur voit ses groupes"
  ON groupes FOR SELECT
  USING (auth.uid() = createur_id);

CREATE POLICY "Le créateur peut créer un groupe"
  ON groupes FOR INSERT
  WITH CHECK (auth.uid() = createur_id);

CREATE POLICY "Le créateur peut modifier son groupe"
  ON groupes FOR UPDATE
  USING (auth.uid() = createur_id);

-- Politiques RLS pour membres
CREATE POLICY "Le créateur du groupe voit les membres"
  ON membres FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM groupes
      WHERE groupes.id = membres.groupe_id
      AND groupes.createur_id = auth.uid()
    )
    OR auth.uid() = membres.user_id
  );

CREATE POLICY "Le créateur peut ajouter des membres"
  ON membres FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM groupes
      WHERE groupes.id = membres.groupe_id
      AND groupes.createur_id = auth.uid()
    )
  );

CREATE POLICY "Le créateur peut modifier les membres"
  ON membres FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM groupes
      WHERE groupes.id = membres.groupe_id
      AND groupes.createur_id = auth.uid()
    )
  );

-- Politiques RLS pour cotisations
CREATE POLICY "Le créateur voit les cotisations"
  ON cotisations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM groupes
      WHERE groupes.id = cotisations.groupe_id
      AND groupes.createur_id = auth.uid()
    )
    OR auth.uid() IN (
      SELECT user_id FROM membres WHERE id = cotisations.membre_id
    )
  );

CREATE POLICY "Le créateur peut enregistrer des cotisations"
  ON cotisations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM groupes
      WHERE groupes.id = cotisations.groupe_id
      AND groupes.createur_id = auth.uid()
    )
  );

-- Politiques RLS pour tours
CREATE POLICY "Le créateur voit les tours"
  ON tours FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM groupes
      WHERE groupes.id = tours.groupe_id
      AND groupes.createur_id = auth.uid()
    )
    OR auth.uid() IN (
      SELECT user_id FROM membres WHERE id = tours.membre_id
    )
  );

CREATE POLICY "Le créateur peut enregistrer des tours"
  ON tours FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM groupes
      WHERE groupes.id = tours.groupe_id
      AND groupes.createur_id = auth.uid()
    )
  );

-- Politiques RLS pour retraits
CREATE POLICY "Le créateur voit les retraits"
  ON retraits FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM groupes
      WHERE groupes.id = retraits.groupe_id
      AND groupes.createur_id = auth.uid()
    )
    OR auth.uid() IN (
      SELECT user_id FROM membres WHERE id = retraits.membre_id
    )
  );

CREATE POLICY "Le créateur peut enregistrer des retraits"
  ON retraits FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM groupes
      WHERE groupes.id = retraits.groupe_id
      AND groupes.createur_id = auth.uid()
    )
  );
