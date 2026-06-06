const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const sharp = require('sharp');

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error("Usage: node forge.js <input-image.png> <output-directory>");
  process.exit(1);
}

const inputPath = path.resolve(args[0]);
const outDir = path.resolve(args[1]);

if (!fs.existsSync(inputPath)) {
  console.error(`Input file not found: ${inputPath}`);
  process.exit(1);
}

// 1. Setup output directories
const extDir = path.join(outDir, 'extension');
const tauriDir = path.join(outDir, 'tauri');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(extDir, { recursive: true });
fs.mkdirSync(tauriDir, { recursive: true });

console.log('🚀 Starting Icon Forge Pipeline...');

// 2. Extract Transparent Chrome Icon using rembg
const alphaPath = path.join(outDir, 'alpha.png');
console.log('✨ 1/4 Extracting transparent background using AI...');
try {
  // Activate venv and run rembg
  execSync(`source venv/bin/activate && rembg i "${inputPath}" "${alphaPath}"`, { stdio: 'inherit', shell: '/bin/bash' });
} catch (e) {
  console.error('Failed to run rembg. Ensure you have run setup.sh first.');
  process.exit(1);
}

// 3. Generate Chrome Extension Icons
console.log('🧩 2/4 Generating Chrome Extension icons...');
async function generateExtIcons() {
  const sizes = [16, 32, 48, 128];
  for (const size of sizes) {
    await sharp(alphaPath)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .toFile(path.join(extDir, `icon-${size}.png`));
  }
}

// 4. Generate macOS Desktop Squircle
console.log('🍏 3/4 Generating desktop Squircle padding...');
const squirclePath = path.join(outDir, 'squircle.png');
const iconSize = 824;
const squircleSVG = Buffer.from(`
  <svg width="${iconSize}" height="${iconSize}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${iconSize}" height="${iconSize}" rx="186" ry="186" fill="white" />
  </svg>
`);

async function generateSquircle() {
  // Use original image for desktop app (retaining its white background)
  const roundedIcon = await sharp(inputPath)
    .resize(iconSize, iconSize)
    .composite([{
      input: squircleSVG,
      blend: 'dest-in'
    }])
    .png()
    .toBuffer();

  // Paste it onto a 1024x1024 transparent canvas
  await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([{ input: roundedIcon, gravity: 'center' }])
    .png()
    .toFile(squirclePath);
}

// 5. Generate Tauri OS Icons
console.log('⚙️  4/4 Compiling Tauri multi-platform icons...');
function generateTauriIcons() {
  try {
    execSync(`npx tauri icon "${squirclePath}" --output "${tauriDir}"`, { stdio: 'inherit', shell: '/bin/bash' });
  } catch (e) {
    console.error('Failed to run tauri icon generator.');
  }
}

// Run the pipeline
async function main() {
  await generateExtIcons();
  await generateSquircle();
  generateTauriIcons();
  console.log('✅ Done! All icons have been forged successfully in:', outDir);
}

main().catch(console.error);
