import { createClient } from "@/lib/supabase"
import { notFound } from "next/navigation"
import Link from "next/link"
import ChatClient from "./chat-client"
import type { Message } from "@/lib/types"

export default async function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: groupe } = await supabase
    .from("groupes")
    .select("*")
    .eq("id", id)
    .single()

  if (!groupe) notFound()

  const { data: messagesRaw } = await supabase
    .from("messages")
    .select("*, profils(nom, email)")
    .eq("groupe_id", id)
    .order("created_at", { ascending: false })
    .limit(100)

  const messages = ((messagesRaw ?? []).reverse()) as (Message & {
    profils: { nom: string; email: string }
  })[]

  return (
    <div>
      <Link
        href={`/dashboard/groupes/${id}`}
        className="text-sm text-blue-600 hover:underline"
      >
        &larr; Retour au groupe
      </Link>
      <h1 className="text-2xl font-bold mt-1 mb-6">
        Chat — {groupe.nom}
      </h1>

      <ChatClient groupeId={id} initialMessages={messages} />
    </div>
  )
}
