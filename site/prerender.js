import { readFileSync, rmSync, writeFileSync } from 'node:fs';

const emptyRoot = '<div id="root"></div>';

try {
  const { render } = await import('./dist-ssr/entry-server.js');
  for (const [lang, file] of [
    ['en', 'dist/index.html'],
    ['ru', 'dist/ru/index.html'],
  ]) {
    const html = readFileSync(file, 'utf8');
    if (!html.includes(emptyRoot)) throw new Error(`Missing root in ${file}`);
    const markup = render(lang);
    if (!markup) throw new Error(`No markup for ${lang}`);
    // Use a callback to preserve literal dollar signs in CMS copy.
    writeFileSync(
      file,
      html.replace(emptyRoot, () => `<div id="root">${markup}</div>`),
    );
    console.log(`Prerendered ${file} (${markup.length} characters)`);
  }
} finally {
  rmSync('dist-ssr', { recursive: true, force: true });
}
