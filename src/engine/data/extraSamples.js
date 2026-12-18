/* Sample tables for the extra chart types (distribution, flow, OHLC, gantt, hierarchy). */
import { R, rnd } from '../helpers/numbers.js';

export const EXTRA_SAMPLES = {
  Distribution: [
    ['Group A', 'Group B', 'Group C', 'Group D'],
    ...R(60, (i) =>
      [0, 1, 2, 3].map((k) =>
        Math.round(40 + k * 9 + (rnd(i, k) + rnd(i, k + 7) + rnd(i, k + 13) - 1.5) * (18 + k * 4)),
      ),
    ),
  ],
  Flow: [
    ['Source', 'Target', 'Value'],
    ['Agriculture', 'Food', 40],
    ['Agriculture', 'Export', 12],
    ['Industry', 'Export', 25],
    ['Industry', 'Domestic', 35],
    ['Services', 'Domestic', 45],
    ['Services', 'Export', 20],
    ['Food', 'Households', 30],
    ['Domestic', 'Households', 50],
    ['Domestic', 'Government', 20],
  ],
  OHLC: [
    ['Date', 'Open', 'High', 'Low', 'Close'],
    ...R(20, (i) => {
      const o = 100 + i * 1.5 + rnd(i, 1) * 8,
        c = 100 + i * 1.5 + rnd(i, 2) * 8;
      return [
        'D' + (i + 1),
        +o.toFixed(1),
        +(Math.max(o, c) + rnd(i, 3) * 5).toFixed(1),
        +(Math.min(o, c) - rnd(i, 4) * 5).toFixed(1),
        +c.toFixed(1),
      ];
    }),
  ],
  Gantt: [
    ['Task', 'Start', 'End'],
    ['Survey design', '2026-04-01', '2026-05-15'],
    ['Field work', '2026-05-10', '2026-08-30'],
    ['Data validation', '2026-08-01', '2026-09-30'],
    ['Analysis', '2026-09-15', '2026-11-15'],
    ['Report release', '2026-11-10', '2026-12-20'],
  ],
  Hierarchy: [
    ['Sector', 'Sub-sector', 'Value'],
    ['Primary', 'Crops', 30],
    ['Primary', 'Livestock', 15],
    ['Primary', 'Mining', 8],
    ['Secondary', 'Manufacturing', 45],
    ['Secondary', 'Construction', 22],
    ['Tertiary', 'Trade', 35],
    ['Tertiary', 'Finance', 40],
    ['Tertiary', 'Public admin', 18],
  ],
};
