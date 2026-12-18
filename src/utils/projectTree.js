/* Pure helpers for the project / folder tree (data = { folders, projects, collapsed }) */
export const kids = (d, pid) => d.folders.filter((f) => (f.parent || null) === (pid || null));
export const folderById = (d, id) => d.folders.find((f) => f.id === id);
export const projectById = (d, id) => d.projects.find((p) => p.id === id);

/* ["My", "Sub"] names from the top folder down to id */
export const folderPath = (d, id) => {
  const a = [];
  let f = folderById(d, id);
  while (f) {
    a.unshift(f.name);
    f = f.parent ? folderById(d, f.parent) : null;
  }
  return a;
};

/* folder ids from the top folder down to id */
export const folderIds = (d, id) => {
  const a = [];
  let f = folderById(d, id);
  while (f) {
    a.unshift(f.id);
    f = f.parent ? folderById(d, f.parent) : null;
  }
  return a;
};

/* id + ids of every subfolder */
export const descendants = (d, id) => {
  const o = [id];
  kids(d, id).forEach((k) => o.push(...descendants(d, k.id)));
  return o;
};

export const isOpen = (d, id) => !d.collapsed.includes(id);

/* [[id, label], ...] for a <select> */
export function folderOptions(d) {
  const o = [['', 'No folder (My projects)']];
  const walk = (pid, depth) =>
    kids(d, pid).forEach((f) => {
      o.push([f.id, '  '.repeat(depth) + (depth ? '└ ' : '') + f.name]);
      walk(f.id, depth + 1);
    });
  walk(null, 0);
  return o;
}

export const countIn = (d, id) => {
  if (id === 'all') return d.projects.length;
  if (id === 'root') return d.projects.filter((x) => !x.folder).length;
  const ids = descendants(d, id);
  return d.projects.filter((x) => ids.includes(x.folder)).length;
};
