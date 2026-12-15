import { existsSync, renameSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

/**
 * The page shell (src/pages/shell.astro) is the server's, not a page: it leaves the build as
 * dist/_shell.html, which the hwdojo server fills in for pages it renders per request (ADR 0010 there).
 */
const shellFile = {
  name: 'hw101-shell',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const root = fileURLToPath(dir);
      const built = `${root}shell/index.html`;
      if (!existsSync(built)) throw new Error('The page shell was not built');
      renameSync(built, `${root}_shell.html`);
      rmSync(`${root}shell`, { recursive: true, force: true });
    },
  },
};

// hw101.me (ADR 0009): static HTML per release, served by the hwdojo server for the hw101.me host.
export default defineConfig({
  output: 'static',
  site: 'https://hw101.me',
  trailingSlash: 'never',
  build: { format: 'directory' },
  // Never inline a script: the Content Security Policy allows only scripts from our own origin.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [shellFile],
});
