export const SAMPLE_NAMES = {
  GDP_Growth: 'GDP growth by sector',
  Sector_Share: 'Sector share',
  CPI_Index: 'CPI index (monthly)',
  Expenditure: 'Household expenditure',
  Population: 'Population by age',
  Literacy_vs_Income: 'Literacy vs income',
  State_Indicator: 'State-wise indicator',
  Distribution: 'Distribution',
  Flow: 'Flow (Sankey)',
  OHLC: 'OHLC',
  Gantt: 'Gantt',
  Hierarchy: 'Hierarchy',
};

export default function SampleChips({ onPick }) {
  return (
    <div className="pane">
      <div className="chips">
        {Object.entries(SAMPLE_NAMES).map(([k, n]) => (
          <button key={k} onClick={() => onPick(k)}>{n}</button>
        ))}
      </div>
    </div>
  );
}
