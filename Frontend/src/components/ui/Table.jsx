export default function Table({ columns = [], rows = [], keyField = '_id', emptyText = 'No records found.' }) {
  return (
    <div className="overflow-x-auto rounded-[10px] border border-[var(--line)] bg-[var(--surface)]">
      <table className="w-full min-w-[600px] border-collapse text-left text-sm">
        <thead className="sticky top-0 z-10 border-b border-[var(--line)] bg-[var(--paper-2)]">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`font-mono-label px-4 py-3 text-[var(--ink-soft)] ${col.className || ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--line)]">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-[var(--ink-soft)]">
                {emptyText}
              </td>
            </tr>
          ) : (
            rows.map((row, rowIndex) => (
              <tr
                key={row[keyField] ?? rowIndex}
                className="transition-colors hover:bg-[var(--paper)]/70"
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 align-middle text-[var(--ink)] ${col.cellClassName || ''}`}>
                    {col.render ? col.render(row, rowIndex) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
