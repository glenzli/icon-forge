const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');
const sharp = require('sharp');

const projectDir = path.resolve(__dirname, '..');
const forgePath = path.join(projectDir, 'forge.js');

function runForge(args) {
  return spawnSync(process.execPath, [forgePath, ...args], {
    cwd: projectDir,
    encoding: 'utf8',
    timeout: 30_000
  });
}

function diagnostic(result) {
  return [result.stdout, result.stderr, result.error?.message].filter(Boolean).join('\n');
}

test('generates the documented cross-platform asset set', async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'icon-forge-test-'));
  const inputPath = path.join(tempDir, 'input.png');
  const outputDir = path.join(tempDir, 'output');

  try {
    await sharp({
      create: {
        width: 1024,
        height: 1024,
        channels: 4,
        background: { r: 36, g: 70, b: 120, alpha: 1 }
      }
    }).png().toFile(inputPath);

    const result = runForge(['-i', inputPath, '-o', outputDir, '--skip-rembg']);
    assert.equal(result.status, 0, diagnostic(result));

    const expectedFiles = [
      'extension/icon-16.png',
      'extension/icon-128.png',
      'tauri/icon.icns',
      'tauri/icon.ico',
      'tauri/icon.png',
      'tauri/android/mipmap-mdpi/ic_launcher.png',
      'tauri/ios/AppIcon-512@2x.png'
    ];

    for (const relativePath of expectedFiles) {
      assert.equal(fs.existsSync(path.join(outputDir, relativePath)), true, `missing ${relativePath}`);
    }

    const linuxIcon = await sharp(path.join(outputDir, 'tauri', 'icon.png')).metadata();
    assert.deepEqual([linuxIcon.width, linuxIcon.height], [512, 512]);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test('rejects invalid dimensions before creating the output directory', async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'icon-forge-test-'));
  const inputPath = path.join(tempDir, 'input.png');
  const outputDir = path.join(tempDir, 'output');

  try {
    await sharp({
      create: {
        width: 32,
        height: 32,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    }).png().toFile(inputPath);

    const result = runForge([
      '-i', inputPath,
      '-o', outputDir,
      '--skip-rembg',
      '--inset-size', '1025',
      '--canvas-size', '1024'
    ]);

    assert.notEqual(result.status, 0, diagnostic(result));
    assert.match(result.stderr, /--inset-size must not exceed --canvas-size/);
    assert.equal(fs.existsSync(outputDir), false);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
