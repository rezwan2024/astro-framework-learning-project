/*
  Fills the service icons into the picture pages in tools/ (service-mocks.html, work-mocks.html, resource-mocks.html)
  and writes the results to public/_mocks.html, public/_work.html and public/_resources.html, ready to be opened
  on the local server and saved as pictures. Delete those files from public/ afterwards.
  Usage: node tools/build-mocks.mjs

  Icons come from open sets, in each service's original colours:
  - "logos" by Gil Barbara (CC0), full colour, read from @iconify-json/logos;
  - Simple Icons (CC0), single-colour marks in the brand colour;
  - the Google Sheets icon from selfh.st/icons (CC BY 4.0), kept below because the other two sets do not have it.
*/
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as simple from 'simple-icons';

const require = createRequire(import.meta.url);
const logos = require('@iconify-json/logos/icons.json');

const extra = {
  sheets: {
    width: 512, height: 512,
    body: '<path fill="#188038" d="M442.2 128L314.2 0v128z"/><path fill="#34a853" d="M314.2 128V0H104.7C85.4 0 69.8 15.6 69.8 34.9v442.2c0 19.3 15.6 34.9 34.9 34.9h302.5c19.3 0 34.9-15.6 34.9-34.9V128z"/><path fill="#fff" d="M139.6 197.8v168.7h232.7V197.8zm101.9 139.7h-72.7v-40.7h72.7zm0-69.9h-72.7v-40.7h72.7zm101.8 69.9h-72.7v-40.7h72.7zm0-69.9h-72.7v-40.7h72.7z"/>',
  },
};

let n = 0;
/* Each tool page in this list is filled in and written to public/ under the name on the right. */
const pages = { 'service-mocks.html': '_mocks.html', 'work-mocks.html': '_work.html', 'resource-mocks.html': '_resources.html' };
for (const [from, to] of Object.entries(pages)) {
  const html = readFileSync(new URL(`./${from}`, import.meta.url), 'utf8');
  const filled = html
    .replace(/<i data-logo="([\w-]+)"><\/i>/g, (_, name) => {
      const icon = extra[name] ?? logos.icons[name];
      if (!icon) throw new Error(`No such logo: ${name}`);
      const w = icon.width ?? logos.width ?? 256, h = icon.height ?? logos.height ?? 256;
      // Gradient ids inside an icon must be unique on the page, so each copy gets its own suffix.
      const body = icon.body.replace(/id="([^"]+)"/g, `id="$1-${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-${n})`).replace(/href="#([^"]+)"/g, `href="#$1-${n}"`);
      n++;
      return `<svg viewBox="0 0 ${w} ${h}">${body}</svg>`;
    })
    .replace(/<i data-si="(\w+)"><\/i>/g, (_, name) => {
      const icon = simple[name];
      if (!icon) throw new Error(`No such icon: ${name}`);
      return `<svg viewBox="0 0 24 24" fill="#${icon.hex}"><path d="${icon.path}"/></svg>`;
    });
  writeFileSync(new URL(`../public/${to}`, import.meta.url), filled);
  console.log(`written public/${to}`);
}
