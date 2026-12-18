/* Preview table of the selected columns. Cells and headings can be edited (contentEditable).
   Edits go straight into the sheet data; onCommit() is called when focus leaves the table. */
const LIMIT = 200;

export default function EditableTable({ sheet, selected, onRename, onCommit, onDeleteRow }) {
  if (!selected.length)
    return <p className="mut" style={{ padding: 28, textAlign: 'center' }}>Select columns to preview data</p>;

  const head = sheet.rows[0];
  const focusNext = (e, r, c) => {
    const next = e.currentTarget.closest('table').querySelector(`[data-r="${r + 1}"][data-c="${c}"]`);
    next ? next.focus() : e.currentTarget.blur();
  };

  return (
    <div
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) onCommit();
      }}
    >
      <table>
        <thead>
          <tr>
            <th className="rn">#</th>
            {selected.map((x) => (
              <th
                key={x.idx}
                contentEditable
                suppressContentEditableWarning
                title="Click to rename column"
                data-r="0"
                data-c={x.idx}
                onInput={(e) => onRename(x, e.currentTarget.textContent)}
              >
                {head[x.idx]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sheet.rows.slice(1, LIMIT + 1).map((r, k) => (
            <tr key={k}>
              <th className="rn">
                {k + 1}
                <button title="Delete row" onClick={() => onDeleteRow(k + 1)}>×</button>
              </th>
              {selected.map((x) => (
                <td
                  key={x.idx}
                  contentEditable
                  suppressContentEditableWarning
                  className={x.type === 'n' ? 'n' : undefined}
                  data-r={k + 1}
                  data-c={x.idx}
                  onInput={(e) => (sheet.rows[k + 1][x.idx] = e.currentTarget.textContent.trim())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      focusNext(e, k + 1, x.idx);
                    }
                  }}
                >
                  {r[x.idx]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const TABLE_LIMIT = LIMIT;
