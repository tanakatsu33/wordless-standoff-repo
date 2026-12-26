import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Locate the source beside this script, independent of the working directory.
function resolvePaths() {
  const scriptDirectory = dirname(fileURLToPath(import.meta.url));
  const outputDirectory = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
  return {
    source: join(scriptDirectory, 'entry.png'),
    outputDirectory,
    destination: join(outputDirectory, 'entry.png'),
  };
}

// Validate the source before creating output or copying any bytes.
function validateSource(source: string): number {
  if (!existsSync(source)) {
    throw new Error(`Source image does not exist: ${source}`);
  }
  const stats = statSync(source);
  if (!stats.isFile()) {
    throw new Error(`Source image is not a regular file: ${source}`);
  }
  if (stats.size === 0) {
    throw new Error(`Source image is empty: ${source}`);
  }
  if (stats.size > 1048576) {
    throw new Error(`Source image exceeds the 1048576-byte limit: ${stats.size} bytes`);
  }
  return stats.size;
}

// Copy the original image without decoding or altering its contents.
function copyEntry() {
  const { source, outputDirectory, destination } = resolvePaths();
  const bytes = validateSource(source);
  mkdirSync(outputDirectory, { recursive: true });
  copyFileSync(source, destination);
  console.log(`Copied entry.png to ${destination} (${bytes} bytes)`);
}

copyEntry();
