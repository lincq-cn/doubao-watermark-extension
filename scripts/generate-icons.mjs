import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const ICON_SIZES = [16, 48, 128];
const ICON_VARIANTS = {
  store: {
    16: path.join(PROJECT_ROOT, 'public', 'icon-small-source.svg'),
    48: path.join(PROJECT_ROOT, 'public', 'icon-source.svg'),
    128: path.join(PROJECT_ROOT, 'public', 'icon-source.svg')
  },
  doubao: {
    16: path.join(PROJECT_ROOT, 'public', 'icon-doubao-small-source.svg'),
    48: path.join(PROJECT_ROOT, 'public', 'icon-doubao-source.svg'),
    128: path.join(PROJECT_ROOT, 'public', 'icon-doubao-source.svg')
  }
};

/**
 * @Author lcq
 * @Date 2026-07-30 10:47:22
 * @brief 从命令行参数中解析图标方案，未显式指定时默认使用商店识别更好的 store 方案。
 * @param {string[]} args 命令行参数数组。
 * @return {'store' | 'doubao'} 返回当前要导出的图标方案名称。
 */
function resolveIconVariant(args) {
  const variantArg = args.find((item) => item.startsWith('--variant='));
  const variantName = variantArg ? variantArg.split('=')[1] : 'store';

  if (!Object.hasOwn(ICON_VARIANTS, variantName)) {
    throw new Error(`unsupported icon variant: ${variantName}`);
  }

  return variantName;
}

/**
 * @Author lcq
 * @Date 2026-07-30 10:47:22
 * @brief 根据指定尺寸把 SVG 图标导出为 PNG，统一生成扩展所需的多尺寸图标文件。
 * @param {'store' | 'doubao'} variantName 图标方案名称。
 * @param {number} size 图标目标尺寸。
 * @return {Promise<void>} 导出完成后返回空 Promise。
 */
async function exportIconBySize(variantName, size) {
  const outputPath = path.join(PROJECT_ROOT, 'public', `icon${size}.png`);
  const sourceIconPath = ICON_VARIANTS[variantName][size];

  await execFileAsync('sips', [
    '-s',
    'format',
    'png',
    '-z',
    String(size),
    String(size),
    sourceIconPath,
    '--out',
    outputPath
  ]);
}

/**
 * @Author lcq
 * @Date 2026-07-30 10:47:22
 * @brief 顺序导出所有扩展图标尺寸，并在完成后输出结果提示。
 * @param {void} 无参数。
 * @return {Promise<void>} 全部图标生成完成后返回空 Promise。
 */
async function main() {
  try {
    const variantName = resolveIconVariant(process.argv.slice(2));

    for (const currentSize of ICON_SIZES) {
      await exportIconBySize(variantName, currentSize);
    }

    console.log(
      `icons generated for ${variantName}: public/icon16.png, public/icon48.png, public/icon128.png`
    );
  } catch (error) {
    console.error('generate icons failed:', error);
    process.exitCode = 1;
  }
}

await main();
