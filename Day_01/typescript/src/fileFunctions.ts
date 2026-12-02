import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

export async function findFileByName(rootDir: string, targetFileName: string): Promise<string[]> {
  const entries = await readdir(rootDir, { withFileTypes: true, recursive: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name === targetFileName)
    .map((entry) => join(entry.parentPath, entry.name));
}

// // Exemple d'utilisation
// const results = await findFileByName('./mon-projet', 'config.json');
// console.log(results); // Ex: ['mon-projet/src/config.json']