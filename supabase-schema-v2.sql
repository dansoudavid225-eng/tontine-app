-- Migration v2 : Co-admins, Messages, Dettes, Journal d'activité

-- 1. Co-administrateurs
CREATE TABLE co_admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  groupe_id UUID NOT NULL REFERENCES groupes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profils(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(groupe_id, user_id)
);

CREATE INDEX idx_co_admins_groupe ON co_admins(groupe_id);

ALTER TABLE co_admins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Le créateur voit les co-admins"
  ON co_admins FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM groupes WHERE id = co_admins.groupe_id AND createur_id = auth.uid())
    OR auth.uid() = user_id
  );

CREATE POLICY "Le créateur peut ajouter des co-admins"
  ON co_admins FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM groupes WHERE id = co_admins.groupe_id AND createur_id = auth.uid())
  );

CREATE POLICY "Le créateur peut supprimer des co-admins"
  ON co_admins FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM groupes WHERE id = co_admins.groupe_id AND createur_id = auth.uid())
  );

-- 2. Messages (chat)
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  groupe_id UUID NOT NULL REFERENCES groupes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profils(id) ON DELETE CASCADE,
  contenu TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_groupe ON messages(groupe_id);
CREATE INDEX idx_messages_created ON messages(groupe_id, created_at);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Les membres et admins voient les messages"
  ON messages FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM groupes WHERE id = messages.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = messages.groupe_id)
    OR auth.uid() IN (SELECT user_id FROM membres WHERE groupe_id = messages.groupe_id AND suspended_at IS NULL)
  );

CREATE POLICY "Les membres et admins peuvent poster"
  ON messages FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM groupes WHERE id = messages.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = messages.groupe_id)
    OR auth.uid() IN (SELECT user_id FROM membres WHERE groupe_id = messages.groupe_id AND suspended_at IS NULL)
  );

-- 3. Dettes et avances
CREATE TABLE dettes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  groupe_id UUID NOT NULL REFERENCES groupes(id) ON DELETE CASCADE,
  debiteur_id UUID NOT NULL REFERENCES membres(id) ON DELETE CASCADE,
  crediteur_id UUID NOT NULL REFERENCES membres(id) ON DELETE CASCADE,
  montant NUMERIC NOT NULL CHECK (montant > 0),
  motif TEXT,
  remboursee BOOLEAN DEFAULT FALSE,
  date_due DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  remboursee_at TIMESTAMPTZ
);

CREATE INDEX idx_dettes_groupe ON dettes(groupe_id);
CREATE INDEX idx_dettes_debiteur ON dettes(debiteur_id);

ALTER TABLE dettes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins et concernés voient les dettes"
  ON dettes FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM groupes WHERE id = dettes.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = dettes.groupe_id)
    OR auth.uid() IN (SELECT m.user_id FROM membres m WHERE m.id IN (dettes.debiteur_id, dettes.crediteur_id))
  );

CREATE POLICY "Admins peuvent gérer les dettes"
  ON dettes FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM groupes WHERE id = dettes.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = dettes.groupe_id)
  );

CREATE POLICY "Admins peuvent modifier les dettes"
  ON dettes FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM groupes WHERE id = dettes.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = dettes.groupe_id)
  );

-- 4. Journal d'activité
CREATE TABLE activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  groupe_id UUID REFERENCES groupes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profils(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activity_groupe ON activity_log(groupe_id);
CREATE INDEX idx_activity_created ON activity_log(created_at DESC);

ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins voient le journal"
  ON activity_log FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM groupes WHERE id = activity_log.groupe_id AND createur_id = auth.uid())
    OR auth.uid() IN (SELECT user_id FROM co_admins WHERE groupe_id = activity_log.groupe_id)
  );

-- Fonction helper pour logger une activité
CREATE OR REPLACE FUNCTION log_activity(
  p_groupe_id UUID,
  p_user_id UUID,
  p_action TEXT,
  p_details JSONB DEFAULT '{}'
) RETURNS UUID AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO activity_log (groupe_id, user_id, action, details)
  VALUES (p_groupe_id, p_user_id, p_action, p_details)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Activer Realtime pour les messages
ALTER publication supabase_realtime ADD TABLE messages;
