const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const sharp = require('sharp');
const { program } = require('commander');

program
  .name('icon-forge')
  .description('Convert an existing icon into Chrome extension and Tauri desktop/mobile assets.')
  .version('1.0.0')
  .requiredOption('-i, --input <path>', 'Path to the source icon (PNG recommended)')
  .requiredOption('-o, --output <dir>', 'Directory in which to write generated assets')
  .option('--ext-sizes <sizes>', 'Comma-separated Chrome extension icon sizes', '16,32,48,128')
  .option('--canvas-size <size>', 'Size of the rounded desktop icon canvas', '1024')
  .option('--inset-size <size>', 'Size of the rounded artwork within the canvas', '824')
  .option('--corner-radius <radius>', 'Corner radius of the rounded artwork', '186')
  .option('--skip-rembg', 'Use the original input for extension icons instead of removing its background')
  .parse(process.argv);

const options = program.opts();
const inputPath = path.resolve(options.input);
const outDir = path.resolve(options.output);

function parsePositiveInteger(value, label) {
  if (!/^\d+$/.test(value)) {
    throw new Error(`${label} must be a positive integer.`);
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new Error(`${label} must be a positive integer.`);
  }

  return parsed;
}

function parseExtensionSizes(value) {
  const values = value.split(',').map((part) => part.trim());
  if (values.length === 0 || values.some((part) => part.length === 0)) {
    throw new Error('--ext-sizes must contain one or more comma-separated sizes.');
  }

  return values.map((value) => parsePositiveInteger(value, '--ext-sizes values'));
}

function validateOptions() {
  if (!fs.existsSync(inputPath) || !fs.statSync(inputPath).isFile()) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  const extSizes = parseExtensionSizes(options.extSizes);
  const canvasSize = parsePositiveInteger(options.canvasSize, '--canvas-size');
  const insetSize = parsePositiveInteger(options.insetSize, '--inset-size');
  const cornerRadius = parsePositiveInteger(options.cornerRadius, '--corner-radius');

  if (insetSize > canvasSize) {
    throw new Error('--inset-size must not exceed --canvas-size.');
  }

  if (cornerRadius * 2 > insetSize) {
    throw new Error('--corner-radius must not exceed half of --inset-size.');
  }

  return { extSizes, canvasSize, insetSize, cornerRadius };
}

function executableInVenv(name) {
  if (process.platform === 'win32') {
    return path.join(__dirname, 'venv', 'Scripts', `${name}.exe`);
  }
  return path.join(__dirname, 'venv', 'bin', name);
}

function runBackgroundRemoval(alphaPath) {
  const rembgExecutable = executableInVenv('rembg');
  if (!fs.existsSync(rembgExecutable)) {
    throw new Error(`rembg is not installed at ${rembgExecutable}. Run the setup instructions first or use --skip-rembg.`);
  }

  execFileSync(rembgExecutable, ['i', inputPath, alphaPath], { stdio: 'inherit' });
}

async function generateExtensionIcons(alphaPath, extDir, sizes) {
  for (const size of sizes) {
    await sharp(alphaPath)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toFile(path.join(extDir, `icon-${size}.png`));
  }
}

async function generateRoundedSource(roundedSourcePath, { canvasSize, insetSize, cornerRadius }) {
  const roundedMask = Buffer.from(`
    <svg width="${insetSize}" height="${insetSize}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${insetSize}" height="${insetSize}" rx="${cornerRadius}" ry="${cornerRadius}" fill="white" />
    </svg>
  `);

  const roundedIcon = await sharp(inputPath)
    .resize(insetSize, insetSize)
    .composite([{ input: roundedMask, blend: 'dest-in' }])
    .png()
    .toBuffer();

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
    .toFile(roundedSourcePath);
}

function generateTauriIcons(roundedSourcePath, tauriDir) {
  let tauriCli;
  try {
    tauriCli = require.resolve('@tauri-apps/cli/tauri.js');
  } catch {
    throw new Error('@tauri-apps/cli is not installed. Run npm install first.');
  }

  execFileSync(process.execPath, [tauriCli, 'icon', roundedSourcePath, '--output', tauriDir], {
    stdio: 'inherit'
  });
}

async function main() {
  const dimensions = validateOptions();
  const extDir = path.join(outDir, 'extension');
  const tauriDir = path.join(outDir, 'tauri');
  const alphaPath = path.join(outDir, 'alpha.png');
  const roundedSourcePath = path.join(outDir, 'rounded-source.png');

  fs.mkdirSync(extDir, { recursive: true });
  fs.mkdirSync(tauriDir, { recursive: true });

  console.log('🚀 Starting Icon Forge pipeline...');

  if (options.skipRembg) {
    console.log('⏭️  1/4 Using the original input for extension icons...');
    fs.copyFileSync(inputPath, alphaPath);
  } else {
    console.log('✨ 1/4 Removing the extension icon background with rembg...');
    runBackgroundRemoval(alphaPath);
  }

  console.log('🧩 2/4 Generating Chrome extension icons...');
  await generateExtensionIcons(alphaPath, extDir, dimensions.extSizes);

  console.log('🖼️  3/4 Generating the rounded desktop source...');
  await generateRoundedSource(roundedSourcePath, dimensions);

  console.log('⚙️  4/4 Generating Tauri desktop and mobile icons...');
  generateTauriIcons(roundedSourcePath, tauriDir);

  console.log(`\n✅ Done. Generated assets in: ${outDir}`);
}

main().catch((error) => {
  console.error(`\n❌ Icon Forge failed: ${error.message}`);
  process.exitCode = 1;
});
