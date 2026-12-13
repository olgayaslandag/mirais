#!/usr/bin/env node
import { readdir, readFile, writeFile, stat } from 'fs/promises';
import { join } from 'path';

const IMG_DIR = '/Users/macboo/Desktop/Projeler/websites/mirais/frontend/public/assets';
const EXTENSIONS = ['.png', '.jpg', '.jpeg'];
const THRESHOLD_KB = 200; // Convert images larger than 200KB
const MAX_DIMENSION = 1920; // Convert images wider than 1920px

async function getImageSize(filePath) {
  const { size, width, height } = await stat(filePath);
  return {
    size: Math.round(size / 1024),
    width,
    height
  };
}

async function convertToWebp(inputPath, outputPath) {
  try {
    const { execSync } = await import('child_process');
    // Use ImageMagick if available, otherwise warn
    if (execSync('which cwebp', { stdio: ['ignore'] }).stdout) {
      execSync(`cwebp -q 80 "${inputPath}" -o "${outputPath}"`, { stdio: 'ignore' });
      console.log(`Converted ${inputPath} to ${outputPath}`);
    } else {
      console.warn(`cwebp not found. Install ImageMagick or Squoosh for optimization.`);
    }
  } catch (error) {
    console.error(`Conversion failed for ${inputPath}: ${error.message}`);
  }
}

async function processImage(filePath) {
  const sizeInfo = await getImageSize(filePath);

  // Check if image needs optimization
  const shouldConvert =
    sizeInfo.size > THRESHOLD_KB ||
    sizeInfo.width > MAX_DIMENSION ||
    sizeInfo.height > MAX_DIMENSION;

  if (!shouldConvert) return;

  const ext = join(IMG_DIR, filePath).toLowerCase();
  const outputPath = ext.replace(/\.(png|jpe?g)$/, '.webp');

  await convertToWebp(join(IMG_DIR, filePath), outputPath);

  // Update references in files (simple approach - only for .tsx files with direct paths)
  // In real scenario, we'd need to parse imports and update them
}

async function main() {
  console.log('Starting image optimization...');

  const dirs = await readdir(IMG_DIR, { withFileTypes: true });
  for (const dir of dirs) {
    if (dir.isDirectory()) {
      const dirPath = join(IMG_DIR, dir.name);
      await processDirectory(dirPath);
    }
  }

  console.log('Optimization complete.');
}

async function processDirectory(dirPath) {
  const files = await readdir(dirPath);
  for (const file of files) {
    const filePath = join(dirPath, file);
    const statResult = await stat(filePath);

    if (statResult.isDirectory()) {
      await processDirectory(filePath);
    } else if (EXTENSIONS.includes(file.toLowerCase())) {
      await processImage(filePath);
    }
  }
}

main().catch(console.error);