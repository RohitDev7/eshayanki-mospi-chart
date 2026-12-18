import { useState } from 'react';
import { PAGE, useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { SAMPLE } from '../data/sampleData.js';
import { makeFile, readBook, sheetRows, textRows } from '../utils/fileUtils.js';
import DropZone from '../components/data/DropZone.jsx';
import PasteBox from '../components/data/PasteBox.jsx';
import SampleChips, { SAMPLE_NAMES } from '../components/data/SampleChips.jsx';

const TABS = [['up', 'Excel / CSV upload'], ['paste', 'Paste data'], ['sample', 'Sample data']];

export default function UploadPage() {
  const { file, setFile, go } = useApp();
  const toast = useToast();
  const [tab, setTab] = useState('up');

  const accept = (name, sheets, active) => {
    const f = makeFile(name, sheets, active);
    if (!f) return toast('No usable data found in the file (need at least 2 columns and 2 rows)');
    setFile(f);
    return f;
  };

  const loadFile = async (f) => {
    if (!f) return;
    try {
      const wb = await readBook(f);
      const sheets = {};
      wb.SheetNames.forEach((n) => (sheets[n] = sheetRows(wb, n)));
      accept(f.name, sheets);
    } catch (e) {
      toast('Could not read the file');
    }
  };

  const loadPaste = (t) => {
    if (!t.trim()) return toast('Please paste some data first');
    try {
      accept('Pasted data', { Pasted: textRows(t) });
    } catch (e) {
      toast('Could not understand the data');
    }
  };

  const loadSample = (k) => {
    if (accept('MoSPI sample data (illustrative)', structuredClone(SAMPLE), k)) toast(SAMPLE_NAMES[k] + ' selected');
  };

  return (
    <section className="scr">
      <div className="hero">
        <span className="badge">Step 2 · Add your data</span>
        <h1>Transform raw data into powerful dashboards</h1>
        <p className="sub">Upload your CSV or Excel file and the designer builds your visualizations from it.</p>
        <div className="tabs c">
          {TABS.map(([k, n]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{n}</button>
          ))}
        </div>
        {file && <div className="alert">✔ "{file.name}" loaded. Ready to generate dashboard.</div>}
        {tab === 'up' && <DropZone onFile={loadFile} />}
        {tab === 'paste' && <PasteBox onLoad={loadPaste} />}
        {tab === 'sample' && <SampleChips onPick={loadSample} />}
        <div className="gen">
          <button
            className="btn solid"
            onClick={() => (file ? go(PAGE.PARSE) : toast('Please upload a file, paste data, or choose a sample first'))}
          >
            Generate Dashboard →
          </button>
        </div>
      </div>
    </section>
  );
}
