/* Standard charts (pie, treemap, maps, radar, scatter, line / bar / area families). */
import { baseContext } from '../context.js';
import { cartesianOption } from './cartesian.js';
import { tileGeoMapOption } from './maps.js';
import { pieOption, treemapOption } from './pie.js';
import { radarOption } from './radar.js';
import { scatterOption } from './scatter.js';

export function buildStandard(v, w) {
  const c = baseContext(v, w);
  const T = c.T;
  if (T === 'pie' || T === 'donut') return pieOption(c);
  if (T === 'treemap') return treemapOption(c);
  if (T === 'tilemap' || T === 'geomap') return tileGeoMapOption(c);
  if (T === 'radar') return radarOption(c);
  if (T === 'scatter') return scatterOption(c);
  return cartesianOption(c);
}
