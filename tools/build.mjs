// Only rerun this when changing dependencies, fonts or the set of Material icons.
import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

mkdirSync('vendor', { recursive: true });
const names = `home home-fill explore explore-fill folder folder-fill article article-fill
  palette dark_mode light_mode terminal close settings_brightness check add restart_alt
  arrow_forward north_east arrow_back arrow_outward deployed_code dashboard-fill widgets-fill
  computer router lan android devices folder_shared folder_open code link lock edit delete download
  upload apps tune search search_off view_list grid_view star star-fill content_copy more_vert
  keyboard_arrow_down chevron_right bookmark bookmark-fill favorite-fill language share info open_in_new
  shield security build hardware speed memory cloud handheld_controller
  sports_esports school psychology data_object extension wifi satellite_alt
  photo_library description laptop_mac public menu_book history keyboard_return`.split(/\s+/);
const glyphs = {};
for (const name of names) {
  const svg = readFileSync(`node_modules/@material-symbols/svg-400/rounded/${name}.svg`, 'utf8');
  glyphs[name] = svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>'));
}
await build({
  stdin: { contents: `
    import '@m3e/web/nav-rail';
    import '@m3e/web/shape';
    import '@m3e/web/button';
    import '@m3e/web/switch';
    import '@m3e/web/icon-button';
    export { Hct, TonalPalette, argbFromHex, hexFromArgb, sourceColorFromImage } from '@material/material-color-utilities';
    export const icons = ${JSON.stringify(glyphs)};
  `, resolveDir: process.cwd() },
  bundle: true, minify: true, target: 'es2022', format: 'iife', globalName: 'Material',
  outfile: 'vendor/material.js', legalComments: 'eof',
});
copyFileSync('node_modules/@fontsource-variable/google-sans/files/google-sans-latin-wght-normal.woff2', 'vendor/google-sans.woff2');
const licenses = ['@m3e/web/LICENSE', '@m3e/web/NOTICE', '@material-symbols/svg-400/LICENSE',
  '@material/material-color-utilities/LICENSE', '@fontsource-variable/google-sans/LICENSE',
  'lit/LICENSE', 'lit-element/LICENSE', 'lit-html/LICENSE', '@lit/reactive-element/LICENSE', 'tslib/LICENSE.txt'];
writeFileSync('vendor/licenses.txt', licenses.map(file => `${file}\n${readFileSync('node_modules/' + file, 'utf8')}`).join('\n\n'));
