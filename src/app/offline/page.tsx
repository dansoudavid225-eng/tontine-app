"use client"

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="text-center max-w-sm">
        <div className="text-6xl mb-4">📡</div>
        <h1 className="text-2xl font-bold mb-2">Vous êtes hors-ligne</h1>
        <p className="text-gray-500 mb-6">
          Certaines fonctionnalités peuvent ne pas être disponibles.
          Reconnectez-vous à Internet pour continuer.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Réessayer
        </button>
      </div>
    </div>
  )
}
