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
const MANIFEST_JSON_PATH = path.join(PROJECT_ROOT, 'public', 'manifest.json');

/**
 * @Author lcq
 * @Date 2026-07-30 13:39:55
 * @brief 读取扩展清单中的版本号，确保发布包名称与实际上架版本保持一致。
 * @param {void} 无参数。
 * @return {Promise<string>} 返回 manifest.json 中声明的扩展版本号。
 */
async function readProjectVersion() {
  const manifestContent = await readFile(MANIFEST_JSON_PATH, 'utf8');
  const manifest = JSON.parse(manifestContent);
  return manifest.version;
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
