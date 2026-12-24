'use strict';

// Binary artwork is committed as base64 text so the repository can be
// published through text-only tooling. This script materializes the real
// PNG/ICO files before running or packaging the app.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const assets = [
  'assets/avatar.png',
  'assets/icon.png',
  'assets/tray.png',
  'build/icon.ico'
];

for (const relative of assets) {
  const encodedPath = path.join(root, `${relative}.b64`);
  const outputPath = path.join(root, relative);
  if (!fs.existsSync(encodedPath)) throw new Error(`Missing asset source: ${relative}.b64`);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, Buffer.from(fs.readFileSync(encodedPath, 'utf8'), 'base64'));
}
// electron-builder also looks for a PNG beside the ICO.
fs.copyFileSync(path.join(root, 'assets/icon.png'), path.join(root, 'build/icon.png'));
console.log(`Prepared ${assets.length} binary assets`);
