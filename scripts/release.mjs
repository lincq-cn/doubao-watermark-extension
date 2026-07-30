import { execFile } from 'node:child_process';
import { readFile, mkdir, rm } from 'node:fs/promises';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(PROJECT_ROOT, 'dist');
const RELEASE_DIR = path.join(PROJECT_ROOT, 'release');
const PACKAGE_JSON_PATH = path.join(PROJECT_ROOT, 'package.json');

/**
 * @Author lcq
 * @Date 2026-07-30 10:34:17
 * @brief 读取当前项目版本号，用于生成带版本号的商店上传压缩包名称。
 * @param {void} 无参数。
 * @return {Promise<string>} 返回 package.json 中声明的版本号。
 */
async function readProjectVersion() {
  const packageJsonContent = await readFile(PACKAGE_JSON_PATH, 'utf8');
  const packageJson = JSON.parse(packageJsonContent);
  return packageJson.version;
}

/**
 * @Author lcq
 * @Date 2026-07-30 10:34:17
 * @brief 将 dist 目录压缩成可直接上传到 Chrome Web Store 的 zip 文件。
 * @param {string} outputFilePath 压缩包输出绝对路径。
 * @return {Promise<void>} 压缩完成后返回空 Promise。
 */
async function createReleaseArchive(outputFilePath) {
  await rm(outputFilePath, { force: true });
  await execFileAsync('zip', ['-rq', outputFilePath, '.'], {
    cwd: DIST_DIR
  });
}

/**
 * @Author lcq
 * @Date 2026-07-30 10:34:17
 * @brief 构建并生成商店发布压缩包，避免把源码目录整体误传到应用商店。
 * @param {void} 无参数。
 * @return {Promise<void>} 发布包生成完成后返回空 Promise。
 */
async function main() {
  try {
    const version = await readProjectVersion();
    const archivePath = path.join(
      RELEASE_DIR,
      `doubao-watermark-v${version}.zip`
    );

    await mkdir(RELEASE_DIR, { recursive: true });
    await execFileAsync('node', ['scripts/build.mjs'], {
      cwd: PROJECT_ROOT
    });
    await createReleaseArchive(archivePath);

    console.log(`release archive created: ${archivePath}`);
  } catch (error) {
    console.error('release failed:', error);
    process.exitCode = 1;
  }
}

await main();
