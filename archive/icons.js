'use strict';
const paths = {};
// Paper silhouette and the shadow cast by its folded face.
const folds = {
  crane: ['M1 4 11 9 19 2 16 11 23 8 14 17 7 16 3 22 5 12 1 11 6 9 8 12Z','M1 4 11 9 8 12Z M19 2 14 14 16 11Z M7 16 23 8 14 17Z M3 22 5 12 7 16Z','M11 9 19 2 10 14Z M1 11 6 9 5 12Z'],
  star: ['M12 1 15 8 23 9 17 15 19 23 12 19 5 23 7 15 1 9 9 8Z','M12 1 15 8 12 13 23 9 17 15 12 13 19 23 12 19 12 13 5 23 7 15 12 13 1 9 9 8 12 13Z','M12 1 12 13 9 8Z M12 13 17 15 19 23Z'],
  users: ['M5 6 9 2 14 5 13 10 9 12 5 10Z M1 21 3 14 9 12 15 14 17 21Z M16 4 21 6 20 11 16 12Z M16 13 22 15 24 21H19Z', 'M9 2 14 5 9 12Z M9 12 17 21H9Z M16 4 21 6 16 12Z M16 13 24 21H19Z'],
  grid: ['M2 2H11V11H2Z M13 2H22V11H13Z M2 13H11V22H2Z M13 13H22V22H13Z', 'M2 11 11 2V11Z M13 11 22 2V11Z M2 22 11 13V22Z M13 22 22 13V22Z'],
  snow: ['M12 0 15 7 22 6 18 12 22 18 15 17 12 24 9 17 2 18 6 12 2 6 9 7Z', 'M12 12 12 0 15 7Z M12 12 22 6 18 12Z M12 12 22 18 15 17Z M12 12 12 24 9 17Z M12 12 2 18 6 12Z M12 12 2 6 9 7Z'],
  sun: ['M12 0 15 6 21 3 18 9 24 12 18 15 21 21 15 18 12 24 9 18 3 21 6 15 0 12 6 9 3 3 9 6Z', 'M12 0 15 6 21 3 18 9 24 12 18 15 21 21 12 12 3 21 6 15 0 12 6 9 3 3 12 12Z'],
  arrow: ['M1 10H13L10 3 23 12 10 21 13 14H1Z', 'M1 12H23L10 21 13 14H1Z'],
  chevron: ['M6 1 20 12 6 23 11 12Z', 'M11 12H20L6 23Z'],
  eye: ['M0 12 7 5 17 5 24 12 17 19 7 19Z M7 12 12 17 17 12 12 7Z', 'M0 12 7 19 17 19 24 12 17 12 12 17 7 12Z'],
  lock: ['M3 10H6V5L12 1 18 5V10H21V22H3Z M9 10H15V6L12 4 9 6Z', 'M3 10 12 16 21 10 21 22 12 16 3 22Z'],
  target: ['M12 0 15 4 20 4 20 9 24 12 20 15 20 20 15 20 12 24 9 20 4 20 4 15 0 12 4 9 4 4 9 4Z M5 12 12 19 19 12 12 5Z M9 12 12 9 15 12 12 15Z', 'M12 0 20 9 24 12 20 15 19 12 12 5Z M12 24 4 15 0 12 5 12 12 19Z'],
  settings: ['M9 1H15L16 5 21 5 23 10 20 12 23 16 20 20 16 19 14 23 9 23 8 19 3 20 1 15 4 12 1 9 4 4 8 5Z M7 12 12 17 17 12 12 7Z', 'M9 1 16 5 21 5 17 12 12 7Z M1 15 7 12 12 17 9 23Z M17 12 23 16 16 19Z'],
  x: ['M2 4 5 2 12 9 20 2 22 5 15 12 22 20 19 22 12 15 4 22 2 19 9 12Z', 'M2 4 15 12 22 20 12 15Z M12 9 20 2 15 12Z'],
  menu: ['M2 4H22L20 7H2Z M2 10H22L20 13H2Z M2 16H22L20 19H2Z', 'M2 4 20 7H2Z M2 10 20 13H2Z M2 16 20 19H2Z'],
  sword: ['M2 19 8 13 5 9 10 10 17 3 23 1 21 7 14 14 15 19 11 16 5 22Z', 'M3 21 23 1 14 14 15 19 11 16 5 22Z'],
  shield: ['M2 5 12 1 22 5 20 16 12 23 4 16Z', 'M12 1 22 5 12 10 12 23 4 16 2 5 12 10Z'],
  leaf: ['M2 22 5 16 4 9 11 4 22 2 19 14 13 19 7 18Z', 'M2 22 22 2 19 14 13 19 7 18Z'],
  fire: ['M12 23 4 19 2 11 7 14 10 1 16 11 19 6 22 17Z', 'M12 23 10 1 16 11 14 18 22 17Z'],
  moon: ['M13 1 9 8 12 15 22 16 16 22 7 21 1 14 3 6Z M18 1 20 5 23 7 19 8 17 12 16 8 13 6 17 5Z', 'M13 1 1 14 9 8 7 21 12 15 16 22 22 16 12 15 9 8Z'],
  gem: ['M1 9 6 3H18L23 9 12 22Z', 'M1 9 8 9 12 22 16 9 23 9 18 3 16 9 12 3 8 9 6 3Z'],
  bolt: ['M15 0 2 14H10L8 24 22 9H14Z', 'M15 0 10 14H2L14 9H22L8 24Z'],
  spark: ['M12 0 15 9 24 12 15 15 12 24 9 15 0 12 9 9Z', 'M12 0V12L24 12 15 15 12 12V24L9 15 12 12H0L9 9Z'],
  plus: ['M9 2H15V9H22V15H15V22H9V15H2V9H9Z', 'M9 2 15 9 22 15H15V22L9 15 2 9H9Z'],
  crown: ['M1 4 7 10 12 2 17 10 23 4 20 20H4Z', 'M1 4 7 10 4 20 12 2 12 20 17 10 20 20Z'],
  map: ['M2 6 9 2 15 6 22 2V18L15 22 9 18 2 22Z', 'M9 2 15 6V22L9 18Z M2 6 9 2 2 22Z M15 22 22 2V18Z'],
  coin: ['M8 1H16L23 8V16L16 23H8L1 16V8Z', 'M8 1 1 16 8 23 23 8 16 1 16 23 23 16 1 8Z'],
  cards: ['M1 6 6 4V20L2 19Z M8 2H17L22 7V22H8Z', 'M17 2V7H22L8 22V17Z'],
  bag: ['M3 7H21L23 21H1Z M7 7V2H17V7H15V4H9V7Z', 'M3 7 12 15 21 7 23 21 12 15 1 21Z'],
  hammer: ['M2 19 12 9 8 5 13 1 23 11 18 16 15 12 6 22Z', 'M2 19 13 9 8 5 23 11 18 16 15 12Z']
};
function folded([shape, shadow, light]) {
  return `<g fill="currentColor" stroke="none"><path d="${shape}"/><path fill="#15233c" opacity=".42" d="${shadow}"/>${light ? `<path fill="#fff9dc" opacity=".6" d="${light}"/>` : ""}</g>`;
}
// Light-catching facets on the five elemental emblems.
folds.fire.push('M2 11 7 14 12 23 4 19Z M10 1 14 18 16 11Z');
folds.leaf.push('M4 9 22 2 11 4Z M7 18 22 2 13 19Z');
folds.sun.push('M12 0 12 12 9 6Z M12 12 18 15 21 21Z M0 12 6 9 12 12Z');
folds.moon.push('M3 6 13 1 1 14Z M7 21 12 15 16 22Z');
folds.snow.push('M12 0 9 7 12 12Z M2 18 6 12 12 12Z M12 12 22 18 18 12Z');
paths.emptyStar = `<path d="${folds.star[0]}" opacity=".5"/>`;
const blade = folded(folds.sword);
paths.swords = `<g transform="translate(24 0) scale(-1 1)">${blade}</g>${blade}`;
for (const [key, facets] of Object.entries(folds)) paths[key] = folded(facets);

function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square" stroke-linejoin="bevel" aria-hidden="true">${paths[name] || paths.spark}</svg>`;
}
