import { cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const frontendExport = join(root, 'frontend', 'out');
const packageDirectory = join(root, 'dist', 'infinityfree');

await rm(packageDirectory, { recursive: true, force: true });
await mkdir(packageDirectory, { recursive: true });
await cp(frontendExport, packageDirectory, { recursive: true });
await cp(join(root, 'infinityfree', '.htaccess'), join(packageDirectory, '.htaccess'));
const apiSource = join(root, 'infinityfree', 'api');
const apiTarget = join(packageDirectory, 'api');
await mkdir(apiTarget, { recursive: true });
for (const file of ['.htaccess', 'config.example.php', 'index.php']) {
  await cp(join(apiSource, file), join(apiTarget, file));
}

console.log(`InfinityFree package created at ${packageDirectory}`);
