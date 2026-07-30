import {
  cp,
  mkdir,
  readdir,
  readFile,
  rm,
  stat,
  writeFile
} from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, context } from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(PROJECT_ROOT, 'dist');
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');
const SKIPPED_PUBLIC_ENTRIES = new Set([
  '.DS_Store',
  '_metadata',
  'icon-source.svg',
  'icon-small-source.svg',
  'icon-doubao-source.svg',
  'icon-doubao-small-source.svg'
]);
const ENTRY_FILES = [
  {
    entryFile: path.join(PROJECT_ROOT, 'src/background/service-worker.js'),
    outFile: path.join(DIST_DIR, 'service-worker.js')
  },
  {
    entryFile: path.join(PROJECT_ROOT, 'src/content/content-panel.js'),
    outFile: path.join(DIST_DIR, 'content-panel.js')
  },
  {
    entryFile: path.join(PROJECT_ROOT, 'src/content/page-hook.js'),
    outFile: path.join(DIST_DIR, 'page-hook.js')
  }
];

/**
 * @Author lcq
 * @Date 2026-07-30 10:26:50
 * @brief 递归复制静态资源目录，保证扩展清单、图标和配置文件一起进入构建产物。
 * @param {string} sourceDir 源目录绝对路径。
 * @param {string} targetDir 目标目录绝对路径。
 * @return {Promise<void>} 复制完成后返回空 Promise。
 */
async function copyDirectory(sourceDir, targetDir) {
  await mkdir(targetDir, { recursive: true });

  const entries = await readdir(sourceDir);
  for (const entryName of entries) {
    if (SKIPPED_PUBLIC_ENTRIES.has(entryName) || entryName.startsWith('.')) {
      continue;
    }

    const sourcePath = path.join(sourceDir, entryName);
    const targetPath = path.join(targetDir, entryName);
    const entryStat = await stat(sourcePath);

    if (entryStat.isDirectory()) {
      await copyDirectory(sourcePath, targetPath);
      continue;
    }

    await cp(sourcePath, targetPath, { force: true });
  }
}

/**
 * @Author lcq
 * @Date 2026-07-30 10:34:17
 * @brief 清理 Chrome 商店上传包中不需要的 manifest 字段，避免把本地调试残留一并带上去。
 * @param {void} 无参数。
 * @return {Promise<void>} 清理完成后返回空 Promise。
 */
async function sanitizeManifestForStore() {
  const manifestPath = path.join(DIST_DIR, 'manifest.json');
  const manifestContent = await readFile(manifestPath, 'utf8');
  const manifest = JSON.parse(manifestContent);

  delete manifest.key;
  delete manifest.update_url;

  await writeFile(
    manifestPath,
    `${JSON.stringify(manifest, null, 2)}\n`,
    'utf8'
  );
}

/**
 * @Author lcq
 * @Date 2026-07-30 10:34:17
 * @brief 复制 public 静态资源后再清理商店无关字段，确保 dist 是可直接上传的包内容。
 * @param {void} 无参数。
 * @return {Promise<void>} 处理完成后返回空 Promise。
 */
async function copyPublicAssets() {
  await copyDirectory(PUBLIC_DIR, DIST_DIR);
  await sanitizeManifestForStore();
}

/**
 * @Author lcq
 * @Date 2026-07-30 10:26:50
 * @brief 清空并重建 dist 目录，避免旧产物残留影响扩展行为。
 * @param {void} 无参数。
 * @return {Promise<void>} 目录准备完成后返回空 Promise。
 */
async function prepareDistDirectory() {
  await rm(DIST_DIR, { recursive: true, force: true });
  await mkdir(DIST_DIR, { recursive: true });
}

/**
 * @Author lcq
 * @Date 2026-07-30 10:26:50
 * @brief 生成 esbuild 的统一构建配置，确保多个入口使用一致的输出策略。
 * @param {{ entryFile: string, outFile: string }} entryConfig 单个入口文件配置。
 * @return {import('esbuild').BuildOptions} 返回对应入口的 esbuild 配置对象。
 */
function createBuildOptions(entryConfig) {
  return {
    entryPoints: [entryConfig.entryFile],
    outfile: entryConfig.outFile,
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'chrome120',
    legalComments: 'none',
    loader: { '.css': 'text' },
    charset: 'utf8',
    sourcemap: false,
    logLevel: 'info'
  };
}

/**
 * @Author lcq
 * @Date 2026-07-30 10:26:50
 * @brief 执行一次完整构建，生成脚本产物并复制静态资源。
 * @param {void} 无参数。
 * @return {Promise<void>} 构建完成后返回空 Promise。
 */
async function runBuild() {
  await prepareDistDirectory();

  await Promise.all(
    ENTRY_FILES.map((entryConfig) => build(createBuildOptions(entryConfig)))
  );
  await copyPublicAssets();
}

/**
 * @Author lcq
 * @Date 2026-07-30 10:26:50
 * @brief 启动监听模式，在源码变更后自动重新输出扩展脚本。
 * @param {void} 无参数。
 * @return {Promise<void>} 监听启动后返回空 Promise，并保持进程运行。
 */
async function runWatchMode() {
  await prepareDistDirectory();
  await copyPublicAssets();

  const contexts = await Promise.all(
    ENTRY_FILES.map((entryConfig) => context(createBuildOptions(entryConfig)))
  );

  for (const currentContext of contexts) {
    await currentContext.watch();
  }

  console.log('watching src/ changes...');
  console.log('load the unpacked extension from dist/.');
}

/**
 * @Author lcq
 * @Date 2026-07-30 10:26:50
 * @brief 根据命令行参数选择普通构建或监听模式，并统一处理异常退出。
 * @param {void} 无参数。
 * @return {Promise<void>} 执行结束后返回空 Promise。
 */
async function main() {
  const isWatchMode = process.argv.includes('--watch');

  try {
    if (isWatchMode) {
      await runWatchMode();
      return;
    }

    await runBuild();
    console.log('build completed: dist/');
  } catch (error) {
    console.error('build failed:', error);
    process.exitCode = 1;
  }
}

await main();
