import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, rm, symlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const frontendSource = join(root, 'frontend');
const packageDirectory = join(root, 'dist', 'infinityfree');
const temporaryDirectory = await mkdtemp(join(tmpdir(), 'pam6-infinityfree-'));
const stagingDirectory = join(temporaryDirectory, 'frontend');

try {
  await cp(frontendSource, stagingDirectory, {
    recursive: true,
    filter: (source) => {
      const path = relative(frontendSource, source);
      if (!path) {
        return true;
      }
      const segments = path.split(sep);
      return (
        !['node_modules', '.next', 'out'].includes(segments[0]) &&
        !(segments[0] === 'app' && segments[1] === 'api')
      );
    },
  });
  await symlink(
    join(frontendSource, 'node_modules'),
    join(stagingDirectory, 'node_modules'),
    process.platform === 'win32' ? 'junction' : 'dir',
  );

  execFileSync(
    process.execPath,
    [join(frontendSource, 'node_modules', 'next', 'dist', 'bin', 'next'), 'build'],
    {
      cwd: stagingDirectory,
      env: {
        ...process.env,
        INFINITYFREE_BUILD: 'true',
        NEXT_PUBLIC_API_MODE: 'php',
        NEXT_PUBLIC_API_URL: '/api',
      },
      stdio: 'inherit',
    },
  );

  await rm(packageDirectory, { recursive: true, force: true });
  await mkdir(packageDirectory, { recursive: true });
  await cp(join(stagingDirectory, 'out'), packageDirectory, {
    recursive: true,
  });
  await cp(
    join(root, 'infinityfree', '.htaccess'),
    join(packageDirectory, '.htaccess'),
  );
  const apiSource = join(root, 'infinityfree', 'api-render');
  const apiTarget = join(packageDirectory, 'api');
  await mkdir(apiTarget, { recursive: true });
  for (const file of ['.htaccess', 'config.example.php', 'index.php']) {
    await cp(join(apiSource, file), join(apiTarget, file));
  }

  console.log(`InfinityFree package created at ${packageDirectory}`);
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
