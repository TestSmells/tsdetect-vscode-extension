const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { constants, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } =
  require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

const baseSha256 = '9dba74ae058afade97b179eccbcb7fb2b914efb0999547302d0427b761c52135';

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} failed (${result.signal ?? result.status})`);
  }
}

function rebuild(baseJar, outputJar) {
  const digest = createHash('sha256').update(readFileSync(baseJar)).digest('hex');
  if (digest !== baseSha256) {
    throw new Error('Base JAR is not the documented, unpatched tsDetect build.');
  }

  const tempDir = mkdtempSync(path.join(tmpdir(), 'tsdetect-engine-patch-'));
  try {
    const classes = path.join(tempDir, 'classes');
    const stagedJar = path.join(tempDir, 'tsdetect.jar');
    const source = path.join(__dirname, '..', 'java', 'engine-patches', 'DependentTest.java');
    mkdirSync(classes);
    run('javac', ['--release', '8', '-cp', baseJar, '-d', classes, source]);
    copyFileSync(baseJar, stagedJar);
    // The JDK jar tool also rewrites the bundled multi-release module descriptor.
    run('zip', ['-q', '-X', '-r', '-D', stagedJar, 'testsmell/smell'], classes);
    copyFileSync(stagedJar, outputJar, constants.COPYFILE_EXCL);
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

try {
  const args = process.argv.slice(2);
  if (args.length !== 2) {
    throw new Error('Usage: node scripts/rebuild-dependent-test-engine.js BASE_JAR NEW_OUTPUT_JAR');
  }
  rebuild(...args);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
