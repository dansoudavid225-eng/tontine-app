import { createClient } from "@supabase/supabase-js"

/**
 * Client Supabase avec la clé service_role.
 *
 * ⚠️ À utiliser UNIQUEMENT côté serveur (server actions, route handlers).
 * Ne jamais importer ce fichier dans un composant client, ne jamais
 * exposer SUPABASE_SERVICE_ROLE_KEY avec le préfixe NEXT_PUBLIC_.
 *
 * Contrairement au client "normal" (lib/supabase.ts), celui-ci contourne
 * complètement RLS et donne accès à l'API Admin (auth.admin.*), nécessaire
 * pour créer des comptes utilisateurs pour le compte d'un tontinier
 * (ajout de membre, import CSV).
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY manquant. Ajoute-le dans les variables " +
        "d'environnement du serveur (jamais avec le préfixe NEXT_PUBLIC_)."
    )
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
