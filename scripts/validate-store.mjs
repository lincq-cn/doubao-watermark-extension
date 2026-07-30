import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(PROJECT_ROOT, 'public', 'manifest.json');
const PACKAGE_JSON_PATH = path.join(PROJECT_ROOT, 'package.json');
const PRIVACY_POLICY_PATH = path.join(
  PROJECT_ROOT,
  'docs',
  'privacy-policy.md'
);
const SCAN_DIRECTORIES = [path.join(PROJECT_ROOT, 'src')];
const SCAN_FILE_EXTENSIONS = new Set(['.js', '.mjs']);
const DISALLOWED_PERMISSIONS = new Set([
  'debugger',
  'tabs',
  'webRequest',
  'webRequestBlocking',
  'proxy',
  'nativeMessaging'
]);
const DISALLOWED_PATTERNS = [
  { label: 'eval()', pattern: /\beval\s*\(/ },
  { label: 'new Function', pattern: /\bnew\s+Function\b/ },
  { label: 'chrome.debugger', pattern: /\bchrome\.debugger\b/ },
  { label: 'chrome.tabs', pattern: /\bchrome\.tabs\b/ },
  { label: 'chrome.webRequest', pattern: /\bchrome\.webRequest\b/ },
  { label: 'unsafe-eval', pattern: /unsafe-eval/ }
];

/**
 * @Author lcq
 * @Date 2026-07-30 13:39:55
 * @brief 读取并解析 JSON 文件，供商店合规检查复用。
 * @param {string} filePath 目标 JSON 文件的绝对路径。
 * @return {Promise<Record<string, unknown>>} 返回解析后的 JSON 对象。
 */
async function readJsonFile(filePath) {
  try {
    const fileContent = await readFile(filePath, 'utf8');
    return JSON.parse(fileContent);
  } catch (error) {
    throw new Error(`failed to read json: ${filePath}\n${error.message}`);
  }
}

/**
 * @Author lcq
 * @Date 2026-07-30 13:39:55
 * @brief 判断文件是否存在，用于校验隐私政策等上架必备文档。
 * @param {string} filePath 需要检查的绝对路径。
 * @return {Promise<boolean>} 存在返回 true，否则返回 false。
 */
async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * @Author lcq
 * @Date 2026-07-30 13:39:55
 * @brief 把绝对路径转换成相对路径，方便输出更易读的检查结果。
 * @param {string} filePath 任意项目内绝对路径。
 * @return {string} 返回相对于项目根目录的路径字符串。
 */
function formatRelativePath(filePath) {
  return path.relative(PROJECT_ROOT, filePath) || '.';
}

/**
 * @Author lcq
 * @Date 2026-07-30 13:39:55
 * @brief 校验 manifest 是否满足当前扩展的商店上架基础要求。
 * @param {Record<string, unknown>} manifest public/manifest.json 的解析结果。
 * @return {{ errors: string[], warnings: string[] }} 返回错误与警告列表。
 */
function validateManifest(manifest) {
  const errors = [];
  const warnings = [];
  const permissions = Array.isArray(manifest.permissions)
    ? manifest.permissions
    : [];
  const hostPermissions = Array.isArray(manifest.host_permissions)
    ? manifest.host_permissions
    : [];
  const contentScripts = Array.isArray(manifest.content_scripts)
    ? manifest.content_scripts
    : [];
  const webAccessibleResources = Array.isArray(
    manifest.web_accessible_resources
  )
    ? manifest.web_accessible_resources
    : [];
  const iconMap =
    manifest.icons && typeof manifest.icons === 'object' ? manifest.icons : {};

  if (manifest.manifest_version !== 3) {
    errors.push('manifest_version 必须为 3。');
  }

  if (
    typeof manifest.version !== 'string' ||
    !/^\d+\.\d+\.\d+$/.test(manifest.version)
  ) {
    errors.push('manifest.version 需要使用 x.y.z 版本号格式。');
  }

  if (typeof manifest.minimum_chrome_version !== 'string') {
    warnings.push(
      '建议声明 minimum_chrome_version，避免低版本浏览器安装后异常。'
    );
  }

  for (const iconSize of ['16', '48', '128']) {
    if (!iconMap[iconSize]) {
      errors.push(`icons 中缺少 ${iconSize}px 图标声明。`);
    }
  }

  for (const permission of permissions) {
    if (DISALLOWED_PERMISSIONS.has(permission)) {
      errors.push(`检测到高敏感权限 ${permission}，当前项目不应继续保留。`);
    }
  }

  if (hostPermissions.includes('<all_urls>')) {
    errors.push('host_permissions 不应使用 <all_urls>。');
  }

  const matchGroups = [
    ...contentScripts.flatMap((item) =>
      Array.isArray(item.matches) ? item.matches : []
    ),
    ...hostPermissions,
    ...webAccessibleResources.flatMap((item) =>
      Array.isArray(item.matches) ? item.matches : []
    )
  ];

  for (const matchPattern of matchGroups) {
    if (typeof matchPattern !== 'string') {
      continue;
    }
    if (matchPattern.startsWith('http://') || matchPattern.startsWith('*://')) {
      errors.push(`匹配范围过宽或包含非 HTTPS：${matchPattern}`);
    }
  }

  return { errors, warnings };
}

/**
 * @Author lcq
 * @Date 2026-07-30 13:39:55
 * @brief 校验 package 与 manifest 版本号是否同步，避免发布包命名和商店版本混乱。
 * @param {Record<string, unknown>} manifest public/manifest.json 的解析结果。
 * @param {Record<string, unknown>} packageJson package.json 的解析结果。
 * @return {string[]} 返回发现的版本同步问题列表。
 */
function validateVersionSync(manifest, packageJson) {
  const errors = [];

  if (manifest.version !== packageJson.version) {
    errors.push(
      `package.json 版本 ${packageJson.version} 与 manifest 版本 ${manifest.version} 不一致。`
    );
  }

  return errors;
}

/**
 * @Author lcq
 * @Date 2026-07-30 13:39:55
 * @brief 递归收集待扫描的脚本文件，用于检查远程代码和高风险 API 痕迹。
 * @param {string} directoryPath 需要遍历的绝对目录路径。
 * @return {Promise<string[]>} 返回命中的脚本文件绝对路径数组。
 */
async function collectScriptFiles(directoryPath) {
  try {
    const dirEntries = await readdir(directoryPath, { withFileTypes: true });
    const filePaths = [];

    for (const dirEntry of dirEntries) {
      const fullPath = path.join(directoryPath, dirEntry.name);
      if (dirEntry.isDirectory()) {
        const nestedFiles = await collectScriptFiles(fullPath);
        filePaths.push(...nestedFiles);
        continue;
      }

      if (SCAN_FILE_EXTENSIONS.has(path.extname(dirEntry.name))) {
        filePaths.push(fullPath);
      }
    }

    return filePaths;
  } catch (error) {
    throw new Error(
      `failed to scan directory: ${formatRelativePath(directoryPath)}\n${error.message}`
    );
  }
}

/**
 * @Author lcq
 * @Date 2026-07-30 13:39:55
 * @brief 扫描源码中常见的商店审核高风险模式，提前拦截远程执行类问题。
 * @param {string[]} directoryPaths 需要扫描的目录绝对路径数组。
 * @return {Promise<string[]>} 返回检测到的问题描述列表。
 */
async function scanSourceForDisallowedPatterns(directoryPaths) {
  try {
    const fileLists = await Promise.all(
      directoryPaths.map((directoryPath) => collectScriptFiles(directoryPath))
    );
    const findings = [];

    for (const filePath of fileLists.flat()) {
      const fileContent = await readFile(filePath, 'utf8');

      for (const { label, pattern } of DISALLOWED_PATTERNS) {
        if (pattern.test(fileContent)) {
          findings.push(
            `${formatRelativePath(filePath)} 检测到高风险模式：${label}`
          );
        }
      }
    }

    return findings;
  } catch (error) {
    throw new Error(`failed to scan source files\n${error.message}`);
  }
}

/**
 * @Author lcq
 * @Date 2026-07-30 13:39:55
 * @brief 执行一次完整的 Chrome Web Store 合规检查并输出结果摘要。
 * @param {void} 无参数。
 * @return {Promise<{ errors: string[], warnings: string[] }>} 返回检查结果。
 */
async function runValidation() {
  try {
    const [manifest, packageJson, privacyPolicyExists, sourceFindings] =
      await Promise.all([
        readJsonFile(MANIFEST_PATH),
        readJsonFile(PACKAGE_JSON_PATH),
        fileExists(PRIVACY_POLICY_PATH),
        scanSourceForDisallowedPatterns(SCAN_DIRECTORIES)
      ]);

    const { errors, warnings } = validateManifest(manifest);
    errors.push(...validateVersionSync(manifest, packageJson));
    errors.push(...sourceFindings);

    if (!privacyPolicyExists) {
      warnings.push(
        `建议补充隐私政策文档：${formatRelativePath(PRIVACY_POLICY_PATH)}`
      );
    }

    return { errors, warnings };
  } catch (error) {
    throw new Error(`store validation failed\n${error.message}`);
  }
}

/**
 * @Author lcq
 * @Date 2026-07-30 13:39:55
 * @brief 作为脚本入口执行商店检查，并通过退出码反馈是否可以继续发版。
 * @param {void} 无参数。
 * @return {Promise<void>} 输出结果后结束进程。
 */
async function main() {
  try {
    const { errors, warnings } = await runValidation();

    if (!errors.length && !warnings.length) {
      console.log('Chrome Web Store 检查通过。');
      return;
    }

    if (warnings.length) {
      console.log('Warnings:');
      for (const warning of warnings) {
        console.log(`- ${warning}`);
      }
    }

    if (errors.length) {
      console.error('Errors:');
      for (const error of errors) {
        console.error(`- ${error}`);
      }
      process.exitCode = 1;
      return;
    }

    console.log('未发现阻断上架的问题。');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

await main();
