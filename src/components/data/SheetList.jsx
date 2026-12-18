export default function SheetList({ file, onPick }) {
  return (
    <div>
      {Object.entries(file.sheets).map(([n, s]) => (
        <button key={n} className={'sheet' + (n === file.active ? ' on' : '')} onClick={() => onPick(n)}>
          {n}
          <small>{s.rows.length - 1} rows · {s.cols.length} cols</small>
        </button>
      ))}
    </div>
  );
}
