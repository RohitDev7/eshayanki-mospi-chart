import { numCols } from '../../engine/index.js';
import { letter } from '../../utils/helpers.js';

const LIMIT = 500;

/* Spreadsheet-like editor for the chart data (type, paste from Excel, delete rows / columns) */
export default function DataGrid({ viz, onCell, onPaste, onDeleteRow, onDeleteCol }) {
  const h = viz.rows[0];
  const nums = numCols(viz.rows);
  const cls = (j) => (j === viz.x ? 'isx' : viz.y.includes(j) ? 'isy' : '');

  return (
    <>
      <div className="sheetgrid">
        <table>
          <thead>
            <tr className="letters">
              <th></th>
              {h.map((_, i) => (
                <th key={i} className={cls(i)}>
                  {letter(i)}
                  {i === viz.x ? ' · X' : viz.y.includes(i) ? ' · Y' : ''}
                  <button title="Delete column" onClick={() => onDeleteCol(i)}>×</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {viz.rows.slice(0, LIMIT + 1).map((r, i) => (
              <tr key={i} className={i ? '' : 'head'}>
                <th>
                  {i + 1}
                  {i > 0 && <button title="Delete row" onClick={() => onDeleteRow(i)}>×</button>}
                </th>
                {h.map((_, j) => (
                  <td
                    key={j}
                    contentEditable
                    suppressContentEditableWarning
                    className={cls(j) + (nums.includes(j) && i ? ' n' : '')}
                    onInput={(e) => onCell(i, j, e.currentTarget.textContent.trim())}
                    onPaste={(e) => {
                      e.preventDefault();
                      onPaste(i, j, e.clipboardData.getData('text'));
                    }}
                  >
                    {r[j]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        {viz.rows.length - 1} rows × {h.length} columns
        {viz.rows.length - 1 > LIMIT ? ` (the table shows the first ${LIMIT} rows; the chart uses all the data)` : ''}
      </p>
    </>
  );
}
