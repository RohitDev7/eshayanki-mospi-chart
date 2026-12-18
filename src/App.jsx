import { useEffect, useState } from 'react';
import { PAGE, useApp } from './context/AppContext.jsx';
import Header from './components/layout/Header.jsx';
import StepRail from './components/layout/StepRail.jsx';
import UploadPage from './pages/UploadPage.jsx';
import ParsePage from './pages/ParsePage.jsx';
import ColumnsPage from './pages/ColumnsPage.jsx';
import EditorPage from './pages/EditorPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import TemplatesPage from './pages/TemplatesPage.jsx';
import ViewPage from './pages/ViewPage.jsx';

const VIEW = '#/view/';

function Screens() {
  const { page, file } = useApp();

  // pages that need data fall back to a safe page
  let p = page;
  if ((p === PAGE.PARSE || p === PAGE.COLUMNS) && !file) p = PAGE.UPLOAD;

  const screens = {
    [PAGE.UPLOAD]: <UploadPage />,
    [PAGE.PARSE]: <ParsePage />,
    [PAGE.COLUMNS]: <ColumnsPage />,
    [PAGE.EDITOR]: <EditorPage />,
    [PAGE.DASHBOARD]: <DashboardPage />,
    [PAGE.PROJECTS]: <ProjectsPage />,
    [PAGE.TEMPLATES]: <TemplatesPage />,
  };

  return (
    <>
      <Header />
      <StepRail />
      <main>{screens[p]}</main>
    </>
  );
}

export default function App() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  if (hash.startsWith(VIEW)) return <ViewPage code={hash.slice(VIEW.length)} />;
  return <Screens />;
}
