"use client"

export default function Pagination({
  page,
  total,
  perPage,
  onPageChange,
}: {
  page: number
  total: number
  perPage: number
  onPageChange: (page: number) => void
}) {
  const totalPages = Math.ceil(total / perPage)
  if (totalPages <= 1) return null

  return (
    <div className="flex items-center justify-between p-4 text-sm">
      <span className="text-gray-500 dark:text-gray-400">
        {total} résultat{total > 1 ? "s" : ""}
      </span>
      <div className="flex gap-2">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="px-3 py-1 rounded border disabled:opacity-30 hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          &larr;
        </button>
        <span className="px-3 py-1">
          {page} / {totalPages}
        </span>
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="px-3 py-1 rounded border disabled:opacity-30 hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          &rarr;
        </button>
      </div>
    </div>
  )
}
