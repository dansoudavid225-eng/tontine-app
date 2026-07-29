"use client"

import { useState, useEffect, useRef } from "react"
import { envoyerMessage } from "@/lib/actions"
import { createClient } from "@/lib/supabase-client"
import { useToast } from "@/components/toast"
import type { Message } from "@/lib/types"

export default function ChatClient({
  groupeId,
  initialMessages,
}: {
  groupeId: string
  initialMessages: (Message & { profils: { nom: string; email: string } })[]
}) {
  const [messages, setMessages] = useState(initialMessages)
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel("messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `groupe_id=eq.${groupeId}`,
        },
        async (payload) => {
          const newMsg = payload.new as Message
          const { data: profil } = await supabase
            .from("profils")
            .select("nom, email")
            .eq("id", newMsg.user_id)
            .single()
          setMessages((prev: (Message & { profils: { nom: string; email: string } })[]) => [
            ...prev,
            { ...newMsg, profils: profil ?? { nom: "Inconnu", email: "" } } as Message & { profils: { nom: string; email: string } },
          ])
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [groupeId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    try {
      await envoyerMessage(groupeId, formData)
      ;(e.target as HTMLFormElement).reset()
    } catch {
      toast("Erreur lors de l'envoi", "error")
    }
    setLoading(false)
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow flex flex-col h-[600px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-gray-500 text-center pt-8">
            Aucun message. Soyez le premier à écrire !
          </p>
        )}
        {messages.map((m: Message & { profils: { nom: string; email: string } }) => (
          <div key={m.id} className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                {m.profils?.nom ?? "Inconnu"}
              </span>
              <span className="text-xs text-gray-400">
                {new Date(m.created_at).toLocaleString("fr-FR")}
              </span>
            </div>
            <p className="text-sm mt-1">{m.contenu}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <form
        onSubmit={handleSubmit}
        className="border-t dark:border-gray-800 p-3 flex gap-2"
      >
        <input
          name="contenu"
          type="text"
          required
          placeholder="Votre message..."
          className="flex-1 rounded border dark:bg-gray-800 dark:border-gray-700 p-2 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-blue-600 px-4 py-2 text-white text-sm hover:bg-blue-700 disabled:opacity-50"
        >
          Envoyer
        </button>
      </form>
    </div>
  )
}
