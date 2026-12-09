import { basename, resolve } from 'node:path';

const workingDirectory = process.cwd();
const projectRoot =
  basename(workingDirectory).toLowerCase() === 'backend'
    ? resolve(workingDirectory, '..')
    : workingDirectory;

export const environmentFilePaths = [
  resolve(projectRoot, '.env.local'),
  resolve(projectRoot, '.env'),
  resolve(workingDirectory, '.env'),
];
