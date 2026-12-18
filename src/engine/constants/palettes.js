/* Colour palettes and map colour ramps. */

export const MAP_RAMP = ['#e4e7f2', '#a3acd0', '#5a6aa5', '#23336c'];
export const mapRamp = (v) => (v.mapLow || v.mapHigh ? [v.mapLow || '#e4e7f2', v.mapHigh || '#23336c'] : MAP_RAMP);
export const mapNoData = (v) => v.mapNoData || (v.dark ? '#33332f' : '#e2e2e2');
export const PALETTES = {
  'MoSPI Navy': ['#23336c', '#6f7fb8', '#000000', '#a9b3d9', '#4a5a96', '#555555', '#d3d8ec', '#8f8f8f'],
  'MoSPI Default': ['#2a78d6', '#1baf7a', '#eda100', '#008300', '#4a3aa7', '#e34948', '#e87ba4', '#eb6834'],
  'Blue focus': ['#104281', '#2a78d6', '#86b6ef', '#0d366b', '#5598e7', '#1c5cab', '#9ec5f4', '#256abf'],
  'Warm contrast': ['#eb6834', '#2a78d6', '#eda100', '#4a3aa7', '#1baf7a', '#e87ba4', '#008300', '#e34948'],
};
