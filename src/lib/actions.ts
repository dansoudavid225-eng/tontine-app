"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "./supabase"
import { createAdminClient } from "./supabase-admin"
import type { TypeTontine, Frequence } from "./types"

// --- Authentification ---

export async function login(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error(error.message)

  revalidatePath("/")
  redirect("/dashboard")
}

export async function register(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const nom = formData.get("nom") as string

  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw new Error(error.message)

  if (data.user) {
    const { error: profileError } = await supabase.from("profils").insert({
      id: data.user.id,
      nom,
      email,
      role: "tontinier",
    })
    if (profileError) throw new Error(profileError.message)
  }

  revalidatePath("/")
  redirect("/dashboard")
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}

// --- Groupes ---

export async function creerGroupe(formData: FormData) {
  const supabase = await createClient()
  const nom = formData.get("nom") as string
  const type = formData.get("type") as TypeTontine
  const montant_cotisation = Number(formData.get("montant_cotisation"))
  const frequence = formData.get("frequence") as Frequence

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Non connecté")

  const { data: groupe, error } = await supabase.from("groupes").insert({
    nom,
    type,
    montant_cotisation,
    frequence,
    createur_id: user.id,
  }).select("id").single()
  if (error) throw new Error(error.message)

  await logActivity(supabase, groupe.id, "creer_groupe", { nom, type })

  revalidatePath("/dashboard/groupes")
  redirect("/dashboard/groupes")
}

export async function modifierGroupe(id: string, formData: FormData) {
  const supabase = await createClient()
  const nom = formData.get("nom") as string
  const type = formData.get("type") as TypeTontine
  const montant_cotisation = Number(formData.get("montant_cotisation"))
  const frequence = formData.get("frequence") as Frequence

  const { error } = await supabase
    .from("groupes")
    .update({ nom, type, montant_cotisation, frequence })
    .eq("id", id)
  if (error) throw new Error(error.message)

  revalidatePath("/dashboard/groupes")
  redirect("/dashboard/groupes")
}

export async function fermerGroupe(id: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("groupes")
    .update({ closed_at: new Date().toISOString() })
    .eq("id", id)
  if (error) throw new Error(error.message)

  await logActivity(supabase, id, "fermer_groupe", {})

  revalidatePath("/dashboard/groupes")
}

// --- Membres ---

export async function ajouterMembre(groupeId: string, formData: FormData) {
  const supabase = await createClient()
  const nom = formData.get("nom") as string
  const telephone = formData.get("telephone") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const ordre_rotation = formData.get("ordre_rotation")
    ? Number(formData.get("ordre_rotation"))
    : null

  const admin = createAdminClient()
  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })
  if (authError) throw new Error(authError.message)

  if (authData.user) {
    // Ces insertions passent par le client normal (soumis à RLS) : seul un
    // créateur ou co-admin du groupe pourra les effectuer, cf. supabase-schema-v3.sql.
    const { error: profileError } = await supabase.from("profils").insert({
      id: authData.user.id,
      nom,
      email,
      role: "membre",
    })
    if (profileError) throw new Error(profileError.message)

    const { error } = await supabase.from("membres").insert({
      groupe_id: groupeId,
      user_id: authData.user.id,
      nom,
      telephone,
      ordre_rotation,
    })
    if (error) throw new Error(error.message)
  }

  await logActivity(supabase, groupeId, "ajouter_membre", { nom, telephone })

  revalidatePath(`/dashboard/groupes/${groupeId}`)
}

export async function retirerMembre(id: string, groupeId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("membres")
    .update({ suspended_at: new Date().toISOString() })
    .eq("id", id)
  if (error) throw new Error(error.message)

  revalidatePath(`/dashboard/groupes/${groupeId}`)
}

// --- Cotisations ---

export async function enregistrerCotisation(groupeId: string, formData: FormData) {
  const supabase = await createClient()
  const membre_id = formData.get("membre_id") as string
  const montant = Number(formData.get("montant"))
  const date = formData.get("date") as string

  const { error } = await supabase.from("cotisations").insert({
    membre_id,
    groupe_id: groupeId,
    montant,
    date,
  })
  if (error) throw new Error(error.message)

  await logActivity(supabase, groupeId, "cotisation", { membre_id, montant, date })

  revalidatePath(`/dashboard/groupes/${groupeId}/cotisations`)
}

// --- Tours (tontine tournante) ---

export async function enregistrerTour(groupeId: string, formData: FormData) {
  const supabase = await createClient()
  const membre_id = formData.get("membre_id") as string
  const montant = Number(formData.get("montant"))
  const date = formData.get("date") as string

  const { error } = await supabase.from("tours").insert({
    membre_id,
    groupe_id: groupeId,
    montant,
    date,
  })
  if (error) throw new Error(error.message)

  await logActivity(supabase, groupeId, "tour", { membre_id, montant, date })

  revalidatePath(`/dashboard/groupes/${groupeId}`)
}

// --- Retraits (tontine épargne) ---

export async function enregistrerRetrait(groupeId: string, formData: FormData) {
  const supabase = await createClient()
  const membre_id = formData.get("membre_id") as string
  const montant = Number(formData.get("montant"))
  const date = formData.get("date") as string

  const { error } = await supabase.from("retraits").insert({
    membre_id,
    groupe_id: groupeId,
    montant,
    date,
  })
  if (error) throw new Error(error.message)

  await logActivity(supabase, groupeId, "retrait", {
    membre_id,
    montant,
    date,
  })

  revalidatePath(`/dashboard/groupes/${groupeId}/cotisations`)
}

// --- Profil ---

export async function modifierProfil(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Non connecté")

  const nom = formData.get("nom") as string
  const email = formData.get("email") as string

  const { error: profileError } = await supabase
    .from("profils")
    .update({ nom, email })
    .eq("id", user.id)
  if (profileError) throw new Error(profileError.message)

  if (email !== user.email) {
    const { error: emailError } = await supabase.auth.updateUser({ email })
    if (emailError) throw new Error(emailError.message)
  }

  const password = formData.get("password") as string
  if (password) {
    const { error: pwdError } = await supabase.auth.updateUser({ password })
    if (pwdError) throw new Error(pwdError.message)
  }

  revalidatePath("/dashboard/profil")
}

// --- Co-admins ---

export async function ajouterCoAdmin(groupeId: string, formData: FormData) {
  const supabase = await createClient()
  const email = formData.get("email") as string

  const { data: profil } = await supabase
    .from("profils")
    .select("id, role")
    .eq("email", email)
    .single()

  if (!profil) throw new Error("Utilisateur introuvable")
  if (profil.role !== "tontinier") throw new Error("L'utilisateur doit être un tontinier")

  const { error } = await supabase.from("co_admins").insert({
    groupe_id: groupeId,
    user_id: profil.id,
  })
  if (error) throw new Error(error.message)

  revalidatePath(`/dashboard/groupes/${groupeId}/parametres`)
}

export async function retirerCoAdmin(id: string, groupeId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("co_admins").delete().eq("id", id)
  if (error) throw new Error(error.message)

  revalidatePath(`/dashboard/groupes/${groupeId}/parametres`)
}

// --- Messages ---

export async function envoyerMessage(groupeId: string, formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Non connecté")

  const contenu = formData.get("contenu") as string
  if (!contenu.trim()) return

  const { error } = await supabase.from("messages").insert({
    groupe_id: groupeId,
    user_id: user.id,
    contenu,
  })
  if (error) throw new Error(error.message)

  revalidatePath(`/dashboard/groupes/${groupeId}/chat`)
}

// --- Dettes ---

export async function ajouterDette(groupeId: string, formData: FormData) {
  const supabase = await createClient()
  const debiteur_id = formData.get("debiteur_id") as string
  const crediteur_id = formData.get("crediteur_id") as string
  const montant = Number(formData.get("montant"))
  const motif = formData.get("motif") as string
  const date_due = formData.get("date_due") as string || null

  const { error } = await supabase.from("dettes").insert({
    groupe_id: groupeId,
    debiteur_id,
    crediteur_id,
    montant,
    motif,
    date_due,
  })
  if (error) throw new Error(error.message)

  revalidatePath(`/dashboard/groupes/${groupeId}/dettes`)
}

export async function rembourserDette(id: string, groupeId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("dettes")
    .update({ remboursee: true, remboursee_at: new Date().toISOString() })
    .eq("id", id)
  if (error) throw new Error(error.message)

  revalidatePath(`/dashboard/groupes/${groupeId}/dettes`)
}

export async function supprimerDette(id: string, groupeId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("dettes").delete().eq("id", id)
  if (error) throw new Error(error.message)

  revalidatePath(`/dashboard/groupes/${groupeId}/dettes`)
}

// --- Import CSV membres ---

export async function importerMembresCSV(groupeId: string, formData: FormData) {
  const supabase = await createClient()
  const csv = formData.get("csv") as string
  const ordre_start = Number(formData.get("ordre_start") || 1)

  const lignes = csv
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)

  const admin = createAdminClient()

  for (let i = 0; i < lignes.length; i++) {
    const cols = lignes[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""))
    const [nom, telephone, email, password] = cols
    if (!nom || !telephone || !email || !password) continue

    const { data: authData, error: authError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })
    if (authError || !authData.user) continue

    await supabase.from("profils").insert({
      id: authData.user.id,
      nom,
      email,
      role: "membre",
    })

    await supabase.from("membres").insert({
      groupe_id: groupeId,
      user_id: authData.user.id,
      nom,
      telephone,
      ordre_rotation: ordre_start + i,
    })
  }

  revalidatePath(`/dashboard/groupes/${groupeId}/membres`)
}

// --- Activity Log ---

async function logActivity(
  supabase: Awaited<ReturnType<typeof createClient>>,
  groupeId: string,
  action: string,
  details: Record<string, unknown> = {}
) {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  await supabase.rpc("log_activity", {
    p_groupe_id: groupeId,
    p_user_id: user.id,
    p_action: action,
    p_details: JSON.stringify(details),
  })
}
