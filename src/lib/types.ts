export type TypeTontine = "tournante" | "epargne"
export type Frequence = "hebdomadaire" | "mensuelle" | "autre"

export interface Groupe {
  id: string
  nom: string
  type: TypeTontine
  montant_cotisation: number
  frequence: Frequence
  createur_id: string
  created_at: string
  closed_at: string | null
}

export interface Membre {
  id: string
  groupe_id: string
  user_id: string
  nom: string
  telephone: string
  ordre_rotation: number | null
  created_at: string
  suspended_at: string | null
}

export interface Cotisation {
  id: string
  membre_id: string
  groupe_id: string
  montant: number
  date: string
  created_at: string
}

export interface Tour {
  id: string
  membre_id: string
  groupe_id: string
  montant: number
  date: string
  created_at: string
}

export interface Retrait {
  id: string
  membre_id: string
  groupe_id: string
  montant: number
  date: string
  created_at: string
}

export interface CoAdmin {
  id: string
  groupe_id: string
  user_id: string
  created_at: string
}

export interface Message {
  id: string
  groupe_id: string
  user_id: string
  contenu: string
  created_at: string
  profils?: { nom: string; email: string }
}

export interface Dette {
  id: string
  groupe_id: string
  debiteur_id: string
  crediteur_id: string
  montant: number
  motif: string | null
  remboursee: boolean
  date_due: string | null
  created_at: string
  remboursee_at: string | null
}

export interface ActivityLog {
  id: string
  groupe_id: string | null
  user_id: string
  action: string
  details: Record<string, unknown> | null
  created_at: string
}
