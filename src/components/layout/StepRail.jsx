import { Fragment } from 'react';
import { PAGE, useApp } from '../../context/AppContext.jsx';
import WorkspaceActions from './WorkspaceActions.jsx';

const STEPS = ['Start', 'Upload', 'Parse', 'Select columns', 'Build chart', 'Dashboard'];
const Arrow = () => <span className="rarr">›</span>;

export default function StepRail() {
  const { page, file, go } = useApp();

  // Login page: no step bar at all
  let steps;
  if (page === PAGE.UPLOAD) {
    // "Start with data": steps appear only after the user clicks Generate Dashboard (Next)
    steps = null;
  } else if (page === PAGE.EDITOR && !file) {
    steps = (
      <>
        <Arrow />
        <button className="rs now" disabled>◉ Build chart</button>
      </>
    );
  } else if (page >= PAGE.PROJECTS) {
    steps =
      page === PAGE.TEMPLATES ? (
        <>
          <Arrow />
          <button className="rs now" disabled>◉ New visualization</button>
        </>
      ) : null;
  } else {
    steps = (
      <>
        <Arrow />
        {STEPS.slice(0, page).map((label, i) => { // only steps reached so far; the next one appears after Continue
          const n = i + 1;
          const done = n < page;
          const now = n === page;
          const clickable = done && n !== 1 && n !== 3;
          return (
            <Fragment key={label}>
              {i > 0 && <Arrow />}
              <button
                className={'rs' + (done ? ' done' : '') + (now ? ' now' : '')}
                disabled={!clickable}
                onClick={() => clickable && go(n)}
              >
                {done ? '✓' : now ? '◉' : '◎'} {label}
              </button>
            </Fragment>
          );
        })}
      </>
    );
  }

  return (
    <nav className="rail" aria-label="Steps">
      <button className={'rs ' + (page === PAGE.PROJECTS ? 'now' : 'done')} onClick={() => go(PAGE.PROJECTS)}>
        ⌂ Projects
      </button>
      {steps}
      <WorkspaceActions />
    </nav>
  );
}
