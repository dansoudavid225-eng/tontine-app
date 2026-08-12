import { createClient } from "@/lib/supabase"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const supabase = await createClient()
  await supabase.auth.signOut()
  // On utilise l'origine réelle de la requête plutôt qu'une variable
  // d'env potentiellement absente (sinon : redirection vers localhost
  // en production si NEXT_PUBLIC_SITE_URL n'est pas définie).
  return NextResponse.redirect(new URL("/login", request.url))
}
