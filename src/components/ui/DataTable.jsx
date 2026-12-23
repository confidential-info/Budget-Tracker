function DataTable({
  columns = [],
  data = [],
  rowKey = "id",
  emptyMessage = "No records found.",
}) {
  return (
    <div className="mt-2 overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-surface-muted text-left">
            {columns.map((column) => (
              <th
                key={column.key}
                className={`p-2 font-bold ${column.headerClassName || ""}`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((row, index) => (
              <tr
                key={row[rowKey] ?? index}
                className="bg-surface-card border-b border-line-primary"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`p-2 ${column.className || ""}`}
                  >
                    {column.render
                      ? column.render(row)
                      : (row[column.key] ?? "-")}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr className="bg-surface-card">
              <td
                colSpan={columns.length}
                className="p-4 text-center text-content-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
