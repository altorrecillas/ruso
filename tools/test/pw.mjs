// Busca Playwright (instalado globalmente, en el proyecto o en la caché de npx) y lo devuelve.
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export async function playwright() {
  try { return await import('playwright'); } catch { /* sigue buscando */ }
  const npx = join(homedir(), '.npm', '_npx');
  if (existsSync(npx)) {
    for (const d of readdirSync(npx)) {
      const p = join(npx, d, 'node_modules', 'playwright', 'index.mjs');
      if (existsSync(p)) return await import(p);
    }
  }
  throw new Error('No encuentro Playwright: instálalo con  npx playwright install chromium');
}
