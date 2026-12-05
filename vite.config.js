import { cp } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const championSource = fileURLToPath(new URL('./data/championFull.json', import.meta.url));

function championCatalog() {
  const moduleId = '\0champion-catalog';
  const ability = ({ name, description, image }) => ({
    name, description, image: { full: image.full, group: image.group },
  });
  return {
    name: 'champion-catalog',
    resolveId(id) {
      if (id === 'virtual:champion-catalog') return moduleId;
    },
    load(id) {
      if (id !== moduleId) return;
      this.addWatchFile(championSource);
      const { data } = JSON.parse(readFileSync(championSource, 'utf8'));
      const catalog = Object.values(data).map(({ id, key, name, title, tags, image, passive, spells }) => ({
        id, key, name, title, tags, image: { full: image.full },
        passive: ability(passive), spells: spells.map(ability),
      }));
      return `export default ${JSON.stringify(catalog)};`;
    },
  };
}

export default defineConfig({
  base: './',
  esbuild: { jsx: 'automatic' },
  build: {
    assetsDir: 'bundles',
    rollupOptions: { output: { manualChunks: { champions: ['virtual:champion-catalog'] } } },
  },
  plugins: [championCatalog(), {
    name: 'riot-assets',
    apply: 'build',
    async writeBundle({ dir }) {
      await Promise.all(['champion', 'passive', 'spell', 'splash', 'filters', 'item'].map((folder) =>
        cp(resolve('assets', folder), resolve(dir, 'assets', folder), { recursive: true }),
      ));
    },
  }],
});
