/** The filter above a table: one button per status, with how many rows it has. */
export function StatusFilter<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string; count: number }[]
  value: T
  onChange: (id: T) => void
}) {
  return (
    <div className="segmented" role="group" aria-label="Filtrar por estado">
      {options.map((option) => (
        <button key={option.id} type="button" aria-pressed={value === option.id} onClick={() => onChange(option.id)}>
          {option.label}
          <span className="count">{option.count}</span>
        </button>
      ))}
    </div>
  )
}
