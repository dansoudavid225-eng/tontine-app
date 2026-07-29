export function MobileCard({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={`bg-white dark:bg-gray-900 rounded-lg shadow p-4 space-y-2 border border-gray-100 dark:border-gray-800 ${className}`}
    >
      {children}
    </div>
  )
}

export function MobileCardRow({
  label,
  value,
  highlight,
}: {
  label: string
  value: React.ReactNode
  highlight?: boolean
}) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <span
        className={
          highlight
            ? "font-semibold text-blue-600 dark:text-blue-400"
            : "font-medium"
        }
      >
        {value}
      </span>
    </div>
  )
}
