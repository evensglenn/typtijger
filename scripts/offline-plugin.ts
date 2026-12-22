import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

/** Bestanden uit public/ die de app offline nodig heeft */
const PUBLIC_FILES = ['favicon.svg', 'icon-192.png', 'manifest.json'];

/** Alles bewaren wat de app laadt, maar van de lettertypes enkel de gewone Latijnse tekens */
const isNeeded = (file: string) => !/\.woff2?$/.test(file) || /-latin-(?!ext).*\.woff2$/.test(file);

/** Maakt bij elke build sw.js met de lijst van bestanden. Verandert er één, dan verandert ook de naam van de cache. */
export function offlinePlugin(): Plugin {
  return {
    name: 'typtijger-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const root = path.resolve(import.meta.dirname, '..');
      const hash = createHash('sha256');
      const files: string[] = [];
      for (const [name, output] of Object.entries(bundle).sort(([a], [b]) => (a < b ? -1 : 1))) {
        if (!isNeeded(name)) continue;
        hash.update(name).update(output.type === 'chunk' ? output.code : output.source);
        // De pagina wordt opgevraagd als map, niet als index.html
        files.push(name === 'index.html' ? './' : name);
      }
      for (const name of PUBLIC_FILES) {
        hash.update(name).update(readFileSync(path.join(root, 'public', name)));
        files.push(name);
      }
      if (!files.includes('./')) this.error('index.html ontbreekt in de build, dus offline openen zou niet werken');
      const template = readFileSync(path.join(root, 'scripts/service-worker.js'), 'utf-8');
      hash.update(template);
      const source = template
        .replace("'__CACHE__'", JSON.stringify(`typtijger-${hash.digest('hex').slice(0, 12)}`))
        .replace('= __FILES__', `= ${JSON.stringify(files, null, 2)}`);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}
