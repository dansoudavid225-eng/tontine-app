import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(
          cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]
        ) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isAuthPage = request.nextUrl.pathname.startsWith("/login") ||
    request.nextUrl.pathname.startsWith("/register") ||
    request.nextUrl.pathname.startsWith("/auth")

  const isDashboard = request.nextUrl.pathname.startsWith("/dashboard")
  const isMemberSpace = request.nextUrl.pathname.startsWith("/mon-espace")

  if (!user && (isDashboard || isMemberSpace)) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  if (user && isAuthPage) {
    const url = request.nextUrl.clone()
    url.pathname = "/dashboard"
    return NextResponse.redirect(url)
  }

  // Un "membre" simple n'a rien à faire dans l'espace admin (/dashboard) :
  // on le renvoie vers son espace dédié. On ne bloque pas l'inverse (un
  // tontinier peut aussi être membre d'un autre groupe).
  if (user && isDashboard) {
    const { data: profil } = await supabase
      .from("profils")
      .select("role")
      .eq("id", user.id)
      .single()

    if (profil?.role === "membre") {
      const url = request.nextUrl.clone()
      url.pathname = "/mon-espace"
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
