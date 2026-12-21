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
          <tr className="bg-slate-200 text-left dark:bg-slate-700">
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
                className="bg-slate-50 border-b border-slate-200 dark:bg-slate-800 dark:border-slate-700"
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
            <tr className="bg-slate-50 dark:bg-slate-800">
              <td
                colSpan={columns.length}
                className="p-4 text-center text-gray-500 dark:text-slate-400"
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
