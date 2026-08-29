const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'icons');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// Minimal valid PNG buffer
const dummyPngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const buffer = Buffer.from(dummyPngBase64, "base64");

fs.writeFileSync(path.join(dir, "icon-192.png"), buffer);
fs.writeFileSync(path.join(dir, "icon-512.png"), buffer);

console.log("Icons created in icons/ directory.");
