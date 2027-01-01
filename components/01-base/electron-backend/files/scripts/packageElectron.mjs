import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frontend } from './electronTarget.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const target = process.argv[2] ?? ({ win32: 'win', darwin: 'mac' })[process.platform];
if (!['win', 'mac'].includes(target)) throw new Error('Windows 또는 macOS에서 패키징하세요.');
if (target === 'mac' && process.platform !== 'darwin') throw new Error('DMG는 macOS에서 생성하세요.');

const { build, Arch, Platform } = createRequire(import.meta.url)('electron-builder');
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const npm = process.env.npm_execpath;
if (!npm) throw new Error('npm run package 명령으로 실행하세요.');

// Windows에서도 셸을 거치지 않고 현재 npm으로 빌드한다.
for (const area of frontend ? ['backend', 'frontend'] : ['backend']) {
  execFileSync(process.execPath, [npm, 'run', 'build:' + area], { cwd: root, stdio: 'inherit' });
}

const output = path.join(root, 'release', 'desktop', target);
const main = 'dist/backend/index.js';
const productName = pkg.productName || pkg.name;
await build({
  projectDir: root,
  publish: 'never',
  targets: target === 'win'
    ? Platform.WINDOWS.createTarget('nsis', Arch.x64)
    : Platform.MAC.createTarget('dmg', Arch.x64, Arch.arm64),
  config: {
    appId: 'local.' + pkg.name,
    productName,
    electronVersion: pkg.devDependencies.electron,
    extraMetadata: { main, productName },
    directories: { output },
    asar: true,
    files: [
      'dist/backend/**/*', 'dist/shared/**/*', 'dist/preload/index.cjs',
      frontend ? 'dist/frontend/**/*' : 'dist/shell/index.html',
      '!**/.env*', '!**/*.map',
    ],
    artifactName: '${name}-${version}-' + target + '-${arch}.${ext}',
    nsis: { oneClick: false, perMachine: false, allowToChangeInstallationDirectory: true },
    mac: { identity: '-', hardenedRuntime: false, notarize: false },
  },
});
console.log('설치 파일 위치:', output);
