const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const sharp = require('sharp');
const { program } = require('commander');

program
  .name('icon-forge')
  .description('Automated pipeline for converting AI generated raw icons into Chrome and Tauri compliant assets.')
  .version('1.0.0')
  .requiredOption('-i, --input <path>', 'Path to the raw input image (e.g. logo.png)')
  .requiredOption('-o, --output <dir>', 'Directory to save the generated icons')
  .option('--ext-sizes <sizes>', 'Comma separated list of Chrome extension icon sizes', '16,32,48,128')
  .option('--canvas-size <size>', 'Size of the macOS squircle canvas', '1024')
  .option('--inset-size <size>', 'Size of the inset icon within the canvas', '824')
  .option('--corner-radius <radius>', 'Corner radius for the squircle mask', '186')
  .option('--skip-rembg', 'Skip AI background removal (use original image for all)')
  .parse(process.argv);

const options = program.opts();
const inputPath = path.resolve(options.input);
const outDir = path.resolve(options.output);

if (!fs.existsSync(inputPath)) {
  console.error(`Error: Input file not found at ${inputPath}`);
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
if (!options.skipRembg) {
  console.log('✨ 1/4 Extracting transparent background using AI...');
  try {
    // Activate venv relative to the location of forge.js and run rembg
    const venvActivate = path.join(__dirname, 'venv/bin/activate');
    execSync(`source "${venvActivate}" && rembg i "${inputPath}" "${alphaPath}"`, { stdio: 'inherit', shell: '/bin/bash' });
  } catch (e) {
    console.error('Failed to run rembg. Ensure you have run setup.sh first.');
    process.exit(1);
  }
} else {
  console.log('⏭️  1/4 Skipping AI background removal...');
  fs.copyFileSync(inputPath, alphaPath);
}

// 3. Generate Chrome Extension Icons
console.log('🧩 2/4 Generating Chrome Extension icons...');
async function generateExtIcons() {
  const sizes = options.extSizes.split(',').map(Number);
  for (const size of sizes) {
    await sharp(alphaPath)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .toFile(path.join(extDir, `icon-${size}.png`));
  }
}

// 4. Generate macOS Desktop Squircle
console.log('🍏 3/4 Generating desktop Squircle padding...');
const squirclePath = path.join(outDir, 'squircle.png');
const insetSize = parseInt(options.insetSize);
const canvasSize = parseInt(options.canvasSize);
const cornerRadius = parseInt(options.cornerRadius);

const squircleSVG = Buffer.from(`
  <svg width="${insetSize}" height="${insetSize}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${insetSize}" height="${insetSize}" rx="${cornerRadius}" ry="${cornerRadius}" fill="white" />
  </svg>
`);

async function generateSquircle() {
  // Use original image for desktop app (retaining its white background)
  const roundedIcon = await sharp(inputPath)
    .resize(insetSize, insetSize)
    .composite([{
      input: squircleSVG,
      blend: 'dest-in'
    }])
    .png()
    .toBuffer();

  // Paste it onto the transparent canvas
  await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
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
  console.log('\\n✅ Done! All icons have been forged successfully in:', outDir);
}

main().catch(console.error);
